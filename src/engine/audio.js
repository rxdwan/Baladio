/**
 * src/engine/audio.js
 *
 * Baladio Audio Engine Singleton
 * ─────────────────────────────────────────────────────────────────
 * This module owns ALL Web Audio API objects. It must NEVER be
 * re-imported from scratch or re-instantiated — the same module
 * instance lives for the entire app lifetime.
 *
 * React components NEVER store audio nodes in state. They call
 * the functions exported here, and read state via the Zustand
 * stores that this module writes into.
 * ─────────────────────────────────────────────────────────────────
 */

// ─── Effect Config ────────────────────────────────────────────────────────────
export const EffectConfig = {
  reverb: {
    duration: 3.0,
    decay: 2.8,
    wetGain: 0.85,
    dryGain: 0.45,
    damping: 0.72,
    preDelay: 0.035,
    mode: 'plate',
  },
  eightD: {
    speed: 0.8,
    sideSpeed: -0.6,
  },
  eq: {
    bass: 0,
    treble: 0,
  },
};

// ─── Singleton Audio Nodes ────────────────────────────────────────────────────
// These are module-level variables — they persist for the app's lifetime.
// NEVER assign these to React state.

export let audioCtx = null;
export let analyser = null;
export let source = null;
export let normalizationGain = null;
export let masterVolumeGain = null;
export let compressor = null;

// 8D nodes
export let hrtfPanner = null;
export let preGain = null;
export let postGain = null;
export let roomConvolver = null;
export let dryGain = null;
export let wetGain = null;
export let depthFilter = null;

// Mid/Side Split nodes
export let msSplitter = null;
export let midGainL = null;
export let midGainR = null;
export let sideGainL = null;
export let sideGainRinv = null;
export let midBus = null;
export let sideBus = null;
export let hrtfPannerSide = null;
export let postGainSide = null;

// Reverb nodes
export let reverbConvolver = null;
export let reverbDry = null;
export let reverbWet = null;
export let reverbOutput = null;
export let bassFilter = null;
export let trebleFilter = null;
export let reverbPreDelay = null;
export let earlyReflConvolver = null;
export let earlyReflGain = null;
export let reverbAirAbsorb = null;
export let reverbSplitter = null;
export let reverbStereoL = null;
export let reverbStereoR = null;
export let reverbMerger = null;

// Stem separation nodes
export let stemInstrumentsEl = null;
export let stemInstrumentsSource = null;

// ─── Engine State ─────────────────────────────────────────────────────────────
export let isAudioInitialized = false;
export let is8DActive = false;
export let reverbActive = false;
export let is8DSplitActive = false;

// 8D rotation state
let _8dRafId = null;
let _8dAngle = 0;
let _8dSideAngle = 0;
let _8dLastTime = null;
let _8dStartCtxTime = 0;
let _8dStartAngle = 0;
let _8dStartSideAngle = 0;

// Stem state
export let _stemsLoaded = false;
export let _stemsSongId = null;
let _stemPollTimer = null;
let _demucsAvailable = null;
let _originalSongSrc = null;
let _stemSyncBound = false;

// Volume
const MAX_GAIN = 2.0;

// ─── DOM refs (set lazily) ────────────────────────────────────────────────────
let _audioElement = null;

export function getAudioElement() {
  if (!_audioElement) {
    _audioElement = document.getElementById('audio-element');
  }
  return _audioElement;
}

// Allow React to inject the audio element ref during mount
export function setAudioElement(el) {
  _audioElement = el;
}

// ─── Setters for mutable state (lets React read them reactively via stores) ──
// These are plain setters — not React setState. They exist so engine functions
// can mutate engine state and callers can observe via the Zustand store.
export function setIs8DActive(v) { is8DActive = v; }
export function setReverbActive(v) { reverbActive = v; }
export function setIs8DSplitActive(v) { is8DSplitActive = v; }

// ─── Volume ───────────────────────────────────────────────────────────────────
export function applyVolume(sliderVal) {
  const gain = (sliderVal / 2.0) * MAX_GAIN;
  const audioEl = getAudioElement();
  if (isAudioInitialized && masterVolumeGain) {
    masterVolumeGain.gain.value = gain;
  } else if (audioEl) {
    audioEl.volume = Math.min(sliderVal, 1);
  }
}

