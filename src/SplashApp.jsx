// src/SplashApp.jsx
// Modernized React + Framer Motion Desktop Splash Screen.
// Driven by Electron splashBridge IPC (with clean standalone preview fallback).
import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check, CheckCircle2, Cpu, Database, Disc3, Loader2, Sparkles } from 'lucide-react';

const WAVE_BARS = [
  { min: 0.28, max: 0.72, delay: 0.0 },
  { min: 0.42, max: 0.94, delay: 0.12 },
  { min: 0.3, max: 0.65, delay: 0.24 },
  { min: 0.5, max: 1.0, delay: 0.08 },
  { min: 0.35, max: 0.86, delay: 0.32 },
  { min: 0.45, max: 0.92, delay: 0.18 },
  { min: 0.26, max: 0.68, delay: 0.4 },
  { min: 0.4, max: 0.88, delay: 0.22 },
  { min: 0.3, max: 0.74, delay: 0.1 },
];

const BOOT_STEPS = [
  { id: 'env', label: 'Core Engine', minPct: 0, donePct: 40, Icon: Cpu },
  { id: 'yt', label: 'Audio & Tools', minPct: 40, donePct: 82, Icon: Disc3 },
  { id: 'db', label: 'Library & IPC', minPct: 82, donePct: 100, Icon: Database },
];

const MICRO_TIPS = [
  'Server runs locally in background for instant opens',
  '8D spatial audio, vocals & stems run 100% offline',
  'Lossless local tracks & YouTube discovery ready',
];

