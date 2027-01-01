// src/components/PlaylistModals.jsx
// Create Playlist, Rename Playlist, Playlist Cover, Confirm/Delete,
// Unsaved Changes, Add to Playlist, and Browse Songs modals.
// All powered by Radix UI Dialog + Framer Motion AnimatePresence.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Music, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { formatTime, toTitleCase } from '../utils/format.js';
import EmojiText from './AppleEmoji.jsx';

const ICON_CLOSE = <X size={20} strokeWidth={2.5} />;
const ICON_PLUS = <Plus size={14} strokeWidth={2.5} />;
const ICON_TRASH = <Trash2 size={16} strokeWidth={2} />;

function PlaylistCoverThumb({ playlist, plSongs, getCoverUrl }) {
  if (playlist.hasCover) {
    return (
      <img
        src={`/api/playlist-cover/${playlist.id}?t=${Date.now()}`}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
    );
  }
  if (plSongs.length >= 4) {
    return (
      <div className="mosaic">
        {[0, 1, 2, 3].map((i) => (
          <img
            key={plSongs[i].id}
            src={getCoverUrl(plSongs[i])}
            alt=""
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/api/cover/default'; }}
          />
        ))}
      </div>
    );
  }
  if (plSongs.length > 0) {
    return (
      <img
        src={getCoverUrl(plSongs[0])}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/api/cover/default'; }}
      />
    );
  }
  return (
    <div className="mosaic-default">
      <Music size={28} strokeWidth={1.5} opacity={0.4} />
    </div>
  );
}

function isNameTaken(playlists, name, excludeId = null) {
  const n = name.trim().toLowerCase();
  return playlists.some((p) => p.id !== excludeId && p.name.trim().toLowerCase() === n);
}

// ── 1. Create Playlist Modal ────────────────────────────────────────────────
function CreatePlaylistModal() {
  const open = useUIStore((s) => s.createPlaylistOpen);
  const close = useUIStore((s) => s.closeCreatePlaylistModal);
  const playlists = useLibraryStore((s) => s.playlists);

  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setName('');
      setError('');
      setCoverFile(null);
      setCoverPreviewUrl('');
    }
  }, [open]);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || typeof window.openImageCropper !== 'function') return;
    const cropped = await window.openImageCropper({ file, title: 'Crop Playlist Cover' });
    if (!cropped) return;
    setCoverFile(cropped.file);
    setCoverPreviewUrl(cropped.dataUrl);
  };

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('You must provide a name for the playlist.');
      return;
    }
    if (isNameTaken(playlists, trimmed)) {
      setError('A playlist with this name already exists.');
      return;
    }
    setError('');
    const res = await fetch('/api/playlists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: trimmed }),
    });
    const newPl = await res.json();
    if (coverFile && newPl?.id) {
      const formData = new FormData();
      formData.append('cover', coverFile);
      await fetch(`/api/playlist-cover/${newPl.id}`, { method: 'POST', body: formData });
    }
    setCoverFile(null);
    await window.loadPlaylistsFromApp?.();
    close();
  };

  return (
    <ModalDialog
      open={open}
      onClose={close}
      id="modal-overlay"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal modal-create-playlist"
      title="Create Playlist"
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        inputRef.current?.focus();
      }}
    >
      <h3>Create Playlist</h3>
      <div className="modal-cover-row">
        <div className="modal-cover-preview" id="create-cover-preview" style={{ position: 'relative' }}>
          {!coverPreviewUrl && (
            <div className="mosaic-default" id="create-cover-default">
              <Music size={32} strokeWidth={1.5} opacity={0.4} />
            </div>
          )}
          {coverPreviewUrl && (
            <img
              id="create-cover-img"
              src={coverPreviewUrl}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10, position: 'absolute', top: 0, left: 0 }}
            />
          )}
          {coverPreviewUrl && (
            <button
              id="btn-create-remove-cover"
              className="btn-icon btn-danger remove-cover-icon"
              title="Remove Cover"
              onClick={() => { setCoverFile(null); setCoverPreviewUrl(''); }}
            >
              {ICON_TRASH}
            </button>
          )}
        </div>
        <div className="modal-cover-actions">
          <label htmlFor="create-cover-upload" className="btn-glass btn-small">
            <Upload size={13} strokeWidth={2} />
            Upload Cover
          </label>
          <input
            type="file"
            id="create-cover-upload"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            style={{ display: 'none' }}
            onChange={handleCoverUpload}
          />
        </div>
      </div>
      <input
        ref={inputRef}
        type="text"
        id="new-playlist-name"
        className="glass-input"
        placeholder="Playlist name..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleCreate();
        }}
      />
      {error && <p id="create-playlist-error" className="modal-error">{error}</p>}
      <div className="modal-buttons">
        <button id="btn-cancel-playlist" className="btn-glass" onClick={close}>Cancel</button>
        <button id="btn-create-playlist" className="btn-glass active-glow" onClick={handleCreate}>Create</button>
      </div>
    </ModalDialog>
  );
}