// ─── Impulse Response Builders ────────────────────────────────────────────────
export function buildImpulseResponse(ctx, duration, decay, reverse, damping = 0.6) {
  const rate = ctx.sampleRate;
  const length = rate * duration;
  const impulse = ctx.createBuffer(2, length, rate);
  const alpha = Math.max(0, Math.min(0.99, damping));

  for (let ch = 0; ch < 2; ch++) {
    const buf = impulse.getChannelData(ch);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const n = reverse ? length - i : i;
      const noise = Math.random() * 2 - 1;
      const filtered = lastOut * alpha + noise * (1 - alpha);
      lastOut = filtered;
      const env = Math.exp((-decay * (n / length)) * 5.5);
      buf[i] = filtered * env;
    }
  }
  return impulse;
}

function buildEarlyReflectionsIR(ctx) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * 0.15);
  const ir = ctx.createBuffer(2, length, rate);
  const reflections = [
    { tL: 0.012, tR: 0.013, g: 0.45 },
    { tL: 0.024, tR: 0.022, g: 0.32 },
    { tL: 0.040, tR: 0.043, g: 0.22 },
    { tL: 0.058, tR: 0.055, g: 0.14 },
    { tL: 0.078, tR: 0.082, g: 0.09 },
    { tL: 0.100, tR: 0.097, g: 0.05 },
    { tL: 0.125, tR: 0.128, g: 0.03 },
  ];
  const bufL = ir.getChannelData(0);
  const bufR = ir.getChannelData(1);
  const spread = Math.floor(rate * 0.001);

  for (const ref of reflections) {
    const cL = Math.floor(ref.tL * rate);
    const cR = Math.floor(ref.tR * rate);
    for (let k = -spread; k <= spread; k++) {
      const env = Math.exp(-(k * k) / (spread * spread * 0.5));
      if (cL + k >= 0 && cL + k < length) bufL[cL + k] += ref.g * env;
      if (cR + k >= 0 && cR + k < length) bufR[cR + k] += ref.g * env;
    }
  }
  return ir;
}

