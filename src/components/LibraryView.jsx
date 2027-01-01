// src/components/LibraryView.jsx
// Library Playlist Deck grid — distinct layered-collection card silhouette (not song cards)
// with deterministic static-slot pointer drag-and-drop arrangement editing.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion, useMotionValue } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Disc3,
  GripVertical,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { loadPlaylists, playSongFromList, showToast, togglePlay } from '../engine/playback.js';
import { toTitleCase } from '../utils/format.js';
import PlaylistCover from './PlaylistCover.jsx';
import EmojiText from './AppleEmoji.jsx';

const SPRING_LAYOUT = { type: 'spring', stiffness: 210, damping: 26, mass: 0.9 };

function PlaylistEqualizer({ active }) {
  if (!active) return null;
  return (
    <span className="playlist-deck-eq" aria-hidden="true">
      {[0, 0.16, 0.08].map((delay, i) => (
        <motion.span
          key={i}
          className="playlist-deck-eq-bar"
          animate={{ scaleY: [0.32, 1, 0.45, 0.88, 0.32] }}
          transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut', delay }}
        />
      ))}
    </span>
  );
}

export default function LibraryView() {
  const playlists = useLibraryStore((s) => s.playlists);
  const allSongs = useLibraryStore((s) => s.allSongs);
  const setPlaylists = useLibraryStore((s) => s.setPlaylists);
  const currentPlayingPlaylistId = usePlayerStore((s) => s.currentPlayingPlaylistId);
  const setCurrentPlayingPlaylistId = usePlayerStore((s) => s.setCurrentPlayingPlaylistId);
  const hasCurrentSong = usePlayerStore((s) => Boolean(s.currentSong));
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  const [editMode, setEditMode] = useState(false);
  const [draggingId, setDraggingId] = useState(null);
  const [dragCardBox, setDragCardBox] = useState(null); // { width, height }
  const [savingOrder, setSavingOrder] = useState(false);
  const snapshotRef = useRef([]);
  const gridRef = useRef(null);
  const dragCleanupRef = useRef(null);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragStateRef = useRef({
    activeId: null,
    slotRects: [],
    startScrollTop: 0,
    grabOffsetX: 0,
    grabOffsetY: 0,
    cardW: 0,
    cardH: 0,
    lastClientX: 0,
    lastClientY: 0,
    scrollRaf: null,
  });

  useEffect(() => () => {
    dragCleanupRef.current?.();
  }, []);

  const songMap = useMemo(() => new Map(allSongs.map((s) => [s.id, s])), [allSongs]);

  const persistOrder = async (orderedPlaylists) => {
    setSavingOrder(true);
    try {
      const res = await fetch('/api/playlists/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: orderedPlaylists.map((p) => p.id) }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return true;
    } catch (e) {
      console.error('Failed to save playlist order:', e);
      showToast('Failed to save playlist arrangement', 'FromBottom', 'red');
      return false;
    } finally {
      setSavingOrder(false);
    }
  };

  const toggleEditMode = async () => {
    if (!editMode) {
      snapshotRef.current = playlists.map((p) => p.id);
      setEditMode(true);
      return;
    }

    const currentPlaylists = useLibraryStore.getState().playlists;
    const currentOrder = currentPlaylists.map((p) => p.id);
    const changed =
      currentOrder.length !== snapshotRef.current.length ||
      currentOrder.some((id, idx) => id !== snapshotRef.current[idx]);

    if (changed) {
      const ok = await persistOrder(currentPlaylists);
      if (ok) showToast('Playlist arrangement saved', 'FromBottom', 'green', 2000);
    }
    setEditMode(false);
  };

  const cancelEditMode = () => {
    dragCleanupRef.current?.();
    const byId = new Map(useLibraryStore.getState().playlists.map((p) => [p.id, p]));
    const restored = snapshotRef.current.map((id) => byId.get(id)).filter(Boolean);
    if (restored.length > 0) setPlaylists(restored);
    setEditMode(false);
  };

  const nudgePlaylist = (playlistId, delta) => {
    const list = [...useLibraryStore.getState().playlists];
    const fromIndex = list.findIndex((p) => p.id === playlistId);
    const toIndex = fromIndex + delta;
    if (fromIndex < 0 || toIndex < 0 || toIndex >= list.length) return;
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    setPlaylists(list);
  };

  const handleDeletePlaylist = (pl) => {
    useUIStore.getState().openConfirmModal({
      title: 'Delete Playlist?',
      message: `"${toTitleCase(pl.name)}" will be permanently deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: async () => {
        await fetch(`/api/playlists/${pl.id}`, { method: 'DELETE' });
        if (currentPlayingPlaylistId === pl.id) setCurrentPlayingPlaylistId(null);
        await loadPlaylists();
        const lib = useLibraryStore.getState();
        if (lib.activeView === 'playlist' && lib.activePlaylistId === pl.id) {
          lib.setActiveView('library');
        }
      },
    });
  };

  const openPlaylist = (pl) => {
    const lib = useLibraryStore.getState();
    lib.setActivePlaylistId(pl.id);
    lib.setPlaylistReorderMode(false);
    lib.setActiveView('playlist');
    lib.setTitlebarPage(toTitleCase(pl.name));
  };

  const handlePlayPlaylist = (e, pl, plSongs) => {
    e.stopPropagation();
    if (editMode || plSongs.length === 0) return;
    const isCurrentPl = currentPlayingPlaylistId === pl.id && hasCurrentSong;
    if (isCurrentPl) {
      togglePlay();
      return;
    }
    setCurrentPlayingPlaylistId(pl.id);
    playSongFromList(plSongs, 0, `Playlist: ${toTitleCase(pl.name)}`);
  };

  const startPointerDrag = (e, pl) => {
    if (!editMode || e.button !== 0) return;
    if (e.target.closest('.playlist-deck-actions')) return;
    e.preventDefault();

    const gridEl = gridRef.current;
    const cardEl = e.currentTarget;
    if (!gridEl || !cardEl) return;

    const viewEl = document.getElementById('view-library');
    const startScrollTop = viewEl ? viewEl.scrollTop : 0;
    const cardRect = cardEl.getBoundingClientRect();
    const grabOffsetX = e.clientX - cardRect.left;
    const grabOffsetY = e.clientY - cardRect.top;

    dragX.set(cardRect.left);
    dragY.set(cardRect.top);

    // Snapshot STATIC grid slot geometry once so Framer Motion layout springs never shift hit targets mid-drag
    const children = Array.from(gridEl.querySelectorAll('.playlist-deck-card'));
    const slotRects = children.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        cx: (r.left + r.right) / 2,
        cy: (r.top + r.bottom) / 2,
        width: r.width,
        height: r.height,
      };
    });

    document.body.classList.add('is-dragging-playlist');

    dragStateRef.current = {
      activeId: pl.id,
      slotRects,
      startScrollTop,
      grabOffsetX,
      grabOffsetY,
      cardW: cardRect.width,
      cardH: cardRect.height,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      scrollRaf: null,
    };
    setDragCardBox({ width: cardRect.width, height: cardRect.height });
    setDraggingId(pl.id);

    const resolveTargetIndex = (clientX, clientY) => {
      const ds = dragStateRef.current;
      const scrollDelta = (viewEl ? viewEl.scrollTop : 0) - ds.startScrollTop;
      const cardCenterX = clientX - ds.grabOffsetX + ds.cardW / 2;
      const cardCenterY = clientY - ds.grabOffsetY + ds.cardH / 2 + scrollDelta;

      // 1. Exact containment of the floating card's center within any static grid slot
      for (let i = 0; i < ds.slotRects.length; i++) {
        const s = ds.slotRects[i];
        if (cardCenterX >= s.left && cardCenterX <= s.right && cardCenterY >= s.top && cardCenterY <= s.bottom) {
          return i;
        }
      }

      // 2. Fallback: nearest slot center if hovering over a gap
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < ds.slotRects.length; i++) {
        const s = ds.slotRects[i];
        if (Math.abs(cardCenterY - s.cy) <= s.height * 0.72 && Math.abs(cardCenterX - s.cx) <= s.width * 0.72) {
          const d = Math.hypot(cardCenterX - s.cx, cardCenterY - s.cy);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
      }
      return bestIdx;
    };

    const updateReorder = (clientX, clientY) => {
      const ds = dragStateRef.current;
      const targetIdx = resolveTargetIndex(clientX, clientY);
      if (targetIdx === -1) return;

      const list = useLibraryStore.getState().playlists;
      const fromIndex = list.findIndex((p) => p.id === ds.activeId);
      if (fromIndex !== -1 && targetIdx < list.length && targetIdx !== fromIndex) {
        const next = [...list];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(targetIdx, 0, moved);
        setPlaylists(next);
      }
    };

    const tickAutoScroll = () => {
      const ds = dragStateRef.current;
      if (!ds.activeId || !viewEl) return;
      const vr = viewEl.getBoundingClientRect();
      const edge = 64;
      let speed = 0;
      if (ds.lastClientY < vr.top + edge) {
        speed = -Math.ceil(((vr.top + edge - ds.lastClientY) / edge) * 14);
      } else if (ds.lastClientY > vr.bottom - edge) {
        speed = Math.ceil(((ds.lastClientY - (vr.bottom - edge)) / edge) * 14);
      }
      if (speed !== 0) {
        viewEl.scrollTop += speed;
        updateReorder(ds.lastClientX, ds.lastClientY);
      }
      ds.scrollRaf = requestAnimationFrame(tickAutoScroll);
    };

    dragStateRef.current.scrollRaf = requestAnimationFrame(tickAutoScroll);

    const onMove = (ev) => {
      const ds = dragStateRef.current;
      if (!ds.activeId) return;
      ds.lastClientX = ev.clientX;
      ds.lastClientY = ev.clientY;
      dragX.set(ev.clientX - ds.grabOffsetX);
      dragY.set(ev.clientY - ds.grabOffsetY);
      updateReorder(ev.clientX, ev.clientY);
    };

    const cleanup = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', cleanup);
      document.removeEventListener('pointercancel', cleanup);
      document.body.classList.remove('is-dragging-playlist');
      if (dragStateRef.current.scrollRaf) {
        cancelAnimationFrame(dragStateRef.current.scrollRaf);
      }
      dragStateRef.current = {
        activeId: null,
        slotRects: [],
        startScrollTop: 0,
        grabOffsetX: 0,
        grabOffsetY: 0,
        cardW: 0,
        cardH: 0,
        lastClientX: 0,
        lastClientY: 0,
        scrollRaf: null,
      };
      dragCleanupRef.current = null;
      setDraggingId(null);
      setDragCardBox(null);
    };

    dragCleanupRef.current = cleanup;
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', cleanup);
    document.addEventListener('pointercancel', cleanup);
  };

  return (
    <div id="view-library" className="view active">
      <section className="playlists-section">
        <div className="library-header">
          <h2>
            Your Library{' '}
            {playlists.length > 0 && (
              <span className="explore-count-badge">
                {playlists.length} playlist{playlists.length !== 1 ? 's' : ''}
              </span>
            )}
          </h2>
          <div className="library-header-actions">
            <button
              id="btn-mobile-new-playlist"
              className="btn-liquid btn-small mobile-only-action"
              onClick={() => useUIStore.getState().openCreatePlaylistModal()}
            >
              <Plus size={13} strokeWidth={2.5} />
              New Playlist
            </button>

            <button
              id="btn-library-cancel"
              className={`btn-glass btn-small${editMode ? '' : ' hidden'}`}
              style={{ color: 'var(--danger-color)' }}
              onClick={cancelEditMode}
              disabled={savingOrder}
            >
              <X size={13} strokeWidth={2.5} />
              Cancel
            </button>

            <button
              id="btn-library-edit"
              className={`btn-glass btn-small${editMode ? ' active' : ''}`}
              onClick={toggleEditMode}
              disabled={savingOrder}
            >
              <span id="library-edit-icon">
                {editMode ? <Check size={13} strokeWidth={2.5} /> : <Pencil size={13} strokeWidth={2} />}
              </span>
              <span id="library-edit-label">{editMode ? (savingOrder ? 'Saving...' : 'Done') : 'Edit Arrangement'}</span>
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {editMode && (
            <motion.div
              className="library-edit-banner"
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="library-edit-banner-inner">
                <GripVertical size={15} strokeWidth={2.2} style={{ color: 'var(--accent-purple)', flexShrink: 0 }} />
                <span>
                  Drag any playlist card to its exact target slot, or use the step arrows. Click <strong>Done</strong> to save or <strong>Cancel</strong> to discard.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <LayoutGroup id="library-playlist-deck">
        <div className={`library-playlists-grid${editMode ? ' is-editing' : ''}`} id="library-playlists" ref={gridRef}>
          {playlists.length === 0 ? (
            <div className="library-empty-card" style={{ gridColumn: '1 / -1' }}>
              <Disc3 size={42} strokeWidth={1.5} style={{ opacity: 0.45 }} />
              <p>No playlists yet. Create one from the sidebar to build your collections.</p>
            </div>
          ) : (
            playlists.map((pl, idx) => {
              const plSongs = pl.songs.map((id) => songMap.get(id)).filter(Boolean);
              const isBeingDragged = draggingId === pl.id;
              const isCurrentPl = currentPlayingPlaylistId === pl.id && hasCurrentSong;
              const isActivePlaying = isCurrentPl && isPlaying;
              const totalMin = Math.round(plSongs.reduce((acc, s) => acc + (s.duration || 0), 0) / 60);
              const displayName = toTitleCase(pl.name);

              return (
                <motion.article
                  key={pl.id}
                  layout="position"
                  transition={SPRING_LAYOUT}
                  data-id={pl.id}
                  tabIndex={editMode ? -1 : 0}
                  role={editMode ? undefined : 'button'}
                  aria-label={editMode ? `${displayName} (slot ${idx + 1})` : `Open playlist ${displayName}`}
                  className={[
                    'playlist-deck-card',
                    isCurrentPl ? 'playing' : '',
                    editMode ? 'is-edit-mode' : '',
                    isBeingDragged ? 'is-dragging' : '',
                  ].filter(Boolean).join(' ')}
                  onPointerDown={editMode ? (e) => startPointerDrag(e, pl) : undefined}
                  onClick={!editMode ? () => openPlaylist(pl) : undefined}
                  onKeyDown={!editMode ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openPlaylist(pl);
                    }
                  } : undefined}
                >
                  {/* Layered Album-Collection Stack Spine (visually distinguishes playlists from song tiles) */}
                  <div className="playlist-deck-stack-back" aria-hidden="true" />
                  <div className="playlist-deck-stack-mid" aria-hidden="true" />

                  <div className="playlist-deck-surface">
                    <div className="playlist-deck-artwork">
                      <PlaylistCover playlist={pl} songs={plSongs} />
                      <div className="playlist-deck-vignette" aria-hidden="true" />

                      {editMode ? (
                        <>
                          <div className="playlist-deck-slot-pill" aria-hidden="true">
                            <GripVertical size={12} strokeWidth={2.5} />
                            <span>#{idx + 1}</span>
                          </div>
                          <div
                            className="playlist-deck-actions is-visible"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className="playlist-deck-action-btn"
                              title="Move Earlier"
                              aria-label="Move Earlier"
                              disabled={idx === 0}
                              onClick={() => nudgePlaylist(pl.id, -1)}
                            >
                              <ChevronLeft size={14} strokeWidth={2.4} />
                            </button>
                            <button
                              type="button"
                              className="playlist-deck-action-btn"
                              title="Move Later"
                              aria-label="Move Later"
                              disabled={idx === playlists.length - 1}
                              onClick={() => nudgePlaylist(pl.id, 1)}
                            >
                              <ChevronRight size={14} strokeWidth={2.4} />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          {isCurrentPl && (
                            <div className="playlist-deck-count-chip active">
                              <PlaylistEqualizer active={isActivePlaying} />
                              <span>{isActivePlaying ? 'Playing' : 'Paused'}</span>
                            </div>
                          )}

                          <div
                            className="playlist-deck-actions"
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className="playlist-deck-action-btn lib-rename"
                              title="Rename Playlist"
                              aria-label="Rename Playlist"
                              onClick={(e) => {
                                e.stopPropagation();
                                useUIStore.getState().openRenameModal(pl.id);
                              }}
                            >
                              <Pencil size={12} strokeWidth={2.2} />
                            </button>
                            <button
                              type="button"
                              className="playlist-deck-action-btn lib-delete btn-danger"
                              title="Delete Playlist"
                              aria-label="Delete Playlist"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePlaylist(pl);
                              }}
                            >
                              <Trash2 size={12} strokeWidth={2.2} />
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Dedicated Playlist Collection Footer Row */}
                    <div className="playlist-deck-footer">
                      <div className="playlist-deck-meta">
                        <h4 className="playlist-deck-title" title={displayName}>
                          <EmojiText text={displayName} />
                        </h4>
                        <p className="playlist-deck-sub">
                          {plSongs.length === 0
                            ? 'Empty collection'
                            : `${plSongs.length} track${plSongs.length !== 1 ? 's' : ''}${totalMin > 0 ? ` · ${totalMin}m` : ''}`}
                        </p>
                      </div>

                      {!editMode && plSongs.length > 0 && (
                        <button
                          type="button"
                          className={`playlist-deck-play-btn${isCurrentPl ? ' active' : ''}`}
                          title={isActivePlaying ? 'Pause Playlist' : 'Play Playlist'}
                          aria-label={isActivePlaying ? 'Pause Playlist' : 'Play Playlist'}
                          onClick={(e) => handlePlayPlaylist(e, pl, plSongs)}
                        >
                          {isActivePlaying ? (
                            <Pause size={13} fill="currentColor" strokeWidth={0} />
                          ) : (
                            <Play size={14} fill="currentColor" strokeWidth={0} style={{ marginLeft: 1 }} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
        </LayoutGroup>

        {editMode && draggingId && dragCardBox && (() => {
          const plIdx = playlists.findIndex((p) => p.id === draggingId);
          const draggedPl = plIdx >= 0 ? playlists[plIdx] : null;
          if (!draggedPl) return null;
          const plSongs = draggedPl.songs.map((id) => songMap.get(id)).filter(Boolean);
          const totalMin = Math.round(plSongs.reduce((acc, s) => acc + (s.duration || 0), 0) / 60);
          const displayName = toTitleCase(draggedPl.name);

          return createPortal(
            <motion.article
              className="playlist-deck-card is-edit-mode is-floating-drag"
              style={{
                x: dragX,
                y: dragY,
                width: dragCardBox.width,
                height: dragCardBox.height,
              }}
              initial={{ scale: 1 }}
              animate={{ scale: 1.045 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              aria-hidden="true"
            >
              <div className="playlist-deck-stack-back" />
              <div className="playlist-deck-stack-mid" />
              <div className="playlist-deck-surface">
                <div className="playlist-deck-artwork">
                  <PlaylistCover playlist={draggedPl} songs={plSongs} />
                  <div className="playlist-deck-vignette" />
                  <div className="playlist-deck-slot-pill">
                    <GripVertical size={12} strokeWidth={2.5} />
                    <span>#{plIdx + 1}</span>
                  </div>
                </div>
                <div className="playlist-deck-footer">
                  <div className="playlist-deck-meta">
                    <h4 className="playlist-deck-title">
                      <EmojiText text={displayName} />
                    </h4>
                    <p className="playlist-deck-sub">
                      {plSongs.length === 0
                        ? 'Empty collection'
                        : `${plSongs.length} track${plSongs.length !== 1 ? 's' : ''}${totalMin > 0 ? ` · ${totalMin}m` : ''}`}
                    </p>
                  </div>
                </div>
              </div>
            </motion.article>,
            document.body
          );
        })()}
      </section>
    </div>
  );
}
