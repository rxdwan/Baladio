// src/components/AudioVisualizer.jsx
// High-DPI Canvas 2D Audio Visualizer powered by Framer Motion useAnimationFrame & Web Audio DSP.
// Supports 4 modes:
// - 'standard': Bottom-grounded harmonic bars with center-weighted symmetric placement & peak caps
// - 'curvy': Zero-crossing stabilized Catmull-Rom oscilloscope waveform
// - 'minimal': Bottom-grounded hairline stems with floating horizontal ticks
// - 'mirrored': Center-mirrored harmonic capsules with symmetrical peak sparks
// Leaves the canvas completely clear when paused (no idle dots/lines).

import React, { useEffect, useRef } from 'react';
import { useAnimationFrame } from 'framer-motion';
import * as Audio from '../engine/audio.js';

const MAX_BARS = 72;
const WAVE_POINTS = 64;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Resolve current theme colors dynamically (adapts to dark/light & Fullscreen album palette).
 */
function readVisualizerPalette() {
  const isFs = document.body.classList.contains('fullscreen-open');
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  if (isFs && window.fsUiPrimary && window.fsUiSecondary) {
    return {
      c1: window.fsUiPrimary,
      c2: window.fsUiSecondary,
      isLight: false,
      isFs: true,
    };
  }
  const cs = getComputedStyle(document.documentElement);
  const purple = cs.getPropertyValue('--accent-purple').trim() || '#c084fc';
  const blue = cs.getPropertyValue('--accent-blue').trim() || '#818cf8';
  const pink = cs.getPropertyValue('--accent-pink').trim() || '#e879f9';
  return {
    c1: isLight ? purple : blue,
    c2: isLight ? pink : purple,
    isLight,
    isFs: false,
  };
}

/**
 * Center-weighted symmetric logarithmic frequency mapping + spatial Gaussian kernel:
 * Core musical punch (75Hz bass/kick -> vocal mids) peaks toward the center and tapers
 * symmetrically toward crisp treble edges (~11.5kHz).
 */
function computeCenterSymmetricBands(freqData, binCount, sampleRate, barCount, rawOut, tempOut, agcScale) {
  const nyquist = (sampleRate || 44100) / 2;
  const minFreq = 75;
  const maxFreq = Math.min(11500, nyquist * 0.88);
  const logMin = Math.log(minFreq);
  const logSpan = Math.log(maxFreq / minFreq);

  let frameMax = 0;

  for (let b = 0; b < barCount; b++) {
    const d0 = Math.abs((b + 0.5) / barCount - 0.5) * 2; // 0 at center -> 1 at outer edges
    const bandStep = 1 / Math.max(1, barCount * 0.5);
    const dStart = clamp01(d0 - bandStep * 0.5);
    const dEnd = clamp01(d0 + bandStep * 0.5);

    const f0 = Math.exp(logMin + dStart * logSpan);
    const f1 = Math.exp(logMin + Math.max(dStart + 0.02, dEnd) * logSpan);

    let i0 = Math.floor((f0 / nyquist) * binCount);
    let i1 = Math.ceil((f1 / nyquist) * binCount);
    i0 = Math.max(1, Math.min(binCount - 1, i0));
    i1 = Math.max(i0 + 1, Math.min(binCount, i1));

    let peak = 0;
    let sum = 0;
    for (let i = i0; i < i1; i++) {
      const v = freqData[i] / 255;
      if (v > peak) peak = v;
      sum += v;
    }
    const avg = sum / (i1 - i0);
    const raw = avg * 0.42 + peak * 0.58;
    const focusWeight = 1.15 - 0.18 * d0;
    const energy = raw * focusWeight;
    if (energy > frameMax) frameMax = energy;
    tempOut[b] = clamp01(Math.pow(energy * agcScale, 1.04));
  }

  // Light 3-tap spatial kernel [0.22, 0.56, 0.22] for liquid crest continuity across bars
  for (let b = 0; b < barCount; b++) {
    const left = tempOut[b > 0 ? b - 1 : b];
    const mid = tempOut[b];
    const right = tempOut[b < barCount - 1 ? b + 1 : b];
    rawOut[b] = clamp01(left * 0.22 + mid * 0.56 + right * 0.22);
  }

  return frameMax;
}