// ─── initWebAudio ─────────────────────────────────────────────────────────────
export function initWebAudio() {
  if (isAudioInitialized) return;
  const audioEl = getAudioElement();
  if (!audioEl) { console.error('[Audio] No audio element found'); return; }

  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  source = audioCtx.createMediaElementSource(audioEl);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.72;

  normalizationGain = audioCtx.createGain();
  normalizationGain.gain.value = 1.0;

  masterVolumeGain = audioCtx.createGain();
  masterVolumeGain.gain.value = 1.0;

  compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.value = -3.0;
  compressor.knee.value = 0.0;
  compressor.ratio.value = 20.0;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.050;

  reverbConvolver = audioCtx.createConvolver();
  reverbConvolver.buffer = buildImpulseResponse(
    audioCtx,
    EffectConfig.reverb.duration,
    EffectConfig.reverb.decay,
    false,
    EffectConfig.reverb.damping,
  );

  reverbPreDelay = audioCtx.createDelay(0.5);
  reverbPreDelay.delayTime.value = EffectConfig.reverb.preDelay;

  earlyReflConvolver = audioCtx.createConvolver();
  earlyReflConvolver.buffer = buildEarlyReflectionsIR(audioCtx);
  earlyReflGain = audioCtx.createGain();
  earlyReflGain.gain.value = 0;

  reverbAirAbsorb = audioCtx.createBiquadFilter();
  reverbAirAbsorb.type = 'highshelf';
  reverbAirAbsorb.frequency.value = 4000;
  reverbAirAbsorb.gain.value = -6;

  reverbSplitter = audioCtx.createChannelSplitter(2);
  reverbStereoL = audioCtx.createDelay(0.1); reverbStereoL.delayTime.value = 0.008;
  reverbStereoR = audioCtx.createDelay(0.1); reverbStereoR.delayTime.value = 0.023;
  reverbMerger = audioCtx.createChannelMerger(2);

  reverbDry = audioCtx.createGain(); reverbDry.gain.value = 1;
  reverbWet = audioCtx.createGain(); reverbWet.gain.value = 0;

  // Mid/Side Split
  msSplitter = audioCtx.createChannelSplitter(2);
  midGainL = audioCtx.createGain();    midGainL.gain.value = 0.5;
  midGainR = audioCtx.createGain();    midGainR.gain.value = 0.5;
  sideGainL = audioCtx.createGain();   sideGainL.gain.value = 0.5;
  sideGainRinv = audioCtx.createGain(); sideGainRinv.gain.value = -0.5;
  midBus = audioCtx.createGain();      midBus.gain.value = 1.4;
  sideBus = audioCtx.createGain();     sideBus.gain.value = 1.8;

  hrtfPannerSide = audioCtx.createPanner();
  hrtfPannerSide.panningModel = 'HRTF';
  hrtfPannerSide.distanceModel = 'inverse';
  hrtfPannerSide.refDistance = 1;
  hrtfPannerSide.rolloffFactor = 0.8;
  hrtfPannerSide.coneInnerAngle = 360;
  hrtfPannerSide.coneOuterAngle = 0;
  hrtfPannerSide.coneOuterGain = 0;
  hrtfPannerSide.positionX.value = 0;
  hrtfPannerSide.positionY.value = 0;
  hrtfPannerSide.positionZ.value = 1;
  postGainSide = audioCtx.createGain(); postGainSide.gain.value = 1;

  preGain = audioCtx.createGain();  preGain.gain.value = 1;
  postGain = audioCtx.createGain(); postGain.gain.value = 1;

  hrtfPanner = audioCtx.createPanner();
  hrtfPanner.panningModel = 'HRTF';
  hrtfPanner.distanceModel = 'inverse';
  hrtfPanner.refDistance = 1;
  hrtfPanner.maxDistance = 10000;
  hrtfPanner.rolloffFactor = 0.8;
  hrtfPanner.coneInnerAngle = 360;
  hrtfPanner.coneOuterAngle = 0;
  hrtfPanner.coneOuterGain = 0;
  hrtfPanner.positionX.value = 0;
  hrtfPanner.positionY.value = 0;
  hrtfPanner.positionZ.value = -1;

  roomConvolver = audioCtx.createConvolver();
  roomConvolver.buffer = buildImpulseResponse(audioCtx, 0.6, 2.0, false, EffectConfig.reverb.damping);
  dryGain = audioCtx.createGain(); dryGain.gain.value = 0.7;
  wetGain = audioCtx.createGain(); wetGain.gain.value = 0.3;

  depthFilter = audioCtx.createBiquadFilter();
  depthFilter.type = 'lowpass';
  depthFilter.frequency.value = 20000;
  depthFilter.Q.value = 0.5;

  reverbOutput = audioCtx.createGain(); reverbOutput.gain.value = 1;

  bassFilter = audioCtx.createBiquadFilter();
  bassFilter.type = 'lowshelf';
  bassFilter.frequency.value = 150;
  bassFilter.gain.value = EffectConfig.eq.bass;

  trebleFilter = audioCtx.createBiquadFilter();
  trebleFilter.type = 'highshelf';
  trebleFilter.frequency.value = 4000;
  trebleFilter.gain.value = EffectConfig.eq.treble;

  isAudioInitialized = true;
  updateAudioRouting();

  const volSlider = document.getElementById('volume-slider');
  if (volSlider) applyVolume(parseFloat(volSlider.value));

  audioCtx.resume().catch(() => {});
}

