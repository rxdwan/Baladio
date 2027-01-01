// src/components/ExploreSongs.jsx
// Virtualized Explore song grid powered by @tanstack/react-virtual & Framer Motion.
// - Virtualizes by responsive grid row with ResizeObserver + layout containment
// - Zero-overlap artwork-docked glass actions, live Playing equalizer, and async cover decoding

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Check, Compass, FolderOpen, ListPlus, Music, NotebookPen, Pause, Play, Plus } from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { formatTime, toTitleCase } from '../utils/format.js';
import EmojiText from './AppleEmoji.jsx';

const ICON_PLAY = <Play size={16} fill="currentColor" strokeWidth={0} style={{ marginLeft: 1 }} />;
const ICON_PAUSE = <Pause size={15} fill="currentColor" strokeWidth={0} />;
const ICON_QUEUE_ADD = <ListPlus size={13} strokeWidth={2.2} />;
const ICON_CHECK = <Check size={13} strokeWidth={2.5} />;
const ICON_SETTINGS = <NotebookPen size={13} strokeWidth={2} />;
const ICON_PLUS = <Plus size={14} strokeWidth={2.5} />;

function MiniEqualizer({ active }) {
  if (!active) return null;
  return (
    <span className="song-card-eq" aria-hidden="true">
      {[0, 0.16, 0.08].map((delay, i) => (
        <motion.span
          key={i}
          className="song-card-eq-bar"
          animate={{ scaleY: [0.32, 1, 0.45, 0.88, 0.32] }}
          transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut', delay }}
        />
      ))}
    </span>
  );
}

const SongCard = memo(function SongCard({
  song,
  index,
  coverUrl,
  isCurrent,
  isAudioPlaying,
  onPlayAtIndex,
  onTogglePlay,
}) {
  const [queueAdded, setQueueAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleCardClick = useCallback(() => {
    onPlayAtIndex(index);
  }, [onPlayAtIndex, index]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      onPlayAtIndex(index);
    }
  }, [onPlayAtIndex, index]);

  const handlePlayBtnClick = useCallback((e) => {
    e.stopPropagation();
    if (isCurrent) {
      onTogglePlay();
    } else {
      onPlayAtIndex(index);
    }
  }, [isCurrent, onTogglePlay, onPlayAtIndex, index]);

  const handleAddToQueue = useCallback((e) => {
    e.stopPropagation();
    if (typeof window.addToQueue === 'function') {
      window.addToQueue(song, null);
    }
    setQueueAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setQueueAdded(false), 1800);
  }, [song]);

  const handleOpenSettings = useCallback((e) => {
    e.stopPropagation();
    if (typeof window.openSettings === 'function') {
      window.openSettings(song);
    }
  }, [song]);

  const handleAddToPlaylist = useCallback((e) => {
    e.stopPropagation();
    if (typeof window.openAddToPlaylistModal === 'function') {
      window.openAddToPlaylistModal(song);
    }
  }, [song]);

  const displayTitle = toTitleCase(song.title || 'Untitled');
  const displayArtist = toTitleCase(song.artist || 'Unknown Artist');
  const durationLabel = song.duration > 0 ? formatTime(song.duration) : '';
  const isNew = Boolean(
    song.addedAt
      ? (Date.now() - song.addedAt) >= 0 && (Date.now() - song.addedAt) < 24 * 60 * 60 * 1000
      : song.isNew
  );

  return (
    <article
      className={`song-card${isCurrent ? ' playing' : ''}`}
      data-song-id={song.id}
      tabIndex={0}
      role="button"
      aria-label={`Play ${displayTitle} by ${displayArtist}`}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
    >
      <div className="song-card-img-wrapper">
        <img
          src={coverUrl}
          alt=""
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/api/cover/default';
          }}
        />

        <div className="song-card-scrim" aria-hidden="true" />

        {isNew && (
          <div className="song-card-new-badge" title="Added in the last 24 hours">
            NEW
          </div>
        )}

        {/* Artwork-docked glass quick actions (top-right, never overlaps metadata) */}
        <div className="song-card-actions">
          <button
            type="button"
            className={`song-card-action-btn add-to-queue-icon${queueAdded ? ' queue-added' : ''}`}
            title="Add to Queue"
            aria-label="Add to Queue"
            onClick={handleAddToQueue}
          >
            {queueAdded ? ICON_CHECK : ICON_QUEUE_ADD}
          </button>
          <button
            type="button"
            className="song-card-action-btn settings-icon"
            title="Edit Song Metadata"
            aria-label="Edit Song Metadata"
            onClick={handleOpenSettings}
          >
            {ICON_SETTINGS}
          </button>
          <button
            type="button"
            className="song-card-action-btn add-to-playlist-icon"
            title="Add to Playlist"
            aria-label="Add to Playlist"
            onClick={handleAddToPlaylist}
          >
            {ICON_PLUS}
          </button>
        </div>

        {/* Bottom-left live Playing pill or hover duration tag */}
        {isCurrent ? (
          <div className="song-card-status-pill active">
            <MiniEqualizer active={isAudioPlaying} />
            <span>{isAudioPlaying ? 'Playing' : 'Paused'}</span>
          </div>
        ) : durationLabel ? (
          <div className="song-card-status-pill">{durationLabel}</div>
        ) : null}

        {/* Bottom-right Play / Pause floating glass button */}
        <button
          type="button"
          className={`song-card-play-fab${isCurrent ? ' active' : ''}`}
          title={isCurrent && isAudioPlaying ? 'Pause' : 'Play'}
          aria-label={isCurrent && isAudioPlaying ? 'Pause' : 'Play'}
          onClick={handlePlayBtnClick}
        >
          {isCurrent && isAudioPlaying ? ICON_PAUSE : ICON_PLAY}
        </button>
      </div>

      <div className="song-card-info">
        <span className="song-card-title" title={displayTitle}>
          <EmojiText text={displayTitle} />
        </span>
        <span className="song-card-artist" title={displayArtist}>
          <EmojiText text={displayArtist} />
        </span>
      </div>
    </article>
  );
});

