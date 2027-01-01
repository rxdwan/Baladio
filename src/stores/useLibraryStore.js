/**
 * src/stores/useLibraryStore.js
 *
 * Zustand store for the music library, playlists, and UI navigation.
 */
import { create } from 'zustand';

export const useLibraryStore = create((set, get) => ({
  // ── Library data ─────────────────────────────────────────────────
  allSongs: [],
  playlists: [],
  coverBustMap: {},          // songId → timestamp (cache-busting)
  defaultCoverVersion: Date.now(),

  // ── Navigation ───────────────────────────────────────────────────
  activeView: 'home',        // 'home'|'explore'|'library'|'playlist'|'settings'|'notifications'|'appSettings'
  previousView: 'home',
  activePlaylistId: null,    // which playlist is open in view-playlist
  playlistReorderMode: false,
  editingSong: null,         // { song, callerView }
  songSettingsDirty: false,
  titlebarPage: 'Home',

  // ── History / analytics cache ─────────────────────────────────────
  historyCache: null,
  analyticsCache: null,

  // ── Actions ──────────────────────────────────────────────────────
  setAllSongs: (songs) => set({ allSongs: songs }),
  setPlaylists: (pl) => set({ playlists: pl }),
  setCoverBust: (songId) => set((s) => ({
    coverBustMap: { ...s.coverBustMap, [songId]: Date.now() },
  })),
  setCoverBustMap: (map) => set({ coverBustMap: { ...(map || {}) } }),
  setDefaultCoverVersion: (v) => set({ defaultCoverVersion: v }),
  bumpDefaultCoverVersion: () => set({ defaultCoverVersion: Date.now() }),
  setActiveView: (view) => set((s) => {
    const labels = {
      home: 'Home',
      explore: 'Explore',
      discover: 'Discover',
      library: 'Library',
      recaps: 'Collections',
      playlist: 'Playlist',
      notifications: 'Notifications',
      appSettings: 'Settings',
      settings: 'Settings',
    };
    const nextTitle = labels[view] || s.titlebarPage;
    try { document.title = nextTitle ? `${nextTitle} - Baladio` : 'Baladio'; } catch {}
    const shouldTrackPrev = view === 'notifications' || view === 'appSettings';
    return {
      activeView: view,
      previousView: shouldTrackPrev && s.activeView !== view ? s.activeView : s.previousView,
      titlebarPage: nextTitle,
    };
  }),
  setTitlebarPage: (title) => {
    try { document.title = title ? `${title} - Baladio` : 'Baladio'; } catch {}
    set({ titlebarPage: title });
  },
  setEditingSong: (song, callerView = 'explore') =>
    set({ editingSong: song ? { song, callerView } : null, songSettingsDirty: false }),
  setSongSettingsDirty: (v) => set({ songSettingsDirty: Boolean(v) }),
  setActivePlaylistId: (id) => set({ activePlaylistId: id }),
  setPlaylistReorderMode: (v) => set({ playlistReorderMode: Boolean(v) }),
  setHistoryCache: (h) => set({ historyCache: h }),
  setAnalyticsCache: (a) => set({ analyticsCache: a }),

  // Helper: find a song by id
  getSong: (id) => get().allSongs.find((s) => s.id === id) ?? null,

  // Helper: get cover URL (same logic as vanilla getCoverUrl)
  getCoverUrl: (song) => {
    const { coverBustMap, defaultCoverVersion } = get();
    if (!song) return `/api/cover/default?t=${defaultCoverVersion}`;
    const qs = [];
    if (coverBustMap[song.id]) {
      qs.push(`t=${coverBustMap[song.id]}`);
    } else if (!song.hasAnyCover || !song.hasCustomCover) {
      qs.push(`dcv=${defaultCoverVersion}`);
    }
    try {
      const settings = JSON.parse(localStorage.getItem('lofi-settings') || '{}');
      if (settings.onlineCovers) qs.push('onlineOnly=1');
    } catch {}
    const qStr = qs.length ? `?${qs.join('&')}` : '';
    return `/api/cover/${encodeURIComponent(song.id)}${qStr}`;
  },
}));