// ─── updateAudioRouting ───────────────────────────────────────────────────────
export function updateAudioRouting() {
  if (!isAudioInitialized) return;

  [
    source, stemInstrumentsSource, preGain, depthFilter, dryGain, wetGain,
    roomConvolver, hrtfPanner, postGain, hrtfPannerSide, postGainSide,
    msSplitter, midBus, sideBus, midGainL, midGainR, sideGainL, sideGainRinv,
    reverbConvolver, reverbPreDelay, reverbDry, reverbWet, reverbSplitter,
    earlyReflConvolver, earlyReflGain, reverbAirAbsorb,
    reverbStereoL, reverbStereoR, reverbMerger,
    reverbOutput, bassFilter, trebleFilter, analyser,
  ].forEach((n) => { try { n && n.disconnect(); } catch (e) {} });

  const t = audioCtx.currentTime;
  const active = reverbActive;

  // == Reverb Stage ==========================================================
  source.connect(reverbDry);
  reverbDry.gain.linearRampToValueAtTime(active ? EffectConfig.reverb.dryGain : 1, t + 0.05);

  if (active) {
    source.connect(reverbPreDelay);
    reverbPreDelay.delayTime.setValueAtTime(EffectConfig.reverb.preDelay, t);
    reverbPreDelay.connect(reverbConvolver);
    reverbConvolver.connect(reverbAirAbsorb);
    reverbAirAbsorb.connect(reverbWet);
    reverbWet.gain.setValueAtTime(0, t);
    reverbWet.gain.linearRampToValueAtTime(EffectConfig.reverb.wetGain, t + 0.1);

    source.connect(earlyReflConvolver);
    earlyReflConvolver.connect(earlyReflGain);
    earlyReflGain.gain.setValueAtTime(0, t);
    earlyReflGain.gain.linearRampToValueAtTime(EffectConfig.reverb.wetGain * 0.9, t + 0.1);
    earlyReflGain.connect(reverbOutput);

    reverbWet.connect(reverbSplitter);
    reverbSplitter.connect(reverbStereoL, 0);
    reverbSplitter.connect(reverbStereoR, 1);
    reverbStereoL.connect(reverbMerger, 0, 0);
    reverbStereoR.connect(reverbMerger, 0, 1);
    reverbMerger.connect(reverbOutput);
  } else {
    reverbWet.gain.linearRampToValueAtTime(0, t + 0.05);
    earlyReflGain && earlyReflGain.gain.linearRampToValueAtTime(0, t + 0.05);
  }

  reverbDry.connect(reverbOutput);

  // == EQ Stage ==============================================================
  reverbOutput.connect(bassFilter);
  bassFilter.connect(trebleFilter);

  // == 8D Stage ==============================================================
  if (is8DActive) {
    if (is8DSplitActive) {
      if (_stemsLoaded && stemInstrumentsSource) {
        // AI Dual-Source Mode
        trebleFilter.connect(preGain);
        preGain.connect(depthFilter);
        depthFilter.connect(dryGain);
        depthFilter.connect(roomConvolver);
        roomConvolver.connect(wetGain);
        dryGain.connect(hrtfPanner);
        wetGain.connect(hrtfPanner);
        hrtfPanner.connect(postGain);
        postGain.connect(analyser);

        stemInstrumentsSource.connect(hrtfPannerSide);
        hrtfPannerSide.connect(postGainSide);
        postGainSide.connect(analyser);
      } else {
        // M/S Fallback Mode
        trebleFilter.connect(msSplitter);
        msSplitter.connect(midGainL, 0);
        msSplitter.connect(midGainR, 1);
        midGainL.connect(midBus);
        midGainR.connect(midBus);
        msSplitter.connect(sideGainL, 0);
        msSplitter.connect(sideGainRinv, 1);
        sideGainL.connect(sideBus);
        sideGainRinv.connect(sideBus);
        midBus.connect(preGain);
        preGain.connect(depthFilter);
        depthFilter.connect(dryGain);
        depthFilter.connect(roomConvolver);
        roomConvolver.connect(wetGain);
        dryGain.connect(hrtfPanner);
        wetGain.connect(hrtfPanner);
        hrtfPanner.connect(postGain);
        postGain.connect(analyser);
        sideBus.connect(hrtfPannerSide);
        hrtfPannerSide.connect(postGainSide);
        postGainSide.connect(analyser);
      }
    } else {
      // Normal 8D
      trebleFilter.connect(preGain);
      preGain.connect(depthFilter);
      depthFilter.connect(dryGain);
      depthFilter.connect(roomConvolver);
      roomConvolver.connect(wetGain);
      dryGain.connect(hrtfPanner);
      wetGain.connect(hrtfPanner);
      hrtfPanner.connect(postGain);
      postGain.connect(analyser);
    }

    if (_8dRafId === null) {
      _8dAngle = 0;
      _8dSideAngle = Math.PI;
      start8DLoop();
    }
  } else {
    stop8DLoop();
    trebleFilter.connect(analyser);
  }

  analyser.connect(normalizationGain);
  normalizationGain.connect(masterVolumeGain);
  masterVolumeGain.connect(compressor);
  compressor.connect(audioCtx.destination);
}