// ── 2. Rename Playlist Modal ────────────────────────────────────────────────
function RenamePlaylistModal() {
  const { open, playlistId } = useUIStore((s) => s.renameModal);
  const close = useUIStore((s) => s.closeRenameModal);
  const playlists = useLibraryStore((s) => s.playlists);

  const [name, setName] = useState('');
  const [duplicateErr, setDuplicateErr] = useState(false);
  const inputRef = useRef(null);

  const playlist = playlists.find((p) => p.id === playlistId);

  useEffect(() => {
    if (open && playlist) {
      setName(playlist.name || '');
      setDuplicateErr(false);
    }
  }, [open, playlist]);

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed || !playlistId) return;
    if (isNameTaken(playlists, trimmed, playlistId)) {
      setDuplicateErr(true);
      return;
    }
    setDuplicateErr(false);
    await fetch(`/api/playlists/${playlistId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: trimmed }),
    });
    close();
    await window.loadPlaylistsFromApp?.();
    const titleEl = document.getElementById('playlist-title');
    if (titleEl && useLibraryStore.getState().activePlaylistId === playlistId) {
      titleEl.textContent = toTitleCase(trimmed);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={close}
      id="rename-modal"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal"
      title="Rename Playlist"
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        setTimeout(() => {
          inputRef.current?.focus();
          inputRef.current?.select();
        }, 0);
      }}
    >
      <h3>Rename Playlist</h3>
      <input
        ref={inputRef}
        type="text"
        id="rename-playlist-input"
        className="glass-input"
        placeholder="New name..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSave();
        }}
      />
      {duplicateErr && (
        <p id="rename-playlist-error" className="modal-error">
          A playlist with this name already exists.
        </p>
      )}
      <div className="modal-buttons">
        <button id="btn-rename-cancel" className="btn-glass" onClick={close}>Cancel</button>
        <button id="btn-rename-confirm" className="btn-glass active-glow" onClick={handleSave}>Save</button>
      </div>
    </ModalDialog>
  );
}

// ── 3. Confirm / Delete Modal ───────────────────────────────────────────────
function ConfirmModal() {
  const { open, title, message, confirmLabel, danger, onConfirm } = useUIStore((s) => s.confirmModal);
  const close = useUIStore((s) => s.closeConfirmModal);

  const handleConfirm = async () => {
    const fn = onConfirm;
    close();
    if (typeof fn === 'function') await fn();
  };

  return (
    <ModalDialog
      open={open}
      onClose={close}
      id="delete-modal"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal"
      title={title}
    >
      <h3 id="delete-modal-title"><EmojiText text={title} /></h3>
      <p id="delete-modal-msg" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        <EmojiText text={message} />
      </p>
      <div className="modal-buttons">
        <button id="btn-delete-cancel" className="btn-glass" onClick={close}>Cancel</button>
        <button
          id="btn-delete-confirm"
          className={`btn-glass${danger ? ' btn-danger' : ' active-glow'}`}
          onClick={handleConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </ModalDialog>
  );
}

// ── 4. Unsaved Changes Modal ────────────────────────────────────────────────
function UnsavedModal() {
  const { open, onDiscard } = useUIStore((s) => s.unsavedModal);
  const close = useUIStore((s) => s.closeUnsavedModal);

  const handleDiscard = () => {
    const fn = onDiscard;
    close();
    if (typeof fn === 'function') fn();
  };

  return (
    <ModalDialog
      open={open}
      onClose={close}
      id="unsaved-modal"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal"
      title="Unsaved Changes"
    >
      <h3 id="unsaved-modal-title">Unsaved Changes</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        You have unsaved changes. Are you sure you want to discard them?
      </p>
      <div className="modal-buttons">
        <button id="btn-unsaved-cancel" className="btn-glass" onClick={close}>Cancel</button>
        <button id="btn-unsaved-discard" className="btn-glass btn-danger" onClick={handleDiscard}>
          Discard Changes
        </button>
      </div>
    </ModalDialog>
  );
}

// ── 5. Playlist Cover Modal ─────────────────────────────────────────────────
function PlaylistCoverModal() {
  const { open, playlistId } = useUIStore((s) => s.coverModal);
  const close = useUIStore((s) => s.closeCoverModal);
  const playlists = useLibraryStore((s) => s.playlists);

  const playlist = playlists.find((p) => p.id === playlistId);

  const [previewUrl, setPreviewUrl] = useState('');
  const [newCoverFile, setNewCoverFile] = useState(null);
  const [shouldRemove, setShouldRemove] = useState(false);

  useEffect(() => {
    if (open && playlist) {
      setNewCoverFile(null);
      setShouldRemove(false);
      setPreviewUrl(playlist.hasCover ? `/api/playlist-cover/${playlist.id}?t=${Date.now()}` : '');
    }
  }, [open, playlist]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || typeof window.openImageCropper !== 'function') return;
    const cropped = await window.openImageCropper({ file, title: 'Crop Playlist Cover' });
    if (!cropped) return;
    setNewCoverFile(cropped.file);
    setShouldRemove(false);
    setPreviewUrl(cropped.dataUrl);
  };

  const handleSave = async () => {
    if (!playlistId) return;
    if (shouldRemove) {
      await fetch(`/api/playlist-cover/${playlistId}`, { method: 'DELETE' });
    } else if (newCoverFile) {
      const formData = new FormData();
      formData.append('cover', newCoverFile);
      await fetch(`/api/playlist-cover/${playlistId}`, { method: 'POST', body: formData });
    }
    await window.loadPlaylistsFromApp?.();
    window.refreshCurrentPlaylistHeaderCover?.(playlistId);
    close();
  };

  return (
    <ModalDialog
      open={open}
      onClose={close}
      id="cover-modal"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal modal-cover"
      contentStyle={{ position: 'relative' }}
      title="Playlist Cover"
    >
      <button id="btn-cover-modal-close" className="btn-icon modal-close-icon" onClick={close}>
        {ICON_CLOSE}
      </button>
      <h3>Playlist Cover</h3>
      <div className="modal-cover-large-preview" style={{ position: 'relative' }}>
        {!previewUrl && (
          <div className="mosaic-default" id="cover-modal-default">
            <Music size={48} strokeWidth={1.5} opacity={0.4} />
          </div>
        )}
        {previewUrl && (
          <img
            id="cover-modal-img"
            src={previewUrl}
            alt=""
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 14, position: 'absolute', top: 0, left: 0 }}
          />
        )}
        {previewUrl && (
          <button
            id="btn-cover-remove"
            className="btn-icon btn-danger remove-cover-icon"
            title="Remove Cover"
            onClick={() => {
              setShouldRemove(true);
              setNewCoverFile(null);
              setPreviewUrl('');
            }}
          >
            <Trash2 size={18} strokeWidth={2} />
          </button>
        )}
      </div>
      <div className="modal-cover-btns" style={{ marginBottom: 20 }}>
        <label htmlFor="playlist-cover-upload-modal" className="btn-glass">
          <Upload size={13} strokeWidth={2} />
          Upload New Cover
        </label>
        <input
          type="file"
          id="playlist-cover-upload-modal"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          style={{ display: 'none' }}
          onChange={handleUpload}
        />
      </div>
      <div className="modal-buttons">
        <button id="btn-cancel-cover-modal" className="btn-glass" onClick={close}>Cancel</button>
        <button id="btn-save-cover-modal" className="btn-glass active-glow" onClick={handleSave}>Save</button>
      </div>
    </ModalDialog>
  );
}

// ── 6. Add to Playlist Modal ────────────────────────────────────────────────
function AddToPlaylistModal() {
  const { open, song } = useUIStore((s) => s.addToPlaylistModal);
  const close = useUIStore((s) => s.closeAddToPlaylistModal);
  const playlists = useLibraryStore((s) => s.playlists);
  const allSongs = useLibraryStore((s) => s.allSongs);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);

  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (open) setMsg('');
  }, [open, song?.id]);

  const byId = useMemo(() => new Map(allSongs.map((s) => [s.id, s])), [allSongs]);

  return (
    <ModalDialog
      open={open}
      onClose={close}
      id="add-to-playlist-modal"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal modal-add-to-playlist"
      contentStyle={{ position: 'relative' }}
      title="Add to Playlist"
    >
      <button id="btn-atp-close" className="btn-icon modal-close-icon" onClick={close}>
        {ICON_CLOSE}
      </button>
      <h3>Add to Playlist</h3>
      {msg && <p id="atp-msg" className="atp-success-msg"><EmojiText text={msg} /></p>}
      <div id="atp-playlist-list" className="atp-playlist-list">
        {playlists.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '16px 0' }}>
            No playlists yet. Create one first!
          </p>
        ) : (
          playlists.map((pl) => {
            const alreadyIn = song ? pl.songs.includes(song.id) : false;
            const plSongs = pl.songs.map((id) => byId.get(id)).filter(Boolean);
            return (
              <div key={pl.id} className={`atp-row${alreadyIn ? ' atp-row-disabled' : ''}`}>
                <div className="atp-row-cover">
                  <PlaylistCoverThumb playlist={pl} plSongs={plSongs} getCoverUrl={getCoverUrl} />
                </div>
                <div className="atp-row-info">
                  <span className="atp-row-name"><EmojiText text={toTitleCase(pl.name)} /></span>
                  <span className="atp-row-count">
                    {plSongs.length} song{plSongs.length !== 1 ? 's' : ''}
                  </span>
                </div>
                {alreadyIn ? (
                  <span className="atp-already">Added</span>
                ) : (
                  <button
                    className="btn-glass btn-small atp-add-btn"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (!song) return;
                      await window.addSongToPlaylistFromApp?.(pl.id, song.id);
                      setMsg(`Added to "${toTitleCase(pl.name)}"`);
                    }}
                  >
                    {ICON_PLUS} Add
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </ModalDialog>
  );
}

// ── 7. Browse Songs Modal ───────────────────────────────────────────────────
function BrowseSongsModal() {
  const { open, playlistId } = useUIStore((s) => s.browseSongsModal);
  const close = useUIStore((s) => s.closeBrowseSongsModal);
  const playlists = useLibraryStore((s) => s.playlists);
  const allSongs = useLibraryStore((s) => s.allSongs);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);

  const [query, setQuery] = useState('');
  const [msg, setMsg] = useState('');
  const searchRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setMsg('');
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [open]);

  const playlist = playlists.find((p) => p.id === playlistId);

  const filteredSongs = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return allSongs;
    return allSongs.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.artist || '').toLowerCase().includes(q)
    );
  }, [allSongs, query]);

  const tagsBySongId = useMemo(() => {
    const map = new Map();
    for (const pl of playlists) {
      const tag = `#${pl.name.trim().toLowerCase().replace(/\s+/g, '-')}`;
      for (const sid of pl.songs) {
        const arr = map.get(sid);
        if (arr) arr.push(tag);
        else map.set(sid, [tag]);
      }
    }
    return map;
  }, [playlists]);

  return (
    <ModalDialog
      open={open}
      onClose={close}
      id="browse-songs-modal"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal modal-browse-songs"
      contentStyle={{ position: 'relative' }}
      title="Add Songs"
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        searchRef.current?.focus();
      }}
    >
      <button id="btn-browse-close" className="btn-icon modal-close-icon" onClick={close}>
        {ICON_CLOSE}
      </button>
      <h3>Add Songs</h3>
      <div className="browse-search-wrapper">
        <Search className="browse-search-icon" size={14} strokeWidth={2} />
        <input
          ref={searchRef}
          type="text"
          id="browse-search-input"
          className="glass-input browse-search-input"
          placeholder="Search songs..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {msg && <p id="browse-msg" className="atp-success-msg"><EmojiText text={msg} /></p>}
      <div id="browse-songs-list" className="browse-songs-list">
        {filteredSongs.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '24px 0' }}>
            No songs found.
          </p>
        ) : (
          filteredSongs.map((song) => {
            const alreadyIn = playlist ? playlist.songs.includes(song.id) : false;
            const tags = tagsBySongId.get(song.id) || [];
            return (
              <div key={song.id} className={`browse-song-row${alreadyIn ? ' browse-song-added' : ''}`}>
                <img
                  src={getCoverUrl(song)}
                  alt=""
                  loading="lazy"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/api/cover/default'; }}
                />
                <div className="browse-song-info">
                  <span className="browse-song-title"><EmojiText text={toTitleCase(song.title)} /></span>
                  <span className="browse-song-artist"><EmojiText text={toTitleCase(song.artist)} /></span>
                  {tags.length > 0 && (
                    <div className="song-tags">
                      {tags.map((t) => <em key={t} className="song-tag"><EmojiText text={t} /></em>)}
                    </div>
                  )}
                </div>
                <span className="browse-song-duration">{formatTime(song.duration)}</span>
                {alreadyIn ? (
                  <span className="atp-already">Added</span>
                ) : (
                  <button
                    className="btn-glass btn-small browse-add-btn"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (!playlistId) return;
                      await window.addSongToPlaylistFromApp?.(playlistId, song.id);
                      setMsg(`"${toTitleCase(song.title)}" added!`);
                      if (timerRef.current) clearTimeout(timerRef.current);
                      timerRef.current = setTimeout(() => setMsg(''), 2000);
                    }}
                  >
                    {ICON_PLUS} Add
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </ModalDialog>
  );
}

export default function PlaylistModals() {
  return (
    <>
      <CreatePlaylistModal />
      <RenamePlaylistModal />
      <ConfirmModal />
      <UnsavedModal />
      <PlaylistCoverModal />
      <AddToPlaylistModal />
      <BrowseSongsModal />
    </>
  );
}
