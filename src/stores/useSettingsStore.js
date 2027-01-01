/**
 * src/stores/useSettingsStore.js
 *
 * Zustand store for all user settings and UI prefs.
 * Loaded from localStorage on first read; persisted on change.
 */
import { create } from 'zustand';

function loadSettings() {
  try { return JSON.parse(localStorage.getItem('lofi-settings') || '{}'); } catch { return {}; }
}
function saveSettings(settings) {
  try { localStorage.setItem('lofi-settings', JSON.stringify(settings)); } catch {}
}

const defaults = {
  autoplay: false,
  onlineCovers: false,
  discordRpc: false, // Privacy-first default: opt-in OFF
  discord_fetch_artwork: true, // Optional iTunes HTTPS cover lookup for Discord RPC
  closeToTray: true,
  startHidden: false,
  vizTheme: 'standard',
  seekBarStyle: 'standard', // 'standard' | 'wavy'
  lyricsPosition: 'left',
  lyricsMode: 'standard',
  theme: 'dark',
  speed: 1.0,
  eqBass: 0,
  eqTreble: 0,
};

export const useSettingsStore = create((set, get) => {
  const persisted = loadSettings();
  if (persisted.vizTheme === 'spectrum') {
    persisted.vizTheme = 'standard';
    try { localStorage.setItem('viz-theme', 'standard'); } catch {}
  }
  const initial = { ...defaults, ...persisted };

  return {
    ...initial,
    incognito: (() => {
      try { return localStorage.getItem('baladio_incognito') === '1'; } catch { return false; }
    })(),

    // Generic setter (also persists)
    setSetting: (key, value) => {
      set({ [key]: value });
      const next = { ...get() };
      delete next.setSetting;
      delete next.toggleIncognito;
      saveSettings(next);
    },

    toggleIncognito: () => {
      const next = !get().incognito;
      set({ incognito: next });
      try { localStorage.setItem('baladio_incognito', next ? '1' : '0'); } catch {}
    },
  };
});