// ─── 8D Loop ─────────────────────────────────────────────────────────────────
export function start8DLoop() {
  _8dStartCtxTime = audioCtx ? audioCtx.currentTime : 0;
  _8dStartAngle = _8dAngle;
  _8dStartSideAngle = _8dSideAngle;
  _8dLastTime = null;

  function loop(ts) {
    if (!is8DActive) return;
    if (_8dLastTime !== null) {
      const dt = (ts - _8dLastTime) / 1000;
      _8dAngle += EffectConfig.eightD.speed * dt;
      _8dSideAngle += EffectConfig.eightD.sideSpeed * dt;
    }
    _8dLastTime = ts;
    _apply8DPosition(_8dAngle, audioCtx.currentTime);
    _8dRafId = requestAnimationFrame(loop);
  }
  _8dRafId = requestAnimationFrame(loop);
}

export function stop8DLoop() {
  if (_8dRafId !== null) { cancelAnimationFrame(_8dRafId); _8dRafId = null; }
  _8dLastTime = null;
}

function _apply8DPosition(angle, t) {
  const x = Math.sin(angle);
  const z = -Math.cos(angle);
  const y = Math.sin(angle * 0.3) * 0.15;
  hrtfPanner.positionX.setTargetAtTime(x, t, 0.02);
  hrtfPanner.positionY.setTargetAtTime(y, t, 0.02);
  hrtfPanner.positionZ.setTargetAtTime(z, t, 0.02);
  const behindness = (z + 1) / 2;
  depthFilter.frequency.setTargetAtTime(18000 - behindness * 12500, t, 0.08);
  postGain.gain.setTargetAtTime(1 - behindness * 0.08, t, 0.1);

  if (is8DSplitActive && hrtfPannerSide) {
    const sx = Math.sin(_8dSideAngle);
    const sz = -Math.cos(_8dSideAngle);
    const sy = Math.sin(_8dSideAngle * 0.3) * 0.15;
    hrtfPannerSide.positionX.setTargetAtTime(sx, t, 0.02);
    hrtfPannerSide.positionY.setTargetAtTime(sy, t, 0.02);
    hrtfPannerSide.positionZ.setTargetAtTime(sz, t, 0.02);
  }
}

export function preSchedule8D(seconds) {
  if (!audioCtx || !hrtfPanner || !is8DActive) return;
  const speed = EffectConfig.eightD.speed;
  const sideSpeed = EffectConfig.eightD.sideSpeed;
  const now = audioCtx.currentTime;
  const steps = seconds * 15;
  hrtfPanner.positionX.cancelScheduledValues(now);
  hrtfPanner.positionY.cancelScheduledValues(now);
  hrtfPanner.positionZ.cancelScheduledValues(now);
  depthFilter.frequency.cancelScheduledValues(now);
  postGain.gain.cancelScheduledValues(now);
  const scheduleSide = is8DSplitActive && hrtfPannerSide;
  if (scheduleSide) {
    hrtfPannerSide.positionX.cancelScheduledValues(now);
    hrtfPannerSide.positionY.cancelScheduledValues(now);
    hrtfPannerSide.positionZ.cancelScheduledValues(now);
  }
  for (let i = 0; i <= steps; i++) {
    const dt = i / 15;
    const t = now + dt;
    const angle = _8dAngle + dt * speed;
    const x = Math.sin(angle);
    const z = -Math.cos(angle);
    const y = Math.sin(angle * 0.3) * 0.15;
    const beh = (z + 1) / 2;
    hrtfPanner.positionX.linearRampToValueAtTime(x, t);
    hrtfPanner.positionY.linearRampToValueAtTime(y, t);
    hrtfPanner.positionZ.linearRampToValueAtTime(z, t);
    depthFilter.frequency.linearRampToValueAtTime(18000 - beh * 12500, t);
    postGain.gain.linearRampToValueAtTime(1 - beh * 0.08, t);
    if (scheduleSide) {
      const sAngle = _8dSideAngle + dt * sideSpeed;
      hrtfPannerSide.positionX.linearRampToValueAtTime(Math.sin(sAngle), t);
      hrtfPannerSide.positionY.linearRampToValueAtTime(Math.sin(sAngle * 0.3) * 0.15, t);
      hrtfPannerSide.positionZ.linearRampToValueAtTime(-Math.cos(sAngle), t);
    }
  }
  _8dAngle += seconds * speed;
  _8dSideAngle += seconds * sideSpeed;
}

