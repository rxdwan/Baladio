// src/components/DesktopWidgetView.jsx
// Unified React + Framer Motion Desktop Widget surface (pill | card | mini)
// Shared by the Electron Desktop Floating Widget window (WidgetApp) and Settings Live Preview.
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { EmojiText } from './AppleEmoji.jsx';
import WavySeekBar from './WavySeekBar.jsx';

export function computeDominantWidgetVars(primary = '192, 132, 252', secondary = '30, 20, 50') {
  let handleColor = `rgba(${secondary || '30, 20, 50'}, 0.88)`;
  let handleHover = `rgb(${secondary || '30, 20, 50'})`;
  let uiPrimary = 'rgb(220, 190, 255)';
  let playBtnBg = 'linear-gradient(rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.42)), linear-gradient(135deg, rgb(192, 132, 252), rgb(30, 20, 50))';
  try {
    const p = String(primary || '').split(',').map(Number);
    const s = String(secondary || '').split(',').map(Number);
    if (p.length === 3 && p.every((n) => !Number.isNaN(n))) {
      const lr = Math.min(255, Math.floor(p[0] + (255 - p[0]) * 0.45));
      const lg = Math.min(255, Math.floor(p[1] + (255 - p[1]) * 0.45));
      const lb = Math.min(255, Math.floor(p[2] + (255 - p[2]) * 0.45));
      uiPrimary = `rgb(${lr},${lg},${lb})`;
    }
    if (p.length === 3 && s.length === 3 && p.every((n) => !Number.isNaN(n)) && s.every((n) => !Number.isNaN(n))) {
      const pLum = 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
      const sLum = 0.299 * s[0] + 0.587 * s[1] + 0.114 * s[2];
      const darkest = sLum <= pLum ? s : p;
      const lum = Math.min(pLum, sLum);
      // Match Fullscreen's darkened dominant Play button so white icons always pop cleanly
      const darkStop = [
        Math.max(10, Math.floor(darkest[0] * 0.45)),
        Math.max(10, Math.floor(darkest[1] * 0.45)),
        Math.max(10, Math.floor(darkest[2] * 0.45)),
      ];
      const midStop = [
        Math.max(18, Math.floor(p[0] * 0.6)),
        Math.max(18, Math.floor(p[1] * 0.6)),
        Math.max(18, Math.floor(p[2] * 0.6)),
      ];
      playBtnBg = `linear-gradient(rgba(0, 0, 0, 0.36), rgba(0, 0, 0, 0.36)), linear-gradient(135deg, rgb(${midStop[0]}, ${midStop[1]}, ${midStop[2]}), rgb(${darkStop[0]}, ${darkStop[1]}, ${darkStop[2]}))`;

      if (lum > 40) {
        const dr = Math.max(0, Math.floor(darkest[0] * 0.65));
        const dg = Math.max(0, Math.floor(darkest[1] * 0.65));
        const db = Math.max(0, Math.floor(darkest[2] * 0.65));
        handleColor = `rgba(${dr}, ${dg}, ${db}, 0.88)`;
        handleHover = `rgb(${dr}, ${dg}, ${db})`;
      } else {
        handleColor = `rgba(${darkest[0]}, ${darkest[1]}, ${darkest[2]}, 0.9)`;
        handleHover = `rgb(${darkest[0]}, ${darkest[1]}, ${darkest[2]})`;
      }
    }
  } catch {}
  return {
    '--dominant-primary': primary,
    '--dominant-secondary': secondary,
    '--dominant-ui-primary': uiPrimary,
    '--dominant-play-bg': playBtnBg,
    '--dominant-handle-color': handleColor,
    '--dominant-handle-hover': handleHover,
  };
}

