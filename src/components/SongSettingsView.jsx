// src/components/SongSettingsView.jsx
// Edit Song Metadata & Cover Art view with individual Artist Cards backed by the Artist Information Bank
// (search autocomplete + persistent artist images across songs).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { fetchLyricsForCurrentSong, loadPlaylists, refreshLibrary, showToast } from '../engine/playback.js';
import EmojiText from './AppleEmoji.jsx';
import ModalDialog from './ModalDialog.jsx';

function splitInitialArtistNames(raw) {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed || /^(?:unknown|unknown artist|null|none|n\/a|-+)$/i.test(trimmed)) return [];
  return trimmed
    .split(/\s*(?:,\s*(?!the\b)|&|\bfeat\.?\b|\bft\.?\b|\bwith\b)\s*/i)
    .map((s) => s.trim())
    .filter((s) => s && !/^(?:unknown|unknown artist|null|none|n\/a|-+)$/i.test(s));
}

function getArtistAvatarUrl(artist) {
  if (!artist?.id || !artist?.hasImage) return null;
  const bust = artist.imageUpdatedAt || 0;
  return `/api/artist-image/${encodeURIComponent(artist.id)}${bust ? `?t=${bust}` : ''}`;
}

export default function SongSettingsView() {
  const editingSong = useLibraryStore((s) => s.editingSong);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);
  const setCoverBust = useLibraryStore((s) => s.setCoverBust);
  const setSongSettingsDirty = useLibraryStore((s) => s.setSongSettingsDirty);
  const setActiveView = useLibraryStore((s) => s.setActiveView);

  const song = editingSong?.song || null;
  const callerView = editingSong?.callerView || 'explore';

  const [title, setTitle] = useState('');
  const [artistsList, setArtistsList] = useState([]); // [{ id?, name, hasImage?, imageUpdatedAt? }]
  const [artistBank, setArtistBank] = useState([]);
  const [artistQuery, setArtistQuery] = useState('');
  const [artistDropdownOpen, setArtistDropdownOpen] = useState(false);
  const [uploadingArtistKey, setUploadingArtistKey] = useState(null);
  const [renameFile, setRenameFile] = useState(false);
  const [saving, setSaving] = useState(false);

  // Staged cover state (not committed until Save Changes)
  const [coverRemoved, setCoverRemoved] = useState(false);
  const [coverAction, setCoverAction] = useState(null); // null | 'upload' | 'remove' | 'revert'
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('/api/cover/default');

  // Edit Cover modal state
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [modalPreviewUrl, setModalPreviewUrl] = useState('/api/cover/default');
  const [modalPendingFile, setModalPendingFile] = useState(null);

  const fileInputRef = useRef(null);
  const artistSearchBoxRef = useRef(null);
  const artistImgInputRef = useRef(null);
  const pendingImageTargetRef = useRef(null);
  const initialArtistsSigRef = useRef('');

  // Load Artist Information Bank
  const fetchArtistBank = async () => {
    try {
      const res = await fetch('/api/artists');
      if (!res.ok) return [];
      const data = await res.json();
      if (Array.isArray(data)) {
        setArtistBank(data);
        return data;
      }
    } catch {}
    return [];
  };

  useEffect(() => {
    fetchArtistBank();
  }, [song?.id]);

  // Close artist autocomplete dropdown on outside click
  useEffect(() => {
    if (!artistDropdownOpen) return;
    const onDocClick = (e) => {
      if (artistSearchBoxRef.current && !artistSearchBoxRef.current.contains(e.target)) {
        setArtistDropdownOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [artistDropdownOpen]);

  // Sync song state on load
  useEffect(() => {
    if (!song) {
      setTitle('');
      setArtistsList([]);
      initialArtistsSigRef.current = '';
      setArtistQuery('');
      setArtistDropdownOpen(false);
      setRenameFile(false);
      setCoverRemoved(false);
      setCoverAction(null);
      setPendingFile(null);
      setPreviewUrl('/api/cover/default');
      setSongSettingsDirty(false);
      return;
    }

    const seedArtists = Array.isArray(song.artists) && song.artists.length > 0
      ? song.artists.map((a) => ({
          id: a.id || null,
          name: a.name,
          hasImage: Boolean(a.hasImage),
          imageUpdatedAt: a.imageUpdatedAt || 0,
        }))
      : splitInitialArtistNames(song.artist).map((name) => ({
          id: null,
          name,
          hasImage: false,
          imageUpdatedAt: 0,
        }));

    setTitle(song.title || '');
    setArtistsList(seedArtists);
    initialArtistsSigRef.current = seedArtists.map((a) => `${a.id || ''}:${a.name.trim().toLowerCase()}`).join('|');
    setArtistQuery('');
    setArtistDropdownOpen(false);
    setRenameFile(false);
    setCoverRemoved(false);
    setCoverAction(null);
    setPendingFile(null);
    setPreviewUrl(getCoverUrl(song));
    setSongSettingsDirty(false);
  }, [song?.id]);

  // Reconcile bank records onto selected artists so names without IDs automatically get stored photos
  useEffect(() => {
    if (!artistBank.length || !artistsList.length) return;
    const byNorm = new Map(artistBank.map((b) => [b.name.trim().toLowerCase(), b]));
    let changed = false;
    const next = artistsList.map((a) => {
      const match = byNorm.get(a.name.trim().toLowerCase());
      if (match && (a.id !== match.id || a.hasImage !== match.hasImage || a.imageUpdatedAt !== match.imageUpdatedAt)) {
        changed = true;
        return {
          ...a,
          id: match.id,
          name: match.name,
          hasImage: match.hasImage,
          imageUpdatedAt: match.imageUpdatedAt,
        };
      }
      return a;
    });
    if (changed) {
      setArtistsList(next);
      // Keep baseline signature aligned if only bank enrichment happened
      if (initialArtistsSigRef.current && next.every((a, i) => a.name.toLowerCase() === (artistsList[i]?.name || '').toLowerCase())) {
        const curNames = next.map((a) => a.name.trim().toLowerCase()).join('|');
        const initNames = initialArtistsSigRef.current.split('|').map((p) => p.split(':')[1] || '').filter(Boolean).join('|');
        if (curNames === initNames) {
          initialArtistsSigRef.current = next.map((a) => `${a.id || ''}:${a.name.trim().toLowerCase()}`).join('|');
        }
      }
    }
  }, [artistBank]);

  // Track unsaved changes
  useEffect(() => {
    if (!song) {
      setSongSettingsDirty(false);
      return;
    }
    const currentArtistsSig = artistsList.map((a) => `${a.id || ''}:${a.name.trim().toLowerCase()}`).join('|');
    const dirty =
      title !== (song.title || '') ||
      currentArtistsSig !== initialArtistsSigRef.current ||
      renameFile ||
      coverRemoved ||
      coverAction !== null ||
      pendingFile !== null;
    setSongSettingsDirty(dirty);
  }, [song, title, artistsList, renameFile, coverRemoved, coverAction, pendingFile, setSongSettingsDirty]);

  // Autocomplete candidates excluding artists already attached to this song
  const artistSuggestions = useMemo(() => {
    const selectedNorms = new Set(artistsList.map((a) => a.name.trim().toLowerCase()));
    const q = artistQuery.trim().toLowerCase();
    return artistBank
      .filter((b) => !selectedNorms.has(b.name.trim().toLowerCase()))
      .filter((b) => !q || b.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [artistBank, artistsList, artistQuery]);

  const exactBankMatchExists = useMemo(() => {
    const q = artistQuery.trim().toLowerCase();
    if (!q) return true;
    return artistBank.some((b) => b.name.trim().toLowerCase() === q) ||
      artistsList.some((a) => a.name.trim().toLowerCase() === q);
  }, [artistBank, artistsList, artistQuery]);

  const handleAddArtistCard = async (entry) => {
    const cleanName = (typeof entry === 'string' ? entry : entry?.name || '').trim().replace(/\s+/g, ' ');
    if (!cleanName) return;

    const alreadyAdded = artistsList.some((a) => a.name.trim().toLowerCase() === cleanName.toLowerCase());
    if (alreadyAdded) {
      setArtistQuery('');
      setArtistDropdownOpen(false);
      return;
    }

    // If creating brand new artist by typing, register in the Artist Bank right away so it is searchable & supports image upload
    let resolved = typeof entry === 'object' && entry?.id ? entry : null;
    if (!resolved) {
      const bankHit = artistBank.find((b) => b.name.trim().toLowerCase() === cleanName.toLowerCase());
      if (bankHit) {
        resolved = bankHit;
      } else {
        try {
          const res = await fetch('/api/artists', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: cleanName }),
          });
          if (res.ok) {
            resolved = await res.json();
            fetchArtistBank();
          }
        } catch {}
      }
    }

    setArtistsList((prev) => [
      ...prev,
      resolved
        ? {
            id: resolved.id,
            name: resolved.name,
            hasImage: Boolean(resolved.hasImage),
            imageUpdatedAt: resolved.imageUpdatedAt || 0,
          }
        : { id: null, name: cleanName, hasImage: false, imageUpdatedAt: 0 },
    ]);
    setArtistQuery('');
    setArtistDropdownOpen(false);
  };

  const handleRemoveArtistCard = (idx) => {
    setArtistsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const triggerArtistImagePick = async (artist) => {
    let target = artist;
    if (!target.id) {
      try {
        const res = await fetch('/api/artists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: target.name }),
        });
        if (res.ok) {
          target = await res.json();
          setArtistsList((prev) =>
            prev.map((a) => (a.name.toLowerCase() === target.name.toLowerCase() ? { ...a, ...target } : a))
          );
        }
      } catch {}
    }
    if (!target?.id) {
      showToast('Could not initialize artist record', 'FromBottom', 'red');
      return;
    }
    pendingImageTargetRef.current = target;
    artistImgInputRef.current?.click();
  };

  const handleArtistImageChange = async (e) => {
    const rawFile = e.target.files?.[0];
    e.target.value = '';
    const target = pendingImageTargetRef.current;
    if (!rawFile || !target?.id) return;

    const cropped = await window.openImageCropper?.({
      file: rawFile,
      title: `Photo for ${target.name}`,
    });
    if (!cropped) return;

    setUploadingArtistKey(target.id);
    try {
      const fd = new FormData();
      fd.append('image', cropped.file);
      const res = await fetch(`/api/artists/${encodeURIComponent(target.id)}/image`, {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();

      setArtistsList((prev) =>
        prev.map((a) =>
          a.id === target.id || a.name.toLowerCase() === target.name.toLowerCase()
            ? { ...a, id: target.id, hasImage: true, imageUpdatedAt: data.imageUpdatedAt }
            : a
        )
      );
      await fetchArtistBank();
      showToast(`Saved photo for ${target.name}`, 'FromBottom', 'green');
    } catch {
      showToast('Failed to save artist photo', 'FromBottom', 'red');
    } finally {
      setUploadingArtistKey(null);
    }
  };

  const handleRemoveArtistImage = async (artist) => {
    if (!artist?.id) return;
    setUploadingArtistKey(artist.id);
    try {
      const res = await fetch(`/api/artists/${encodeURIComponent(artist.id)}/image`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setArtistsList((prev) =>
        prev.map((a) => (a.id === artist.id ? { ...a, hasImage: false, imageUpdatedAt: Date.now() } : a))
      );
      await fetchArtistBank();
      showToast(`Removed photo for ${artist.name}`, 'FromBottom', 'green');
    } catch {
      showToast('Failed to remove artist photo', 'FromBottom', 'red');
    } finally {
      setUploadingArtistKey(null);
    }
  };

  const handleBack = () => {
    const go = () => {
      setSongSettingsDirty(false);
      setActiveView(callerView || 'explore');
    };
    const isDirty = useLibraryStore.getState().songSettingsDirty;
    if (isDirty) {
      useUIStore.getState().openUnsavedModal(go);
    } else {
      go();
    }
  };

  const openEditCoverModal = () => {
    setModalAction(coverAction);
    setModalPendingFile(pendingFile);
    setModalPreviewUrl(previewUrl);
    setCoverModalOpen(true);
  };

  const handleModalFileChange = async (e) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    const cropped = await window.openImageCropper?.({
      file: rawFile,
      title: 'Crop Song Cover Art',
    });
    if (!cropped) {
      e.target.value = '';
      return;
    }
    setModalAction('upload');
    setModalPendingFile(cropped.file);
    setModalPreviewUrl(cropped.dataUrl);
  };

  const handleModalRemove = () => {
    setModalAction('remove');
    setModalPendingFile(null);
    setModalPreviewUrl('/api/cover/default');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleModalRevert = () => {
    if (!song) return;
    setModalAction('revert');
    setModalPendingFile(null);
    setModalPreviewUrl(`/api/cover/${encodeURIComponent(song.id)}?source=id3&t=${Date.now()}`);
  };

  const closeCoverModal = (saveChanges) => {
    setCoverModalOpen(false);
    if (saveChanges && modalAction) {
      setCoverAction(modalAction);
      if (modalAction === 'upload') {
        setCoverRemoved(false);
        setPendingFile(modalPendingFile);
        setPreviewUrl(modalPreviewUrl);
      } else if (modalAction === 'remove') {
        setCoverRemoved(true);
        setPendingFile(null);
        setPreviewUrl('/api/cover/default');
      } else if (modalAction === 'revert') {
        setCoverRemoved(false);
        setPendingFile(null);
        setPreviewUrl(modalPreviewUrl);
      }
    } else {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    if (!song || saving) return;
    setSaving(true);
    const songId = song.id;
    const prevTitle = (song.title || '').trim().toLowerCase();
    const prevArtist = (song.artist || '').trim().toLowerCase();
    const actionTaken = coverAction;
    const wasRemoved = coverRemoved;

    // If user left text inside the "Add artist" input without pressing Enter, include it cleanly
    let finalArtists = artistsList;
    const leftoverQuery = artistQuery.trim().replace(/\s+/g, ' ');
    if (leftoverQuery && !finalArtists.some((a) => a.name.toLowerCase() === leftoverQuery.toLowerCase())) {
      finalArtists = [...finalArtists, { name: leftoverQuery }];
    }
    const nextArtistStr = finalArtists.length > 0 ? finalArtists.map((a) => a.name).join(', ') : 'Unknown Artist';
    const metaChanged =
      title.trim().toLowerCase() !== prevTitle ||
      nextArtistStr.trim().toLowerCase() !== prevArtist;

    try {
      await fetch('/api/save-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: songId,
          newTitle: title,
          newArtists: finalArtists.map((a) => ({ id: a.id || null, name: a.name })),
          newArtist: nextArtistStr,
        }),
      });

      if (wasRemoved) {
        await fetch(`/api/cover/${encodeURIComponent(songId)}`, { method: 'DELETE' });
        setCoverBust(songId);
      }

      if (actionTaken === 'revert') {
        await fetch(`/api/itunes-cover/${encodeURIComponent(songId)}`, { method: 'DELETE' });
        setCoverBust(songId);
      }

      if (pendingFile && !wasRemoved && actionTaken === 'upload') {
        const formData = new FormData();
        formData.append('id', songId);
        formData.append('cover', pendingFile);
        await fetch('/api/upload-cover', { method: 'POST', body: formData });
        setCoverBust(songId);
      }

      if (renameFile) {
        try {
          await fetch('/api/rename-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: songId }),
          });
        } catch (err) {
          console.error('Rename failed:', err);
        }
      }

      const freshSongs = await refreshLibrary();
      await loadPlaylists();

      const player = usePlayerStore.getState();
      const updatedSong = freshSongs.find((u) => u.id === songId);
      if (updatedSong) {
        const nextQ = player.currentQueue.map((s) => (s.id === songId ? updatedSong : s));
        player.setCurrentQueue(nextQ);
        if (player.currentSong?.id === songId) {
          player.setCurrentSong(updatedSong);
          if (metaChanged && !useUIStore.getState().lyricsData) {
            fetchLyricsForCurrentSong(false);
          }
        }
      }

      setSongSettingsDirty(false);

      if (actionTaken === 'revert') {
        showToast('iTunes cover reverted - auto-fetch blocked for this song', 'FromBottom', 'green', 3000);
      } else if (actionTaken === 'remove' || wasRemoved) {
        showToast('Cover removed', 'FromBottom', 'green', 3000);
      } else {
        showToast('Metadata saved!', 'FromBottom', 'green', 3000);
      }

      setActiveView(callerView || 'explore');
    } catch (err) {
      console.error('Failed to save song settings:', err);
      showToast('Failed to save metadata', 'FromBottom', 'red', 3000);
    } finally {
      setSaving(false);
    }
  };

  if (!song) {
    return (
      <div id="view-settings" className="view active">
        <button id="btn-settings-back" className="btn-glass btn-back" onClick={handleBack}>
          <ChevronLeft size={14} strokeWidth={2.5} />
          Back
        </button>
        <p style={{ color: 'var(--text-secondary)', marginTop: 20 }}>No song selected.</p>
      </div>
    );
  }

  const isReverted = modalAction === 'revert';
  const isRemoved = modalAction === 'remove' || (coverRemoved && modalAction !== 'upload');
  const showModalRemoveBtn =
    ((song.hasAnyCover && !isRemoved && !isReverted) || modalAction === 'upload');
  const showModalRevertBtn =
    (song.coverSource === 'itunes' || song.hasItunesCover) && !isReverted && modalAction !== 'upload' && modalAction !== 'remove';

  return (
    <div id="view-settings" className="view active">
      <button id="btn-settings-back" className="btn-glass btn-back" onClick={handleBack}>
        <ChevronLeft size={14} strokeWidth={2.5} />
        Back
      </button>

      <h2 style={{ margin: '16px 0 20px' }}>Edit Song Metadata</h2>

      <div className="settings-form settings-form-wide glass-panel">
        <div className="cover-edit">
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <img
              id="settings-cover"
              src={previewUrl}
              alt="Cover"
              className="settings-cover-img"
              onError={(e) => { e.currentTarget.src = '/api/cover/default'; }}
            />
            <button
              id="btn-edit-song-cover"
              type="button"
              className="btn-icon"
              title="Edit Cover"
              style={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                background: 'rgba(0,0,0,0.6)',
                padding: 6,
                borderRadius: 8,
                color: '#fff',
              }}
              onClick={openEditCoverModal}
            >
              <Pencil size={14} strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="metadata-edit">
          <label htmlFor="settings-title">Title</label>
          <input
            type="text"
            id="settings-title"
            className="glass-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label>Artists</label>
          {/* Individual Artist Cards */}
          <div className="artist-cards-grid" id="artist-cards-grid">
            {artistsList.length === 0 && (
              <span className="artist-cards-empty">No artists added yet — search or add one below.</span>
            )}
            <AnimatePresence initial={false}>
              {artistsList.map((a, idx) => {
                const avatarSrc = getArtistAvatarUrl(a);
                const isBusy = uploadingArtistKey && uploadingArtistKey === a.id;
                return (
                  <motion.div
                    key={`${a.id || 'tmp'}-${a.name}`}
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.16 }}
                    className="artist-bank-card"
                  >
                    <button
                      type="button"
                      className={`artist-card-avatar-btn${isBusy ? ' busy' : ''}`}
                      title={avatarSrc ? `Change photo for ${a.name}` : `Add photo for ${a.name}`}
                      onClick={() => triggerArtistImagePick(a)}
                    >
                      {avatarSrc ? (
                        <img src={avatarSrc} alt={a.name} className="artist-card-avatar-img" />
                      ) : (
                        <User size={16} strokeWidth={2} />
                      )}
                      <span className="artist-card-avatar-overlay">
                        <Camera size={12} strokeWidth={2.2} />
                      </span>
                    </button>

                    <div className="artist-card-meta">
                      <span className="artist-card-name">
                        <EmojiText text={a.name} />
                      </span>
                      {a.hasImage && (
                        <button
                          type="button"
                          className="artist-card-clear-img"
                          title="Remove stored artist photo"
                          onClick={() => handleRemoveArtistImage(a)}
                        >
                          Remove photo
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="artist-card-remove"
                      title={`Remove ${a.name} from song`}
                      aria-label={`Remove ${a.name}`}
                      onClick={() => handleRemoveArtistCard(idx)}
                    >
                      <X size={13} strokeWidth={2.4} />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Artist Bank Autocomplete Search & Add */}
          <div className="artist-search-wrap" ref={artistSearchBoxRef}>
            <div className="artist-search-input-row">
              <Search size={14} strokeWidth={2} className="artist-search-icon" />
              <input
                type="text"
                id="settings-artist-search"
                className="glass-input"
                placeholder="Search saved artists or type a new name…"
                value={artistQuery}
                onFocus={() => setArtistDropdownOpen(true)}
                onChange={(e) => {
                  setArtistQuery(e.target.value);
                  setArtistDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (artistSuggestions.length > 0 && exactBankMatchExists) {
                      handleAddArtistCard(artistSuggestions[0]);
                    } else if (artistQuery.trim()) {
                      handleAddArtistCard(artistQuery);
                    }
                  } else if (e.key === 'Escape') {
                    setArtistDropdownOpen(false);
                  }
                }}
              />
              {artistQuery.trim() && !exactBankMatchExists && (
                <button
                  type="button"
                  className="artist-add-new-btn"
                  onClick={() => handleAddArtistCard(artistQuery)}
                >
                  <Plus size={13} strokeWidth={2.4} />
                  Add
                </button>
              )}
            </div>

            <AnimatePresence>
              {artistDropdownOpen && (artistSuggestions.length > 0 || (artistQuery.trim() && !exactBankMatchExists)) && (
                <motion.div
                  className="artist-bank-dropdown"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                >
                  {artistSuggestions.map((b) => {
                    const img = getArtistAvatarUrl(b);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        className="artist-bank-option"
                        onClick={() => handleAddArtistCard(b)}
                      >
                        <span className="artist-bank-option-avatar">
                          {img ? <img src={img} alt="" /> : <User size={14} strokeWidth={2} />}
                        </span>
                        <span className="artist-bank-option-name">
                          <EmojiText text={b.name} />
                        </span>
                        <span className="artist-bank-option-count">
                          {b.songCount || 0} {b.songCount === 1 ? 'song' : 'songs'}
                        </span>
                      </button>
                    );
                  })}

                  {artistQuery.trim() && !exactBankMatchExists && (
                    <button
                      type="button"
                      className="artist-bank-option create-new"
                      onClick={() => handleAddArtistCard(artistQuery)}
                    >
                      <span className="artist-bank-option-avatar">
                        <Plus size={14} strokeWidth={2.4} />
                      </span>
                      <span className="artist-bank-option-name">
                        Create artist &ldquo;<EmojiText text={artistQuery.trim()} />&rdquo;
                      </span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <input
            ref={artistImgInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            style={{ display: 'none' }}
            onChange={handleArtistImageChange}
          />

          <div style={{ margin: '10px 0 6px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <label className="custom-switch">
              <input
                type="checkbox"
                id="cb-rename-file"
                checked={renameFile}
                onChange={(e) => setRenameFile(e.target.checked)}
              />
              <span className="custom-switch-slider" />
            </label>
            <label
              htmlFor="cb-rename-file"
              style={{
                margin: 0,
                fontSize: '0.85rem',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontWeight: 600,
              }}
            >
              Rename audio file
            </label>
          </div>

          <button
            id="btn-save-settings"
            className="btn-glass active-glow"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? (renameFile ? 'Renaming...' : 'Saving...') : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Edit Cover Modal (Radix + Framer) */}
      <ModalDialog
        open={coverModalOpen}
        onOpenChange={(v) => { if (!v) closeCoverModal(false); }}
        id="edit-cover-modal"
        ariaLabel="Edit Cover Art"
        contentStyle={{ width: 320, textAlign: 'center' }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 20 }}>Edit Cover Art</h3>
        <img
          id="modal-cover-preview"
          src={modalPreviewUrl}
          alt="Preview"
          style={{
            width: 200,
            height: 200,
            borderRadius: 12,
            objectFit: 'cover',
            marginBottom: 24,
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
          }}
          onError={(e) => { e.currentTarget.src = '/api/cover/default'; }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <label
            htmlFor="settings-cover-upload"
            className="btn-glass"
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Upload size={16} strokeWidth={2} />
            Upload New Cover
          </label>
          <input
            ref={fileInputRef}
            type="file"
            id="settings-cover-upload"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            style={{ display: 'none' }}
            onChange={handleModalFileChange}
          />

          {showModalRemoveBtn && (
            <button
              id="modal-btn-remove-cover"
              type="button"
              className="btn-glass"
              style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: 8, color: 'var(--danger-text)' }}
              onClick={handleModalRemove}
            >
              <Trash2 size={16} strokeWidth={2} />
              Remove Cover Art
            </button>
          )}

          {showModalRevertBtn && (
            <button
              id="btn-revert-itunes-cover"
              type="button"
              className="btn-glass"
              style={{ color: 'var(--danger-text)', width: '100%', display: 'flex', justifyContent: 'center', gap: 8 }}
              onClick={handleModalRevert}
            >
              <RotateCcw size={16} strokeWidth={2} />
              Revert iTunes Art
            </button>
          )}
        </div>

        <div className="modal-buttons" style={{ marginTop: 24, justifyContent: 'center' }}>
          <button type="button" className="btn-glass" onClick={() => closeCoverModal(false)}>
            Cancel
          </button>
          <button type="button" className="btn-glass active-glow" onClick={() => closeCoverModal(true)}>
            Done
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
