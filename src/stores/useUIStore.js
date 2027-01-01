/**
 * src/stores/useUIStore.js
 *
 * Zustand store for UI state: modal visibility, toasts, notifications, downloads.
 */
import { useLibraryStore } from './useLibraryStore.js';
import { create } from 'zustand';

const toastTimers = new Map();

export const useUIStore = create((set, get) => ({
  // ── Modal visibility flags ────────────────────────────────────────
  queueOpen: false,
  downloadsOpen: false,
  changelogModal: { open: false, mode: 'changelog' }, // 'changelog' | 'licenses'

  createPlaylistOpen: false,
  renameModal: { open: false, playlistId: null },
  coverModal: { open: false, playlistId: null },
  confirmModal: {
    open: false,
    title: 'Delete Playlist?',
    message: '',
    confirmLabel: 'Delete',
    danger: true,
    onConfirm: null,
  },
  unsavedModal: { open: false, onDiscard: null },
  addToPlaylistModal: { open: false, song: null },
  browseSongsModal: { open: false, playlistId: null },
  cropperModal: { open: false, image: null, title: 'Crop & Optimize Cover Art', resolve: null },
  fuzzyModal: { open: false, originalTitle: '', songId: null, notificationId: null, candidates: [] },

  // Phase 8: Fullscreen, Lyrics & Discovery state
  fullscreenOpen: false,
  auroraPalette: { primary: '80,40,120', secondary: '20,10,50' },
  lyricsVisible: false,
  lyricsPosition: 'left', // 'left' | 'top'
  lyricsMode: (() => {
    try {
      const s = JSON.parse(localStorage.getItem('lofi-settings') || '{}');
      return s.lyricsMode === 'cinematic' ? 'cinematic' : 'standard';
    } catch {
      return 'standard';
    }
  })(),
  lyricsData: null, // { songId, synced, enhanced, lines }

  discoveryOpen: false,
  discoverySection: 'lyrics', // 'lyrics' | 'covers'
  recapOpen: false,
  recapYear: null,
  streakModalOpen: false,
  walkthroughPromptOpen: false,
  walkthroughOpen: false,

  // App-wide & System overlays (Phase 9)
  appLoading: true,
  devToolsEnabled: false,
  developerModalOpen: false,
  updateAvailableDot: false,
  serverOfflineState: {
    open: false,
    stopped: false,
    showActions: false,
    showSpinner: true,
    title: 'Stopping Server…',
    desc: 'Flushing database buffers and terminating background workers…',
  },
  serverRestartState: {
    open: false,
    logs: [{ time: '', msg: '[System] Initiating graceful shutdown...', type: 'info' }],
  },
  updateInstallingOpen: false,
  mobileSidebarOpen: false,
  downloadFlashKey: 0,

  // Legacy/future flags kept for cleanup compatibility
  settingsOpen: false,
  developerOpen: false,

  // ── Toast queue ───────────────────────────────────────────────────
  toasts: [], // { id, message, position, colorType }

  // ── Notifications ─────────────────────────────────────────────────
  notifications: [],
  notifUnreadCount: 0,

  // ── Download state (synced from DownloadManager) ──────────────────
  downloadJobs: [],
  downloadHistory: [],
  serverExports: [],

  // ── Modal Actions ─────────────────────────────────────────────────
  setModal: (name, open) => set({ [name]: open }),
  openQueueModal: () => set({ queueOpen: true }),
  closeQueueModal: () => set({ queueOpen: false }),
  toggleQueueModal: () => set((s) => ({ queueOpen: !s.queueOpen })),

  openDownloadsModal: () => set({ downloadsOpen: true }),
  closeDownloadsModal: () => set({ downloadsOpen: false }),

  openChangelogModal: (mode = 'changelog') => set({ changelogModal: { open: true, mode } }),
  closeChangelogModal: () => set((s) => ({ changelogModal: { ...s.changelogModal, open: false } })),

  openCreatePlaylistModal: () => set({ createPlaylistOpen: true }),
  closeCreatePlaylistModal: () => set({ createPlaylistOpen: false }),

  openRenameModal: (playlistId) => set({ renameModal: { open: true, playlistId } }),
  closeRenameModal: () => set({ renameModal: { open: false, playlistId: null } }),

  openCoverModal: (playlistId) => set({ coverModal: { open: true, playlistId } }),
  closeCoverModal: () => set({ coverModal: { open: false, playlistId: null } }),

  openConfirmModal: ({ title, message, confirmLabel = 'Delete', danger = true, onConfirm }) =>
    set({ confirmModal: { open: true, title, message, confirmLabel, danger, onConfirm } }),
  closeConfirmModal: () =>
    set((s) => ({ confirmModal: { ...s.confirmModal, open: false, onConfirm: null } })),

  openUnsavedModal: (onDiscard) => set({ unsavedModal: { open: true, onDiscard } }),
  closeUnsavedModal: () => set({ unsavedModal: { open: false, onDiscard: null } }),

  openAddToPlaylistModal: (song) => set({ addToPlaylistModal: { open: true, song } }),
  closeAddToPlaylistModal: () => set({ addToPlaylistModal: { open: false, song: null } }),

  openBrowseSongsModal: (playlistId) => set({ browseSongsModal: { open: true, playlistId } }),
  closeBrowseSongsModal: () => set({ browseSongsModal: { open: false, playlistId: null } }),

  openCropperModal: ({ image, title, resolve }) =>
    set({ cropperModal: { open: true, image, title: title || 'Crop & Optimize Cover Art', resolve } }),
  closeCropperModal: (result = null) => {
    const { resolve } = get().cropperModal;
    set({ cropperModal: { open: false, image: null, title: 'Crop & Optimize Cover Art', resolve: null } });
    if (typeof resolve === 'function') resolve(result);
  },

  openFullscreen: () => set({ fullscreenOpen: true }),
  closeFullscreen: () => set({ fullscreenOpen: false }),
  setFullscreenOpen: (v) => set({ fullscreenOpen: Boolean(v) }),
  setAuroraPalette: (palette) => set({ auroraPalette: palette || { primary: '80,40,120', secondary: '20,10,50' } }),

  setLyricsVisible: (v) => set({ lyricsVisible: Boolean(v) }),
  setLyricsPosition: (pos) => set({ lyricsPosition: pos === 'top' ? 'top' : 'left' }),
  setLyricsMode: (mode) => set({ lyricsMode: mode === 'cinematic' ? 'cinematic' : 'standard' }),
  setLyricsData: (data) => set({ lyricsData: data }),

  openFuzzyModal: ({ originalTitle, songId, notificationId, candidates }) =>
    set({
      fuzzyModal: {
        open: true,
        originalTitle: originalTitle || '',
        songId: songId || null,
        notificationId: notificationId || null,
        candidates: Array.isArray(candidates) ? candidates : [],
      },
    }),
  closeFuzzyModal: () =>
    set((s) => ({ fuzzyModal: { ...s.fuzzyModal, open: false } })),

  openDiscovery: (section = 'download') => {
    if (section === 'download' || section === 'discover') {
      set({ discoveryOpen: false });
      useLibraryStore.getState().setActiveView('discover');
      return;
    }
    set({
      discoveryOpen: true,
      discoverySection: section === 'covers' ? 'covers' : 'lyrics',
    });
  },
  closeDiscovery: () => set({ discoveryOpen: false }),
  setDiscoverySection: (section) =>
    set({ discoverySection: section === 'covers' ? 'covers' : 'lyrics' }),
  openManage: (section = 'lyrics') =>
    set({
      discoveryOpen: true,
      discoverySection: section === 'covers' ? 'covers' : 'lyrics',
    }),
  closeManage: () => set({ discoveryOpen: false }),
  setManageSection: (section) =>
    set({ discoverySection: section === 'covers' ? 'covers' : 'lyrics' }),
  openRecap: (year = null) => set({ recapOpen: true, recapYear: year ?? null }),
  closeRecap: () => set({ recapOpen: false }),
  openStreakModal: () => set({ streakModalOpen: true }),
  closeStreakModal: () => set({ streakModalOpen: false }),
  openWalkthroughPrompt: () => set({ walkthroughPromptOpen: true }),
  closeWalkthroughPrompt: () => set({ walkthroughPromptOpen: false }),
  openWalkthrough: () => set({ walkthroughPromptOpen: false, walkthroughOpen: true }),
  closeWalkthrough: () => set({ walkthroughOpen: false }),

  setAppLoading: (v) => set({ appLoading: Boolean(v) }),
  setDevToolsEnabled: (v) => set({ devToolsEnabled: Boolean(v) }),
  openDeveloperModal: () => set({ developerModalOpen: true }),
  closeDeveloperModal: () => set({ developerModalOpen: false }),
  setUpdateAvailableDot: (v) => set({ updateAvailableDot: Boolean(v) }),
  setServerOfflineState: (patch) =>
    set((s) => ({ serverOfflineState: { ...s.serverOfflineState, ...patch } })),
  setServerRestartState: (patch) =>
    set((s) => ({ serverRestartState: { ...s.serverRestartState, ...patch } })),
  appendRestartLog: (msg, type = 'info') =>
    set((s) => ({
      serverRestartState: {
        ...s.serverRestartState,
        logs: [
          ...s.serverRestartState.logs,
          { time: new Date().toLocaleTimeString(), msg, type },
        ],
      },
    })),
  setUpdateInstallingOpen: (v) => set({ updateInstallingOpen: Boolean(v) }),
  setMobileSidebarOpen: (v) => set({ mobileSidebarOpen: Boolean(v) }),
  toggleMobileSidebar: () => set((s) => ({ mobileSidebarOpen: !s.mobileSidebarOpen })),
  triggerDownloadFlash: () => set((s) => ({ downloadFlashKey: s.downloadFlashKey + 1 })),

  // ── Toast Actions ─────────────────────────────────────────────────
  addToast: (message, position = 'FromBottom', colorType = 'none', duration = 3000) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const dismiss = () => {
      const t = toastTimers.get(id);
      if (t) {
        clearTimeout(t);
        toastTimers.delete(id);
      }
      set((s) => ({ toasts: s.toasts.filter((item) => item.id !== id) }));
    };

    const update = (newMsg) => {
      set((s) => ({
        toasts: s.toasts.map((item) => (item.id === id ? { ...item, message: newMsg } : item)),
      }));
    };

    set((s) => {
      // Bottom toasts only show the most recent one
      const base = position === 'FromBottom'
        ? s.toasts.filter((item) => item.position !== 'FromBottom')
        : s.toasts;
      return { toasts: [...base, { id, message, position, colorType }] };
    });

    if (duration > 0) {
      const timer = setTimeout(dismiss, duration);
      toastTimers.set(id, timer);
    }

    return { el: null, dismiss, update };
  },
  removeToast: (id) => {
    const t = toastTimers.get(id);
    if (t) {
      clearTimeout(t);
      toastTimers.delete(id);
    }
    set((s) => ({ toasts: s.toasts.filter((tItem) => tItem.id !== id) }));
  },

  // ── Notifications & Downloads Sync ────────────────────────────────
  setNotifications: (n) => set({ notifications: n }),
  setNotifUnreadCount: (c) => set({ notifUnreadCount: c }),
  syncDownloads: ({ activeJobs, history, serverExports }) =>
    set({
      downloadJobs: Array.isArray(activeJobs) ? activeJobs : [],
      downloadHistory: Array.isArray(history) ? history : [],
      serverExports: Array.isArray(serverExports) ? serverExports : [],
    }),
}));