function formatWidgetTime(sec) {
  if (!sec || Number.isNaN(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function WidgetEqualizer({ active = true }) {
  if (!active) return null;
  return (
    <span className="widget-eq" aria-hidden="true">
      {[0, 0.16, 0.08].map((delay, i) => (
        <motion.span
          key={i}
          className="widget-eq-bar"
          animate={{ scaleY: [0.3, 1, 0.45, 0.9, 0.3] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay }}
        />
      ))}
    </span>
  );
}

const ARTWORK_SPRING = { duration: 0.24, ease: [0.16, 1, 0.3, 1] };
const LAYOUT_TRANSITION = { duration: 0.18, ease: [0.16, 1, 0.3, 1] };

export default function DesktopWidgetView({
  kind = 'card',
  theme = 'standard',
  playback,
  isPreview = false,
  style,
  getLiveProgress,
  onPrev,
  onTogglePlay,
  onNext,
  onRandom,
  onLoop,
  onSeek,
  onRestoreMain,
  onClose,
  onDoubleClick,
}) {
  const title = playback.hasSong ? (playback.title || 'Untitled') : 'No song playing';
  const artist = playback.hasSong ? (playback.artist || 'Unknown Artist') : 'Baladio';
  const [coverError, setCoverError] = useState(false);
  const rawCoverUrl = playback.hasSong && playback.coverUrl ? playback.coverUrl : '';
  const coverKey = rawCoverUrl ? `${playback.songId || 'track'}:${rawCoverUrl}` : 'placeholder';
  const hasCover = Boolean(rawCoverUrl && !coverError);

  useEffect(() => {
    setCoverError(false);
  }, [coverKey]);

  // Smooth elapsed clock synced to getLiveProgress while playing in card & mini layouts
  const [liveClock, setLiveClock] = useState(playback.currentTime || 0);

  useEffect(() => {
    setLiveClock(playback.currentTime || 0);
  }, [playback.currentTime, playback.songId]);

  useEffect(() => {
    if ((kind !== 'mini' && kind !== 'card') || !playback.isPlaying || typeof getLiveProgress !== 'function') {
      return undefined;
    }
    const id = setInterval(() => {
      const p = getLiveProgress();
      if (p && typeof p.currentTime === 'number') setLiveClock(p.currentTime);
    }, 250);
    return () => clearInterval(id);
  }, [kind, playback.isPlaying, getLiveProgress]);

  const handleAction = (fn) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.blur();
    fn?.();
  };

  const playIconSize = kind === 'card' ? 16 : kind === 'mini' ? 14 : 13;
  const playIcon = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={playback.isPlaying ? 'pause' : 'play'}
        initial={{ scale: 0.72, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.72, opacity: 0 }}
        transition={{ duration: 0.12 }}
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {playback.isPlaying ? (
          <Pause size={playIconSize} fill="currentColor" strokeWidth={2} />
        ) : (
          <Play size={playIconSize} fill="currentColor" strokeWidth={2} style={{ marginLeft: 1 }} />
        )}
      </motion.span>
    </AnimatePresence>
  );

  const renderArtwork = (imgId, imgClass, placeholderId, placeholderClass, iconSize) => (
    <AnimatePresence mode="wait" initial={false}>
      {hasCover ? (
        <motion.img
          key={coverKey}
          id={isPreview ? undefined : imgId}
          className={imgClass}
          src={playback.coverUrl}
          alt=""
          draggable={false}
          onError={() => setCoverError(true)}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={ARTWORK_SPRING}
        />
      ) : (
        <motion.div
          key="placeholder"
          id={isPreview ? undefined : placeholderId}
          className={placeholderClass}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={ARTWORK_SPRING}
        >
          <Music size={iconSize} strokeWidth={1.9} />
        </motion.div>
      )}
    </AnimatePresence>
  );

  const idPrefix = isPreview ? 'prev' : kind;

  const containerClass = isPreview
    ? `widget-container widget-preview-box kind-${kind} theme-${theme}`
    : `widget-container kind-${kind} theme-${theme}`;

  const renderWindowActions = () => {
    if (isPreview) return null;
    return (
      <div className="widget-win-actions no-drag">
        {typeof onRestoreMain === 'function' && (
          <button
            type="button"
            tabIndex={-1}
            className="widget-win-btn"
            title="Open Baladio"
            aria-label="Open Baladio"
            onClick={handleAction(onRestoreMain)}
          >
            <ArrowUpRight size={12} strokeWidth={2.4} />
          </button>
        )}
        {typeof onClose === 'function' && (
          <button
            type="button"
            tabIndex={-1}
            className="widget-win-btn widget-win-btn-close"
            title="Hide Widget"
            aria-label="Hide Widget"
            onClick={handleAction(onClose)}
          >
            <X size={12} strokeWidth={2.4} />
          </button>
        )}
      </div>
    );
  };

  return (
    <div
      className={containerClass}
      id={isPreview ? undefined : 'widget-container'}
      style={style}
      onDoubleClick={onDoubleClick}
    >
      {/* Ambient blurred cover art aura */}
      <AnimatePresence initial={false}>
        {hasCover && (
          <motion.div
            key={`ambient-${coverKey}`}
            aria-hidden="true"
            className="widget-ambient-art"
            style={{ backgroundImage: `url("${playback.coverUrl}")` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          />
        )}
      </AnimatePresence>
      <div className="widget-glass-sheen" aria-hidden="true" />

      <AnimatePresence mode="wait" initial={false}>
        {kind === 'pill' && (
          <motion.div
            key="pill"
            id={isPreview ? undefined : 'layout-pill'}
            className="layout-section pill-content"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={LAYOUT_TRANSITION}
          >
            <div className="pill-top">
              <div
                className="drag-handle drag-handle-pill"
                id={isPreview ? undefined : 'pill-drag-handle'}
                title={isPreview ? undefined : 'Drag to move'}
              >
                <span className="widget-grab-pill is-vertical" />
              </div>
              <div
                className={`pill-cover-wrap${playback.isPlaying ? ' is-playing' : ''}`}
                id={isPreview ? undefined : 'pill-cover-wrap'}
              >
                {renderArtwork('pill-cover-img', 'pill-cover-img', 'pill-cover-placeholder', 'pill-cover-placeholder', 18)}
              </div>
              <div className="pill-info">
                <div className="pill-title" id={isPreview ? undefined : 'pill-title'}>
                  <EmojiText text={title} />
                </div>
                <div className="pill-artist" id={isPreview ? undefined : 'pill-artist'}>
                  <EmojiText text={artist} />
                </div>
              </div>
              <div className="pill-controls no-drag">
                <motion.button
                  tabIndex={-1}
                  type="button"
                  id={isPreview ? undefined : 'pill-btn-prev'}
                  className="widget-btn"
                  title="Previous"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleAction(onPrev)}
                >
                  <SkipBack size={14} fill="currentColor" strokeWidth={2} />
                </motion.button>
                <motion.button
                  tabIndex={-1}
                  type="button"
                  id={isPreview ? undefined : 'pill-btn-play'}
                  className="widget-btn widget-btn-play"
                  title="Play / Pause"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleAction(onTogglePlay)}
                >
                  {playIcon}
                </motion.button>
                <motion.button
                  tabIndex={-1}
                  type="button"
                  id={isPreview ? undefined : 'pill-btn-next'}
                  className="widget-btn"
                  title="Next"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleAction(onNext)}
                >
                  <SkipForward size={14} fill="currentColor" strokeWidth={2} />
                </motion.button>
              </div>
            </div>
            <div className="pill-seek-wrap no-drag">
              <WavySeekBar
                containerId={`${idPrefix}-seek-container`}
                svgId={`${idPrefix}-seek-svg`}
                playedId={`${idPrefix}-track-played`}
                unplayedId={`${idPrefix}-track-unplayed`}
                knobId={`${idPrefix}-knob`}
                currentTime={playback.currentTime}
                duration={playback.duration}
                isPlaying={playback.isPlaying}
                cy={5}
                amplitude={isPreview ? 2.1 : 2.5}
                knobRadius={3.8}
                defaultWidth={240}
                getLiveProgress={getLiveProgress}
                onSeek={onSeek}
              />
            </div>
          </motion.div>
        )}

        {kind === 'card' && (
          <motion.div
            key="card"
            id={isPreview ? undefined : 'layout-card'}
            className="layout-section card-content"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={LAYOUT_TRANSITION}
          >
            <div className="card-header-bar">
              <div
                className="drag-handle drag-handle-card"
                id={isPreview ? undefined : 'card-drag-handle'}
                title={isPreview ? undefined : 'Drag to move'}
              >
                <span className="widget-grab-pill is-horizontal" />
              </div>
              {renderWindowActions()}
            </div>

            <div className="card-cover-wrap" id={isPreview ? undefined : 'card-cover-wrap'}>
              {renderArtwork('card-cover-img', 'card-cover-img', 'card-cover-placeholder', 'card-cover-placeholder', 46)}
              <div className="card-cover-vignette" aria-hidden="true" />
            </div>

            <div className="card-meta">
              <div className="card-title" id={isPreview ? undefined : 'card-title'}>
                <EmojiText text={title} />
              </div>
              <div className="card-artist" id={isPreview ? undefined : 'card-artist'}>
                <EmojiText text={artist} />
              </div>
            </div>

            <div className="card-seek-block no-drag">
              <div className="card-seek-wrap">
                <WavySeekBar
                  containerId={`${idPrefix}-seek-container`}
                  svgId={`${idPrefix}-seek-svg`}
                  playedId={`${idPrefix}-track-played`}
                  unplayedId={`${idPrefix}-track-unplayed`}
                  knobId={`${idPrefix}-knob`}
                  currentTime={playback.currentTime}
                  duration={playback.duration}
                  isPlaying={playback.isPlaying}
                  cy={7}
                  amplitude={3.0}
                  knobRadius={4.3}
                  defaultWidth={228}
                  getLiveProgress={getLiveProgress}
                  onSeek={onSeek}
                />
              </div>
              <div className="card-time-row">
                <span>{formatWidgetTime(liveClock)}</span>
                <span>{formatWidgetTime(playback.duration > 0 ? playback.duration / (playback.speed > 0 ? playback.speed : 1) : 0)}</span>
              </div>
            </div>

            <div className="card-controls no-drag">
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'card-btn-prev'}
                className="widget-btn"
                title="Previous"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onPrev)}
              >
                <SkipBack size={17} fill="currentColor" strokeWidth={2} />
              </motion.button>
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'card-btn-play'}
                className="widget-btn widget-btn-play"
                title="Play / Pause"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onTogglePlay)}
              >
                {playIcon}
              </motion.button>
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'card-btn-next'}
                className="widget-btn"
                title="Next"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onNext)}
              >
                <SkipForward size={17} fill="currentColor" strokeWidth={2} />
              </motion.button>
            </div>
          </motion.div>
        )}

        {kind === 'mini' && (
          <motion.div
            key="mini"
            id={isPreview ? undefined : 'layout-mini'}
            className="layout-section mini-content"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={LAYOUT_TRANSITION}
          >
            <div className="mini-top">
              <div
                className="drag-handle drag-handle-mini"
                id={isPreview ? undefined : 'mini-drag-handle'}
                title={isPreview ? undefined : 'Drag to move'}
              >
                <span className="widget-grab-pill is-vertical" />
              </div>
              <div className="mini-cover-wrap" id={isPreview ? undefined : 'mini-cover-wrap'}>
                {renderArtwork('mini-cover-img', 'mini-cover-img', 'mini-cover-placeholder', 'card-cover-placeholder', 22)}
                {hasCover && playback.isPlaying && (
                  <div className="mini-cover-eq">
                    <WidgetEqualizer active />
                  </div>
                )}
              </div>
              <div className="mini-info">
                <div className="mini-title" id={isPreview ? undefined : 'mini-title'}>
                  <EmojiText text={title} />
                </div>
                <div className="mini-artist" id={isPreview ? undefined : 'mini-artist'}>
                  <EmojiText text={artist} />
                </div>
                <div className="mini-time" id={isPreview ? undefined : 'mini-time'}>
                  {formatWidgetTime(liveClock)} / {formatWidgetTime(playback.duration > 0 ? playback.duration / (playback.speed > 0 ? playback.speed : 1) : 0)}
                </div>
              </div>
              {renderWindowActions()}
            </div>
            <div className="mini-controls no-drag">
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'mini-btn-random'}
                className="widget-btn"
                title="Random Song"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onRandom)}
              >
                <Shuffle size={14} strokeWidth={2} />
              </motion.button>
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'mini-btn-prev'}
                className="widget-btn"
                title="Previous"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onPrev)}
              >
                <SkipBack size={15} fill="currentColor" strokeWidth={2} />
              </motion.button>
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'mini-btn-play'}
                className="widget-btn widget-btn-play"
                title="Play / Pause"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onTogglePlay)}
              >
                {playIcon}
              </motion.button>
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'mini-btn-next'}
                className="widget-btn"
                title="Next"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onNext)}
              >
                <SkipForward size={15} fill="currentColor" strokeWidth={2} />
              </motion.button>
              <motion.button
                tabIndex={-1}
                type="button"
                id={isPreview ? undefined : 'mini-btn-loop'}
                className={`widget-btn${playback.loopMode > 0 ? ' active' : ''}`}
                title={playback.loopMode === 1 ? 'Loop: One Song' : playback.loopMode === 2 ? 'Loop: Playlist' : 'Loop: Off'}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleAction(onLoop)}
              >
                {playback.loopMode === 1 ? <Repeat1 size={14} strokeWidth={2.2} /> : <Repeat size={14} strokeWidth={2} />}
              </motion.button>
            </div>
            <div className="mini-seek-wrap no-drag">
              <WavySeekBar
                containerId={`${idPrefix}-seek-container`}
                svgId={`${idPrefix}-seek-svg`}
                playedId={`${idPrefix}-track-played`}
                unplayedId={`${idPrefix}-track-unplayed`}
                knobId={`${idPrefix}-knob`}
                currentTime={playback.currentTime}
                duration={playback.duration}
                isPlaying={playback.isPlaying}
                cy={7}
                amplitude={2.9}
                knobRadius={4.3}
                defaultWidth={304}
                getLiveProgress={getLiveProgress}
                onSeek={onSeek}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
