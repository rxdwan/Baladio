// src/components/PlaylistSongs.jsx
// Virtualized playlist song rows via @tanstack/react-virtual in normal mode,
// and pointer drag-to-reorder in reorder mode.

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Check, GripHorizontal, ListPlus, Settings, X } from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { formatTime, toTitleCase } from '../utils/format.js';
import EmojiText from './AppleEmoji.jsx';

const ICON_DRAG_HANDLE = <GripHorizontal size={14} strokeWidth={2.5} />;
const ICON_QUEUE_ADD = <ListPlus size={13} strokeWidth={2.2} />;
const ICON_CHECK = <Check size={13} strokeWidth={2.5} />;
const ICON_SETTINGS = <Settings size={13} strokeWidth={2} />;
const ICON_REMOVE = <X size={14} strokeWidth={2.5} />;

const PlaylistSongRow = memo(function PlaylistSongRow({
  song,
  index,
  playlist,
  plSongs,
  coverUrl,
  isPlaying,
  reorderMode,
  dragStateClass,
  onHandlePointerDown,
}) {
  const [queueAdded, setQueueAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleRowClick = useCallback(() => {
    if (reorderMode) return;
    if (typeof window.setCurrentPlayingPlaylistId === 'function') {
      window.setCurrentPlayingPlaylistId(playlist.id);
    }
    if (typeof window.playSongFromList === 'function') {
      window.playSongFromList(plSongs, index, `Playlist: ${toTitleCase(playlist.name)}`);
    }
  }, [reorderMode, playlist, plSongs, index]);

  const handleQueue = useCallback((e) => {
    e.stopPropagation();
    if (typeof window.addToQueue === 'function') {
      window.addToQueue(song, null);
    }
    setQueueAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setQueueAdded(false), 1800);
  }, [song]);

  const handleSettings = useCallback((e) => {
    e.stopPropagation();
    if (typeof window.openSettings === 'function') {
      window.openSettings(song, 'playlist');
    }
  }, [song]);

  const handleRemove = useCallback((e) => {
    e.stopPropagation();
    if (typeof window.removeFromPlaylist === 'function') {
      window.removeFromPlaylist(playlist.id, song.id);
    }
  }, [playlist.id, song.id]);

  return (
    <div
      className={`playlist-song-row${isPlaying ? ' playing' : ''}${dragStateClass ? ` ${dragStateClass}` : ''}`}
      data-song-id={song.id}
      onClick={handleRowClick}
    >
      <div
        className="ps-drag-handle"
        title="Drag to reorder"
        onPointerDown={(e) => onHandlePointerDown?.(e, song.id)}
      >
        {ICON_DRAG_HANDLE}
      </div>
      <img
        src={coverUrl}
        alt=""
        loading="lazy"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = '/api/cover/default';
        }}
      />
      <span className="ps-title"><EmojiText text={toTitleCase(song.title)} /></span>
      <span className="ps-artist"><EmojiText text={toTitleCase(song.artist)} /></span>
      <span className="ps-duration">{formatTime(song.duration)}</span>
      <button
        className={`ps-queue${queueAdded ? ' queue-added' : ''}`}
        title="Add to Queue"
        onClick={handleQueue}
      >
        {queueAdded ? ICON_CHECK : ICON_QUEUE_ADD}
      </button>
      <button className="ps-settings" title="Settings" onClick={handleSettings}>
        {ICON_SETTINGS}
      </button>
      <button className="ps-remove" title="Remove" onClick={handleRemove}>
        {ICON_REMOVE}
      </button>
    </div>
  );
});

