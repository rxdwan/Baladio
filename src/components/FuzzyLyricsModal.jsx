// src/components/FuzzyLyricsModal.jsx
// Lyrics Match selector modal using Radix UI Dialog + Framer Motion.

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { formatTime } from '../utils/format.js';
import EmojiText from './AppleEmoji.jsx';

function isNullishLabel(val) {
  if (typeof val !== 'string') return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return /^(?:\(?\s*(?:null|nil|none|undefined|n\/a|na|unknown|unknown\s+(?:artist|title|album)|-+)\s*\)?)$/i.test(trimmed);
}

function isValidCandidate(c) {
  if (!c || !c.id) return false;
  if (c.instrumental) return false;
  if (isNullishLabel(c.trackName) || isNullishLabel(c.artistName)) return false;
  return true;
}

export default function FuzzyLyricsModal() {
  const { open, originalTitle, songId, notificationId, candidates } = useUIStore((s) => s.fuzzyModal);
  const closeFuzzyModal = useUIStore((s) => s.closeFuzzyModal);
  const addToast = useUIStore((s) => s.addToast);
  const currentSongId = usePlayerStore((s) => s.currentSong?.id ?? null);
  const allSongs = useLibraryStore((s) => s.allSongs);

  const validCandidates = (candidates || []).filter(isValidCandidate);
  const fallbackSong = songId ? allSongs.find((s) => s.id === songId) : null;
  const displayOriginalTitle = !isNullishLabel(originalTitle)
    ? originalTitle
    : (!isNullishLabel(fallbackSong?.title) ? fallbackSong.title : 'this track');

  const [selectedId, setSelectedId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedId(null);
      setSaving(false);
    }
  }, [open, songId]);

  const handleConfirm = async () => {
    if (!navigator.onLine) {
      addToast('You are offline', 'FromBottom', 'red');
      return;
    }
    if (!selectedId || saving) return;
    setSaving(true);
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 10000);
      const res = await fetch('/api/lyrics/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId, lrclib_id: selectedId, notificationId }),
        signal: controller.signal,
      });
      clearTimeout(t);
      const data = await res.json();
      if (data.status === 'found') {
        if (notificationId) {
          const uiState = useUIStore.getState();
          const remaining = uiState.notifications.filter((n) => n.id !== notificationId);
          uiState.setNotifications(remaining);
          uiState.setNotifUnreadCount(remaining.filter((n) => !n.seen).length);
        }
        addToast('Lyrics updated', 'FromBottom', 'green');
        closeFuzzyModal();
        window.fetchNotificationsFromApp?.();
        if (currentSongId && currentSongId === songId) {
          window.fetchLyricsForCurrentSong?.();
        }
      } else {
        addToast('Error updating lyrics', 'FromBottom', 'red');
      }
    } catch {
      addToast('Error updating lyrics', 'FromBottom', 'red');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={closeFuzzyModal}
      id="lyrics-fuzzy-modal"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal"
      title="Lyrics Match"
    >
      <button id="btn-fuzzy-close" className="btn-icon modal-close-icon" onClick={closeFuzzyModal}>
        <X size={20} strokeWidth={2.5} />
      </button>
      <h3>Lyrics Match</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>
        We couldn&apos;t find an exact match for <strong id="fuzzy-orig-title"><EmojiText text={displayOriginalTitle} /></strong>.
        {validCandidates.length > 0 ? ' Did you mean one of these?' : ''}
      </p>
      <div
        id="fuzzy-candidates-list"
        style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 250, overflowY: 'auto', marginBottom: 20 }}
      >
        {validCandidates.length === 0 ? (
          <div style={{ padding: '18px 14px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.88rem', border: '1px solid var(--border-color)', borderRadius: 10 }}>
            No valid lyrics matches found (the lyrics provider only returned empty or null entries).
          </div>
        ) : (
          validCandidates.map((c) => {
            const isSelected = selectedId === c.id;
            const albumLabel = !isNullishLabel(c.albumName) ? c.albumName : null;
            return (
              <div
                key={c.id}
                className={`fuzzy-candidate${isSelected ? ' selected' : ''}`}
                onClick={() => setSelectedId(c.id)}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                    <span><EmojiText text={c.trackName} /></span>
                    <span style={{ fontWeight: 400, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {formatTime(c.duration)}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    <EmojiText text={c.artistName} />
                    {albumLabel ? <> &bull; <EmojiText text={albumLabel} /></> : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      <div className="modal-buttons">
        <button id="btn-fuzzy-cancel" className="btn-glass" onClick={closeFuzzyModal}>Cancel</button>
        <button
          id="btn-fuzzy-confirm"
          className="btn-glass active-glow"
          disabled={!selectedId || saving}
          onClick={handleConfirm}
        >
          {saving ? 'Saving...' : 'Use Selected Lyrics'}
        </button>
      </div>
    </ModalDialog>
  );
}
