// src/components/FullscreenPlayer.jsx
// Fullscreen Now Playing view & real-time karaoke/cinematic lyrics.
// Animations: Framer Motion (slide-up overlay, ambient aurora orbs, cover breathe,
// layout transitions, spring-scrolled lyrics, cinematic word pop).
// Sync: requestAnimationFrame reads audioElement.currentTime and only updates
// React state when activeLineIdx or activeWordIdx actually changes.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import { ChevronDown, ListMusic, Mic } from 'lucide-react';
import { EmojiText } from './AppleEmoji.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { useSettingsStore } from '../stores/useSettingsStore.js';
import { toTitleCase } from '../utils/format.js';
import FullscreenLavaBg from './FullscreenLavaBg.jsx';

function rgbToLightness(r, g, b) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  return (max + min) / 2;
}

function capSecondaryBrightness(secondary) {
  const [sr, sg, sb] = secondary.split(',').map(Number);
  const sl = rgbToLightness(sr, sg, sb);
  if (sl > 0.55 && sl > 0) {
    const factor = 0.55 / sl;
    return `${Math.floor(sr * factor)},${Math.floor(sg * factor)},${Math.floor(sb * factor)}`;
  }
  return secondary;
}

const FLOATIES = [
  { char: '♪', className: 'floaty f1 fullscreen', left: '8%', dur: 13, delay: 0, drift: 18, size: '1.7rem' },
  { char: '✦', className: 'floaty f2 fullscreen', left: '19%', dur: 16, delay: 2.2, drift: -16, size: '1.25rem' },
  { char: '♫', className: 'floaty f3 fullscreen', left: '31%', dur: 12, delay: 0.8, drift: 22, size: '1.6rem' },
  { char: '✦', className: 'floaty f4 fullscreen', left: '46%', dur: 15, delay: 3.5, drift: -18, size: '1.15rem' },
  { char: '♬', className: 'floaty f5 fullscreen', left: '58%', dur: 14, delay: 1.4, drift: 16, size: '1.75rem' },
  { char: '♩', className: 'floaty f6 fullscreen', left: '70%', dur: 17, delay: 4.2, drift: -20, size: '1.45rem' },
  { char: '✦', className: 'floaty f7 fullscreen', left: '82%', dur: 13.5, delay: 1.9, drift: 15, size: '1.2rem' },
  { char: '♪', className: 'floaty f8 fullscreen', left: '91%', dur: 15.5, delay: 3.0, drift: -18, size: '1.55rem' },
];