export default function PlaylistSongs() {
  const activePlaylistId = useLibraryStore((s) => s.activePlaylistId);
  const reorderMode = useLibraryStore((s) => s.playlistReorderMode);
  const playlists = useLibraryStore((s) => s.playlists);
  const allSongs = useLibraryStore((s) => s.allSongs);
  const coverBustMap = useLibraryStore((s) => s.coverBustMap);
  const defaultCoverVersion = useLibraryStore((s) => s.defaultCoverVersion);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);
  const currentSongId = usePlayerStore((s) => s.currentSong?.id ?? null);

  const [dragInfo, setDragInfo] = useState(null); // { srcId, overId, pos: 'top'|'bottom' }
  const dragRef = useRef(null);
  const listRef = useRef(null);

  const playlist = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) || null,
    [playlists, activePlaylistId]
  );

  const plSongs = useMemo(() => {
    if (!playlist) return [];
    const byId = new Map(allSongs.map((s) => [s.id, s]));
    return playlist.songs.map((id) => byId.get(id)).filter(Boolean);
  }, [playlist, allSongs]);

  const rowVirtualizer = useVirtualizer({
    count: reorderMode ? 0 : plSongs.length,
    getScrollElement: () => document.getElementById('view-playlist'),
    estimateSize: () => 66,
    overscan: 6,
  });

  useEffect(() => {
    if (!reorderMode && plSongs.length > 0) {
      rowVirtualizer.measure();
    }
  }, [reorderMode, plSongs.length, activePlaylistId, rowVirtualizer]);

  useEffect(() => {
    const el = listRef.current;
    if (!el || reorderMode) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) rowVirtualizer.measure();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [reorderMode, rowVirtualizer]);

  const handlePointerDown = useCallback((e, srcId) => {
    if (!reorderMode || !playlist) return;
    e.preventDefault();
    const row = e.currentTarget.closest('.playlist-song-row');
    if (!row) return;

    const rect = row.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;

    // Create visual drag ghost matching vanilla behavior
    document.getElementById('ps-drag-ghost')?.remove();
    const ghost = row.cloneNode(true);
    ghost.id = 'ps-drag-ghost';
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    ghost.querySelectorAll('button').forEach((b) => b.remove());
    document.body.appendChild(ghost);

    dragRef.current = { srcId, overId: null, pos: null, ghost, offsetX, offsetY };
    setDragInfo({ srcId, overId: null, pos: null });

    const onMove = (ev) => {
      const state = dragRef.current;
      if (!state) return;
      state.ghost.style.left = `${ev.clientX - state.offsetX}px`;
      state.ghost.style.top = `${ev.clientY - state.offsetY}px`;

      state.ghost.style.display = 'none';
      const el = document.elementFromPoint(ev.clientX, ev.clientY - state.offsetY + 20);
      state.ghost.style.display = '';
      const target = el?.closest('.playlist-song-row');
      const targetId = target?.dataset?.songId;

      if (target && targetId && targetId !== state.srcId) {
        const r = target.getBoundingClientRect();
        const pos = ev.clientY < r.top + r.height / 2 ? 'top' : 'bottom';
        if (state.overId !== targetId || state.pos !== pos) {
          state.overId = targetId;
          state.pos = pos;
          setDragInfo({ srcId: state.srcId, overId: targetId, pos });
        }
      } else if (state.overId !== null) {
        state.overId = null;
        state.pos = null;
        setDragInfo({ srcId: state.srcId, overId: null, pos: null });
      }
    };

    const onUp = async () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      const state = dragRef.current;
      dragRef.current = null;
      if (state?.ghost) state.ghost.remove();
      setDragInfo(null);

      if (!state || !state.overId || state.overId === state.srcId) return;

      const currentOrder = plSongs.map((s) => s.id);
      const fromIdx = currentOrder.indexOf(state.srcId);
      if (fromIdx === -1) return;
      currentOrder.splice(fromIdx, 1);
      let toIdx = currentOrder.indexOf(state.overId);
      if (toIdx === -1) return;
      if (state.pos === 'bottom') toIdx += 1;
      currentOrder.splice(toIdx, 0, state.srcId);

      // Optimistically update React playlist order
      const updatedPlaylists = useLibraryStore.getState().playlists.map((p) =>
        p.id === playlist.id ? { ...p, songs: currentOrder } : p
      );
      useLibraryStore.getState().setPlaylists(updatedPlaylists);

      if (typeof window.onPlaylistReordered === 'function') {
        await window.onPlaylistReordered(playlist.id, currentOrder);
      }
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp, { once: true });
  }, [reorderMode, playlist, plSongs]);

  void coverBustMap;
  void defaultCoverVersion;

  if (!playlist) {
    return <div className="playlist-songs-list" id="playlist-songs" />;
  }

  if (plSongs.length === 0) {
    return (
      <div className="playlist-songs-list" id="playlist-songs">
        <p style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>
          This playlist is empty. Go to Explore to add songs!
        </p>
      </div>
    );
  }

  if (reorderMode) {
    return (
      <div className="playlist-songs-list reorder-mode" id="playlist-songs" ref={listRef}>
        {plSongs.map((song, index) => {
          let dragStateClass = '';
          if (dragInfo) {
            if (dragInfo.srcId === song.id) dragStateClass = 'dragging';
            else if (dragInfo.overId === song.id) {
              dragStateClass = dragInfo.pos === 'top' ? 'drag-over-top' : 'drag-over-bottom';
            }
          }
          return (
            <PlaylistSongRow
              key={song.id}
              song={song}
              index={index}
              playlist={playlist}
              plSongs={plSongs}
              coverUrl={getCoverUrl(song)}
              isPlaying={song.id === currentSongId}
              reorderMode
              dragStateClass={dragStateClass}
              onHandlePointerDown={handlePointerDown}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="playlist-songs-list"
      id="playlist-songs"
      ref={listRef}
      style={{ display: 'block', position: 'relative' }}
    >
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const song = plSongs[virtualRow.index];
          if (!song) return null;
          return (
            <div
              key={song.id}
              data-index={virtualRow.index}
              ref={rowVirtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualRow.start}px)`,
                paddingBottom: '6px',
              }}
            >
              <PlaylistSongRow
                song={song}
                index={virtualRow.index}
                playlist={playlist}
                plSongs={plSongs}
                coverUrl={getCoverUrl(song)}
                isPlaying={song.id === currentSongId}
                reorderMode={false}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
