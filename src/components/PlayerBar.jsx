// src/components/PlayerBar.jsx
// High-performance PlayerBar wired directly to src/engine/audio.js and src/engine/playback.js.
// - RAF loop handles seek bar, timestamps, mini-progress, and #visualizer canvas (0 React re-renders per frame)
// - Framer Motion AnimatePresence drives #effect-config-panel popover

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Download,
  ListMusic,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EmojiText } from './AppleEmoji.jsx';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { useSettingsStore } from '../stores/useSettingsStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import * as Audio from '../engine/audio.js';
import AudioVisualizer from './AudioVisualizer.jsx';
import EffectConfigPopover from './EffectConfigPopover.jsx';
import WavySeekBar from './WavySeekBar.jsx';
import {
  addToHistory,
  broadcastWidgetPlaybackState,
  downloadWithEffects,
  getNextSong,
  getPlaybackInternalState,
  loadAnalyticsCache,
  loadHistoryCache,
  playNext,
  playPrev,
  playRandomSong,
  savePlaybackState,
  showToast,
  syncDiscordPresence,
  togglePlay,
} from '../engine/playback.js';
import { formatTime, toTitleCase } from '../utils/format.js';

const EFFECT_DEFAULTS = {
  speed: 1.2,
  sideSpeed: -0.6,
  wet: 0.75,
  dry: 0.40,
  dur: 3.0,
  damp: 0.72,
  bass: 0,
  treble: 0,
};