export function resync8DAngles() {
  if (!audioCtx) return;
  const elapsed = audioCtx.currentTime - _8dStartCtxTime;
  _8dAngle = _8dStartAngle + elapsed * EffectConfig.eightD.speed;
  _8dSideAngle = _8dStartSideAngle + elapsed * EffectConfig.eightD.sideSpeed;
  const now = audioCtx.currentTime;
  hrtfPanner.positionX.cancelScheduledValues(now);
  hrtfPanner.positionY.cancelScheduledValues(now);
  hrtfPanner.positionZ.cancelScheduledValues(now);
  depthFilter.frequency.cancelScheduledValues(now);
  postGain.gain.cancelScheduledValues(now);
  if (hrtfPannerSide) {
    hrtfPannerSide.positionX.cancelScheduledValues(now);
    hrtfPannerSide.positionY.cancelScheduledValues(now);
    hrtfPannerSide.positionZ.cancelScheduledValues(now);
  }
  start8DLoop();
}

// ─── Stem Separation ─────────────────────────────────────────────────────────
async function _checkDemucsAvailability() {
  if (_demucsAvailable !== null) return _demucsAvailable;
  try {
    const resp = await fetch('/api/stems/availability');
    const data = await resp.json();
    _demucsAvailable = data.available === true;
  } catch {
    _demucsAvailable = false;
  }
  return _demucsAvailable;
}

function _ensureStemElements() {
  if (stemInstrumentsEl) return;
  stemInstrumentsEl = document.getElementById('stem-instruments-element');
  if (!stemInstrumentsEl) {
    stemInstrumentsEl = document.createElement('audio');
    stemInstrumentsEl.crossOrigin = 'anonymous';
    stemInstrumentsEl.preload = 'auto';
    stemInstrumentsEl.style.display = 'none';
    document.body.appendChild(stemInstrumentsEl);
  }
  if (!stemInstrumentsSource && audioCtx) {
    stemInstrumentsSource = audioCtx.createMediaElementSource(stemInstrumentsEl);
  }
}

function _bindStemSync() {
  if (_stemSyncBound) return;
  _stemSyncBound = true;
  const audioEl = getAudioElement();

  audioEl.addEventListener('play', () => {
    if (_stemsLoaded && stemInstrumentsEl && stemInstrumentsEl.src) {
      stemInstrumentsEl.currentTime = audioEl.currentTime;
      stemInstrumentsEl.play().catch(() => {});
    }
  });
  audioEl.addEventListener('pause', () => {
    if (_stemsLoaded && stemInstrumentsEl) stemInstrumentsEl.pause();
  });
  audioEl.addEventListener('seeked', () => {
    if (_stemsLoaded && stemInstrumentsEl && stemInstrumentsEl.src) {
      stemInstrumentsEl.currentTime = audioEl.currentTime;
    }
  });
  audioEl.addEventListener('ratechange', () => {
    if (_stemsLoaded && stemInstrumentsEl) {
      stemInstrumentsEl.playbackRate = audioEl.playbackRate;
    }
  });
}

export function _stopStemPolling() {
  if (_stemPollTimer) { clearTimeout(_stemPollTimer); _stemPollTimer = null; }
}

export function _unloadStems() {
  const audioEl = getAudioElement();
  const wasPlaying = !audioEl.paused;
  const currentPos = audioEl.currentTime;
  const currentRate = audioEl.playbackRate;

  _stemsLoaded = false;
  _stemsSongId = null;
  _stopStemPolling();

  if (stemInstrumentsEl) {
    stemInstrumentsEl.pause();
    stemInstrumentsEl.removeAttribute('src');
    stemInstrumentsEl.load();
  }

  if (_originalSongSrc && audioEl.src !== _originalSongSrc) {
    audioEl.src = _originalSongSrc;
    audioEl.playbackRate = currentRate;
    audioEl.addEventListener('loadedmetadata', function handler() {
      audioEl.removeEventListener('loadedmetadata', handler);
      audioEl.currentTime = Math.min(currentPos, audioEl.duration || currentPos);
      if (wasPlaying) audioEl.play().catch(() => {});
    }, { once: true });
  }
  _originalSongSrc = null;
}

