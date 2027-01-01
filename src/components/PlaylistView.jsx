// src/components/PlaylistView.jsx
// Active playlist header & action controls + virtualized PlaylistSongs list.
import React, { useMemo } from 'react';
import { Menu, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { loadPlaylists, showToast } from '../engine/playback.js';
import { toTitleCase } from '../utils/format.js';
import PlaylistCover from './PlaylistCover.jsx';
import PlaylistSongs from './PlaylistSongs.jsx';
import EmojiText from './AppleEmoji.jsx';

export default function PlaylistView() {
  const playlists = useLibraryStore((s) => s.playlists);
  const allSongs = useLibraryStore((s) => s.allSongs);
  const activePlaylistId = useLibraryStore((s) => s.activePlaylistId);
  const playlistReorderMode = useLibraryStore((s) => s.playlistReorderMode);
  const setPlaylistReorderMode = useLibraryStore((s) => s.setPlaylistReorderMode);
  const currentPlayingPlaylistId = usePlayerStore((s) => s.currentPlayingPlaylistId);
  const setCurrentPlayingPlaylistId = usePlayerStore((s) => s.setCurrentPlayingPlaylistId);

  const pl = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) || null,
    [playlists, activePlaylistId]
  );

  const plSongs = useMemo(() => {
    if (!pl) return [];
    const byId = new Map(allSongs.map((s) => [s.id, s]));
    return pl.songs.map((id) => byId.get(id)).filter(Boolean);
  }, [pl, allSongs]);

  const totalMin = useMemo(
    () => Math.round(plSongs.reduce((acc, s) => acc + (s.duration || 0), 0) / 60),
    [plSongs]
  );

  if (!pl) {
    return (
      <div id="view-playlist" className="view active">
        <p style={{ color: 'var(--text-secondary)', padding: '2rem 0' }}>Playlist not found.</p>
      </div>
    );
  }

  const handleDelete = () => {
    useUIStore.getState().openConfirmModal({
      title: 'Delete Playlist?',
      message: `"${toTitleCase(pl.name)}" will be permanently deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: async () => {
        await fetch(`/api/playlists/${pl.id}`, { method: 'DELETE' });
        if (currentPlayingPlaylistId === pl.id) setCurrentPlayingPlaylistId(null);
        await loadPlaylists();
        useLibraryStore.getState().setActiveView('library');
      },
    });
  };

  const toggleReorder = () => {
    const next = !playlistReorderMode;
    setPlaylistReorderMode(next);
    showToast(next ? 'Drag songs to reorder' : 'Reorder mode off', 'FromBottom', next ? 'accent' : 'gray');
  };

  return (
    <div id="view-playlist" className="view active">
      <div className="playlist-header">
        <div className="playlist-cover-wrap">
          <div id="playlist-cover-mosaic" className="playlist-cover-large">
            <PlaylistCover playlist={pl} songs={plSongs} />
          </div>
          <button
            id="btn-playlist-cover"
            className="playlist-cover-edit-btn btn-glass btn-small"
            onClick={() => useUIStore.getState().openCoverModal(pl.id)}
          >
            <Upload size={13} strokeWidth={2} />
            Cover
          </button>
        </div>

        <div className="playlist-header-info">
          <h2 id="playlist-title"><EmojiText text={toTitleCase(pl.name)} /></h2>
          <p id="playlist-duration" className="playlist-meta">
            {totalMin} min· {plSongs.length} song{plSongs.length !== 1 ? 's' : ''}
          </p>
          <div className="playlist-actions">
            <button
              id="btn-playlist-add-songs"
              className="btn-glass btn-small"
              onClick={() => useUIStore.getState().openBrowseSongsModal(pl.id)}
            >
              <Plus size={13} strokeWidth={2.5} />
              Add Songs
            </button>
            <button
              id="btn-playlist-rename"
              className="btn-glass btn-small"
              onClick={() => useUIStore.getState().openRenameModal(pl.id)}
            >
              <Pencil size={13} strokeWidth={2} />
              Rename
            </button>
            <button
              id="btn-playlist-delete"
              className="btn-glass btn-small btn-danger"
              onClick={handleDelete}
            >
              <Trash2 size={13} strokeWidth={2} />
              Delete
            </button>
            <button
              id="btn-playlist-reorder"
              className={`btn-glass btn-small${playlistReorderMode ? ' active' : ''}`}
              onClick={toggleReorder}
            >
              <Menu size={13} strokeWidth={2} />
              Reorder
            </button>
          </div>
        </div>
      </div>

      <PlaylistSongs />
    </div>
  );
}
