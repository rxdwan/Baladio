// src/components/ManageModal.jsx
// Manage modal (Manage Lyrics & Cover Art Manager)
// Powered by Radix UI Dialog + Radix UI Tabs + Framer Motion + TanStack Query.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Ban,
  Check,
  ChevronLeft,
  FileText,
  Image as ImageIcon,
  Layers,
  Mic,
  Music,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { EmojiText } from './AppleEmoji.jsx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';

function formatSecs(secs) {
  if (!secs) return '';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function isNullishLabel(val) {
  if (typeof val !== 'string') return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return /^(?:\(?\s*(?:null|nil|none|undefined|n\/a|na|unknown|unknown\s+(?:artist|title|album)|-+)\s*\)?)$/i.test(trimmed);
}

async function fetchWithTimeout(url, options = {}) {
  const { timeout = 10000, ...rest } = options;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { ...rest, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function SkeletonPulseBlock({ className, delay = 0 }) {
  return (
    <motion.div
      className={`yt-skeleton-block ${className}`}
      animate={{ opacity: [0.45, 0.9, 0.45] }}
      transition={{
        duration: 1.35,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    />
  );
}

function MediaRowSkeleton({ index = 0 }) {
  const delay = (index % 5) * 0.08;
  return (
    <div className="disc-cover-row yt-result-skeleton" aria-hidden="true">
      <SkeletonPulseBlock className="disc-skeleton-thumb" delay={delay} />
      <div className="disc-cover-info">
        <SkeletonPulseBlock className="yt-skeleton-title" delay={delay + 0.05} />
        <SkeletonPulseBlock className="yt-skeleton-meta" delay={delay + 0.1} />
      </div>
      <SkeletonPulseBlock className="disc-skeleton-badge" delay={delay + 0.08} />
      <SkeletonPulseBlock className="yt-skeleton-btn-lg" delay={delay + 0.12} />
    </div>
  );
}

// ── Section 1: Manage Lyrics (Standardized Library Manager + Candidate Picker) ──
const LYRIC_FILTERS = [
  { id: 'all', label: 'All', icon: null },
  { id: 'no-lyrics', label: 'No Lyrics', icon: <Ban size={13} strokeWidth={2} /> },
  { id: 'synced', label: 'Synced (LRC)', icon: <Mic size={13} strokeWidth={2} /> },
  { id: 'plain', label: 'Plain Text', icon: <FileText size={13} strokeWidth={2} /> },
  { id: 'uploaded', label: 'Uploaded', icon: <Upload size={13} strokeWidth={2} /> },
];

function getLyricsBadge(song) {
  if (!song.hasLyrics) return ['no-cover', 'No Lyrics'];
  if (song.lyricsSource === 'local_upload') return ['custom', song.lyricsSynced ? 'Uploaded · LRC' : 'Uploaded'];
  if (song.lyricsSynced) return ['itunes', 'Synced'];
  return ['id3', 'Plain'];
}

function LyricsManagerSection() {
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);
  const currentSongId = usePlayerStore((s) => s.currentSong?.id ?? null);
  const addToast = useUIStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [activeSong, setActiveSong] = useState(null);
  const [busySongId, setBusySongId] = useState(null);
  const [savingTrackId, setSavingTrackId] = useState(null);

  const { data: songs, isFetching: libraryLoading, error: libraryError } = useQuery({
    queryKey: ['library-covers'],
    queryFn: async () => {
      const res = await fetch('/api/library');
      if (!res.ok) throw new Error('Failed to load library');
      return res.json();
    },
    staleTime: 30_000,
  });

  const filteredSongs = useMemo(() => {
    if (!Array.isArray(songs)) return [];
    let list;
    switch (filter) {
      case 'no-lyrics':
        list = songs.filter((s) => !s.hasLyrics);
        break;
      case 'synced':
        list = songs.filter((s) => s.hasLyrics && s.lyricsSynced);
        break;
      case 'plain':
        list = songs.filter((s) => s.hasLyrics && !s.lyricsSynced);
        break;
      case 'uploaded':
        list = songs.filter((s) => s.hasLyrics && s.lyricsSource === 'local_upload');
        break;
      case 'all':
      default:
        list = songs;
    }
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.artist || '').toLowerCase().includes(q)
    );
  }, [songs, filter, query]);

  const {
    data: rawCandidates,
    isFetching: candidatesLoading,
    error: candidatesError,
  } = useQuery({
    queryKey: ['discovery-lyrics-candidates', activeSong?.id],
    enabled: Boolean(activeSong?.id) && navigator.onLine,
    queryFn: async () => {
      const res = await fetchWithTimeout(
        `/api/discovery/lyrics-candidates?songId=${encodeURIComponent(activeSong.id)}`,
        { timeout: 10000 }
      );
      if (!res.ok) throw new Error('Failed to load candidates');
      return res.json();
    },
    staleTime: 60_000,
  });

  const candidates = useMemo(() => {
    if (!Array.isArray(rawCandidates)) return [];
    return rawCandidates.filter(
      (c) => c && c.trackId && !isNullishLabel(c.trackName) && !isNullishLabel(c.artistName)
    );
  }, [rawCandidates]);

  const syncAfterLyricsMutation = (songId) => {
    queryClient.invalidateQueries({ queryKey: ['library-covers'] });
    queryClient.invalidateQueries({ queryKey: ['discovery-lyrics-candidates', songId] });
    if (currentSongId && currentSongId === songId) {
      useUIStore.getState().setLyricsData(null);
      window.fetchLyricsForCurrentSong?.();
    }
  };

  const handleUploadFile = (e, songId) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !songId) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const content = ev.target?.result;
      setBusySongId(songId);
      try {
        const upRes = await fetch(`/api/lyrics/upload/${songId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        });
        const upData = await upRes.json();
        if (upData.success) {
          addToast('Lyrics uploaded!', 'FromBottom', 'green');
          syncAfterLyricsMutation(songId);
        } else {
          throw new Error(upData.error || 'Upload failed');
        }
      } catch {
        addToast('Failed to upload lyrics', 'FromBottom', 'red');
      } finally {
        setBusySongId(null);
      }
    };
    reader.readAsText(file);
  };

  const handleAutoFetch = async (song) => {
    if (!navigator.onLine) {
      addToast('You are offline', 'FromBottom', 'red');
      return;
    }
    setBusySongId(song.id);
    try {
      const res = await fetchWithTimeout(`/api/lyrics/${encodeURIComponent(song.id)}`, { timeout: 12000 });
      const data = await res.json();
      if (data.status === 'found') {
        addToast('Lyrics fetched!', 'FromBottom', 'green');
        syncAfterLyricsMutation(song.id);
      } else if (data.status === 'fuzzy_pending') {
        addToast('Multiple matches found — choose one', 'FromBottom', 'accent');
        setActiveSong(song);
      } else {
        addToast('No exact lyrics found — browse matches manually', 'FromBottom', 'accent');
        setActiveSong(song);
      }
    } catch {
      addToast('Lyrics fetch failed', 'FromBottom', 'red');
    } finally {
      setBusySongId(null);
    }
  };

  const handleRemoveLyrics = async (songId) => {
    setBusySongId(songId);
    try {
      const res = await fetchWithTimeout(`/api/lyrics/${encodeURIComponent(songId)}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('Lyrics removed', 'FromBottom', 'green');
        syncAfterLyricsMutation(songId);
      } else {
        addToast('Failed to remove lyrics', 'FromBottom', 'red');
      }
    } catch {
      addToast('Failed to remove lyrics', 'FromBottom', 'red');
    } finally {
      setBusySongId(null);
    }
  };

  const handleSaveCandidate = async (trackId) => {
    if (!navigator.onLine) {
      addToast('You are offline', 'FromBottom', 'red');
      return;
    }
    if (!activeSong?.id) return;
    setSavingTrackId(trackId);
    try {
      const res = await fetchWithTimeout('/api/discovery/lyrics-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId: activeSong.id, trackId }),
        timeout: 10000,
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Save failed');

      queryClient.setQueryData(['discovery-lyrics-candidates', activeSong.id], (prev) =>
        Array.isArray(prev)
          ? prev.map((c) => ({ ...c, isCurrent: c.trackId === trackId }))
          : prev
      );
      syncAfterLyricsMutation(activeSong.id);
      addToast('Lyrics updated!', 'FromBottom', 'green');
    } catch {
      addToast('Failed to save lyrics', 'FromBottom', 'red');
    } finally {
      setSavingTrackId(null);
    }
  };

  if (activeSong) {
    const liveSong = (Array.isArray(songs) && songs.find((s) => s.id === activeSong.id)) || activeSong;
    return (
      <div className="discovery-section active" id="disc-section-lyrics">
        <div className="disc-lyrics-subhdr">
          <button
            type="button"
            className="disc-cover-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            onClick={() => setActiveSong(null)}
          >
            <ChevronLeft size={14} strokeWidth={2.2} />
            Back
          </button>

          <img
            className="disc-song-option-thumb"
            src={getCoverUrl(liveSong)}
            alt=""
            onError={(e) => { e.currentTarget.src = '/api/cover/default'; }}
          />
          <div className="disc-cover-info">
            <div className="disc-cover-title"><EmojiText text={liveSong.title} /></div>
            <div className="disc-cover-artist"><EmojiText text={liveSong.artist} /></div>
          </div>

          <div className="disc-cover-actions">
            <label className="disc-cover-btn" title="Upload .lrc or .txt file" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Upload size={12} strokeWidth={2} />
              Upload .lrc
              <input
                type="file"
                accept=".lrc,.txt"
                style={{ display: 'none' }}
                onChange={(e) => handleUploadFile(e, liveSong.id)}
              />
            </label>
            {liveSong.hasLyrics && (
              <button
                type="button"
                className="disc-cover-btn danger"
                disabled={busySongId === liveSong.id}
                onClick={() => handleRemoveLyrics(liveSong.id)}
              >
                Remove
              </button>
            )}
          </div>
        </div>

        <div id="disc-lyrics-results" className="disc-results disc-covers-grid">
          {!navigator.onLine && <p className="disc-empty-hint">No internet connection</p>}
          {navigator.onLine && candidatesLoading && (
            <div className="yt-skeleton-list" aria-label="Searching LRCLIB">
              {Array.from({ length: 5 }).map((_, idx) => (
                <MediaRowSkeleton key={`lyr-sk-${idx}`} index={idx} />
              ))}
            </div>
          )}
          {navigator.onLine && !candidatesLoading && candidatesError && (
            <p className="disc-empty-hint">Failed to load online lyrics</p>
          )}
          {navigator.onLine && !candidatesLoading && !candidatesError && candidates.length === 0 && (
            <p className="disc-empty-hint">No valid online lyrics found — try uploading a .lrc or .txt file above.</p>
          )}
          {navigator.onLine && !candidatesLoading && !candidatesError && candidates.map((c) => {
            const dur = c.duration ? formatSecs(c.duration) : '';
            const albumLabel = !isNullishLabel(c.albumName) ? c.albumName.trim() : null;
            const isSaving = savingTrackId === c.trackId;
            return (
              <div key={c.trackId} className="disc-cover-row">
                <div className="disc-cover-thumb-placeholder">
                  <Mic size={18} strokeWidth={1.8} />
                </div>
                <div className="disc-cover-info">
                  <div className="disc-cover-title">
                    <EmojiText text={c.trackName} />
                  </div>
                  <div className="disc-cover-artist">
                    <EmojiText text={c.artistName} />
                    {albumLabel ? <> · <EmojiText text={albumLabel} /></> : ''}
                    {dur ? ` · ${dur}` : ''}
                  </div>
                </div>
                {c.isCurrent && <span className="disc-cover-badge custom">Current</span>}
                <span className={`disc-cover-badge ${c.hasSynced ? 'itunes' : 'id3'}`}>
                  {c.hasSynced ? 'Synced' : 'Plain'}
                </span>
                <div className="disc-cover-actions">
                  <button
                    className={`btn-use-lyric${c.isCurrent ? ' done' : ''}`}
                    disabled={isSaving}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => handleSaveCandidate(c.trackId)}
                  >
                    {isSaving ? (
                      'Saving…'
                    ) : c.isCurrent ? (
                      <>
                        <Check size={13} strokeWidth={2.5} />
                        Saved
                      </>
                    ) : (
                      'Use This'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="discovery-section active" id="disc-section-lyrics">
      <div className="disc-search-bar">
        <Search size={15} strokeWidth={2} />
        <input
          id="disc-lyrics-song-input"
          className="glass-input"
          type="text"
          placeholder="Search songs by title or artist…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="disc-search-clear"
            aria-label="Clear search"
            onClick={() => setQuery('')}
          >
            <X size={14} strokeWidth={2.2} />
          </button>
        )}
      </div>

      <div className="disc-cover-filters">
        {LYRIC_FILTERS.map((f) => (
          <button
            key={f.id}
            className={`disc-filter-chip${filter === f.id ? ' active' : ''}`}
            data-filter={f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.icon}
            {f.label}
          </button>
        ))}
      </div>

      <div id="disc-lyrics-results" className="disc-results disc-covers-grid">
        {libraryLoading && !songs && (
          <div className="yt-skeleton-list" aria-label="Loading library">
            {Array.from({ length: 6 }).map((_, idx) => (
              <MediaRowSkeleton key={`lib-lyr-sk-${idx}`} index={idx} />
            ))}
          </div>
        )}
        {libraryError && <p className="disc-empty-hint">Failed to load library</p>}
        {!libraryError && songs && filteredSongs.length === 0 && (
          <p className="disc-empty-hint">
            {query.trim() ? 'No matching songs found' : 'No songs match this filter'}
          </p>
        )}
        {!libraryError && filteredSongs.map((song) => {
          const hasCover = song.hasCustomCover || song.hasItunesCover || song.hasID3Cover;
          const [badgeClass, badgeText] = getLyricsBadge(song);
          const isBusy = busySongId === song.id;

          return (
            <div key={song.id} className="disc-cover-row" data-id={song.id}>
              {hasCover ? (
                <img className="disc-cover-thumb" src={getCoverUrl(song)} alt="" loading="lazy" />
              ) : (
                <div className="disc-cover-thumb-placeholder">
                  <Music size={18} strokeWidth={1.6} />
                </div>
              )}
              <div className="disc-cover-info">
                <div className="disc-cover-title"><EmojiText text={song.title} /></div>
                <div className="disc-cover-artist"><EmojiText text={song.artist} /></div>
              </div>
              <span className={`disc-cover-badge ${badgeClass}`}>{badgeText}</span>
              <div className="disc-cover-actions">
                {!song.hasLyrics && (
                  <button
                    type="button"
                    className="disc-cover-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    disabled={isBusy}
                    onClick={() => handleAutoFetch(song)}
                  >
                    <Wand2 size={11} strokeWidth={2} />
                    Auto-fetch
                  </button>
                )}
                <button
                  type="button"
                  className="disc-cover-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  disabled={isBusy}
                  onClick={() => setActiveSong(song)}
                >
                  <Search size={11} strokeWidth={2} />
                  {song.hasLyrics ? 'Change' : 'Browse'}
                </button>
                <label className="disc-cover-btn" title="Upload .lrc or .txt" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Upload size={11} strokeWidth={2} />
                  Upload
                  <input
                    type="file"
                    accept=".lrc,.txt"
                    style={{ display: 'none' }}
                    onChange={(e) => handleUploadFile(e, song.id)}
                  />
                </label>
                {song.hasLyrics && (
                  <button
                    type="button"
                    className="disc-cover-btn danger"
                    title="Remove cached lyrics"
                    disabled={isBusy}
                    onClick={() => handleRemoveLyrics(song.id)}
                  >
                    <Trash2 size={11} strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Section 2: Cover Art Manager (Standardized Library Manager) ──────────────
const COVER_FILTERS = [
  { id: 'no-cover', label: 'No Cover', icon: <Ban size={13} strokeWidth={2} /> },
  { id: 'id3', label: 'Embedded (ID3)', icon: <FileText size={13} strokeWidth={2} /> },
  { id: 'itunes', label: 'iTunes Fetched', icon: <Music size={13} strokeWidth={2} /> },
  { id: 'reverted', label: 'Reverted', icon: <RotateCcw size={13} strokeWidth={2} /> },
  { id: 'custom', label: 'User Uploaded', icon: <Upload size={13} strokeWidth={2} /> },
  { id: 'all', label: 'All', icon: null },
];

function getCoverBadge(song) {
  if (song.hasCustomCover) return ['custom', 'User Upload'];
  if (song.hasItunesCover) return ['itunes', 'iTunes'];
  if (song.hasID3Cover) return ['id3', 'Embedded'];
  if (song.coverReverted) return ['reverted', 'Reverted'];
  return ['no-cover', 'No Cover'];
}

function CoverArtSection() {
  const addToast = useUIStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState('no-cover');
  const [query, setQuery] = useState('');
  const [busySongId, setBusySongId] = useState(null);
  const [thumbStamp, setThumbStamp] = useState(() => Date.now());

  const { data: songs, isFetching, error } = useQuery({
    queryKey: ['library-covers'],
    queryFn: async () => {
      const res = await fetch('/api/library');
      if (!res.ok) throw new Error('Failed to load library');
      return res.json();
    },
    staleTime: 30_000,
  });

  const filteredSongs = useMemo(() => {
    if (!Array.isArray(songs)) return [];
    let list;
    switch (filter) {
      case 'no-cover':
        list = songs.filter((s) => !s.hasAnyCover);
        break;
      case 'id3':
        list = songs.filter((s) => s.hasID3Cover && !s.hasCustomCover && !s.hasItunesCover);
        break;
      case 'itunes':
        list = songs.filter((s) => s.hasItunesCover);
        break;
      case 'reverted':
        list = songs.filter((s) => s.coverReverted);
        break;
      case 'custom':
        list = songs.filter((s) => s.hasCustomCover);
        break;
      case 'all':
      default:
        list = songs;
    }
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.artist || '').toLowerCase().includes(q)
    );
  }, [songs, filter, query]);

  const refreshAfterMutation = (songId) => {
    setThumbStamp(Date.now());
    queryClient.invalidateQueries({ queryKey: ['library-covers'] });
    window.bumpSongCoverFromApp?.(songId);
    window.refreshLibraryFromApp?.();
  };

  const handleUpload = async (e, songId) => {
    const rawFile = e.target.files?.[0];
    e.target.value = '';
    if (!rawFile || typeof window.openImageCropper !== 'function') return;
    const cropped = await window.openImageCropper({ file: rawFile, title: 'Crop Song Cover Art' });
    if (!cropped) return;

    const fd = new FormData();
    fd.append('cover', cropped.file);
    fd.append('id', songId);
    try {
      const res = await fetch('/api/upload-cover', { method: 'POST', body: fd });
      if (res.ok) {
        addToast('Cover uploaded!', 'FromBottom', 'green');
        refreshAfterMutation(songId);
      } else {
        addToast('Upload failed', 'FromBottom', 'red');
      }
    } catch {
      addToast('Upload failed', 'FromBottom', 'red');
    }
  };

  const handleRevert = async (songId) => {
    setBusySongId(songId);
    try {
      const res = await fetch(`/api/itunes-cover/${encodeURIComponent(songId)}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('Reverted - iTunes art removed, auto-fetch blocked', 'FromBottom', 'green');
        refreshAfterMutation(songId);
      } else {
        addToast('Revert failed', 'FromBottom', 'red');
      }
    } catch {
      addToast('Revert failed', 'FromBottom', 'red');
    } finally {
      setBusySongId(null);
    }
  };

  const handleAutoFetch = async (song) => {
    setBusySongId(song.id);
    try {
      const res = await fetch('/api/fetch-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songs: [{ id: song.id, title: song.title, artist: song.artist, forceOnline: false }],
        }),
      });
      const data = await res.json();
      const result = data.results?.[0];
      if (result?.success) {
        addToast('Cover art fetched!', 'FromBottom', 'green');
        refreshAfterMutation(song.id);
      } else {
        addToast(`No cover found (${result?.reason || 'unknown'})`, 'FromBottom', 'red');
      }
    } catch {
      addToast('Fetch failed', 'FromBottom', 'red');
    } finally {
      setBusySongId(null);
    }
  };

  const handleUnrevert = async (songId) => {
    setBusySongId(songId);
    try {
      await fetch('/api/save-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: songId, clearCoverReverted: true }),
      });
      addToast('Auto-fetch re-enabled for this song', 'FromBottom', 'green');
      refreshAfterMutation(songId);
    } catch {
      addToast('Failed', 'FromBottom', 'red');
    } finally {
      setBusySongId(null);
    }
  };

  return (
    <div className="discovery-section active" id="disc-section-covers">
      <div className="disc-search-bar">
        <Search size={15} strokeWidth={2} />
        <input
          id="disc-covers-search-input"
          className="glass-input"
          type="text"
          placeholder="Search songs by title or artist…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="disc-search-clear"
            aria-label="Clear search"
            onClick={() => setQuery('')}
          >
            <X size={14} strokeWidth={2.2} />
          </button>
        )}
      </div>

      <div className="disc-cover-filters">
        {COVER_FILTERS.map((f) => (
          <button
            key={f.id}
            className={`disc-filter-chip${filter === f.id ? ' active' : ''}`}
            data-filter={f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.icon}
            {f.label}
          </button>
        ))}
      </div>

      <div id="disc-covers-results" className="disc-results disc-covers-grid">
        {isFetching && !songs && (
          <div className="yt-skeleton-list" aria-label="Loading library">
            {Array.from({ length: 6 }).map((_, idx) => (
              <MediaRowSkeleton key={`cov-sk-${idx}`} index={idx} />
            ))}
          </div>
        )}
        {error && <p className="disc-empty-hint">Failed to load library</p>}
        {!error && songs && filteredSongs.length === 0 && (
          <p className="disc-empty-hint">
            {query.trim() ? 'No matching songs found' : 'No songs match this filter'}
          </p>
        )}
        {!error && filteredSongs.map((song) => {
          const hasCover = song.hasCustomCover || song.hasItunesCover || song.hasID3Cover;
          const [badgeClass, badgeText] = getCoverBadge(song);
          const isBusy = busySongId === song.id;

          return (
            <div key={song.id} className="disc-cover-row" data-id={song.id}>
              {hasCover ? (
                <img className="disc-cover-thumb" src={`/api/cover/${song.id}?t=${thumbStamp}`} alt="" loading="lazy" />
              ) : (
                <div className="disc-cover-thumb-placeholder">
                  <ImageIcon size={20} strokeWidth={1.5} />
                </div>
              )}
              <div className="disc-cover-info">
                <div className="disc-cover-title"><EmojiText text={song.title} /></div>
                <div className="disc-cover-artist"><EmojiText text={song.artist} /></div>
              </div>
              <span className={`disc-cover-badge ${badgeClass}`}>{badgeText}</span>
              <div className="disc-cover-actions">
                <label className="disc-cover-btn" title="Upload cover" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Upload size={11} strokeWidth={2} />
                  Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    style={{ display: 'none' }}
                    onChange={(e) => handleUpload(e, song.id)}
                  />
                </label>
                {song.hasItunesCover && (
                  <button
                    className="disc-cover-btn danger"
                    disabled={isBusy}
                    onClick={() => handleRevert(song.id)}
                  >
                    Revert
                  </button>
                )}
                {!song.hasItunesCover && !song.hasCustomCover && !song.coverReverted && (
                  <button
                    className="disc-cover-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    disabled={isBusy}
                    onClick={() => handleAutoFetch(song)}
                  >
                    <Wand2 size={11} strokeWidth={2} />
                    Auto-fetch
                  </button>
                )}
                {song.coverReverted && (
                  <button
                    className="disc-cover-btn"
                    disabled={isBusy}
                    onClick={() => handleUnrevert(song.id)}
                  >
                    Allow Auto-fetch
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main ManageModal Wrapper ────────────────────────────────────────────────
export default function ManageModal() {
  const open = useUIStore((s) => s.discoveryOpen);
  const section = useUIStore((s) => s.discoverySection);
  const closeManage = useUIStore((s) => s.closeManage);
  const setManageSection = useUIStore((s) => s.setManageSection);
  const fullscreenOpen = useUIStore((s) => s.fullscreenOpen);
  const setFullscreenOpen = useUIStore((s) => s.setFullscreenOpen);

  const wasOpenRef = useRef(false);
  const activeTab = section === 'covers' ? 'covers' : 'lyrics';

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      if (fullscreenOpen) setFullscreenOpen(false);
      window.updateTitlebarPageFromApp?.('Manage');
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      window.restoreTitlebarPageFromApp?.();
    }
  }, [open, fullscreenOpen, setFullscreenOpen]);

  return (
    <ModalDialog
      open={open}
      onClose={closeManage}
      id="discovery-overlay"
      backdropClassName="discovery-overlay visible"
      backdropStyle={{ opacity: 1, pointerEvents: 'auto', transition: 'none' }}
      contentClassName="discovery-modal glass-panel"
      contentStyle={{ transform: 'none', transition: 'none' }}
      title="Manage"
    >
      <div className="discovery-header">
        <div className="discovery-title">
          <Layers size={18} strokeWidth={2} />
          Manage
        </div>
        <button
          id="btn-close-discovery"
          className="btn-glass"
          style={{ padding: '6px 10px' }}
          onClick={closeManage}
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      </div>

      <Tabs.Root
        className="discovery-body"
        value={activeTab}
        onValueChange={setManageSection}
        orientation="vertical"
      >
        <Tabs.List className="discovery-nav" aria-label="Manage Sections">
          <Tabs.Trigger
            value="lyrics"
            className={`discovery-nav-item${activeTab === 'lyrics' ? ' active' : ''}`}
          >
            <Mic size={16} strokeWidth={2} />
            Manage Lyrics
          </Tabs.Trigger>
          <Tabs.Trigger
            value="covers"
            className={`discovery-nav-item${activeTab === 'covers' ? ' active' : ''}`}
          >
            <ImageIcon size={16} strokeWidth={2} />
            Cover Art
          </Tabs.Trigger>
        </Tabs.List>

        <div className="discovery-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              {activeTab === 'lyrics' && <LyricsManagerSection />}
              {activeTab === 'covers' && <CoverArtSection />}
            </motion.div>
          </AnimatePresence>
        </div>
      </Tabs.Root>
    </ModalDialog>
  );
}