export async function _loadStems(songId) {
  if (!isAudioInitialized || !audioCtx) initWebAudio();
  if (!audioCtx) return;

  _ensureStemElements();
  _bindStemSync();

  const audioEl = getAudioElement();
  const wasPlaying = !audioEl.paused;
  const currentPos = audioEl.currentTime;
  const currentRate = audioEl.playbackRate;

  if (!_originalSongSrc) _originalSongSrc = audioEl.src;

  const vocalsUrl = `/stream/stems/${songId}/vocals`;
  const instrumentsUrl = `/stream/stems/${songId}/instruments`;

  const waitForMeta = (el) => new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { cleanup(); reject(new Error('Stem metadata timeout')); }, 12000);
    const onLoaded = () => { cleanup(); resolve(); };
    const onErr = () => { cleanup(); reject(new Error('Failed to load stem stream')); };
    const cleanup = () => {
      clearTimeout(timeout);
      el.removeEventListener('loadedmetadata', onLoaded);
      el.removeEventListener('error', onErr);
    };
    el.addEventListener('loadedmetadata', onLoaded);
    el.addEventListener('error', onErr);
  });

  const vocalsReady = waitForMeta(audioEl);
  const instrumentsReady = waitForMeta(stemInstrumentsEl);

  audioEl.src = vocalsUrl;
  audioEl.playbackRate = currentRate;
  stemInstrumentsEl.src = instrumentsUrl;
  stemInstrumentsEl.playbackRate = currentRate;

  try {
    await Promise.all([vocalsReady, instrumentsReady]);
  } catch (e) {
    console.error('[Stems] Stream load failed, restoring original source:', e);
    _unloadStems();
    return;
  }

  if (!is8DSplitActive) { _unloadStems(); return; }

  audioEl.currentTime = Math.min(currentPos, audioEl.duration || currentPos);
  stemInstrumentsEl.currentTime = audioEl.currentTime;

  _stemsLoaded = true;
  _stemsSongId = songId;

  updateAudioRouting();

  if (wasPlaying) {
    audioEl.play().catch(() => {});
    stemInstrumentsEl.play().catch(() => {});
  }
  console.log(`[Stems] Dual-source stems loaded for ${songId}`);
}

function _startStemPolling(songId, getCurrentSong) {
  _stopStemPolling();
  let lastLoggedPct = -1;

  async function poll() {
    const currentSong = getCurrentSong ? getCurrentSong() : null;
    if (!is8DSplitActive || !currentSong || currentSong.id !== songId) {
      _stopStemPolling();
      return;
    }
    try {
      const resp = await fetch(`/api/stems/${songId}/status`);
      const data = await resp.json();
      if (data.status === 'ready') {
        _stopStemPolling();
        await _loadStems(songId);
        return;
      }
      if (data.status === 'processing' && typeof data.progress === 'number' && data.progress !== lastLoggedPct) {
        if (data.progress - lastLoggedPct >= 15 || lastLoggedPct < 0) {
          lastLoggedPct = data.progress;
          console.log(`[Stems] Separation progress: ${data.progress}%`);
        }
      }
      if (data.status === 'error') {
        _stopStemPolling();
        console.error('[Stems] Separation error:', data.error);
        return;
      }
    } catch (e) {
      console.warn('[Stems] Poll error:', e);
    }
    _stemPollTimer = setTimeout(poll, 3000);
  }
  _stemPollTimer = setTimeout(poll, 2000);
}

async function _triggerStemSeparation(songId, getCurrentSong) {
  try {
    const resp = await fetch(`/api/stems/${songId}`, { method: 'POST' });
    const data = await resp.json();
    if (data.status === 'ready') { await _loadStems(songId); return; }
    if (data.status === 'processing' || data.status === 'none') {
      _startStemPolling(songId, getCurrentSong);
    }
    if (data.error) console.error('[Stems] Error:', data.error);
  } catch (e) {
    console.warn('[Stems] Failed to trigger separation:', e);
  }
}

export async function onSplit8DActivated(getCurrentSong) {
  const currentSong = getCurrentSong ? getCurrentSong() : null;
  if (!currentSong) {
    if (isAudioInitialized) updateAudioRouting();
    return;
  }
  const songId = currentSong.id;
  try {
    const resp = await fetch(`/api/stems/${songId}/status`);
    const data = await resp.json();
    if (data.status === 'ready') { await _loadStems(songId); return; }
    if (data.status === 'processing') {
      if (isAudioInitialized) updateAudioRouting();
      _startStemPolling(songId, getCurrentSong);
      return;
    }
  } catch {}

  if (isAudioInitialized) updateAudioRouting();

  const available = await _checkDemucsAvailability();
  if (available) {
    await _triggerStemSeparation(songId, getCurrentSong);
  } else {
    console.log('[Stems] Demucs not available, using M/S fallback');
  }
}