export default function SplashApp() {
  const [pct, setPct] = useState(12);
  const [statusText, setStatusText] = useState('Initializing desktop environment…');
  const [isReady, setIsReady] = useState(false);
  const [versionLabel, setVersionLabel] = useState('Desktop');
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const bridge = window.splashBridge;
    if (bridge?.getVersion) {
      bridge.getVersion()
        .then((ver) => {
          if (ver) setVersionLabel(`Desktop v${String(ver).replace(/^v/, '')}`);
        })
        .catch(() => {});
    }

    if (bridge) {
      bridge.onStatus?.((data) => {
        if (!data) return;
        if (typeof data.pct === 'number') {
          setPct((prev) => Math.min(100, Math.max(prev, data.pct)));
        }
        if (data.text) {
          setStatusText(data.text);
        }
      });
      bridge.onReady?.(() => {
        setIsReady(true);
        setPct(100);
        setStatusText('Server ready! Launching Baladio…');
      });
      return undefined;
    }

    // Standalone browser preview fallback when opened outside Electron
    const timers = [
      { p: 32, t: 'Warming up Express & SQLite engine…', ms: 400 },
      { p: 58, t: 'Verifying audio encoders & yt-dlp…', ms: 1050 },
      { p: 86, t: 'Initializing local database & schema…', ms: 1850 },
      { p: 100, t: 'Server ready! Launching Baladio…', ms: 2650, ready: true },
    ].map((step) =>
      setTimeout(() => {
        setPct((prev) => Math.max(prev, step.p));
        setStatusText(step.t);
        if (step.ready) setIsReady(true);
      }, step.ms)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setTipIdx((prev) => (prev + 1) % MICRO_TIPS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const roundedPct = Math.round(pct);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="splash-shell"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Ambient drifting aurora orbs */}
        <motion.div
          className="splash-aurora splash-aurora-1"
          animate={{ x: [0, 14, -8, 0], y: [0, 10, -6, 0], opacity: [0.65, 0.9, 0.7, 0.65] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="splash-aurora splash-aurora-2"
          animate={{ x: [0, -14, 8, 0], y: [0, -10, 6, 0], opacity: [0.6, 0.85, 0.65, 0.6] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Brand Header */}
        <div className="splash-header">
          <div className="splash-emblem">
            <motion.div
              className="splash-emblem-ring"
              animate={
                isReady
                  ? { scale: [1, 1.1, 1], opacity: [0.85, 0.25, 0.85], borderColor: 'rgba(216, 180, 254, 0.72)' }
                  : { scale: [0.98, 1.07, 0.98], opacity: [0.65, 0.16, 0.65] }
              }
              transition={{ duration: isReady ? 1.5 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.img
              src="../assets/logo.png"
              alt="Baladio"
              className="splash-logo"
              animate={{ rotate: 360 }}
              transition={{ duration: isReady ? 6 : 12, repeat: Infinity, ease: 'linear' }}
            />
          </div>

          <div className="splash-brand">
            <div className="splash-brand-row">
              <h1 className="splash-title">Baladio</h1>
              <span className={`splash-pill${isReady ? ' is-ready' : ''}`}>
                {isReady ? (
                  <CheckCircle2 size={12} strokeWidth={2.4} />
                ) : (
                  <motion.span
                    className="splash-pill-dot"
                    animate={{ opacity: [1, 0.35, 1], scale: [1, 0.8, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <span>{isReady ? 'Ready' : 'Starting Core'}</span>
              </span>
            </div>
            <p className="splash-tagline">Self-Hosted Local &amp; 8D Spatial Audio Studio</p>
          </div>
        </div>

        {/* Boot Stage Deck & Equalizer */}
        <div className="splash-deck">
          <div className="splash-wave-row">
            <div className="splash-wave-bars" aria-hidden="true">
              {WAVE_BARS.map((bar, i) => (
                <motion.span
                  key={i}
                  className={`splash-wave-bar${isReady ? ' is-ready' : ''}`}
                  animate={
                    isReady
                      ? { scaleY: [0.42, 0.72, 0.42], opacity: 0.95 }
                      : { scaleY: [bar.min, bar.max, bar.min * 1.15, bar.min], opacity: [0.55, 0.96, 0.7, 0.55] }
                  }
                  transition={{
                    duration: isReady ? 1.2 : 1.05,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: bar.delay,
                  }}
                />
              ))}
            </div>
            <span className="splash-stage-label">{statusText}</span>
          </div>

          <div className="splash-steps">
            {BOOT_STEPS.map((step) => {
              const done = isReady || pct >= step.donePct;
              const active = !done && pct >= step.minPct;
              const StepIcon = step.Icon;
              return (
                <div
                  key={step.id}
                  className={`splash-step-chip${done ? ' is-done' : active ? ' is-active' : ''}`}
                >
                  {done ? (
                    <Check size={12} strokeWidth={2.6} style={{ flexShrink: 0 }} />
                  ) : active ? (
                    <motion.span
                      style={{ display: 'inline-flex', flexShrink: 0 }}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Loader2 size={12} strokeWidth={2.4} />
                    </motion.span>
                  ) : (
                    <StepIcon size={12} strokeWidth={2} style={{ flexShrink: 0, opacity: 0.65 }} />
                  )}
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Linear Spring Progress */}
        <div className="splash-progress-wrap">
          <div className="splash-progress-meta">
            <span className={`splash-status-msg${isReady ? ' is-ready' : ''}`}>{statusText}</span>
            <span className={`splash-percent${isReady ? ' is-ready' : ''}`}>{roundedPct}%</span>
          </div>
          <div className="splash-track">
            <motion.div
              className={`splash-fill${isReady ? ' is-ready' : ''}`}
              initial={{ width: '12%' }}
              animate={{ width: `${Math.max(8, Math.min(100, pct))}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            >
              <motion.div
                className="splash-shimmer"
                animate={{ x: ['-120%', '220%'] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <div className="splash-footer">
          <div className="splash-tip">
            <Sparkles size={11} strokeWidth={2.2} style={{ color: 'var(--sp-primary)', flexShrink: 0 }} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={tipIdx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {MICRO_TIPS[tipIdx]}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="splash-version">{versionLabel}</span>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
