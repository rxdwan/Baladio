/**
 * src/stores/usePlayerStore.js
 *
 * Zustand store for real-time playback state.
 *
 * IMPORTANT: currentTime and duration are NOT stored here.
 * They are read directly from the audioElement via requestAnimationFrame
 * in the PlayerBar component to avoid 60fps re-renders.
 */
import { create } from 'zustand';

export const usePlayerStore = create((set, get) => ({
  // ── Current song ────────────────────────────────────────────────
  currentSong: null,
  isPlaying: false,
  loopMode: 0,         // 0=off 1=loop-song 2=loop-all
  volume: 1.0,         // slider value 0–2

  // ── Queue ────────────────────────────────────────────────────────
  currentQueue: [],
  currentQueueIndex: -1,
  userQueue: [],       // priority FIFO
  playedSongHistory: [],

  // ── Context ──────────────────────────────────────────────────────
  currentPlaylistId: null,
  currentPlayingPlaylistId: null,
  currentPlayingContext: null,

  // ── Effect flags (mirrors engine state for UI rendering) ─────────
  is8DActive: false,
  is8DSplitActive: false,
  reverbActive: false,
  isDeepActive: false,

  // ── UI state ─────────────────────────────────────────────────────
  playerVisible: true,
  upNextToastShown: false,
  historyLoggedForCurrentSong: false,

  // ── Actions ──────────────────────────────────────────────────────
  setCurrentSong: (song) => set({ currentSong: song }),
  setIsPlaying: (v) => set({ isPlaying: v }),
  setLoopMode: (v) => set({ loopMode: v }),
  setVolume: (v) => set({ volume: v }),
  setCurrentQueue: (q) => set({ currentQueue: q }),
  setCurrentQueueIndex: (i) => set({ currentQueueIndex: i }),
  setUserQueue: (q) => set({ userQueue: q }),
  setPlayedSongHistory: (h) => set({ playedSongHistory: h }),
  setCurrentPlaylistId: (id) => set({ currentPlaylistId: id }),
  setCurrentPlayingPlaylistId: (id) => set({ currentPlayingPlaylistId: id }),
  setCurrentPlayingContext: (ctx) => set({ currentPlayingContext: ctx }),
  setIs8DActive: (v) => set({ is8DActive: v }),
  setIs8DSplitActive: (v) => set({ is8DSplitActive: v }),
  setReverbActive: (v) => set({ reverbActive: v }),
  setIsDeepActive: (v) => set({ isDeepActive: v }),
  setPlayerVisible: (v) => set({ playerVisible: v }),
  setHistoryLogged: (v) => set({ historyLoggedForCurrentSong: v }),
  setUpNextToastShown: (v) => set({ upNextToastShown: v }),

  pushPlayedHistory: (song) => {
    const h = [...get().playedSongHistory, song];
    if (h.length > 50) h.shift();
    set({ playedSongHistory: h });
  },
}));