export function onSongChangedStemReset(newSongId, getCurrentSong) {
  if (_stemsLoaded || _stemPollTimer) _unloadStems();
  _originalSongSrc = null;
  if (is8DSplitActive && is8DActive && newSongId) {
    setTimeout(() => onSplit8DActivated(getCurrentSong), 500);
  }
}

// ─── EQ & Effect Config Controls ─────────────────────────────────────────────
let _irRebuildTimer = null;

export function scheduleIRRebuild() {
  clearTimeout(_irRebuildTimer);
  _irRebuildTimer = setTimeout(() => {
    if (!reverbConvolver || !audioCtx) return;
    const t = audioCtx.currentTime;
    reverbWet.gain.linearRampToValueAtTime(0, t + 0.08);
    setTimeout(() => {
      if (!reverbConvolver || !audioCtx) return;
      reverbConvolver.buffer = buildImpulseResponse(
        audioCtx,
        EffectConfig.reverb.duration,
        EffectConfig.reverb.decay,
        false,
        EffectConfig.reverb.damping,
      );
      const now = audioCtx.currentTime;
      reverbWet.gain.setValueAtTime(0, now);
      reverbWet.gain.linearRampToValueAtTime(EffectConfig.reverb.wetGain, now + 0.12);
    }, 90);
  }, 120);
}

export function setEffectParam(key, val) {
  switch (key) {
    case 'eightDSpeed':
      EffectConfig.eightD.speed = val;
      break;
    case 'eightDSideSpeed':
      EffectConfig.eightD.sideSpeed = val;
      break;
    case 'reverbWet':
      EffectConfig.reverb.wetGain = val;
      if (reverbActive && reverbWet && audioCtx) {
        reverbWet.gain.linearRampToValueAtTime(val, audioCtx.currentTime + 0.06);
      }
      break;
    case 'reverbDry':
      EffectConfig.reverb.dryGain = val;
      if (reverbActive && reverbDry && audioCtx) {
        reverbDry.gain.linearRampToValueAtTime(val, audioCtx.currentTime + 0.06);
      }
      break;
    case 'reverbDur':
      EffectConfig.reverb.duration = val;
      if (reverbActive) scheduleIRRebuild();
      break;
    case 'reverbDamp':
      EffectConfig.reverb.damping = val;
      if (reverbActive) scheduleIRRebuild();
      break;
    case 'reverbMode':
      EffectConfig.reverb.mode = val;
      if (reverbActive && isAudioInitialized) updateAudioRouting();
      break;
    case 'bass':
      EffectConfig.eq.bass = val;
      if (bassFilter && audioCtx) bassFilter.gain.setTargetAtTime(val, audioCtx.currentTime, 0.05);
      break;
    case 'treble':
      EffectConfig.eq.treble = val;
      if (trebleFilter && audioCtx) trebleFilter.gain.setTargetAtTime(val, audioCtx.currentTime, 0.05);
      break;
    default:
      break;
  }
}

export function enable8D() {
  if (!isAudioInitialized) initWebAudio();
  updateAudioRouting();
}

export function disable8D() {
  if (!isAudioInitialized) return;
  updateAudioRouting();
}

export function enableReverb() {
  if (!isAudioInitialized) initWebAudio();
  updateAudioRouting();
}

export function disableReverb() {
  if (!isAudioInitialized) return;
  updateAudioRouting();
}

export function setNormalizationGain(val) {
  if (normalizationGain) normalizationGain.gain.value = val;
}

export function setNormalizationGainSmooth(val) {
  if (normalizationGain && audioCtx) {
    normalizationGain.gain.setTargetAtTime(val, audioCtx.currentTime || 0, 0.1);
  }
}

export function applyEQ(bass, treble) {
  EffectConfig.eq.bass = bass;
  EffectConfig.eq.treble = treble;
  if (bassFilter) bassFilter.gain.value = bass;
  if (trebleFilter) trebleFilter.gain.value = treble;
}

// ─── Visibility change handler (tab background 8D) ───────────────────────────
export function handleVisibilityChange() {
  if (!is8DActive || !isAudioInitialized) return;
  if (document.hidden) {
    stop8DLoop();
    preSchedule8D(90);
  } else {
    resync8DAngles();
  }
}