export default function FullscreenPlayer() {
  const fullscreenOpen = useUIStore((s) => s.fullscreenOpen);
  const setFullscreenOpen = useUIStore((s) => s.setFullscreenOpen);
  const auroraPalette = useUIStore((s) => s.auroraPalette);
  const lyricsVisible = useUIStore((s) => s.lyricsVisible);
  const setLyricsVisible = useUIStore((s) => s.setLyricsVisible);
  const lyricsPosition = useUIStore((s) => s.lyricsPosition);
  const setLyricsPosition = useUIStore((s) => s.setLyricsPosition);
  const lyricsMode = useUIStore((s) => s.lyricsMode);
  const lyricsData = useUIStore((s) => s.lyricsData);
  const addToast = useUIStore((s) => s.addToast);

  const currentSong = usePlayerStore((s) => s.currentSong);
  const coverBustMap = useLibraryStore((s) => s.coverBustMap);
  const defaultCoverVersion = useLibraryStore((s) => s.defaultCoverVersion);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);

  const [activeLineIdx, setActiveLineIdx] = useState(-1);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [isDraggingLyrics, setIsDraggingLyrics] = useState(false);
  const [dragHoverZone, setDragHoverZone] = useState(null); // 'top' | 'left' | null

  const preThemeRef = useRef(null);
  const fsLyricsRef = useRef(null);
  const lyricsInnerRef = useRef(null);
  const lineRefs = useRef([]);
  const activeLineRef = useRef(-1);
  const activeWordRef = useRef(-1);
  const scrollTargetRef = useRef(0);
  const lyricsY = useMotionValue(0);
  const touchSwipeRef = useRef({ startY: 0, startX: 0, tracking: false });

  void coverBustMap;
  void defaultCoverVersion;

  const hasLines = Boolean(lyricsData?.lines?.length > 0);
  const hasSyncedLines = Boolean(
    lyricsData?.synced || lyricsData?.lines?.some((l) => typeof l.time === 'number')
  );
  const isCinematic = Boolean(
    lyricsMode === 'cinematic' && hasSyncedLines && hasLines
  );
  const showLyricsPane = lyricsVisible && hasLines;

  const cinematicLineWords = useMemo(() => {
    if (!isCinematic || !lyricsData?.lines?.length) return [];
    const lines = lyricsData.lines;
    const audioEl = document.getElementById('audio-element');
    const trackDur = audioEl && !isNaN(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (currentSong?.duration || 0);

    return lines.map((line, i) => {
      if (line.words && line.words.length > 0) return line.words;
      if (typeof line.time !== 'number') return [];
      const tokens = (line.text || '').trim().split(/\s+/).filter(Boolean);
      if (!tokens.length) return [];

      let nextTime = null;
      for (let k = i + 1; k < lines.length; k++) {
        if (typeof lines[k].time === 'number' && lines[k].time > line.time) {
          nextTime = lines[k].time;
          break;
        }
      }

      let sentenceLifetime;
      if (nextTime !== null) {
        sentenceLifetime = nextTime - line.time;
      } else if (trackDur > line.time) {
        sentenceLifetime = Math.min(10, Math.max(1.2, trackDur - line.time));
      } else {
        sentenceLifetime = Math.max(1.2, tokens.length * 0.45);
      }

      const wordLifetime = sentenceLifetime / tokens.length;
      return tokens.map((token, wi) => ({
        time: line.time + wi * wordLifetime,
        text: token,
      }));
    });
  }, [isCinematic, lyricsData, currentSong?.duration]);

  const layoutClass = !showLyricsPane
    ? ''
    : isCinematic
      ? 'mode-cinematic'
      : `layout-${lyricsPosition}`;

  // Sync body.fullscreen-open, playerBar z-index, expand/compress icons, and forced dark theme
  useEffect(() => {
    const root = document.documentElement;
    const playerBar = document.getElementById('player-bar');
    const iconExpand = document.getElementById('icon-fs-expand');
    const iconCompress = document.getElementById('icon-fs-compress');

    root.classList.add('no-transitions');
    void root.offsetHeight;

    if (fullscreenOpen) {
      if (preThemeRef.current === null) {
        preThemeRef.current = root.getAttribute('data-theme');
      }
      if (preThemeRef.current === 'light') {
        root.setAttribute('data-theme', 'dark');
      }
      document.body.classList.add('fullscreen-open');
      if (playerBar) playerBar.style.zIndex = '2001';
      if (iconExpand) iconExpand.style.display = 'none';
      if (iconCompress) iconCompress.style.display = '';
    } else {
      if (preThemeRef.current === 'light') {
        root.setAttribute('data-theme', 'light');
      }
      preThemeRef.current = null;
      document.body.classList.remove('fullscreen-open');
      if (playerBar) playerBar.style.zIndex = '1000';
      if (iconExpand) iconExpand.style.display = '';
      if (iconCompress) iconCompress.style.display = 'none';
    }

    const rafId = requestAnimationFrame(() => {
      root.classList.remove('no-transitions');
    });
    return () => cancelAnimationFrame(rafId);
  }, [fullscreenOpen]);

  // Cleanup body class if unmounted
  useEffect(() => () => {
    document.body.classList.remove('fullscreen-open');
  }, []);

  // Reset active line/word & scroll when song, mode, or lyrics change (preserve populated lineRefs)
  useEffect(() => {
    activeLineRef.current = -1;
    activeWordRef.current = -1;
    setActiveLineIdx(-1);
    setActiveWordIdx(-1);
    scrollTargetRef.current = 0;
    lyricsY.stop();
    lyricsY.set(0);
  }, [lyricsData?.songId, lyricsMode, lyricsPosition, showLyricsPane, lyricsY]);

  const applyLyricsScroll = useCallback((immediate = false) => {
    const targetY = -scrollTargetRef.current;
    if (immediate) {
      lyricsY.stop();
      lyricsY.set(targetY);
      return;
    }
    animate(lyricsY, targetY, {
      type: 'spring',
      stiffness: 210,
      damping: 28,
      mass: 0.82,
    });
  }, [lyricsY]);

  // RAF loop reading audioElement.currentTime; commits React state only when index changes
  useEffect(() => {
    if (!fullscreenOpen || !showLyricsPane || !lyricsData?.lines?.length) return;

    let rafId = 0;
    const lines = lyricsData.lines;

    const tick = () => {
      const audioEl = document.getElementById('audio-element');
      const currentTime = audioEl ? audioEl.currentTime : 0;

      let nextLineIdx = -1;
      if (hasSyncedLines) {
        let bestTime = -1;
        for (let i = 0; i < lines.length; i++) {
          const t = lines[i].time;
          if (typeof t !== 'number') continue;
          if (currentTime >= t && t >= bestTime) {
            bestTime = t;
            nextLineIdx = i;
          }
        }
      } else {
        nextLineIdx = 0;
      }

      if (nextLineIdx !== activeLineRef.current) {
        activeLineRef.current = nextLineIdx;
        setActiveLineIdx(nextLineIdx);
      }

      if ((isCinematic || lyricsData.enhanced) && nextLineIdx >= 0) {
        const words = lines[nextLineIdx]?.words?.length
          ? lines[nextLineIdx].words
          : (cinematicLineWords[nextLineIdx] || []);
        let nextWordIdx = -1;
        for (let j = 0; j < words.length; j++) {
          if (typeof words[j].time === 'number' && currentTime >= words[j].time) {
            nextWordIdx = j;
          } else {
            break;
          }
        }
        if (nextWordIdx !== activeWordRef.current) {
          activeWordRef.current = nextWordIdx;
          setActiveWordIdx(nextWordIdx);
        }
      } else if (activeWordRef.current !== -1) {
        activeWordRef.current = -1;
        setActiveWordIdx(-1);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [fullscreenOpen, showLyricsPane, lyricsData, hasSyncedLines, isCinematic, cinematicLineWords]);

  // Recompute spring scroll Y whenever activeLineIdx, layout, or container size changes
  useEffect(() => {
    if (!fullscreenOpen || !showLyricsPane || isCinematic || !hasSyncedLines) {
      scrollTargetRef.current = 0;
      lyricsY.stop();
      lyricsY.set(0);
      return undefined;
    }

    const computeScrollTarget = () => {
      const container = fsLyricsRef.current;
      const targetIdx = activeLineIdx >= 0 ? activeLineIdx : 0;
      const activeEl = lineRefs.current[targetIdx];
      if (!container || !activeEl) return;
      const containerCenter = container.clientHeight / 2;
      if (containerCenter <= 0) return;
      const target = activeEl.offsetTop - containerCenter + activeEl.clientHeight / 2;
      scrollTargetRef.current = target;
      applyLyricsScroll(false);
    };

    computeScrollTarget();
    const rafId = requestAnimationFrame(computeScrollTarget);
    const ro = typeof ResizeObserver !== 'undefined' && fsLyricsRef.current
      ? new ResizeObserver(computeScrollTarget)
      : null;
    if (ro && fsLyricsRef.current) ro.observe(fsLyricsRef.current);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [fullscreenOpen, showLyricsPane, isCinematic, hasSyncedLines, activeLineIdx, lyricsPosition, lyricsData, applyLyricsScroll, lyricsY]);

  const handleToggleLyrics = useCallback(() => {
    if (!currentSong) {
      addToast('No song playing.', 'FromBottom', 'red');
      return;
    }
    if (showLyricsPane) {
      setLyricsVisible(false);
      return;
    }
    setLyricsVisible(true);
    if (!lyricsData) {
      window.fetchLyricsForCurrentSong?.(true);
    } else if (!lyricsData.lines || lyricsData.lines.length === 0) {
      addToast('No lyrics found for this song.', 'FromBottom', 'yellow');
      setLyricsVisible(false);
    } else if (lyricsMode === 'cinematic' && !hasSyncedLines) {
      addToast('No synced timestamps, falling back to standard layout', 'FromBottom', 'accent');
    }
  }, [currentSong, showLyricsPane, lyricsData, lyricsMode, hasSyncedLines, addToast, setLyricsVisible]);

  // Expose toggleLyrics so keyboard shortcut (`L`) in app.js calls it cleanly
  useEffect(() => {
    window.toggleFullscreenLyrics = handleToggleLyrics;
  }, [handleToggleLyrics]);

  const primaryColor = auroraPalette?.primary || '80,40,120';
  const secondaryColor = capSecondaryBrightness(auroraPalette?.secondary || '20,10,50');

  const coverUrl = getCoverUrl(currentSong);
  const activeCinematicWords =
    isCinematic && activeLineIdx >= 0
      ? (lyricsData.lines[activeLineIdx]?.words?.length
          ? lyricsData.lines[activeLineIdx].words
          : (cinematicLineWords[activeLineIdx] || []))
      : [];
  const currentCinematicWord =
    isCinematic && activeWordIdx >= 0
      ? activeCinematicWords[activeWordIdx] || null
      : null;

  const cinematicFontSize = useMemo(() => {
    if (!currentCinematicWord) return undefined;
    const len = (currentCinematicWord.text || '').trim().length;
    if (len > 12) return 'clamp(3.2rem, 7.8vw, 7.4rem)';
    if (len > 7) return 'clamp(4.2rem, 10.5vw, 10.5rem)';
    return undefined;
  }, [currentCinematicWord]);

  return (
    <AnimatePresence>
      {fullscreenOpen && (
        <motion.div
          id="fullscreen-player"
          className="fullscreen-view"
          style={{ opacity: 1, pointerEvents: 'auto', transition: 'none' }}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 28 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          onTouchStart={(e) => {
            if (e.touches.length !== 1) return;
            if (e.target.closest('.fs-lyrics, input, button')) return;
            touchSwipeRef.current = {
              startY: e.touches[0].clientY,
              startX: e.touches[0].clientX,
              tracking: true,
            };
          }}
          onTouchEnd={(e) => {
            const st = touchSwipeRef.current;
            if (!st.tracking || !e.changedTouches.length) return;
            st.tracking = false;
            const dy = e.changedTouches[0].clientY - st.startY;
            const dx = Math.abs(e.changedTouches[0].clientX - st.startX);
            if (dy > 90 && dy > dx * 1.4) {
              setFullscreenOpen(false);
            }
          }}
        >
          {/* Fullscreen Ambient Background */}
          <FullscreenLavaBg primary={primaryColor} secondary={secondaryColor} />

          {/* Mobile Fullscreen Header */}
          <div id="fs-mobile-header" className="fs-mobile-header">
            <button
              id="btn-fs-mobile-close"
              className="fs-mobile-hdr-btn"
              title="Close Now Playing"
              aria-label="Close Now Playing"
              onClick={() => setFullscreenOpen(false)}
            >
              <ChevronDown size={22} strokeWidth={2.5} />
            </button>
            <span className="fs-mobile-hdr-title">Now Playing</span>
            <div className="fs-mobile-hdr-right">
              <button
                id="btn-fs-mobile-lyrics"
                className={`fs-mobile-hdr-btn${lyricsVisible ? ' active' : ''}`}
                title="Toggle Lyrics"
                aria-label="Toggle Lyrics"
                onClick={handleToggleLyrics}
              >
                <Mic size={19} strokeWidth={2} />
              </button>
              <button
                id="btn-fs-mobile-queue"
                className="fs-mobile-hdr-btn"
                title="Play Queue"
                aria-label="Play Queue"
                onClick={() => window.__baladio?.openQueueModal?.()}
              >
                <ListMusic size={19} strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Floating notes */}
          <div className="fs-floaties" aria-hidden="true">
            {FLOATIES.map((f, idx) => (
              <motion.span
                key={idx}
                className={f.className}
                style={{ left: f.left, bottom: '-32px', top: 'auto', fontSize: f.size, animation: 'none' }}
                initial={{ y: '0vh', x: 0, rotate: 0, opacity: 0 }}
                animate={{
                  y: '-120vh',
                  x: [0, f.drift, -f.drift * 0.6, 0],
                  rotate: [0, 22, -12, 40],
                  opacity: [0, 0.24, 0.22, 0],
                }}
                transition={{
                  duration: f.dur,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: f.delay,
                  times: [0, 0.12, 0.85, 1],
                }}
              >
                {f.char}
              </motion.span>
            ))}
          </div>

          {/* Drag dropzones */}
          <AnimatePresence>
            {isDraggingLyrics && lyricsPosition !== 'top' && (
              <motion.div
                id="fs-dropzone-top"
                className={`fs-dropzone top${dragHoverZone === 'top' ? ' dragover' : ''}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  setDragHoverZone('top');
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setDragHoverZone((prev) => (prev === 'top' ? null : prev));
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setLyricsPosition('top');
                  setIsDraggingLyrics(false);
                  setDragHoverZone(null);
                }}
              >
                Move to top
              </motion.div>
            )}
            {isDraggingLyrics && lyricsPosition === 'top' && (
              <motion.div
                id="fs-dropzone-side"
                className={`fs-dropzone side${dragHoverZone === 'left' ? ' dragover' : ''}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  setDragHoverZone('left');
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setDragHoverZone((prev) => (prev === 'left' ? null : prev));
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setLyricsPosition('left');
                  setIsDraggingLyrics(false);
                  setDragHoverZone(null);
                }}
              >
                Move to side
              </motion.div>
            )}
          </AnimatePresence>

          {/* Lyrics Toggle Button */}
          <motion.button
            id="btn-fs-lyrics"
            className={`btn-glass${lyricsVisible ? ' active' : ''}`}
            title="Toggle Lyrics"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggleLyrics}
            style={{
              position: 'absolute',
              bottom: 160,
              left: 40,
              zIndex: 3000,
              width: 50,
              height: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.4)',
              border: '2px solid rgba(255,255,255,0.3)',
              opacity: 1,
            }}
          >
            <Mic size={24} strokeWidth={2} />
          </motion.button>

          {/* Main Fullscreen Content */}
          <div className={`fs-content${layoutClass ? ` ${layoutClass}` : ''}`} id="fs-content">
            <motion.div
              id="fs-info"
              className="fs-info"
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              <motion.img
                id="fs-cover"
                className="fs-cover-img"
                src={coverUrl}
                alt=""
                style={{ animation: 'none' }}
                animate={
                  isCinematic
                    ? { scale: 1, y: 0 }
                    : { scale: [1, 1.02, 1], y: [0, -10, 0] }
                }
                transition={
                  isCinematic
                    ? { duration: 0.25 }
                    : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
                }
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/api/cover/default';
                }}
              />
              <h2 id="fs-title" className="glow-text">
                <EmojiText text={toTitleCase(currentSong?.title || 'Title')} />
              </h2>
              <h3 id="fs-artist">
                <EmojiText text={toTitleCase(currentSong?.artist || 'Artist')} />
              </h3>
            </motion.div>

            {/* Lyrics Display */}
            <AnimatePresence>
              {showLyricsPane && (
                <motion.div
                  ref={fsLyricsRef}
                  id="fs-lyrics"
                  className="fs-lyrics"
                  draggable={!isCinematic && hasSyncedLines}
                  initial={{ opacity: 0, x: lyricsPosition === 'top' ? 0 : 18, y: lyricsPosition === 'top' ? -12 : 0 }}
                  animate={{ opacity: isDraggingLyrics ? 0.4 : 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.14 } }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  onDragStart={(e) => {
                    if (isCinematic || !hasSyncedLines) {
                      e.preventDefault();
                      return;
                    }
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', 'lyrics');
                    setTimeout(() => setIsDraggingLyrics(true), 0);
                  }}
                  onDragEnd={() => {
                    setIsDraggingLyrics(false);
                    setDragHoverZone(null);
                  }}
                >
                  {isCinematic ? (
                    <div className="lyrics-inner" id="lyrics-inner">
                      <div className="lyric-line active">
                        {currentCinematicWord && (
                          <motion.span
                            key={`${activeLineIdx}-${activeWordIdx}`}
                            className="lyric-word sung cinematic-stretched-word"
                            style={{
                              display: 'block',
                              animation: 'none',
                              transition: 'none',
                              ...(cinematicFontSize ? { fontSize: cinematicFontSize } : {}),
                            }}
                            initial={{ opacity: 0.25 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.09, ease: 'easeOut' }}
                          >
                            <EmojiText text={currentCinematicWord.text} />
                          </motion.span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <motion.div
                      ref={lyricsInnerRef}
                      className={`lyrics-inner${hasSyncedLines ? '' : ' is-unsynced'}`}
                      id="lyrics-inner"
                      style={hasSyncedLines ? { transition: 'none', y: lyricsY } : { transition: 'none' }}
                    >
                      {(() => {
                        lineRefs.current.length = lyricsData.lines.length;
                        return null;
                      })()}
                      {lyricsData.lines.map((line, i) => {
                        const isSynced = hasSyncedLines;
                        const isActive = isSynced ? i === activeLineIdx : false;
                        const isTop = lyricsPosition === 'top';
                        const offset = i - activeLineIdx;
                        const dist = Math.abs(offset);
                        const posClass = isTop && !isActive && isSynced
                          ? offset === -1
                            ? ' prev-1'
                            : offset === 1
                              ? ' next-1'
                              : ''
                          : '';
                        const depthClass = !isSynced
                          ? ' is-unsynced-line'
                          : dist === 0
                            ? ' is-focus'
                            : dist === 1
                              ? ' is-near'
                              : dist === 2
                                ? ' is-mid'
                                : ' is-far';
                        const canSeek = Boolean(isSynced && line.time !== null);
                        const hasLineWords = Boolean(isActive && lyricsData.enhanced && line.words?.length);

                        return (
                          <motion.div
                            key={`${lyricsData.songId || 'l'}-${i}`}
                            ref={(el) => { lineRefs.current[i] = el; }}
                            className={`lyric-line${isActive ? ' active' : ''}${posClass}${depthClass}${canSeek ? ' is-seekable' : ''}`}
                            data-index={i}
                            animate={
                              isTop || !isSynced
                                ? undefined
                                : {
                                    opacity: isActive ? 1 : dist === 1 ? 0.56 : dist === 2 ? 0.34 : 0.16,
                                    scale: isActive ? 1 : 0.92,
                                  }
                            }
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            onClick={
                              canSeek
                                ? () => {
                                    const audioEl = document.getElementById('audio-element');
                                    if (audioEl) audioEl.currentTime = line.time;
                                  }
                                : undefined
                            }
                          >
                            {hasLineWords
                              ? line.words.map((w, wi) => (
                                  <span
                                    key={wi}
                                    className={`lyric-word${wi <= activeWordIdx ? ' sung' : ''}`}
                                  >
                                    <EmojiText text={w.text} />
                                    {wi < line.words.length - 1 ? ' ' : ''}
                                  </span>
                                ))
                              : <EmojiText text={line.text} />}
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