export default function ExploreSongs() {
  const allSongs = useLibraryStore((s) => s.allSongs);
  // Subscribe to cache-busting stamps so cover edits trigger row re-renders
  const coverBustMap = useLibraryStore((s) => s.coverBustMap);
  const defaultCoverVersion = useLibraryStore((s) => s.defaultCoverVersion);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);
  const currentSongId = usePlayerStore((s) => s.currentSong?.id ?? null);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  const containerRef = useRef(null);
  const [layout, setLayout] = useState({ width: 0, viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280 });

  const sortedSongs = useMemo(() => (
    [...allSongs].sort((a, b) =>
      (a.title || '').trim().localeCompare((b.title || '').trim(), undefined, { sensitivity: 'base' })
    )
  ), [allSongs]);

  const sortedSongsRef = useRef(sortedSongs);
  sortedSongsRef.current = sortedSongs;

  const handlePlayAtIndex = useCallback((idx) => {
    if (typeof window.playSongFromList === 'function') {
      window.playSongFromList(sortedSongsRef.current, idx, 'Explore');
    }
  }, []);

  const handleTogglePlay = useCallback(() => {
    document.getElementById('btn-play-pause')?.click();
  }, []);

  useEffect(() => {
    const badge = document.getElementById('explore-count');
    if (badge) {
      badge.textContent = allSongs.length ? `${allSongs.length} songs` : '';
    }
  }, [allSongs.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      const vw = window.innerWidth;
      setLayout((prev) => (prev.width === w && prev.viewportWidth === vw ? prev : { width: w, viewportWidth: vw }));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [allSongs.length]);

  const isMobile = layout.viewportWidth <= 768;
  const minColWidth = isMobile ? 148 : 174;
  const gap = isMobile ? 12 : 18;
  const effectiveWidth = layout.width > 0 ? layout.width : Math.max(minColWidth, layout.viewportWidth - (isMobile ? 40 : 280));
  const cols = Math.max(1, Math.floor((effectiveWidth + gap) / (minColWidth + gap)));
  const colWidth = (effectiveWidth - gap * (cols - 1)) / cols;
  // Exact row height: square cover (colWidth - 22) + card pad/border (22) + img mb (10) + info (38) + row gap
  const estimatedRowHeight = Math.round(colWidth + 48 + gap);
  const rowCount = Math.ceil(sortedSongs.length / cols);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => document.getElementById('view-explore'),
    estimateSize: () => estimatedRowHeight,
    overscan: 8,
  });

  // Re-measure virtual rows when container width, column count, or song list changes
  useEffect(() => {
    if (layout.width > 0 && rowCount > 0) {
      rowVirtualizer.measure();
    }
  }, [layout.width, cols, estimatedRowHeight, rowCount, rowVirtualizer]);

  if (allSongs.length === 0) {
    return (
      <div className="grid-container" id="explore-songs">
        <div style={{
          gridColumn: '1 / -1',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 20px',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          height: '100%',
        }}>
          <Music size={64} strokeWidth={1.5} style={{ marginBottom: 24, opacity: 0.5 }} />
          <h3 style={{ color: 'var(--text-primary)', marginBottom: 12, fontWeight: 600, fontSize: '1.2rem' }}>
            Your library is empty
          </h3>
          <p style={{ maxWidth: 440, lineHeight: 1.6, fontSize: '0.95rem', marginBottom: 20 }}>
            Download music via the <strong>Discover</strong> page, or place your audio files into your songs folder and refresh.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              className="btn-glass"
              id="btn-explore-empty-open-folder"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 999, cursor: 'pointer', fontSize: '0.88rem' }}
              onClick={() => {
                if (window.electronAPI?.openSongsFolder) {
                  window.electronAPI.openSongsFolder();
                } else if (typeof window.showToast === 'function') {
                  window.showToast('Place audio files in your Baladio music folder and refresh', 'FromBottom', 'accent');
                }
              }}
            >
              <FolderOpen size={15} strokeWidth={2} />
              Open Songs Folder
            </button>
            <button
              className="btn-primary"
              id="btn-explore-empty-discovery"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 999, cursor: 'pointer', fontSize: '0.88rem' }}
              onClick={() => useLibraryStore.getState().setActiveView('discover')}
            >
              <Compass size={15} strokeWidth={2} />
              Discover Music
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Force coverUrl recomputation when coverBustMap / defaultCoverVersion change
  void coverBustMap;
  void defaultCoverVersion;

  return (
    <div
      id="explore-songs"
      ref={containerRef}
      style={{ padding: '4px 0 20px', position: 'relative' }}
    >
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const startIndex = virtualRow.index * cols;
          const rowSongs = sortedSongs.slice(startIndex, startIndex + cols);
          return (
            <div
              key={virtualRow.key}
              data-index={virtualRow.index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${estimatedRowHeight}px`,
                boxSizing: 'border-box',
                transform: `translateY(${virtualRow.start}px)`,
                display: 'grid',
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gap: `${gap}px`,
                paddingBottom: `${gap}px`,
              }}
            >
              {rowSongs.map((song, colIdx) => {
                const isCurrent = song.id === currentSongId;
                return (
                  <SongCard
                    key={song.id}
                    song={song}
                    index={startIndex + colIdx}
                    coverUrl={getCoverUrl(song)}
                    isCurrent={isCurrent}
                    isAudioPlaying={isCurrent && isPlaying}
                    onPlayAtIndex={handlePlayAtIndex}
                    onTogglePlay={handleTogglePlay}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