export default function PlayerBar() {
  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const loopMode = usePlayerStore((s) => s.loopMode);
  const volume = usePlayerStore((s) => s.volume);
  const userQueue = usePlayerStore((s) => s.userQueue);
  const playerVisible = usePlayerStore((s) => s.playerVisible);
  const is8DActive = usePlayerStore((s) => s.is8DActive);
  const is8DSplitActive = usePlayerStore((s) => s.is8DSplitActive);
  const reverbActive = usePlayerStore((s) => s.reverbActive);
  const isDeepActive = usePlayerStore((s) => s.isDeepActive);
  const setIsPlaying = usePlayerStore((s) => s.setIsPlaying);
  const setLoopMode = usePlayerStore((s) => s.setLoopMode);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const setPlayerVisible = usePlayerStore((s) => s.setPlayerVisible);
  const setIs8DActive = usePlayerStore((s) => s.setIs8DActive);
  const setIs8DSplitActive = usePlayerStore((s) => s.setIs8DSplitActive);
  const setReverbActive = usePlayerStore((s) => s.setReverbActive);
  const setIsDeepActive = usePlayerStore((s) => s.setIsDeepActive);

  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);
  const fullscreenOpen = useUIStore((s) => s.fullscreenOpen);
  const speed = useSettingsStore((s) => s.speed);
  const vizTheme = useSettingsStore((s) => s.vizTheme);
  const seekBarStyle = useSettingsStore((s) => s.seekBarStyle);

  const audioRef = useRef(null);
  const playerBarRef = useRef(null);
  const effectPanelRef = useRef(null);
  const effectBtnRef = useRef(null);
  const rafRef = useRef(null);
  const isSeeking = useRef(false);
  const lastSaveRef = useRef(0);
  const autoAdvanceTimerRef = useRef(null);
  const lastVolRef = useRef(1.0);

  const [speedText, setSpeedText] = useState('1.00');
  const [effectOpen, setEffectOpen] = useState(false);
  const [reverbMode, setReverbMode] = useState(Audio.EffectConfig.reverb.mode || 'plate');
  const [fx, setFx] = useState(EFFECT_DEFAULTS);

  // Sync audio element ref into audio singleton + visibility handler
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    Audio.setAudioElement(el);
    Audio.applyVolume(volume);

    const onVisibility = () => Audio.handleVisibilityChange();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Track exact player bar height so .app-container.has-player aligns flush with zero dead gap
  useEffect(() => {
    const bar = playerBarRef.current;
    if (!bar) return;
    const syncHeight = () => {
      const h = Math.round(bar.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--player-bar-h', `${h}px`);
      }
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(bar);
    window.addEventListener('resize', syncHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncHeight);
    };
  }, [currentSong?.id]);

  // Sync speed text when store speed resets on song change
  useEffect(() => {
    setSpeedText((speed ?? 1).toFixed(2));
  }, [speed]);

  // Close effect config popover on outside click
  useEffect(() => {
    if (!effectOpen) return;
    const onDocClick = (e) => {
      if (
        effectPanelRef.current &&
        !effectPanelRef.current.contains(e.target) &&
        effectBtnRef.current &&
        !effectBtnRef.current.contains(e.target)
      ) {
        setEffectOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [effectOpen]);

  // Audio events: timeupdate (listen tracking + Up Next toast + state save) & ended
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onPlay = () => {
      setIsPlaying(true);
      syncDiscordPresence(true);
    };
    const onPause = () => {
      setIsPlaying(false);
      syncDiscordPresence(false);
    };
    const onSeeked = () => {
      syncDiscordPresence(true);
    };
    const onLoadedMetadata = () => {
      syncDiscordPresence(false);
    };
    const onRateChange = () => {
      syncDiscordPresence(true);
    };

    const onTimeUpdate = () => {
      if (isNaN(el.duration) || !el.duration) return;
      const now = Date.now();
      if (now - lastSaveRef.current > 5000) {
        lastSaveRef.current = now;
        savePlaybackState();
      }
      broadcastWidgetPlaybackState(false);

      const player = usePlayerStore.getState();
      if (!player.upNextToastShown && el.duration - el.currentTime <= 10) {
        player.setUpNextToastShown(true);
        const nextSong = getNextSong();
        if (nextSong) {
          showToast(
            `Up Next: ${toTitleCase(nextSong.title || 'Unknown')} - ${toTitleCase(nextSong.artist || 'Unknown')}`,
            'FromRight',
            'accent',
            5000
          );
        }
      }

      const internal = getPlaybackInternalState();
      if (!el.paused && !player.historyLoggedForCurrentSong) {
        if (internal.lastTickTime !== null) {
          const delta = (now - internal.lastTickTime) / 1000;
          internal.listenedSeconds += Math.min(delta, 2);
        }
        internal.lastTickTime = now;

        const dur = el.duration || player.currentSong?.duration || 0;
        const qualified = internal.listenedSeconds >= 30 || (dur > 0 && internal.listenedSeconds >= dur * 0.5 && internal.listenedSeconds >= 8);
        if (qualified) {
          const song = player.currentQueue[player.currentQueueIndex] || player.currentSong;
          if (song) {
            addToHistory(song, {
              durationListened: Math.round(Math.max(internal.listenedSeconds, dur || 0)),
              skipped: false,
            });
            loadHistoryCache(true);
            loadAnalyticsCache();
          }
          player.setHistoryLogged(true);
        }
      } else {
        internal.lastTickTime = null;
      }
    };

    const onEnded = () => {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = setTimeout(() => playNext(), 1000);
    };

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('seeked', onSeeked);
    el.addEventListener('loadedmetadata', onLoadedMetadata);
    el.addEventListener('ratechange', onRateChange);
    el.addEventListener('timeupdate', onTimeUpdate);
    el.addEventListener('ended', onEnded);
    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('seeked', onSeeked);
      el.removeEventListener('loadedmetadata', onLoadedMetadata);
      el.removeEventListener('ratechange', onRateChange);
      el.removeEventListener('timeupdate', onTimeUpdate);
      el.removeEventListener('ended', onEnded);
      clearTimeout(autoAdvanceTimerRef.current);
    };
  }, [setIsPlaying]);

  // Combined RAF loop: seek bar + timestamps + mini progress
  const rafLoop = useCallback(() => {
    const audioEl = audioRef.current || Audio.getAudioElement();
    if (audioEl && !isSeeking.current) {
      const current = audioEl.currentTime || 0;
      const duration = audioEl.duration || 0;

      const seekBar = document.getElementById('seek-bar');
      if (seekBar) {
        seekBar.max = duration || 100;
        seekBar.value = current;
        const pct = duration > 0 ? Math.min(100, Math.max(0, (current / duration) * 100)) : 0;
        seekBar.style.setProperty('--seek-progress', `${pct.toFixed(3)}%`);
      }
      const timeCurrent = document.getElementById('time-current');
      const timeTotal = document.getElementById('time-total');
      const rate = audioEl.playbackRate > 0 ? audioEl.playbackRate : 1;
      const effectiveTotal = duration > 0 ? duration / rate : 0;
      if (timeCurrent) timeCurrent.textContent = formatTime(current);
      if (timeTotal) timeTotal.textContent = formatTime(effectiveTotal);

      const miniProgress = document.getElementById('mobile-mini-progress-fill');
      if (miniProgress && duration > 0) {
        miniProgress.style.width = `${Math.min(100, Math.max(0, (current / duration) * 100))}%`;
      }
    }

    rafRef.current = requestAnimationFrame(rafLoop);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(rafLoop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [rafLoop]);

  // Seek handlers (standard range input)
  useEffect(() => {
    if (seekBarStyle === 'wavy') return;
    const seekBar = document.getElementById('seek-bar');
    if (!seekBar) return;

    const syncProgressFill = () => {
      const maxVal = parseFloat(seekBar.max) || 0;
      const curVal = parseFloat(seekBar.value) || 0;
      const pct = maxVal > 0 ? Math.min(100, Math.max(0, (curVal / maxVal) * 100)) : 0;
      seekBar.style.setProperty('--seek-progress', `${pct.toFixed(3)}%`);
    };

    const elInit = audioRef.current || Audio.getAudioElement();
    if (elInit) {
      seekBar.max = elInit.duration || 100;
      seekBar.value = elInit.currentTime || 0;
    }
    syncProgressFill();

    const onDown = () => { isSeeking.current = true; };
    const onInput = () => {
      const val = parseFloat(seekBar.value);
      syncProgressFill();
      const timeCurrent = document.getElementById('time-current');
      if (timeCurrent) timeCurrent.textContent = formatTime(val);
      const el = audioRef.current;
      if (el) el.currentTime = val;
      broadcastWidgetPlaybackState(true);
    };
    const onUp = () => { isSeeking.current = false; };

    seekBar.addEventListener('mousedown', onDown);
    seekBar.addEventListener('touchstart', onDown, { passive: true });
    seekBar.addEventListener('input', onInput);
    seekBar.addEventListener('mouseup', onUp);
    seekBar.addEventListener('touchend', onUp);
    return () => {
      seekBar.removeEventListener('mousedown', onDown);
      seekBar.removeEventListener('touchstart', onDown);
      seekBar.removeEventListener('input', onInput);
      seekBar.removeEventListener('mouseup', onUp);
      seekBar.removeEventListener('touchend', onUp);
    };
  }, [seekBarStyle]);

  const handleVolumeChange = (e) => {
    let val = parseFloat(e.target.value);
    if (Math.abs(val - 1.0) < 0.05) val = 1.0;
    setVolume(val);
    if (val > 0) lastVolRef.current = val;
    Audio.applyVolume(val);
  };

  const toggleMute = () => {
    if (volume > 0) {
      lastVolRef.current = volume;
      setVolume(0);
      Audio.applyVolume(0);
    } else {
      const restore = lastVolRef.current || 1.0;
      setVolume(restore);
      Audio.applyVolume(restore);
    }
  };

  const applySpeedValue = (raw, commitText = false) => {
    let v = parseFloat(raw);
    if (isNaN(v)) {
      if (commitText) v = 1;
      else return;
    }
    v = Math.min(2, Math.max(0.5, v));
    if (audioRef.current) audioRef.current.playbackRate = v;
    useSettingsStore.getState().setSetting('speed', v);
    if (commitText) setSpeedText(v.toFixed(2));
    broadcastWidgetPlaybackState(true);
  };

  const toggleLoop = () => {
    const next = (loopMode + 1) % 3;
    setLoopMode(next);
    broadcastWidgetPlaybackState(true);
  };

  const toggle8D = () => {
    const next = !is8DActive;
    setIs8DActive(next);
    Audio.setIs8DActive(next);
    if (!next && is8DSplitActive) {
      setIs8DSplitActive(false);
      Audio.setIs8DSplitActive(false);
      Audio._unloadStems();
    }
    if (next) Audio.enable8D();
    else Audio.disable8D();
  };

  const toggleSplit8D = () => {
    const next = !is8DSplitActive;
    setIs8DSplitActive(next);
    Audio.setIs8DSplitActive(next);
    if (next) {
      Audio.onSplit8DActivated(() => usePlayerStore.getState().currentSong);
    } else {
      Audio._unloadStems();
      if (Audio.isAudioInitialized) Audio.updateAudioRouting();
    }
  };

  const toggleReverb = () => {
    const next = !reverbActive;
    setReverbActive(next);
    Audio.setReverbActive(next);
    if (next) Audio.enableReverb();
    else Audio.disableReverb();
  };

  const toggleDeep = () => {
    const next = !isDeepActive;
    setIsDeepActive(next);
    const el = audioRef.current;
    if (el) {
      el.preservesPitch = !next;
      if (el.mozPreservesPitch !== undefined) el.mozPreservesPitch = !next;
      if (el.webkitPreservesPitch !== undefined) el.webkitPreservesPitch = !next;
    }
  };

  const updateFx = (field, engineKey, rawVal) => {
    const val = parseFloat(rawVal);
    setFx((prev) => ({ ...prev, [field]: val }));
    Audio.setEffectParam(engineKey, val);
  };

  const resetFx = (e) => {
    e.stopPropagation();
    setFx(EFFECT_DEFAULTS);
    Audio.setEffectParam('8dSpeed', EFFECT_DEFAULTS.speed);
    Audio.setEffectParam('8dSideSpeed', EFFECT_DEFAULTS.sideSpeed);
    Audio.setEffectParam('reverbWet', EFFECT_DEFAULTS.wet);
    Audio.setEffectParam('reverbDry', EFFECT_DEFAULTS.dry);
    Audio.setEffectParam('reverbDuration', EFFECT_DEFAULTS.dur);
    Audio.setEffectParam('reverbDamping', EFFECT_DEFAULTS.damp);
    Audio.setEffectParam('bass', EFFECT_DEFAULTS.bass);
    Audio.setEffectParam('treble', EFFECT_DEFAULTS.treble);
  };

  const selectReverbMode = (mode, e) => {
    e.stopPropagation();
    setReverbMode(mode);
    Audio.EffectConfig.reverb.mode = mode;
    if (reverbActive && Audio.isAudioInitialized) Audio.updateAudioRouting();
  };

  const coverUrl = getCoverUrl(currentSong);
  const showBar = Boolean(currentSong) && (playerVisible || fullscreenOpen);
  const isMuted = volume === 0;
  const glowAnim = {
    boxShadow: ['0 0 10px rgba(192, 132, 252, 0.22)', '0 0 22px rgba(192, 132, 252, 0.75)', '0 0 10px rgba(192, 132, 252, 0.22)'],
  };

  return (
    <motion.footer
      ref={playerBarRef}
      className="player-bar glass-panel"
      id="player-bar"
      initial={false}
      animate={{ y: showBar ? '0%' : '100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }}
      style={{ pointerEvents: showBar ? 'auto' : 'none' }}
    >
      <motion.button
        id="btn-toggle-player"
        className={`btn-toggle-player${currentSong && !fullscreenOpen ? '' : ' hidden'}`}
        style={{ pointerEvents: 'auto' }}
        title={playerVisible ? 'Hide player' : 'Show player'}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setPlayerVisible(!playerVisible)}
      >
        <span id="toggle-player-hide-icon" style={{ display: playerVisible ? '' : 'none' }}>
          <ChevronDown size={14} strokeWidth={2.5} />
        </span>
        <span id="toggle-player-show-icon" style={{ display: playerVisible ? 'none' : '' }}>
          <ChevronUp size={14} strokeWidth={2.5} />
        </span>
      </motion.button>

      <div id="mobile-mini-progress" className="mobile-mini-progress" aria-hidden="true">
          <div id="mobile-mini-progress-fill" className="mobile-mini-progress-fill" />
        </div>

        {/* Player Left: cover + info + volume */}
        <div
          className="player-left"
          onClick={(e) => {
            const isMobile = document.documentElement.classList.contains('is-mobile') || window.innerWidth <= 768;
            if (!isMobile || fullscreenOpen) return;
            if (e.target.closest('button, input, .volume-container')) return;
            if (currentSong) useUIStore.getState().setFullscreenOpen(true);
          }}
        >
          <img
            id="player-cover"
            src={coverUrl}
            alt="Cover"
            onError={(e) => { e.currentTarget.src = '/api/cover/default'; }}
          />
          <div className="player-info">
            <h4 id="player-title"><EmojiText text={currentSong ? toTitleCase(currentSong.title) : 'No song playing'} /></h4>
            <p id="player-artist"><EmojiText text={currentSong ? toTitleCase(currentSong.artist) : '-'} /></p>
          </div>
          <div className="player-divider" />
          <div className="volume-container">
            <span id="btn-mute" className="btn-icon" style={{ cursor: 'pointer' }} title="Mute (M)" onClick={toggleMute}>
              <span id="icon-vol-up" style={{ display: isMuted ? 'none' : '' }}>
                <Volume2 size={18} strokeWidth={2} />
              </span>
              <span id="icon-vol-mute" style={{ display: isMuted ? '' : 'none' }}>
                <VolumeX size={18} strokeWidth={2} />
              </span>
            </span>
            <div className="vol-slider-wrap">
              <div className="vol-divider" />
              <input
                type="range"
                id="volume-slider"
                min="0"
                max="2"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
              />
            </div>
          </div>
        </div>

        {/* Player Center: controls + visualizer + seek */}
        <div className="player-center">
          <div className="player-controls">
            <button id="btn-random" className="btn-icon" title="Random Song (R)" onClick={playRandomSong}>
              <Shuffle size={18} strokeWidth={2} />
            </button>

            <button id="btn-prev" className="btn-icon" title="Previous (Shift+←)" onClick={playPrev}>
              <SkipBack size={18} fill="currentColor" strokeWidth={2} />
            </button>

            <motion.button
              id="btn-play-pause"
              className="btn-play"
              title="Play/Pause (Space)"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={togglePlay}
            >
              <span id="icon-play" style={{ display: isPlaying ? 'none' : '' }}>
                <Play size={16} fill="currentColor" strokeWidth={2} />
              </span>
              <span id="icon-pause" style={{ display: isPlaying ? '' : 'none' }}>
                <Pause size={16} fill="currentColor" strokeWidth={2} />
              </span>
            </motion.button>

            <button id="btn-next" className="btn-icon" title="Next (Shift+→)" onClick={playNext}>
              <SkipForward size={18} fill="currentColor" strokeWidth={2} />
            </button>

            <button
              id="btn-loop"
              className={`btn-icon${loopMode > 0 ? ' active' : ''}`}
              title={['No Loop', 'Loop Song', 'Loop All'][loopMode]}
              onClick={toggleLoop}
            >
              {loopMode === 1 ? <Repeat1 size={18} strokeWidth={2} /> : <Repeat size={18} strokeWidth={2} />}
            </button>
          </div>

          <div className="visualizer-row">
            <AudioVisualizer id="visualizer" vizTheme={vizTheme === 'spectrum' ? 'standard' : (vizTheme || 'standard')} isPlaying={isPlaying} />
          </div>

          <div className="seek-row">
            <span id="time-current">0:00</span>
            {seekBarStyle === 'wavy' ? (
              <WavySeekBar
                containerClassName="wavy-seek-container player-wavy-seek"
                cy={11}
                amplitude={3.2}
                wavelength={18}
                knobRadius={5}
                defaultWidth={420}
                duration={audioRef.current?.duration || currentSong?.duration || 0}
                isPlaying={isPlaying}
                getLiveProgress={() => {
                  const el = audioRef.current || Audio.getAudioElement();
                  const cur = el && !isNaN(el.currentTime) ? el.currentTime : 0;
                  const dur = el && !isNaN(el.duration) && el.duration > 0 ? el.duration : (currentSong?.duration || 0);
                  const playing = Boolean(el && !el.paused && !el.ended);
                  return { currentTime: cur, duration: dur, isPlaying: playing };
                }}
                onSeek={(targetTime) => {
                  const el = audioRef.current || Audio.getAudioElement();
                  const dur = el && !isNaN(el.duration) && el.duration > 0 ? el.duration : (currentSong?.duration || 0);
                  const clamped = Math.max(0, Math.min(dur || 0, targetTime));
                  if (el) el.currentTime = clamped;
                  const timeCurrent = document.getElementById('time-current');
                  if (timeCurrent) timeCurrent.textContent = formatTime(clamped);
                  broadcastWidgetPlaybackState(true);
                }}
              />
            ) : (
              <input type="range" id="seek-bar" min="0" max="100" defaultValue="0" />
            )}
            <span id="time-total">0:00</span>
          </div>

          <div className="speed-row" style={{ justifyContent: 'center', marginTop: 2 }}>
            <label htmlFor="speed-input" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginRight: 6 }}>
              Speed
            </label>
            <input
              type="number"
              id="speed-input"
              min="0.5"
              max="2"
              step="0.05"
              value={speedText}
              className="quiet-number-input"
              title="Hover & scroll to change"
              onChange={(e) => {
                setSpeedText(e.target.value);
                applySpeedValue(e.target.value, false);
              }}
              onBlur={(e) => applySpeedValue(e.target.value, true)}
              onWheel={(e) => {
                e.preventDefault();
                const cur = parseFloat(speedText) || 1;
                const next = cur + (e.deltaY < 0 ? 0.05 : -0.05);
                applySpeedValue(next, true);
              }}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: 2 }}>x</span>
          </div>
        </div>

        {/* Player Right: effects + actions */}
        <div className="player-right">
          <button
            ref={effectBtnRef}
            id="btn-effect-config"
            className={`btn-icon${effectOpen ? ' active' : ''}`}
            title="Effect Settings"
            onClick={(e) => {
              e.stopPropagation();
              setEffectOpen((v) => !v);
            }}
          >
            <SlidersHorizontal size={17} strokeWidth={2} />
          </button>

          <AnimatePresence>
            {effectOpen && (
              <EffectConfigPopover
                panelRef={effectPanelRef}
                fx={fx}
                defaults={EFFECT_DEFAULTS}
                reverbMode={reverbMode}
                is8DActive={is8DActive}
                is8DSplitActive={is8DSplitActive}
                reverbActive={reverbActive}
                isDeepActive={isDeepActive}
                onUpdateFx={updateFx}
                onSelectReverbMode={selectReverbMode}
                onResetFx={resetFx}
                onToggle8D={toggle8D}
                onToggleSplit8D={toggleSplit8D}
                onToggleReverb={toggleReverb}
                onToggleDeep={toggleDeep}
              />
            )}
          </AnimatePresence>

          <motion.button
            id="btn-8d"
            className={`btn-glass btn-toggle${is8DActive ? ' active' : ''}`}
            title="8D Audio"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            animate={is8DActive ? glowAnim : { boxShadow: '0 0 0 rgba(0,0,0,0)' }}
            transition={is8DActive ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
            onClick={toggle8D}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
              <ellipse cx="12" cy="12" rx="9" ry="4.5" transform="rotate(-25 12 12)" strokeWidth="1.5" />
              <circle cx="19.5" cy="10.2" r="2" fill="currentColor" stroke="none" />
            </svg>
          </motion.button>

          <motion.button
            id="btn-8d-split"
            className={`btn-glass btn-toggle${is8DSplitActive ? ' active' : ''}`}
            title="Split 8D"
            style={{ display: is8DActive ? '' : 'none' }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            animate={is8DSplitActive ? glowAnim : { boxShadow: '0 0 0 rgba(0,0,0,0)' }}
            transition={is8DSplitActive ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
            onClick={toggleSplit8D}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="3" x2="12" y2="10" />
              <path d="M12 10 L5 20" /><path d="M12 10 L19 20" />
              <circle cx="5" cy="20" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="19" cy="20" r="1.5" fill="currentColor" stroke="none" />
            </svg>
          </motion.button>

          <motion.button
            id="btn-reverb"
            className={`btn-glass btn-toggle${reverbActive ? ' active' : ''}`}
            title="Reverb"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            animate={reverbActive ? glowAnim : { boxShadow: '0 0 0 rgba(0,0,0,0)' }}
            transition={reverbActive ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
            onClick={toggleReverb}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="3" cy="12" r="1.5" fill="currentColor" stroke="none" />
              <path d="M6 9 Q8.5 12 6 15" /><path d="M9.5 7 Q13 12 9.5 17" />
              <line x1="17" y1="4" x2="17" y2="20" strokeWidth="2.5" />
              <path d="M14 9.5 Q12 12 14 14.5" strokeDasharray="2 2" strokeWidth="1.5" />
            </svg>
          </motion.button>

          <motion.button
            id="btn-deep"
            className={`btn-glass btn-toggle${isDeepActive ? ' active' : ''}`}
            title="Deep (Pitch Shift)"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            animate={isDeepActive ? glowAnim : { boxShadow: '0 0 0 rgba(0,0,0,0)' }}
            transition={isDeepActive ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
            onClick={toggleDeep}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M1 12 Q3 8 5 12 Q7 16 9 12 Q12 5 15 12 Q18.5 19 22 12" />
            </svg>
          </motion.button>

          <div className="player-divider" />

          <button id="btn-download" className="btn-icon" title="Download" style={{ position: 'relative' }} onClick={downloadWithEffects}>
            <Download size={17} strokeWidth={2} />
          </button>

          <button
            id="btn-queue"
            className="btn-icon"
            title="Play Queue (Q)"
            style={{ position: 'relative' }}
            onClick={() => useUIStore.getState().toggleQueueModal()}
          >
            <ListMusic size={18} strokeWidth={2} />
            <span id="queue-badge" className={`queue-badge${userQueue.length > 0 ? '' : ' hidden'}`}>
              {userQueue.length}
            </span>
          </button>

          <button
            id="btn-fullscreen"
            className="btn-icon"
            title="Fullscreen"
            onClick={() => window.toggleFullscreen?.()}
          >
            <span id="icon-fs-expand" style={{ display: fullscreenOpen ? 'none' : '' }}>
              <Maximize2 size={18} strokeWidth={2} />
            </span>
            <span id="icon-fs-compress" style={{ display: fullscreenOpen ? '' : 'none' }}>
              <Minimize2 size={18} strokeWidth={2} />
            </span>
          </button>
        </div>

        <audio id="audio-element" ref={audioRef} crossOrigin="anonymous" />
      </motion.footer>
  );
}