/**
 * Center-symmetric synthetic demo spectrum for Settings preview cards while paused.
 */
function fillSyntheticBands(timeSec, barCount, outBands) {
  for (let i = 0; i < barCount; i++) {
    const d = Math.abs((i + 0.5) / barCount - 0.5) * 2;
    const waveA = 0.5 + 0.5 * Math.sin(timeSec * 3.6 - d * 4.4);
    const waveB = 0.5 + 0.5 * Math.cos(timeSec * 5.2 + d * 6.8);
    const centerBell = Math.exp(-d * 1.35) * (0.46 + 0.42 * Math.sin(timeSec * 4.1));
    outBands[i] = clamp01(0.08 + centerBell * 0.6 + waveA * (0.26 - 0.12 * d) + waveB * 0.12);
  }
}

function drawRoundedTopBar(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, [rad, rad, 0, 0]);
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.fill();
}

function drawCapsule(ctx, x, y, w, h) {
  const r = Math.min(w * 0.5, h * 0.5);
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.fill();
}

export default function AudioVisualizer({
  id = 'visualizer',
  vizTheme = 'standard',
  isPlaying = false,
  preview = false,
  className = '',
  defaultHeight = 28,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  const sizeRef = useRef({ w: 0, h: defaultHeight });
  const paletteRef = useRef({ c1: '#818cf8', c2: '#c084fc', isLight: false, isFs: false });
  const frameRef = useRef(0);
  const agcPeakRef = useRef(0.72);

  // Preallocated DSP state buffers (zero allocations during RAF)
  const tempBandsRef = useRef(new Float32Array(MAX_BARS));
  const rawBandsRef = useRef(new Float32Array(MAX_BARS));
  const smoothBandsRef = useRef(new Float32Array(MAX_BARS));
  const capYRef = useRef(new Float32Array(MAX_BARS));
  const capHoldRef = useRef(new Float32Array(MAX_BARS));
  const capVelRef = useRef(new Float32Array(MAX_BARS));

  const waveSmoothRef = useRef(new Float32Array(WAVE_POINTS));
  const waveEchoRef = useRef(new Float32Array(WAVE_POINTS));

  const freqBufRef = useRef(null);
  const timeBufRef = useRef(null);

  const propsRef = useRef({ vizTheme, isPlaying, preview });
  propsRef.current = { vizTheme, isPlaying, preview };

  const syncSize = () => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const rect = wrap.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height) || defaultHeight;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sizeRef.current = { w, h };

    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  useEffect(() => {
    paletteRef.current = readVisualizerPalette();
    syncSize();

    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    const mo = new MutationObserver(() => {
      paletteRef.current = readVisualizerPalette();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  useAnimationFrame((timeMs, deltaMs) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = sizeRef.current;
    if (w <= 0 || h <= 0) {
      syncSize();
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    frameRef.current += 1;
    if (frameRef.current % 18 === 0) {
      paletteRef.current = readVisualizerPalette();
    }

    const dt = Math.min(deltaMs || 16.67, 50) / 16.67; // normalized to 60fps
    const { vizTheme: modeRaw, isPlaying: playing, preview: isPreview } = propsRef.current;
    const mode =
      modeRaw === 'curvy' || modeRaw === 'minimal' || modeRaw === 'mirrored'
        ? modeRaw
        : 'standard';
    const { c1, c2, isLight, isFs } = paletteRef.current;

    const analyser = Audio.isAudioInitialized ? Audio.analyser : null;
    const livePlaying = Boolean(analyser && playing);
    const useSynthetic = isPreview && !livePlaying;

    ctx.clearRect(0, 0, w, h);

    // ── Mode: Studio Harmonic Oscilloscope ('curvy') ────────────────────────
    if (mode === 'curvy') {
      const waveSmooth = waveSmoothRef.current;
      const waveEcho = waveEchoRef.current;
      const tSec = timeMs * 0.001;
      let rms = 0;

      if (livePlaying && analyser) {
        const len = analyser.fftSize;
        if (!timeBufRef.current || timeBufRef.current.length !== len) {
          timeBufRef.current = new Uint8Array(len);
        }
        const td = timeBufRef.current;
        analyser.getByteTimeDomainData(td);

        // Compute frame RMS and find rising zero-crossing trigger in first half
        let sqSum = 0;
        for (let i = 0; i < len; i++) {
          const s = (td[i] - 128) / 128;
          sqSum += s * s;
        }
        rms = Math.sqrt(sqSum / len);

        let triggerIdx = 0;
        const scanLimit = Math.floor(len * 0.45);
        for (let i = 2; i < scanLimit; i++) {
          if (td[i - 1] < 128 && td[i] >= 128) {
            triggerIdx = i;
            break;
          }
        }

        // Low-pass window average around each visual control point eliminates hi-hat fuzz
        const span = Math.max(24, len - triggerIdx);
        const agcGain = Math.min(3.4, 0.56 / Math.max(0.14, rms));
        const tempWave = tempBandsRef.current; // length MAX_BARS >= WAVE_POINTS
        const avgRadius = Math.max(3, Math.floor(span / (WAVE_POINTS * 1.4)));

        for (let i = 0; i < WAVE_POINTS; i++) {
          const centerSample = triggerIdx + Math.floor((i / (WAVE_POINTS - 1)) * (span - 1));
          let localSum = 0;
          let count = 0;
          for (let k = -avgRadius; k <= avgRadius; k++) {
            const idx = Math.max(0, Math.min(len - 1, centerSample + k));
            localSum += (td[idx] - 128) / 128;
            count++;
          }
          const lpSample = localSum / count;
          // Blend low-passed real audio shape with a subtle phase-locked fundamental carrier
          const u = i / (WAVE_POINTS - 1);
          const carrier = Math.sin(u * Math.PI * 5 - tSec * 6.5) * Math.min(0.35, rms * 1.9);
          tempWave[i] = Math.max(-1, Math.min(1, lpSample * agcGain * 0.8 + carrier * 0.45));
        }

        // Spatial 3-tap curve smoothing + responsive temporal interpolation
        for (let i = 0; i < WAVE_POINTS; i++) {
          const l = tempWave[i > 0 ? i - 1 : i];
          const m = tempWave[i];
          const r = tempWave[i < WAVE_POINTS - 1 ? i + 1 : i];
          const sculpted = l * 0.24 + m * 0.52 + r * 0.24;
          waveEcho[i] += (waveSmooth[i] - waveEcho[i]) * Math.min(1, 0.16 * dt);
          waveSmooth[i] += (sculpted - waveSmooth[i]) * Math.min(1, 0.42 * dt);
        }
      } else if (useSynthetic) {
        for (let i = 0; i < WAVE_POINTS; i++) {
          const u = i / (WAVE_POINTS - 1);
          const v =
            Math.sin(u * Math.PI * 4 - tSec * 4.4) * 0.56 +
            Math.sin(u * Math.PI * 7 + tSec * 2.8) * 0.26 +
            Math.cos(u * Math.PI * 2 - tSec * 2.1) * 0.14;
          waveEcho[i] += (waveSmooth[i] - waveEcho[i]) * Math.min(1, 0.16 * dt);
          waveSmooth[i] += (v - waveSmooth[i]) * Math.min(1, 0.42 * dt);
        }
        rms = 0.24;
      } else {
        const decay = Math.pow(0.8, dt);
        let maxAbs = 0;
        for (let i = 0; i < WAVE_POINTS; i++) {
          waveSmooth[i] *= decay;
          waveEcho[i] *= decay;
          const a = Math.abs(waveSmooth[i]);
          if (a > maxAbs) maxAbs = a;
        }
        rms = maxAbs * 0.4;
        if (maxAbs < 0.012) {
          for (let i = 0; i < WAVE_POINTS; i++) {
            waveSmooth[i] = 0;
            waveEcho[i] = 0;
          }
          return;
        }
      }

      const midY = h / 2;
      const maxAmp = Math.max(4, h * 0.45);

      const traceSpline = (samples, ampScale) => {
        ctx.beginPath();
        let prevX = 0;
        let prevY = midY;
        ctx.moveTo(0, midY);

        for (let i = 0; i < WAVE_POINTS; i++) {
          const u = i / (WAVE_POINTS - 1);
          // Hanning bell envelope: peaks gracefully in center, tapers cleanly to 0 at edges
          const bellEnv = Math.pow(Math.sin(Math.PI * u), 1.15);
          const px = u * w;
          const py = midY + samples[i] * maxAmp * ampScale * bellEnv;
          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            const cx = (prevX + px) * 0.5;
            const cy = (prevY + py) * 0.5;
            ctx.quadraticCurveTo(prevX, prevY, cx, cy);
          }
          prevX = px;
          prevY = py;
        }
        ctx.lineTo(w, midY);
      };

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, c1);
      grad.addColorStop(0.5, c2);
      grad.addColorStop(1, c1);

      const energy = Math.min(1, rms * 3.8);

      // 1. Secondary inverted harmonic strand for liquid depth
      ctx.save();
      ctx.globalAlpha = isLight ? 0.28 : 0.34;
      ctx.strokeStyle = c2;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      traceSpline(waveEcho, -0.72);
      ctx.stroke();
      ctx.restore();

      // 2. Crisp glowing primary wave strand
      ctx.save();
      ctx.globalAlpha = 0.96;
      ctx.strokeStyle = grad;
      ctx.lineWidth = isPreview ? 1.9 : 2.15;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = c1;
      ctx.shadowBlur = isPreview ? 5 : Math.min(12, 4 + energy * 8);
      traceSpline(waveSmooth, 1);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // ── Center-Weighted Frequency Modes ('standard' | 'minimal' | 'mirrored') ──
    const targetStep = isPreview ? 6 : mode === 'minimal' ? 7 : 8;
    const barCount = Math.max(12, Math.min(MAX_BARS, Math.floor(w / targetStep)));

    const tempBands = tempBandsRef.current;
    const rawBands = rawBandsRef.current;
    const smoothBands = smoothBandsRef.current;
    const capY = capYRef.current;
    const capHold = capHoldRef.current;
    const capVel = capVelRef.current;

    if (livePlaying && analyser) {
      const binCount = analyser.frequencyBinCount;
      if (!freqBufRef.current || freqBufRef.current.length !== binCount) {
        freqBufRef.current = new Uint8Array(binCount);
      }
      analyser.getByteFrequencyData(freqBufRef.current);

      const agcScale = 0.88 / Math.max(0.36, agcPeakRef.current);
      const frameMax = computeCenterSymmetricBands(
        freqBufRef.current,
        binCount,
        Audio.audioCtx?.sampleRate,
        barCount,
        rawBands,
        tempBands,
        agcScale
      );

      if (frameMax > agcPeakRef.current) {
        agcPeakRef.current += (frameMax - agcPeakRef.current) * Math.min(1, 0.18 * dt);
      } else {
        agcPeakRef.current = Math.max(0.38, agcPeakRef.current - 0.0028 * dt);
      }
    } else if (useSynthetic) {
      fillSyntheticBands(timeMs * 0.001, barCount, rawBands);
    } else {
      for (let i = 0; i < barCount; i++) rawBands[i] = 0;
    }

    const attackK = Math.min(1, 0.5 * dt);
    const releaseK = Math.min(1, 0.16 * dt);

    for (let i = 0; i < barCount; i++) {
      const target = rawBands[i];
      const cur = smoothBands[i];
      const k = target > cur ? attackK : releaseK;
      smoothBands[i] = cur + (target - cur) * k;
      if (smoothBands[i] < 0.004) smoothBands[i] = 0;

      if (smoothBands[i] >= capY[i]) {
        capY[i] = smoothBands[i];
        capHold[i] = 9;
        capVel[i] = 0;
      } else if (capHold[i] > 0) {
        capHold[i] -= dt;
      } else {
        capVel[i] += 0.0022 * dt;
        capY[i] = Math.max(smoothBands[i], capY[i] - capVel[i] * dt);
      }
      if (capY[i] < 0.006) capY[i] = 0;
    }

    const slotW = w / barCount;

    if (mode === 'minimal') {
      const stemColor = isFs
        ? 'rgba(255, 255, 255, 0.62)'
        : isLight
          ? 'rgba(20, 20, 40, 0.42)'
          : 'rgba(255, 255, 255, 0.56)';
      const tickColor = isFs
        ? c1
        : isLight
          ? 'rgba(20, 20, 40, 0.85)'
          : 'rgba(255, 255, 255, 0.95)';
      const tickW = Math.max(2, Math.min(4.5, slotW * 0.52));

      ctx.lineCap = 'round';
      for (let i = 0; i < barCount; i++) {
        const cx = (i + 0.5) * slotW;
        const level = smoothBands[i];
        const barH = level * (h - 3);
        const capH = capY[i] * (h - 3);

        if (barH < 1.2 && capH < 1.2) continue;

        if (barH >= 1.2) {
          ctx.globalAlpha = 0.88;
          ctx.strokeStyle = stemColor;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(cx, h);
          ctx.lineTo(cx, Math.max(2, h - barH));
          ctx.stroke();
        }

        if (capH >= 1.2) {
          const capTop = Math.max(1, h - capH);
          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = tickColor;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cx - tickW * 0.5, capTop);
          ctx.lineTo(cx + tickW * 0.5, capTop);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      return;
    }

    if (mode === 'mirrored') {
      const barGap = Math.max(1.6, Math.min(3, slotW * 0.28));
      const barW = Math.max(2, slotW - barGap);
      const midY = h / 2;
      const usableHalf = Math.max(4, (h - 4) * 0.5);

      const hGrad = ctx.createLinearGradient(0, 0, w, 0);
      hGrad.addColorStop(0, c1);
      hGrad.addColorStop(0.5, c2);
      hGrad.addColorStop(1, c1);

      for (let i = 0; i < barCount; i++) {
        const x = i * slotW + barGap * 0.5;
        const level = smoothBands[i];
        const halfH = level * usableHalf;
        const capLevel = capY[i];
        const capHalf = capLevel * usableHalf;

        if (halfH >= 1.0) {
          const totalH = Math.max(barW * 0.9, halfH * 2);
          ctx.fillStyle = hGrad;
          ctx.globalAlpha = 0.88 + 0.12 * level;
          drawCapsule(ctx, x, midY - totalH * 0.5, barW, totalH);
        }

        if (capLevel > 0.06 && capLevel - level > 0.03) {
          ctx.fillStyle = isLight ? c2 : '#ffffff';
          ctx.globalAlpha = 0.65;
          ctx.fillRect(x, midY - capHalf - 1.2, barW, 1.3);
          ctx.fillRect(x, midY + capHalf - 0.1, barW, 1.3);
        }
      }
      ctx.globalAlpha = 1;
      return;
    }

    // ── Mode: Standard (Classic Rounded-Top Harmonic Bars, Center-Weighted) ──
    const barGap = Math.max(1.5, Math.min(3, slotW * 0.28));
    const barW = Math.max(2, slotW - barGap);
    const radius = Math.min(3, barW * 0.5);

    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);

    for (let i = 0; i < barCount; i++) {
      const x = i * slotW + barGap * 0.5;
      const level = smoothBands[i];
      const barH = level * (h - 3);
      const capLevel = capY[i];
      const capTop = Math.max(1, h - capLevel * (h - 3));

      if (barH >= 1.2) {
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.92;
        drawRoundedTopBar(ctx, x, h - barH, barW, barH, radius);
      }

      if (capLevel > 0.06 && capLevel - level > 0.03) {
        ctx.fillStyle = isLight ? c2 : '#ffffff';
        ctx.globalAlpha = 0.72;
        ctx.fillRect(x, capTop - 1.5, barW, 1.6);
      }
    }
    ctx.globalAlpha = 1;
  });

  return (
    <div
      ref={wrapRef}
      className={className ? `audio-viz-wrap ${className}` : 'audio-viz-wrap'}
      style={{ width: '100%', height: '100%', position: 'relative' }}
    >
      <canvas
        id={id}
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
