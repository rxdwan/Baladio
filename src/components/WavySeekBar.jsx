// src/components/WavySeekBar.jsx
// Native-DPR Canvas wavy seek bar powered by Framer Motion useAnimationFrame & useSpring.
// Smooth subpixel sine-wave track with Material-style center-aligned thumb, gentle
// play/pause wave bloom, zero SVG DOM thrashing, and responsive pointer scrubbing.
import React, { useEffect, useRef, useState } from 'react';
import { useAnimationFrame, useSpring } from 'framer-motion';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function WavySeekBar({
  id,
  containerId,
  svgId,
  playedId,
  unplayedId,
  knobId,
  svgClassName = 'wavy-svg',
  containerClassName = 'wavy-seek-container',
  currentTime = 0,
  duration = 0,
  isPlaying = false,
  cy = 9,
  amplitude = 3.2,
  wavelength = 16,
  knobRadius = 4.8,
  defaultWidth = 260,
  interactive = true,
  getLiveProgress = null, // () => { currentTime, duration, isPlaying }
  onSeek = null,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const phaseRef = useRef(0);
  const ampRef = useRef(isPlaying ? amplitude : 0);
  const seekingRef = useRef(false);
  const seekTimeRef = useRef(currentTime);
  const sizeRef = useRef({ w: defaultWidth, h: Math.max(16, cy * 2) });
  const colorsRef = useRef({ active: '#ffffff', unplayed: 'rgba(255, 255, 255, 0.22)' });
  const frameCountRef = useRef(0);

  const propsRef = useRef({
    currentTime,
    duration,
    isPlaying,
    amplitude,
    wavelength,
    knobRadius,
    getLiveProgress,
  });
  propsRef.current = {
    currentTime,
    duration,
    isPlaying,
    amplitude,
    wavelength,
    knobRadius,
    getLiveProgress,
  };

  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const knobR = useSpring(knobRadius, { stiffness: 460, damping: 26, mass: 0.5 });

  useEffect(() => {
    knobR.set(dragging ? knobRadius + 1.4 : hovered ? knobRadius + 0.8 : knobRadius);
  }, [hovered, dragging, knobRadius, knobR]);

  const readCssColors = () => {
    const el = containerRef.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const active = cs.getPropertyValue('--wave-color').trim() || '#ffffff';
    const unplayed = cs.getPropertyValue('--wave-unplayed').trim() || 'rgba(255, 255, 255, 0.22)';
    colorsRef.current = { active, unplayed };
  };

  const syncCanvasSize = () => {
    const wrap = containerRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const w = wrap.clientWidth || sizeRef.current.w || defaultWidth;
    const h = wrap.clientHeight || Math.max(16, cy * 2);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sizeRef.current = { w, h };

    const targetW = Math.max(1, Math.round(w * dpr));
    const targetH = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = sizeRef.current;
    const centerY = h / 2;
    const padX = Math.ceil(propsRef.current.knobRadius + 2.5);
    const trackLen = Math.max(1, w - padX * 2);

    const {
      currentTime: ct,
      duration: dur,
      wavelength: wl,
      getLiveProgress: liveFn,
    } = propsRef.current;

    const live = typeof liveFn === 'function' ? liveFn() : null;
    const rawCur = seekingRef.current ? seekTimeRef.current : (live ? live.currentTime : ct);
    const rawDur = live ? live.duration : dur;
    const progress = rawDur > 0 ? Math.max(0, Math.min(1, rawCur / rawDur)) : 0;

    const knobX = padX + progress * trackLen;
    const endX = padX + trackLen;
    const amp = ampRef.current;
    const phase = phaseRef.current;
    const { active, unplayed } = colorsRef.current;

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.5;

    // 1. Unplayed straight track (smoothly starts slightly ahead of the thumb)
    const gap = Math.min(trackLen, 4);
    const unplayedStart = Math.min(endX, knobX + gap);
    if (unplayedStart < endX) {
      ctx.beginPath();
      ctx.strokeStyle = unplayed;
      ctx.moveTo(unplayedStart, centerY);
      ctx.lineTo(endX, centerY);
      ctx.stroke();
    }

    // 2. Played wavy track (continuous 1px analytical sampling, smooth cosine fade into thumb)
    const playedSpan = knobX - padX;
    if (playedSpan > 0.5) {
      ctx.beginPath();
      ctx.strokeStyle = active;
      if (amp < 0.04) {
        ctx.moveTo(padX, centerY);
        ctx.lineTo(knobX, centerY);
      } else {
        const samples = Math.max(2, Math.ceil(playedSpan));
        const freq = (Math.PI * 2) / Math.max(6, wl);
        for (let i = 0; i <= samples; i++) {
          const dist = (i / samples) * playedSpan;
          const x = padX + dist;
          const startFade = smoothstep(0, 12, dist);
          const endFade = smoothstep(0, 14, playedSpan - dist);
          const y = centerY + Math.sin(dist * freq - phase) * amp * startFade * endFade;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }

    // 3. Center-aligned thumb knob with crisp subtle shadow
    const r = knobR.get();
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = active;
    ctx.beginPath();
    ctx.arc(knobX, centerY, Math.max(2, r), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  useEffect(() => {
    readCssColors();
    syncCanvasSize();
    drawFrame();

    const wrap = containerRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => {
      syncCanvasSize();
      readCssColors();
      drawFrame();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [defaultWidth, cy]);

  useEffect(() => {
    readCssColors();
    drawFrame();
  }, [currentTime, duration, isPlaying, amplitude]);

  useAnimationFrame((_, delta) => {
    const { isPlaying: playingProp, amplitude: targetMaxAmp, getLiveProgress: liveFn } = propsRef.current;
    const live = typeof liveFn === 'function' ? liveFn() : null;
    const playing = live ? live.isPlaying : playingProp;

    const dt = Math.min(delta, 50) / 1000;
    const targetAmp = playing && !seekingRef.current ? targetMaxAmp : 0;
    ampRef.current += (targetAmp - ampRef.current) * Math.min(1, dt * 8.5);

    if (playing && !seekingRef.current) {
      phaseRef.current = (phaseRef.current + dt * 3.4) % (Math.PI * 2);
    }

    // Re-sample CSS colors periodically in case theme/fullscreen class changed
    frameCountRef.current = (frameCountRef.current + 1) % 30;
    if (frameCountRef.current === 0) {
      readCssColors();
    }

    drawFrame();
  });

  const emitSeek = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const padX = Math.ceil(propsRef.current.knobRadius + 2.5);
    const trackLen = Math.max(1, rect.width - padX * 2);
    const x = Math.max(0, Math.min(trackLen, clientX - rect.left - padX));
    const ratio = x / trackLen;
    const dur = propsRef.current.duration || 0;
    const targetTime = ratio * dur;
    seekTimeRef.current = targetTime;
    drawFrame();
    if (typeof onSeek === 'function') onSeek(targetTime);
  };

  const handlePointerDown = (e) => {
    if (!interactive || e.button !== 0) return;
    e.stopPropagation();
    const target = e.currentTarget;
    seekingRef.current = true;
    setDragging(true);
    try { target.setPointerCapture(e.pointerId); } catch {}
    emitSeek(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!interactive || !seekingRef.current) return;
    emitSeek(e.clientX);
  };

  const handlePointerEnd = (e) => {
    if (!interactive || !seekingRef.current) return;
    emitSeek(e.clientX);
    seekingRef.current = false;
    setDragging(false);
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
  };

  void svgId;
  void playedId;
  void unplayedId;
  void knobId;

  return (
    <div
      id={containerId || id}
      ref={containerRef}
      className={containerClassName}
      onMouseEnter={interactive ? () => setHovered(true) : undefined}
      onMouseLeave={interactive ? () => setHovered(false) : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <canvas
        ref={canvasRef}
        className={svgClassName}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
