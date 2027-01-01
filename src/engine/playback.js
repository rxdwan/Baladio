// src/engine/playback.js
// Central non-React playback, library, history, lyrics, download, export,
// and Electron widget/IPC controller. Bridges directly to Audio engine + Zustand stores.

import * as Audio from './audio.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { useSettingsStore } from '../stores/useSettingsStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { toTitleCase } from '../utils/format.js';

// ── Dev Logs (in-memory, replayed into DeveloperModal) ────────────────────────
const _clientLog = [];
const _MAX_CLIENT_LOGS = 2000;
const _logListeners = new Set();
const _origConsole = {
  log: console.log.bind(console),
  warn: console.warn.bind(console),
  error: console.error.bind(console),
};

export function subscribeDevLogs(fn) {
  _logListeners.add(fn);
  return () => _logListeners.delete(fn);
}

export function getClientLogs() {
  return _clientLog;
}

export function clearClientLogs() {
  _clientLog.length = 0;
}

export function devLog(message, type = 'info') {
  const ts = new Date().toISOString();
  const entry = { ts, message, type };
  _clientLog.push(entry);
  if (_clientLog.length > _MAX_CLIENT_LOGS) _clientLog.shift();
  _logListeners.forEach((fn) => fn(entry));
  const fn = type === 'error' ? _origConsole.error : type === 'warn' ? _origConsole.warn : _origConsole.log;
  fn(`[client] ${message}`);
}

// Mirror console errors/warnings into dev log buffer
function _formatConsoleArgs(args) {
  return args.map((a) => {
    if (a instanceof Error) return a.stack || a.message;
    if (typeof a === 'object' && a !== null) {
      try { return JSON.stringify(a); } catch { return String(a); }
    }
    return String(a);
  }).join(' ');
}

let _consolePatched = false;
function patchConsoleOnce() {
  if (_consolePatched) return;
  _consolePatched = true;
  console.warn = (...args) => {
    _origConsole.warn(...args);
    const ts = new Date().toISOString();
    const entry = { ts, message: _formatConsoleArgs(args), type: 'warn' };
    _clientLog.push(entry);
    if (_clientLog.length > _MAX_CLIENT_LOGS) _clientLog.shift();
    _logListeners.forEach((fn) => fn(entry));
  };
  console.error = (...args) => {
    _origConsole.error(...args);
    const ts = new Date().toISOString();
    const entry = { ts, message: _formatConsoleArgs(args), type: 'error' };
    _clientLog.push(entry);
    if (_clientLog.length > _MAX_CLIENT_LOGS) _clientLog.shift();
    _logListeners.forEach((fn) => fn(entry));
  };
}

// ── Network Helper ────────────────────────────────────────────────────────────
export async function fetchWithTimeout(resource, options = {}) {
  const { timeout = 10000, ...rest } = options;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(resource, { ...rest, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export function showToast(message, position = 'FromBottom', colorType = 'none', duration = 3000) {
  return useUIStore.getState().addToast(message, position, colorType, duration);
}

// ── Mutable timing/internal playback refs (never in React state) ──────────────
let _isNavigatingHistory = false;
let _listenedSeconds = 0;
let _lastTickTime = null;
let _autoAdvanceTimeout = null;
let _lastWidgetBroadcastTime = 0;
let _knownNotifIds = new Set();
let _notifInitialLoad = true;
let _dominantColorCache = {};
let _notifPollTimer = null;
let _initialized = false;

export const getPlaybackInternalState = () => ({
  get listenedSeconds() { return _listenedSeconds; },
  set listenedSeconds(v) { _listenedSeconds = v; },
  get lastTickTime() { return _lastTickTime; },
  set lastTickTime(v) { _lastTickTime = v; },
});

// ── Dominant Palette Extraction for Fullscreen Aurora & Widgets ───────────────
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [h * 360, s, l];
}

function extractVibrantPalette(imgEl) {
  return new Promise((resolve) => {
    const key = imgEl.src;
    if (!key) return resolve({ primary: '80,40,120', secondary: '20,10,50' });
    if (_dominantColorCache[key]) return resolve(_dominantColorCache[key]);

    const canvas = document.createElement('canvas');
    const SIZE = 80;
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const process = (src) => {
      try {
        ctx.clearRect(0, 0, SIZE, SIZE);
        ctx.drawImage(src, 0, 0, SIZE, SIZE);
        const data = ctx.getImageData(0, 0, SIZE, SIZE).data;

        const buckets = [];
        for (let i = 0; i < data.length; i += 16) {
          if (data[i + 3] < 100) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const [h, s, l] = rgbToHsl(r, g, b);
          if (s < 0.12 || l < 0.08 || l > 0.92) continue;
          buckets.push({ r, g, b, h, s, l, score: s * (1 - Math.abs(l - 0.5) * 2) });
        }

        if (buckets.length === 0) {
          for (let i = 0; i < data.length; i += 16) {
            if (data[i + 3] < 100) continue;
            const r = data[i], g = data[i + 1], b = data[i + 2];
            const [h, s, l] = rgbToHsl(r, g, b);
            if (l < 0.05 || l > 0.97) continue;
            buckets.push({ r, g, b, h, s, l, score: s * (1 - Math.abs(l - 0.5) * 2) });
          }
        }

        if (buckets.length === 0) {
          return resolve({ primary: '50,50,65', secondary: '20,20,30' });
        }

        buckets.sort((a, b) => b.score - a.score);
        const top = buckets[0];

        let ar = 0, ag = 0, ab = 0, ac = 0;
        for (let i = 0; i < data.length; i += 16) {
          if (data[i + 3] < 100) continue;
          const br = data[i], bg = data[i + 1], bb = data[i + 2];
          if (br < 15 && bg < 15 && bb < 15) continue;
          ar += br; ag += bg; ab += bb; ac++;
        }
        const secondary = ac > 0
          ? { r: Math.floor(ar / ac), g: Math.floor(ag / ac), b: Math.floor(ab / ac) }
          : { r: Math.floor(top.r * 0.4), g: Math.floor(top.g * 0.4), b: Math.floor(top.b * 0.4) };

        const result = {
          primary: `${top.r},${top.g},${top.b}`,
          secondary: `${secondary.r},${secondary.g},${secondary.b}`,
        };
        _dominantColorCache[key] = result;
        resolve(result);
      } catch {
        resolve({ primary: '80,40,120', secondary: '20,10,50' });
      }
    };

    if (imgEl.complete && imgEl.naturalWidth > 0) {
      process(imgEl);
    } else {
      const tmp = new Image();
      tmp.crossOrigin = 'Anonymous';
      tmp.onload = () => process(tmp);
      tmp.onerror = () => resolve({ primary: '80,40,120', secondary: '20,10,50' });
      tmp.src = key;
    }
  });
}

export async function applyFullscreenAurora(coverUrl) {
  const img = new Image();
  img.crossOrigin = 'Anonymous';
  img.src = coverUrl;

  const { primary, secondary } = await extractVibrantPalette(img);
  window.currentSongDominantColors = { primary, secondary };
  useUIStore.getState().setAuroraPalette({ primary, secondary });

  const mixWhite = (str) => {
    const [r, g, b] = str.split(',').map(Number);
    return `${Math.min(255, Math.floor(r + (255 - r) * 0.4))},${Math.min(255, Math.floor(g + (255 - g) * 0.4))},${Math.min(255, Math.floor(b + (255 - b) * 0.4))}`;
  };
  window.fsUiPrimary = `rgb(${mixWhite(primary)})`;
  window.fsUiSecondary = `rgb(${mixWhite(secondary)})`;

  document.documentElement.style.setProperty('--fs-primary', `rgb(${primary})`);
  document.documentElement.style.setProperty('--fs-secondary', `rgb(${secondary})`);
  document.documentElement.style.setProperty('--fs-ui-primary', window.fsUiPrimary);
  document.documentElement.style.setProperty('--fs-ui-secondary', window.fsUiSecondary);

  broadcastWidgetPlaybackState(true);
}

// ── Playback Persistence & Widget Sync ────────────────────────────────────────
export function savePlaybackState() {
  if (useSettingsStore.getState().incognito) return;
  const { currentQueue, currentQueueIndex, currentSong, currentPlayingContext, userQueue } = usePlayerStore.getState();
  const audioEl = Audio.getAudioElement();
  if (!currentQueue.length || currentQueueIndex < 0) return;
  const song = currentQueue[currentQueueIndex] || currentSong;
  if (!song) return;
  try {
    localStorage.setItem('lofi-playback', JSON.stringify({
      filename: song.filename,
      currentTime: audioEl ? audioEl.currentTime : 0,
      queueFilenames: currentQueue.map((s) => s.filename),
      queueIndex: currentQueueIndex,
      context: currentPlayingContext,
      userQueueFilenames: userQueue.map((s) => s.filename),
    }));
  } catch {}
}

export function broadcastWidgetPlaybackState(force = false) {
  const now = Date.now();
  if (!force && now - _lastWidgetBroadcastTime < 250) return;
  _lastWidgetBroadcastTime = now;

  const { currentSong, loopMode } = usePlayerStore.getState();
  const audioEl = Audio.getAudioElement();
  const hasSong = !!(currentSong && audioEl && audioEl.src && audioEl.src !== window.location.href);
  const coverUrl = hasSong ? useLibraryStore.getState().getCoverUrl(currentSong) : '';
  const dominant = window.currentSongDominantColors || { primary: '192, 132, 252', secondary: '30, 20, 50' };

  const state = {
    hasSong,
    songId: hasSong ? currentSong.id : null,
    title: hasSong ? toTitleCase(currentSong.title || 'Untitled') : 'No song playing',
    artist: hasSong ? toTitleCase(currentSong.artist || 'Unknown Artist') : 'Baladio',
    duration: audioEl && !isNaN(audioEl.duration) ? audioEl.duration : (currentSong?.duration || 0),
    currentTime: audioEl && !isNaN(audioEl.currentTime) ? audioEl.currentTime : 0,
    speed: audioEl && audioEl.playbackRate > 0 ? audioEl.playbackRate : (useSettingsStore.getState().speed || 1),
    isPlaying: !!(hasSong && !audioEl.paused && !audioEl.ended),
    loopMode: loopMode ?? 0,
    coverUrl,
    primaryColor: dominant.primary,
    secondaryColor: dominant.secondary,
  };

  if (window.electronAPI && typeof window.electronAPI.sendPlaybackState === 'function') {
    window.electronAPI.sendPlaybackState(state);
  }
  window.updateWidgetLivePreviewState?.(state);
}

let _discordPauseTimer = null;
export function syncDiscordPresence(force = false, immediatePause = false) {
  if (!window.electronAPI?.sendDiscordPresence) return;
  if (useSettingsStore.getState().incognito) {
    window.electronAPI.sendDiscordPresence({ hasSong: false });
    return;
  }
  if (!useSettingsStore.getState().discordRpc) return;

  if (_discordPauseTimer) {
    clearTimeout(_discordPauseTimer);
    _discordPauseTimer = null;
  }

  const dispatch = () => {
    if (!useSettingsStore.getState().discordRpc) return;
    const player = usePlayerStore.getState();
    const song = player.currentSong;
    const audioEl = Audio.getAudioElement();
    const hasSong = !!(song && audioEl && audioEl.src && audioEl.src !== window.location.href);

    if (!hasSong) {
      window.electronAPI.sendDiscordPresence({ hasSong: false });
      return;
    }

    const duration = audioEl && !isNaN(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (song.duration || 0);
    const currentTime = audioEl && !isNaN(audioEl.currentTime) ? audioEl.currentTime : 0;
    const isPlaying = !!(player.isPlaying && !audioEl.paused && !audioEl.ended);
    const speed = audioEl?.playbackRate || useSettingsStore.getState().speed || 1;

    window.electronAPI.sendDiscordPresence({
      hasSong: true,
      songId: song.id,
      title: toTitleCase(song.title || 'Unknown Track'),
      artist: toTitleCase(song.artist || 'Unknown Artist'),
      duration,
      currentTime,
      isPlaying,
      speed,
      discord_fetch_artwork: useSettingsStore.getState().discord_fetch_artwork !== false,
      force,
    });
  };

  const audioEl = Audio.getAudioElement();
  const player = usePlayerStore.getState();
  const willPause = !player.isPlaying || Boolean(audioEl?.paused);
  if (willPause && !immediatePause && player.currentSong) {
    // Brief debounce prevents a "Paused" flicker between rapid track transitions
    _discordPauseTimer = setTimeout(() => {
      _discordPauseTimer = null;
      dispatch();
    }, 180);
    return;
  }
  dispatch();
}

export function updateMediaSession(song) {
  if ('mediaSession' in navigator && song) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: song.artist,
      album: 'Baladio',
      artwork: [
        { src: `${window.location.origin}/api/cover/${song.id}`, sizes: '96x96', type: 'image/jpeg' },
        { src: `${window.location.origin}/api/cover/${song.id}`, sizes: '128x128', type: 'image/jpeg' },
        { src: `${window.location.origin}/api/cover/${song.id}`, sizes: '192x192', type: 'image/jpeg' },
        { src: `${window.location.origin}/api/cover/${song.id}`, sizes: '256x256', type: 'image/jpeg' },
        { src: `${window.location.origin}/api/cover/${song.id}`, sizes: '384x384', type: 'image/jpeg' },
        { src: `${window.location.origin}/api/cover/${song.id}`, sizes: '512x512', type: 'image/jpeg' },
      ],
    });
  }
}

// ── Lyrics Parsing & Fetching ─────────────────────────────────────────────────
function parseTimecode(str) {
  const m = String(str || '').match(/(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?/);
  if (!m) return null;
  const mins = parseInt(m[1], 10);
  const secs = parseInt(m[2], 10);
  let frac = 0;
  if (m[3]) {
    frac = m[3].length === 3
      ? parseInt(m[3], 10) / 1000
      : m[3].length === 2
        ? parseInt(m[3], 10) / 100
        : parseInt(m[3], 10) / 10;
  }
  return mins * 60 + secs + frac;
}

export function parseLrc(lrcString) {
  const lines = String(lrcString || '').split(/\r?\n/);
  const parsed = [];
  const multiLineTimeRegex = /^((?:\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]\s*)+)/;
  const singleTimeRegex = /\[(\d{1,3}:\d{2}(?:[.:]\d{1,3})?)\]/g;
  const wordTimeRegex = /<(\d{1,3}:\d{2}(?:[.:]\d{1,3})?)>/g;
  const metaRegex = /^\[[a-zA-Z]+:/;

  for (const rawLine of lines) {
    const line = rawLine.replace(/^[\uFEFF\u200B]+/, '').trim();
    if (!line) continue;
    const prefixMatch = line.match(multiLineTimeRegex);
    if (prefixMatch) {
      const timeTokens = [...prefixMatch[1].matchAll(singleTimeRegex)]
        .map((m) => parseTimecode(m[1]))
        .filter((t) => typeof t === 'number' && !isNaN(t));
      if (!timeTokens.length) continue;

      const rest = line.slice(prefixMatch[0].length);
      const hasWordTimes = wordTimeRegex.test(rest);
      wordTimeRegex.lastIndex = 0;

      if (hasWordTimes) {
        for (const lineTime of timeTokens) {
          const words = [];
          const parts = rest.split(/(<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>)/);
          let pendingTime = lineTime;
          let buf = '';
          for (const part of parts) {
            if (/^<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>$/.test(part)) {
              const t = buf.trim();
              if (t) words.push({ time: pendingTime, text: t });
              buf = '';
              pendingTime = parseTimecode(part) ?? pendingTime;
            } else {
              buf += part;
            }
          }
          const t = buf.trim();
          if (t) words.push({ time: pendingTime, text: t });
          const fullText = words.map((w) => w.text).join(' ');
          if (words.length > 0) parsed.push({ time: lineTime, text: fullText, words });
        }
      } else {
        const text = rest.replace(/<[^>]+>/g, '').trim();
        if (text) {
          for (const lineTime of timeTokens) {
            parsed.push({ time: lineTime, text, words: null });
          }
        }
      }
    } else if (!metaRegex.test(line)) {
      parsed.push({ time: null, text: line, words: null });
    }
  }

  // Ensure timed lines are chronologically ordered so binary/sequential sync never stops early
  if (parsed.some((l) => l.time !== null) && parsed.every((l) => l.time !== null)) {
    parsed.sort((a, b) => a.time - b.time);
  }
  return parsed;
}

export async function fetchLyricsForCurrentSong(showToastOnFail = false) {
  const song = usePlayerStore.getState().currentSong;
  if (!song) return;
  const songIdAtFetch = song.id;

  try {
    const res = await fetchWithTimeout(`/api/lyrics/${songIdAtFetch}`, { timeout: 10000 });
    const data = await res.json();

    const latestSong = usePlayerStore.getState().currentSong;
    if (!latestSong || latestSong.id !== songIdAtFetch) return;

    const ui = useUIStore.getState();
    if (data.status === 'found') {
      const parsedLines = parseLrc(data.content);
      const isEnhanced = parsedLines.some((l) => l.words && l.words.length > 0);
      const hasTimed = data.synced || parsedLines.some((l) => typeof l.time === 'number');
      ui.setLyricsData({
        songId: songIdAtFetch,
        synced: data.synced,
        enhanced: isEnhanced,
        lines: parsedLines,
      });
      if (ui.lyricsMode === 'cinematic' && !hasTimed && ui.lyricsVisible) {
        showToast('No synced timestamps, falling back to standard layout', 'FromBottom', 'accent');
      }
    } else if (data.status === 'fuzzy_pending') {
      ui.setLyricsVisible(false);
      ui.setLyricsData(null);
      if (showToastOnFail) {
        showToast('Found multiple lyrics. Check notifications to confirm.', 'FromBottom', 'yellow');
      }
      fetchNotifications();
    } else if (data.status === 'not_found') {
      ui.setLyricsVisible(false);
      ui.setLyricsData(null);
      if (showToastOnFail) {
        showToast('No lyrics found for this song.', 'FromBottom', 'yellow');
      }
      fetchNotifications();
    } else if (data.status === 'error' || !res.ok) {
      throw new Error('Server returned an error when fetching lyrics');
    }
  } catch (e) {
    console.error('Failed to fetch lyrics:', e);
    useUIStore.getState().setLyricsVisible(false);
    if (showToastOnFail) {
      const isOffline = !navigator.onLine || e.name === 'AbortError' || e instanceof TypeError;
      if (isOffline) showToast('You are offline. Cannot fetch lyrics.', 'FromBottom', 'yellow');
      else showToast('Error loading lyrics.', 'FromBottom', 'red');
    }
  }
}

// ── Core Playback Actions ─────────────────────────────────────────────────────
export function loadAndPlaySong(song) {
  if (!song) return;
  devLog(`Playing: ${song.title} by ${song.artist || 'Unknown'}`);

  const player = usePlayerStore.getState();
  if (player.currentSong && player.currentSong.id !== song.id) {
    if (!player.historyLoggedForCurrentSong && _listenedSeconds >= 4) {
      addToHistory(player.currentSong, {
        durationListened: Math.round(_listenedSeconds),
        skipped: true,
      });
    }
    if (!_isNavigatingHistory) {
      player.pushPlayedHistory(player.currentSong);
    }
  }

  player.setCurrentSong(song);
  clearTimeout(_autoAdvanceTimeout);
  player.setUpNextToastShown(false);
  player.setPlayerVisible(true);
  player.setIsPlaying(true);
  player.setHistoryLogged(false);

  _listenedSeconds = 0;
  _lastTickTime = null;

  const audioEl = Audio.getAudioElement();
  if (audioEl) {
    audioEl.playbackRate = 1;
    audioEl.src = song.url || `/stream/${song.id}`;
  }
  useSettingsStore.getState().setSetting('speed', 1.0);

  Audio.initWebAudio();
  Audio.onSongChangedStemReset(song.id, () => usePlayerStore.getState().currentSong);

  const doPlay = () => {
    if (!audioEl) return;
    audioEl.play().then(() => updateMediaSession(song)).catch((err) => console.error('Playback error:', err));
  };
  if (Audio.audioCtx && Audio.audioCtx.state !== 'running') {
    Audio.audioCtx.resume().then(doPlay).catch(doPlay);
  } else {
    doPlay();
  }

  // Aurora & widget sync
  const coverUrl = useLibraryStore.getState().getCoverUrl(song);
  applyFullscreenAurora(coverUrl);
  savePlaybackState();
  broadcastWidgetPlaybackState(true);
  syncDiscordPresence(true);

  // Reset & background-fetch lyrics
  useUIStore.getState().setLyricsData(null);
  fetchLyricsForCurrentSong(false);

  // Loudness normalization
  if (Audio.normalizationGain) {
    const offsetDb = typeof song.lufsOffset === 'number' ? song.lufsOffset : 0;
    const clamped = Math.max(-12, Math.min(12, offsetDb));
    Audio.setNormalizationGain(Math.pow(10, clamped / 20));
    if (typeof song.lufsOffset === 'number') {
      devLog(`LUFS applied: ${song.lufsOffset}dB for ${song.title}`);
    }
    if (song.lufsOffset === null || song.lufsOffset === undefined) {
      fetch(`/api/song-normalization/${encodeURIComponent(song.id)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data && typeof data.lufsOffset === 'number' && isFinite(data.lufsOffset)) {
            song.lufsOffset = data.lufsOffset;
            const c = Math.max(-12, Math.min(12, data.lufsOffset));
            const cur = usePlayerStore.getState().currentSong;
            if (cur && cur.id === song.id) {
              Audio.setNormalizationGainSmooth(Math.pow(10, c / 20));
              devLog(`LUFS applied (async): ${data.lufsOffset}dB for ${song.title}`);
            }
          }
        })
        .catch(() => {});
    }
  }
}

export function togglePlay() {
  const audioEl = Audio.getAudioElement();
  if (!audioEl || !audioEl.src || audioEl.src === window.location.href) return;

  const player = usePlayerStore.getState();
  if (player.isPlaying) {
    audioEl.pause();
    player.setIsPlaying(false);
    broadcastWidgetPlaybackState(true);
  } else {
    Audio.initWebAudio();
    const doPlay = () => {
      audioEl.play().then(() => {
        const cur = usePlayerStore.getState().currentQueue[usePlayerStore.getState().currentQueueIndex] || usePlayerStore.getState().currentSong;
        if (cur) updateMediaSession(cur);
      }).catch((err) => console.error('Playback error:', err));
      player.setIsPlaying(true);
      broadcastWidgetPlaybackState(true);
    };
    if (Audio.audioCtx && Audio.audioCtx.state !== 'running') {
      Audio.audioCtx.resume().then(doPlay).catch(doPlay);
    } else {
      doPlay();
    }
  }
}

export function playNext() {
  const audioEl = Audio.getAudioElement();
  const player = usePlayerStore.getState();

  if (player.loopMode === 1 && audioEl) {
    audioEl.currentTime = 0;
    audioEl.play().catch(() => {});
    return;
  }

  // 1. User Queue has priority (FIFO)
  if (player.userQueue.length > 0) {
    const [nextSong, ...rest] = player.userQueue;
    player.setUserQueue(rest);
    loadAndPlaySong(nextSong);
    return;
  }

  // 2. Context Queue
  if (!player.currentQueue.length) return;
  let nextIdx = player.currentQueueIndex + 1;
  if (nextIdx >= player.currentQueue.length) {
    if (player.loopMode !== 2) {
      player.setCurrentQueueIndex(player.currentQueue.length - 1);
      audioEl?.pause();
      player.setIsPlaying(false);
      return;
    }
    nextIdx = 0;
  }
  player.setCurrentQueueIndex(nextIdx);
  loadAndPlaySong(player.currentQueue[nextIdx]);
}

export function playPrev() {
  const audioEl = Audio.getAudioElement();
  if (audioEl && audioEl.currentTime > 3) {
    audioEl.currentTime = 0;
    return;
  }

  const player = usePlayerStore.getState();
  if (player.playedSongHistory.length > 0) {
    const hist = [...player.playedSongHistory];
    const prevSong = hist.pop();
    player.setPlayedSongHistory(hist);
    _isNavigatingHistory = true;
    const qIdx = player.currentQueue.findIndex((s) => s.id === prevSong.id);
    if (qIdx !== -1) player.setCurrentQueueIndex(qIdx);
    loadAndPlaySong(prevSong);
    _isNavigatingHistory = false;
    return;
  }

  if (player.currentQueue.length > 0) {
    const prevIdx = (player.currentQueueIndex - 1 + player.currentQueue.length) % player.currentQueue.length;
    player.setCurrentQueueIndex(prevIdx);
    loadAndPlaySong(player.currentQueue[prevIdx]);
  }
}

export function playSongFromList(list, index, context = null) {
  if (!list || !list.length) return;
  const player = usePlayerStore.getState();
  const idx = Math.max(0, Math.min(index, list.length - 1));
  player.setCurrentQueue([...list]);
  player.setCurrentQueueIndex(idx);
  player.setCurrentPlayingContext(context || 'Music Library');
  if (!context || !/playlist/i.test(context)) {
    player.setCurrentPlayingPlaylistId(null);
  }
  loadAndPlaySong(list[idx]);
}

export function addToQueue(song) {
  if (!song) return;
  const player = usePlayerStore.getState();
  if (!player.currentSong) {
    player.setCurrentQueue([song]);
    player.setCurrentQueueIndex(0);
    player.setCurrentPlayingContext('Queue');
    loadAndPlaySong(song);
    return;
  }
  player.setUserQueue([...player.userQueue, song]);
  showToast(`"${toTitleCase(song.title)}" added to queue`, 'FromBottom', 'green', 2500);
}

export function getNextSong() {
  const { userQueue, currentQueue, currentQueueIndex, loopMode } = usePlayerStore.getState();
  if (userQueue.length > 0) return userQueue[0];
  if (currentQueue && currentQueueIndex + 1 < currentQueue.length) return currentQueue[currentQueueIndex + 1];
  if (loopMode === 2 && currentQueue && currentQueue.length > 0) return currentQueue[0];
  return null;
}

export function playRandomSong() {
  const player = usePlayerStore.getState();
  const { playlists, allSongs } = useLibraryStore.getState();

  const inPlaylistQueue = Boolean(
    (player.currentPlayingPlaylistId && playlists.some((p) => p.id === player.currentPlayingPlaylistId) && player.currentQueue.length > 0) ||
    (typeof player.currentPlayingContext === 'string' && /playlist/i.test(player.currentPlayingContext) && player.currentQueue.length > 0)
  );

  if (inPlaylistQueue) {
    let pl = player.currentPlayingPlaylistId
      ? playlists.find((p) => p.id === player.currentPlayingPlaylistId)
      : null;
    let plSongs = pl
      ? pl.songs.map((id) => allSongs.find((s) => s.id === id)).filter(Boolean)
      : [...player.currentQueue];

    if (!plSongs || plSongs.length === 0) {
      showToast('No songs available in this playlist', 'FromBottom', 'warning', 3000);
      return;
    }

    let candidates = plSongs;
    if (plSongs.length > 1 && player.currentSong) {
      candidates = plSongs.filter((s) => s.id !== player.currentSong.id);
      if (candidates.length === 0) candidates = plSongs;
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    player.setCurrentQueue(plSongs);
    if (pl) {
      player.setCurrentPlayingPlaylistId(pl.id);
      player.setCurrentPlayingContext(`Playlist: ${toTitleCase(pl.name)}`);
    } else if (!player.currentPlayingContext || !/playlist/i.test(player.currentPlayingContext)) {
      player.setCurrentPlayingContext('Playlist');
    }
    const qIdx = plSongs.findIndex((s) => s.id === chosen.id);
    player.setCurrentQueueIndex(qIdx !== -1 ? qIdx : 0);
    loadAndPlaySong(chosen);
    return;
  }

  if (!allSongs || allSongs.length === 0) {
    showToast('No songs available in your library', 'FromBottom', 'warning', 3000);
    return;
  }
  let candidates = allSongs;
  if (allSongs.length > 1 && player.currentSong) {
    candidates = allSongs.filter((s) => s.id !== player.currentSong.id);
    if (candidates.length === 0) candidates = allSongs;
  }
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  player.setCurrentQueue([...allSongs]);
  player.setCurrentPlayingPlaylistId(null);
  player.setCurrentPlayingContext('Library');
  const qIdx = allSongs.findIndex((s) => s.id === chosen.id);
  player.setCurrentQueueIndex(qIdx !== -1 ? qIdx : 0);
  loadAndPlaySong(chosen);
}

// ── History & Analytics ───────────────────────────────────────────────────────
function getISOWeek(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
}

export async function loadHistoryCache(force = false) {
  const store = useLibraryStore.getState();
  if (!force && store.historyCache !== null) return;
  try {
    const res = await fetch('/api/history');
    const data = await res.json();
    store.setHistoryCache(Array.isArray(data) ? data : []);
  } catch (e) {
    console.error('History load failed:', e);
    store.setHistoryCache([]);
  }
}

let lastStreakSnapshot = null;

function notifyStreakProgress(nextStreak) {
  if (!nextStreak) return;
  const prev = lastStreakSnapshot;
  lastStreakSnapshot = nextStreak;

  try {
    // 1. Freeze saved yesterday
    if (nextStreak.protectedYesterday && nextStreak.lastFreezeSavedDate) {
      const seenFreeze = localStorage.getItem('baladio-streak-freeze-seen');
      if (seenFreeze !== nextStreak.lastFreezeSavedDate) {
        localStorage.setItem('baladio-streak-freeze-seen', nextStreak.lastFreezeSavedDate);
        showToast(
          `Streak Freeze saved your ${nextStreak.currentStreak}-day streak yesterday!`,
          'FromBottom',
          'accent'
        );
      }
    }

    if (!prev) return;

    // 2. Streak ignited / extended today (0 -> 1+ plays today)
    if (prev.todayDate === nextStreak.todayDate && prev.todayCount === 0 && nextStreak.todayCount > 0) {
      const seenLit = localStorage.getItem('baladio-streak-lit-date');
      if (seenLit !== nextStreak.todayDate) {
        localStorage.setItem('baladio-streak-lit-date', nextStreak.todayDate);
        let msg = `Flame lit! ${nextStreak.currentStreak}-day streak.`;
        if (nextStreak.evolvedToday) {
          msg = 'Your listening flame just evolved into a new form!';
        }
        showToast(msg, 'FromBottom', 'accent');
      }
    }
  } catch {
    // Non-fatal UI celebration error
  }
}

export async function loadAnalyticsCache() {
  try {
    const res = await fetch('/api/analytics');
    const data = await res.json();
    useLibraryStore.getState().setAnalyticsCache(data || null);
    if (data?.streakData) {
      notifyStreakProgress(data.streakData);
    }
  } catch (e) {
    console.error('Analytics load failed:', e);
    useLibraryStore.getState().setAnalyticsCache(null);
  }
}

export function addToHistory(song, opts = {}) {
  if (!song) return;
  if (useSettingsStore.getState().incognito) {
    devLog(`History skipped (incognito): ${song.title}`, 'warn');
    return;
  }
  const skipped = Boolean(opts.skipped);
  const durationListened = opts.durationListened !== undefined && opts.durationListened !== null
    ? Math.max(0, Number(opts.durationListened))
    : null;
  if (!skipped) {
    devLog(`History: recorded ${song.title}`);
  }

  const lib = useLibraryStore.getState();
  const player = usePlayerStore.getState();
  const settings = useSettingsStore.getState();
  const now = Date.now();
  const d = new Date(now);
  const entry = {
    id: song.id,
    filename: song.filename,
    title: song.title,
    artist: song.artist,
    album: song.album || '',
    genre: song.genre || '',
    duration: song.duration || 0,
    durationListened,
    skipped,
    playedAt: now,
    hour: d.getHours(),
    dayOfWeek: d.getDay(),
    weekNum: getISOWeek(d),
    month: d.getMonth(),
    year: d.getFullYear(),
    playlists: lib.playlists.filter((pl) => pl.songs.includes(song.id)).map((pl) => pl.id),
    effects: {
      speed: settings.speed || 1,
      reverb: Audio.reverbActive,
      eightD: Audio.is8DActive,
      deep: player.isDeepActive,
    },
  };

  if (!skipped) {
    lib.setHistoryCache([entry, ...(lib.historyCache || [])]);
  }

  fetch('/api/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  })
    .then(() => {
      if (!skipped) loadAnalyticsCache();
    })
    .catch((e) => console.error('History save failed:', e));
}

// ── Library, Playlists, Covers & Notifications ────────────────────────────────
export async function loadPlaylists() {
  const res = await fetch('/api/playlists');
  const data = await res.json();
  useLibraryStore.getState().setPlaylists(Array.isArray(data) ? data : []);
}

export async function refreshLibrary() {
  const res = await fetch('/api/library');
  const songs = await res.json();
  useLibraryStore.getState().setAllSongs(Array.isArray(songs) ? songs : []);
  return songs;
}

export async function addSongToPlaylist(playlistId, songId) {
  const pl = useLibraryStore.getState().playlists.find((p) => p.id === playlistId);
  if (!pl || pl.songs.includes(songId)) return;
  const newSongs = [...pl.songs, songId];
  await fetch(`/api/playlists/${playlistId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ songs: newSongs }),
  });
  await loadPlaylists();
}

export async function removeFromPlaylist(playlistId, songId) {
  const pl = useLibraryStore.getState().playlists.find((p) => p.id === playlistId);
  if (!pl) return;
  const newSongs = pl.songs.filter((s) => s !== songId);
  await fetch(`/api/playlists/${playlistId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ songs: newSongs }),
  });
  await loadPlaylists();
}

export function refreshCoverImages() {
  const lib = useLibraryStore.getState();
  lib.bumpDefaultCoverVersion();
  const cur = usePlayerStore.getState().currentSong;
  if (cur) applyFullscreenAurora(useLibraryStore.getState().getCoverUrl(cur));
}

export async function fetchMissingCovers(songs) {
  const missing = (songs || []).filter((s) => !s.hasAnyCover && !s.coverReverted);
  if (missing.length === 0) return;

  const BATCH = 10;
  let totalFetched = 0;

  for (let i = 0; i < missing.length; i += BATCH) {
    const batch = missing.slice(i, i + BATCH).map((s) => ({
      id: s.id,
      title: s.title || '',
      artist: s.artist || '',
    }));

    try {
      const res = await fetchWithTimeout('/api/fetch-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songs: batch }),
        timeout: 60000,
      });
      const data = await res.json();
      if (data.fetched > 0) {
        totalFetched += data.fetched;
        const lib = useLibraryStore.getState();
        const updatedSongs = lib.allSongs.map((s) => {
          const hit = data.results?.find((r) => r.success && r.id === s.id);
          if (hit) {
            lib.setCoverBust(s.id);
            return { ...s, hasCustomCover: true, hasAnyCover: true, coverSource: 'itunes' };
          }
          return s;
        });
        lib.setAllSongs(updatedSongs);
        refreshCoverImages();
      }
    } catch (e) {
      console.warn('[cover-fetch] batch failed:', e.message);
    }

    if (i + BATCH < missing.length) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  if (totalFetched > 0) {
    showToast(`Found cover art for ${totalFetched} song${totalFetched !== 1 ? 's' : ''}`, 'FromBottom', 'green');
  }
}

export async function fetchNotifications(resetKnown = false) {
  if (resetKnown) {
    _notifInitialLoad = false;
    _knownNotifIds = new Set();
  }
  try {
    const res = await fetch('/api/notifications');
    const notifs = await res.json();
    const list = Array.isArray(notifs) ? notifs : [];
    const ui = useUIStore.getState();
    ui.setNotifications(list);
    ui.setNotifUnreadCount(list.filter((n) => !n.seen).length);

    if (!_notifInitialLoad) {
      for (const n of list) {
        if (!n.seen && !_knownNotifIds.has(n.id)) {
          showToast(n.title || 'New notification', 'FromLeft', 'accent', 4000);
        }
      }
    }
    _notifInitialLoad = false;
    _knownNotifIds = new Set(list.map((n) => n.id));
  } catch (e) {
    console.error('Error fetching notifications', e);
  }
}

export async function markNotificationsSeen() {
  try {
    await fetch('/api/notifications/seen', { method: 'PATCH' });
    const ui = useUIStore.getState();
    ui.setNotifUnreadCount(0);
    ui.setNotifications(ui.notifications.map((n) => ({ ...n, seen: 1 })));
  } catch {}
}

// ── Download Animation & DownloadManager ──────────────────────────────────────
export function animateDownloadToBadge() {
  try {
    useUIStore.getState().triggerDownloadFlash();
  } catch {}
}

export const DownloadManager = {
  activeJobs: new Map(),
  controllers: new Map(),
  history: [],
  serverExports: [],
  dismissedExports: new Set(),
  exportsClearedAt: 0,

  init() {
    this.loadHistory();
    this.loadDismissedExports();
    this.fetchServerExports();
    this.syncToStore();
  },

  loadHistory() {
    try {
      const raw = localStorage.getItem('baladio_download_history');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.history = Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      this.history = [];
    }
  },

  loadDismissedExports() {
    try {
      const clearedAt = Number(localStorage.getItem('baladio_exports_cleared_at') || '0');
      this.exportsClearedAt = Number.isFinite(clearedAt) ? clearedAt : 0;
      const raw = localStorage.getItem('baladio_dismissed_exports');
      const arr = raw ? JSON.parse(raw) : [];
      this.dismissedExports = new Set(Array.isArray(arr) ? arr : []);
    } catch {
      this.exportsClearedAt = 0;
      this.dismissedExports = new Set();
    }
  },

  saveDismissedExports() {
    try {
      localStorage.setItem('baladio_exports_cleared_at', String(this.exportsClearedAt || 0));
      localStorage.setItem('baladio_dismissed_exports', JSON.stringify(Array.from(this.dismissedExports)));
    } catch {}
  },

  saveHistory() {
    if (useSettingsStore.getState().incognito) return;
    try {
      if (this.history.length > 60) this.history = this.history.slice(0, 60);
      localStorage.setItem('baladio_download_history', JSON.stringify(this.history));
    } catch (e) {
      console.warn('Failed to save download history:', e);
    }
  },

  syncToStore() {
    useUIStore.getState().syncDownloads({
      activeJobs: Array.from(this.activeJobs.values()),
      history: [...this.history],
      serverExports: [...this.serverExports],
    });
  },

  async fetchServerExports() {
    try {
      const res = await fetch('/api/exports');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.exports)) {
          this.serverExports = data.exports.filter((sf) => {
            if (this.dismissedExports.has(sf.filename)) return false;
            if (this.exportsClearedAt > 0 && (sf.modifiedAt || 0) <= this.exportsClearedAt) return false;
            return true;
          });
          this.syncToStore();
        }
      }
    } catch {}
  },

  clearHistory() {
    this.history = [];
    this.exportsClearedAt = Date.now();
    this.serverExports.forEach((sf) => {
      if (sf?.filename) this.dismissedExports.add(sf.filename);
    });
    this.serverExports = [];
    try {
      localStorage.removeItem('baladio_download_history');
    } catch {}
    this.saveDismissedExports();
    this.syncToStore();
    showToast('Download history cleared', 'FromBottom', 'green');
  },

  deleteHistoryItem(id) {
    this.history = this.history.filter((item) => item.id !== id);
    try {
      localStorage.setItem('baladio_download_history', JSON.stringify(this.history));
    } catch {}
    this.syncToStore();
  },

  removeEntry(item) {
    if (item.isServerExport) {
      if (item.filename) this.dismissedExports.add(item.filename);
      this.serverExports = this.serverExports.filter((s) => s.filename !== item.filename);
      this.saveDismissedExports();
      this.syncToStore();
    } else {
      this.deleteHistoryItem(item.id);
    }
  },

  addJob({ type = 'download', title = 'Untitled', details = '', retryPayload = null }) {
    const id = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    this.activeJobs.set(id, {
      id,
      type,
      title,
      details,
      speed: '',
      eta: '',
      retryPayload,
      progress: 0,
      status: 'active',
      startedAt: Date.now(),
      _lastSyncAt: 0,
    });
    this.syncToStore();
    return id;
  },

  updateProgress(id, progress, extra = {}) {
    const job = this.activeJobs.get(id);
    if (!job || job.status !== 'active') return;
    job.progress = Math.min(100, Math.max(0, Math.round(progress)));
    if (extra.speed !== undefined) job.speed = extra.speed || '';
    if (extra.eta !== undefined) job.eta = extra.eta || '';
    if (extra.details !== undefined) job.details = extra.details || '';
    const now = Date.now();
    if (useUIStore.getState().downloadsOpen || now - (job._lastSyncAt || 0) >= 220) {
      job._lastSyncAt = now;
      this.syncToStore();
    }
  },

  createExportControl(id, hooks = {}) {
    const ctrl = {
      type: 'export',
      status: 'active',
      abortController: new AbortController(),
      resumeResolve: null,
      ...hooks,
    };
    this.controllers.set(id, ctrl);

    const waitIfPaused = async () => {
      while (ctrl.status === 'paused') {
        await new Promise((resolve) => {
          ctrl.resumeResolve = resolve;
        });
      }
      if (ctrl.status === 'cancelled') {
        throw new DOMException('Cancelled by user', 'AbortError');
      }
    };

    const isCancelled = () => ctrl.status === 'cancelled';

    return {
      signal: ctrl.abortController.signal,
      waitIfPaused,
      isCancelled,
    };
  },

  pauseJob(id) {
    const job = this.activeJobs.get(id);
    const ctrl = this.controllers.get(id);
    if (!job || !ctrl || job.status !== 'active') return;

    ctrl.status = 'paused';
    job.status = 'paused';
    job.speed = '';
    job.eta = '';
    job.details = 'Paused';
    this.syncToStore();

    if (job.type === 'download') {
      fetch(`/api/discovery/download/${encodeURIComponent(id)}/pause`, { method: 'POST' })
        .catch(() => ctrl.abortController?.abort());
    } else {
      ctrl.onPaused?.();
    }
  },

  resumeJob(id) {
    const job = this.activeJobs.get(id);
    const ctrl = this.controllers.get(id);
    if (!job || !ctrl || job.status !== 'paused') return;

    ctrl.status = 'active';
    job.status = 'active';
    job.details = job.type === 'export' ? 'Resuming export...' : 'Resuming download...';
    this.syncToStore();

    if (job.type === 'download') {
      this._streamYouTubeDownload(id);
    } else {
      ctrl.onResumed?.();
      if (ctrl.resumeResolve) {
        const resFn = ctrl.resumeResolve;
        ctrl.resumeResolve = null;
        resFn();
      }
    }
  },

  cancelJob(id) {
    const job = this.activeJobs.get(id);
    const ctrl = this.controllers.get(id);
    if (!job) return;

    if (ctrl) {
      ctrl.status = 'cancelled';
      if (ctrl.resumeResolve) {
        const resFn = ctrl.resumeResolve;
        ctrl.resumeResolve = null;
        resFn();
      }
      try { ctrl.abortController?.abort(); } catch {}
      ctrl.onCancelled?.();
      this.controllers.delete(id);
    }

    this.activeJobs.delete(id);
    this.syncToStore();

    if (job.type === 'download') {
      fetch(`/api/discovery/download/${encodeURIComponent(id)}/cancel`, { method: 'POST' }).catch(() => {});
    }
    showToast(`Cancelled "${job.title}"`, 'FromBottom', 'red', 2600);
  },

  completeJob(id, { filename = '', size = null } = {}) {
    this.controllers.delete(id);
    const job = this.activeJobs.get(id);
    if (!job) return;
    devLog(`Download complete: ${job.title}`);
    this.activeJobs.delete(id);
    const isIncognito = useSettingsStore.getState().incognito;
    if (!isIncognito) {
      const resolvedName = filename || job.title;
      if (resolvedName && this.dismissedExports.delete(resolvedName)) {
        this.saveDismissedExports();
      }
      this.history.unshift({
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: job.type,
        title: job.title,
        filename: resolvedName,
        size: size || null,
        completedAt: Date.now(),
        status: 'completed',
      });
      this.saveHistory();
      this.fetchServerExports();
    }
    this.syncToStore();
  },

  failJob(id, errorMsg = 'Failed') {
    this.controllers.delete(id);
    const job = this.activeJobs.get(id);
    if (!job) return;
    devLog(`Download failed: ${job.title} — ${errorMsg}`, 'error');
    this.activeJobs.delete(id);
    if (!useSettingsStore.getState().incognito) {
      this.history.unshift({
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: job.type,
        title: job.title,
        filename: job.title,
        retryPayload: job.retryPayload || null,
        completedAt: Date.now(),
        status: 'error',
        error: errorMsg,
      });
      this.saveHistory();
    }
    this.syncToStore();
  },

  startYouTubeDownload({ videoId, title, onProgress, onComplete, onFail } = {}) {
    if (!navigator.onLine) {
      showToast('You are offline', 'FromBottom', 'red');
      onFail?.(new Error('Offline'));
      return null;
    }

    const jobId = this.addJob({
      type: 'download',
      title: title || 'YouTube Track',
      details: 'Connecting & downloading...',
      retryPayload: { videoId, title },
    });

    this.controllers.set(jobId, {
      type: 'download',
      status: 'active',
      abortController: null,
      videoId,
      title: title || 'YouTube Track',
      onProgress,
      onComplete,
      onFail,
    });

    this._streamYouTubeDownload(jobId);
    return jobId;
  },

  async _streamYouTubeDownload(jobId) {
    const ctrl = this.controllers.get(jobId);
    const job = this.activeJobs.get(jobId);
    if (!ctrl || !job || ctrl.status !== 'active') return;

    const abortController = new AbortController();
    ctrl.abortController = abortController;

    try {
      const res = await fetch('/api/discovery/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: ctrl.videoId, title: ctrl.title, jobId }),
        signal: abortController.signal,
      });

      if (!res.ok) {
        let errText = `Server error (${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson?.error) errText = errJson.error;
        } catch {}
        throw new Error(errText);
      }
      if (!res.body) throw new Error('ReadableStream not yet supported in this browser.');

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let success = false;
      let wasPaused = false;
      let wasCancelled = false;
      let filename = '';
      let size = null;
      let streamError = null;
      let remainder = '';

      const processLine = (rawLine) => {
        try {
          const data = JSON.parse(rawLine);
          if (data.progress !== undefined && ctrl.status === 'active') {
            const pct = Math.min(100, Math.max(0, parseFloat(data.progress)));
            ctrl.onProgress?.(pct);
            this.updateProgress(jobId, pct, {
              speed: data.speed || '',
              eta: data.eta || '',
              details: data.speed
                ? (data.eta ? `Downloading • ETA ${data.eta}` : 'Downloading audio...')
                : 'Downloading audio...',
            });
          }
          if (data.paused === true) {
            wasPaused = true;
          } else if (data.cancelled === true) {
            wasCancelled = true;
          } else if (data.success === true) {
            success = true;
            if (data.filename) filename = data.filename;
            if (data.size) size = data.size;
          } else if (data.success === false) {
            streamError = data.error || 'Download failed on server';
          }
        } catch {}
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          if (remainder.trim()) processLine(remainder.trim());
          break;
        }
        const chunk = remainder + decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        remainder = lines.pop() || '';
        for (const line of lines) {
          if (line.trim()) processLine(line.trim());
        }
      }

      if (wasPaused || ctrl.status === 'paused') {
        return;
      }
      if (wasCancelled || ctrl.status === 'cancelled') {
        return;
      }
      if (streamError) throw new Error(streamError);
      if (!success) throw new Error('Download stream ended unexpectedly');

      ctrl.onProgress?.(100);
      this.completeJob(jobId, { filename, size });
      refreshLibrary().catch(() => {});
      ctrl.onComplete?.(filename);
      showToast(`"${(filename || ctrl.title).replace(/\.mp3$/i, '')}" downloaded`, 'FromRight', 'green', 4000);
    } catch (err) {
      if (ctrl.status === 'paused' || ctrl.status === 'cancelled' || err?.name === 'AbortError') {
        return;
      }
      this.failJob(jobId, err.message || 'Download failed');
      ctrl.onFail?.(err);
      let msg = err?.message || 'Download failed';
      if (msg === 'Failed to fetch') msg = 'Server offline or unreachable.';
      showToast(msg, 'FromBottom', 'red');
    }
  },

  async retryJob(item) {
    if (!item) return;
    if (!navigator.onLine) {
      showToast('You are offline', 'FromBottom', 'red');
      return;
    }

    const payload = item.retryPayload;
    if (!payload?.videoId) {
      useUIStore.getState().closeDownloadsModal();
      useLibraryStore.getState().setActiveView('discover');
      showToast('Open Discover to search and re-download this track', 'FromBottom', 'accent');
      return;
    }

    this.deleteHistoryItem(item.id);
    this.startYouTubeDownload({
      videoId: payload.videoId,
      title: item.title || payload.title || 'YouTube Track',
    });
  },

  playTrack(item) {
    if (item.type === 'export' || item.url) {
      const streamUrl = item.url || `/api/exports/file/${encodeURIComponent(item.filename)}`;
      const virtualSong = {
        id: `export_${item.filename || Date.now()}`,
        title: (item.title || item.filename || 'Exported Audio').replace(/\.mp3$/i, ''),
        artist: 'Baladio Export',
        album: 'Exports',
        duration: 0,
        url: streamUrl,
        isExport: true,
      };
      loadAndPlaySong(virtualSong);
      showToast(`Playing export: ${virtualSong.title}`, 'FromBottom', 'purple');
      return;
    }

    const norm = (s) => (s || '').toLowerCase().replace(/\.mp3$/i, '').trim();
    const targetTitle = norm(item.title);
    const targetFilename = norm(item.filename);

    const findIdx = (list) => list.findIndex((s) => {
      const st = norm(s.title);
      const sf = norm(s.filename);
      return (targetFilename && sf === targetFilename) || (targetTitle && st === targetTitle);
    });

    const allSongs = useLibraryStore.getState().allSongs;
    const songIndex = findIdx(allSongs);
    if (songIndex !== -1) {
      playSongFromList(allSongs, songIndex, 'Downloads');
      showToast(`Playing "${allSongs[songIndex].title}"`, 'FromBottom', 'purple');
    } else {
      refreshLibrary()
        .then((songs) => {
          const idx = findIdx(songs || []);
          if (idx !== -1) playSongFromList(songs, idx, 'Downloads');
          else showToast('Song not yet scanned into library', 'FromBottom', 'gray');
        })
        .catch(() => showToast('Could not load song from library', 'FromBottom', 'red'));
    }
  },
};

// ── Offline Export with Effects ───────────────────────────────────────────────
async function encodeMP3Async(buffer, { waitIfPaused, isCancelled, onProgress } = {}) {
  const Lame = typeof lamejs !== 'undefined' ? lamejs : window.lamejs;
  if (!Lame || !Lame.Mp3Encoder) {
    throw new Error('MP3 encoder (lamejs) is not loaded.');
  }

  const numCh = buffer.numberOfChannels;
  const sr = buffer.sampleRate;
  const kbps = 192;
  const samples = buffer.length;

  const toInt16 = (floatArr) => {
    const out = new Int16Array(floatArr.length);
    for (let i = 0; i < floatArr.length; i++) {
      const s = Math.max(-1, Math.min(1, floatArr[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return out;
  };

  const leftData = toInt16(buffer.getChannelData(0));
  const rightData = toInt16(numCh > 1 ? buffer.getChannelData(1) : buffer.getChannelData(0));

  const encoder = new Lame.Mp3Encoder(2, sr, kbps);
  const mp3Chunks = [];
  const chunkSize = 1152 * 32;
  const yieldFrame = () => new Promise((resolve) => setTimeout(resolve, 0));

  for (let i = 0; i < samples; i += chunkSize) {
    if (isCancelled?.()) throw new DOMException('Cancelled by user', 'AbortError');
    if (waitIfPaused) await waitIfPaused();

    for (let j = i; j < Math.min(i + chunkSize, samples); j += 1152) {
      const left = leftData.subarray(j, j + 1152);
      const right = rightData.subarray(j, j + 1152);
      const chunk = encoder.encodeBuffer(left, right);
      if (chunk.length > 0) mp3Chunks.push(new Uint8Array(chunk));
    }
    onProgress?.(i / Math.max(1, samples));
    await yieldFrame();
  }
  if (isCancelled?.()) throw new DOMException('Cancelled by user', 'AbortError');
  const final = encoder.flush();
  if (final.length > 0) mp3Chunks.push(new Uint8Array(final));
  return mp3Chunks;
}

export async function downloadWithEffects() {
  const player = usePlayerStore.getState();
  const song = player.currentQueue[player.currentQueueIndex] || player.currentSong;
  if (!song) return;

  animateDownloadToBadge();
  const songTitle = song.title || song.filename || 'export';
  const exportJobId = DownloadManager.addJob({
    type: 'export',
    title: songTitle,
    details: 'Rendering effects chain...',
  });
  document.body.classList.add('rendering');

  let exportToast = showToast(`Exporting "${songTitle}"...`, 'FromRight', 'loading', 0);
  const { signal, waitIfPaused, isCancelled } = DownloadManager.createExportControl(exportJobId, {
    onPaused: () => {
      exportToast?.dismiss?.();
      exportToast = null;
      document.body.classList.remove('rendering');
    },
    onResumed: () => {
      document.body.classList.add('rendering');
      exportToast?.dismiss?.();
      exportToast = showToast(`Exporting "${songTitle}"...`, 'FromRight', 'loading', 0);
    },
    onCancelled: () => {
      exportToast?.dismiss?.();
      exportToast = null;
      document.body.classList.remove('rendering');
    },
  });

  try {
    await waitIfPaused();
    const resp = await fetch(`/stream/${song.id}`, { signal });
    if (!resp.ok) throw new Error(`Could not fetch audio stream (${resp.status})`);
    const arrayBuf = await resp.arrayBuffer();
    if (isCancelled()) throw new DOMException('Cancelled', 'AbortError');
    await waitIfPaused();

    DownloadManager.updateProgress(exportJobId, 20, { details: 'Decoding audio...' });
    const decodeCtx = new (window.AudioContext || window.webkitAudioContext)();
    const sourceBuf = await decodeCtx.decodeAudioData(arrayBuf);
    await decodeCtx.close();
    if (isCancelled()) throw new DOMException('Cancelled', 'AbortError');
    await waitIfPaused();

    const sampleRate = sourceBuf.sampleRate;
    const speedRate = useSettingsStore.getState().speed || 1;
    const durationSec = sourceBuf.duration / speedRate;
    const offlineCtx = new OfflineAudioContext(2, Math.ceil(durationSec * sampleRate), sampleRate);

    const src = offlineCtx.createBufferSource();
    src.buffer = sourceBuf;
    src.playbackRate.value = speedRate;
    let lastNode = src;

    if (Audio.reverbActive) {
      const convolver = offlineCtx.createConvolver();
      convolver.buffer = Audio.buildImpulseResponse(
        offlineCtx,
        Audio.EffectConfig.reverb.duration,
        Audio.EffectConfig.reverb.decay,
        false,
        Audio.EffectConfig.reverb.damping,
      );
      const dryG = offlineCtx.createGain();
      dryG.gain.value = Audio.EffectConfig.reverb.dryGain;
      const wetG = offlineCtx.createGain();
      wetG.gain.value = Audio.EffectConfig.reverb.wetGain;
      const merger = offlineCtx.createGain();
      lastNode.connect(dryG);
      dryG.connect(merger);
      lastNode.connect(convolver);
      convolver.connect(wetG);
      wetG.connect(merger);
      lastNode = merger;
    }

    if (Audio.EffectConfig.eq.bass !== 0 || Audio.EffectConfig.eq.treble !== 0) {
      const bass = offlineCtx.createBiquadFilter();
      bass.type = 'lowshelf';
      bass.frequency.value = 150;
      bass.gain.value = Audio.EffectConfig.eq.bass;
      const treble = offlineCtx.createBiquadFilter();
      treble.type = 'highshelf';
      treble.frequency.value = 4000;
      treble.gain.value = Audio.EffectConfig.eq.treble;
      lastNode.connect(bass);
      bass.connect(treble);
      lastNode = treble;
    }

    if (Audio.is8DActive) {
      const pan = offlineCtx.createPanner();
      pan.panningModel = 'HRTF';
      pan.distanceModel = 'inverse';
      pan.refDistance = 1;
      pan.rolloffFactor = 0.8;
      pan.coneInnerAngle = 360;

      const roomConv = offlineCtx.createConvolver();
      roomConv.buffer = Audio.buildImpulseResponse(offlineCtx, 0.6, 2.0, false);
      const dryG2 = offlineCtx.createGain();
      dryG2.gain.value = 0.7;
      const wetG2 = offlineCtx.createGain();
      wetG2.gain.value = 0.3;
      const filt = offlineCtx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 20000;
      filt.Q.value = 0.5;

      lastNode.connect(filt);
      filt.connect(dryG2);
      dryG2.connect(pan);
      filt.connect(roomConv);
      roomConv.connect(wetG2);
      wetG2.connect(pan);

      const speed = Audio.EffectConfig.eightD.speed;
      const steps = Math.ceil(durationSec * 30);
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * durationSec;
        const angle = t * speed;
        const x = Math.sin(angle);
        const z = -Math.cos(angle);
        const y = Math.sin(angle * 0.3) * 0.15;
        const behindness = (z + 1) / 2;
        pan.positionX.linearRampToValueAtTime(x, t);
        pan.positionY.linearRampToValueAtTime(y, t);
        pan.positionZ.linearRampToValueAtTime(z, t);
        filt.frequency.linearRampToValueAtTime(18000 - behindness * 12500, t);
      }
      lastNode = pan;
    }

    lastNode.connect(offlineCtx.destination);
    src.start(0);

    DownloadManager.updateProgress(exportJobId, 40, { details: 'Rendering effects chain...' });
    const renderedBuf = await offlineCtx.startRendering();
    if (isCancelled()) throw new DOMException('Cancelled', 'AbortError');
    await waitIfPaused();

    DownloadManager.updateProgress(exportJobId, 60, { details: 'Encoding MP3...' });
    const mp3Chunks = await encodeMP3Async(renderedBuf, {
      waitIfPaused,
      isCancelled,
      onProgress: (ratio) => {
        DownloadManager.updateProgress(exportJobId, 60 + ratio * 35, { details: 'Encoding MP3...' });
      },
    });
    if (isCancelled()) throw new DOMException('Cancelled', 'AbortError');
    await waitIfPaused();

    DownloadManager.updateProgress(exportJobId, 96, { details: 'Saving export...' });
    const totalLen = mp3Chunks.reduce((acc, c) => acc + c.length, 0);
    const mergedBytes = new Uint8Array(totalLen);
    let byteOffset = 0;
    for (const chunk of mp3Chunks) {
      mergedBytes.set(chunk, byteOffset);
      byteOffset += chunk.length;
    }

    const safeName = (song.title || song.filename || 'export').replace(/[/\\?%*:|"<>]/g, '-');
    const suffix = [
      speedRate !== 1 ? `${speedRate}x` : '',
      Audio.is8DActive ? '8D' : '',
      Audio.reverbActive ? 'reverb' : '',
      player.isDeepActive ? 'deep' : '',
    ].filter(Boolean).join('-');
    const filename = suffix ? `${safeName} (${suffix}).mp3` : `${safeName}.mp3`;

    let binary = '';
    const len = mergedBytes.byteLength;
    const chunkSz = 0x8000;
    for (let i = 0; i < len; i += chunkSz) {
      binary += String.fromCharCode.apply(null, mergedBytes.subarray(i, Math.min(i + chunkSz, len)));
    }
    const b64 = btoa(binary);

    let savedLocally = false;
    if (window.electronAPI && typeof window.electronAPI.saveExport === 'function') {
      try {
        const saveRes = await window.electronAPI.saveExport({ filename, data: b64 });
        if (saveRes && saveRes.success) savedLocally = true;
      } catch {}
    }
    if (!savedLocally) {
      try {
        const srvRes = await fetch('/api/export/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename, data: b64 }),
        });
        if (srvRes.ok) savedLocally = true;
      } catch {}
    }
    if (!savedLocally) {
      const blob = new Blob([mergedBytes], { type: 'audio/mp3' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.download = filename;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }

    exportToast?.dismiss?.();
    DownloadManager.completeJob(exportJobId, { filename, size: mergedBytes.byteLength });
    showToast(`Export finished: ${songTitle}`, 'FromRight', 'green', 4000);
  } catch (err) {
    if (isCancelled() || err?.name === 'AbortError') {
      exportToast?.dismiss?.();
      return;
    }
    console.error('Download / Export failed:', err);
    DownloadManager.failJob(exportJobId, err.message || 'Export failed');
    exportToast?.dismiss?.();
    showToast(`Export failed: ${err.message || 'Unknown error'}`, 'FromRight', 'red', 4000);
  } finally {
    document.body.classList.remove('rendering');
  }
}

// ── Playback Restore & App Initialization ─────────────────────────────────────
export async function restorePlaybackState() {
  const raw = localStorage.getItem('lofi-playback');
  if (!raw) return;
  try {
    const { currentTime, queueFilenames, queueIndex, context, userQueueFilenames } = JSON.parse(raw);
    const allSongs = useLibraryStore.getState().allSongs;
    const queue = (queueFilenames || []).map((f) => allSongs.find((s) => s.filename === f)).filter(Boolean);
    if (!queue.length) return;
    const idx = Math.min(Math.max(queueIndex || 0, 0), queue.length - 1);
    const song = queue[idx];
    if (!song) return;

    const player = usePlayerStore.getState();
    player.setCurrentQueue(queue);
    player.setCurrentQueueIndex(idx);
    player.setCurrentSong(song);
    player.setIsPlaying(false);
    player.setPlayerVisible(true);
    if (context) player.setCurrentPlayingContext(context);
    if (Array.isArray(userQueueFilenames)) {
      player.setUserQueue(userQueueFilenames.map((f) => allSongs.find((s) => s.filename === f)).filter(Boolean));
    }

    fetchLyricsForCurrentSong(false);
    applyFullscreenAurora(useLibraryStore.getState().getCoverUrl(song));

    const audioEl = Audio.getAudioElement();
    if (audioEl) {
      audioEl.src = song.url || `/stream/${song.id}`;
      audioEl.addEventListener('loadedmetadata', () => {
        const t = Math.min(currentTime || 0, audioEl.duration || 0);
        audioEl.currentTime = t;
      }, { once: true });

      const settings = useSettingsStore.getState();
      if (settings.autoplay) {
        audioEl.play().then(() => {
          player.setIsPlaying(true);
        }).catch(() => {
          player.setIsPlaying(false);
        });
      }
    }
  } catch (e) {
    console.error('Failed to restore playback state:', e);
  }
}

export async function initApp() {
  if (_initialized) {
    // Re-init after server restart
    try {
      await refreshLibrary();
      await loadPlaylists();
      await loadHistoryCache(true);
      await loadAnalyticsCache();
      await fetchNotifications();
    } catch {}
    return;
  }
  _initialized = true;
  patchConsoleOnce();

  // Media Session
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', () => togglePlay());
    navigator.mediaSession.setActionHandler('pause', () => togglePlay());
    navigator.mediaSession.setActionHandler('previoustrack', () => playPrev());
    navigator.mediaSession.setActionHandler('nexttrack', () => playNext());
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      const el = Audio.getAudioElement();
      if (!el) return;
      if (details.fastSeek && 'fastSeek' in el) el.fastSeek(details.seekTime);
      else el.currentTime = details.seekTime;
    });
  }

  // Electron Widget IPC
  if (window.electronAPI && typeof window.electronAPI.onPlayerCommand === 'function') {
    window.electronAPI.onPlayerCommand((cmd, arg) => {
      const el = Audio.getAudioElement();
      switch (cmd) {
        case 'play-pause': togglePlay(); break;
        case 'next': playNext(); break;
        case 'prev': playPrev(); break;
        case 'random': playRandomSong(); break;
        case 'loop': {
          const p = usePlayerStore.getState();
          p.setLoopMode((p.loopMode + 1) % 3);
          broadcastWidgetPlaybackState(true);
          break;
        }
        case 'seek':
          if (el && typeof arg === 'number' && !isNaN(arg)) {
            el.currentTime = arg;
            broadcastWidgetPlaybackState(true);
          }
          break;
      }
    });
  }

  DownloadManager.init();
  // Sync privacy-first Discord RPC preferences with Electron main process
  if (window.electronAPI?.setDiscordFetchArtwork) {
    window.electronAPI.setDiscordFetchArtwork(useSettingsStore.getState().discord_fetch_artwork !== false).catch(() => {});
  }
  if (window.electronAPI?.setDiscordRpcEnabled) {
    window.electronAPI.setDiscordRpcEnabled(Boolean(useSettingsStore.getState().discordRpc)).catch(() => {});
  }
  fetchNotifications();
  if (!_notifPollTimer) {
    _notifPollTimer = setInterval(() => fetchNotifications(), 30000);
  }

  try {
    const songs = await refreshLibrary();
    await loadPlaylists();
    await loadHistoryCache(true);
    await loadAnalyticsCache();
    await restorePlaybackState();
    useUIStore.getState().setAppLoading(false);

    try {
      const devRes = await fetch('/api/dev/status');
      if (devRes.ok) {
        const devData = await devRes.json();
        useUIStore.getState().setDevToolsEnabled(Boolean(devData.enabled));
      }
    } catch {}

    fetchMissingCovers(songs);
  } catch (e) {
    console.error('Failed to load library:', e);
    useUIStore.getState().setAppLoading(false);
  }
}

export function registerGlobalBridges() {
  window.playSongFromList = playSongFromList;
  window.openSettings = (song, callerView = 'explore') => {
    useLibraryStore.getState().setEditingSong(song, callerView);
    useLibraryStore.getState().setActiveView('settings');
  };
  window.openAddToPlaylistModal = (song) => {
    const lib = useLibraryStore.getState();
    if (lib.activeView === 'playlist' && lib.activePlaylistId) {
      const pl = lib.playlists.find((p) => p.id === lib.activePlaylistId);
      if (pl) {
        if (pl.songs.includes(song.id)) {
          showToast(`Already in "${toTitleCase(pl.name)}"`, 'FromBottom', 'gray');
        } else {
          addSongToPlaylist(lib.activePlaylistId, song.id).then(() => {
            showToast(`Added to "${toTitleCase(pl.name)}"`, 'FromBottom', 'accent');
          });
        }
        return;
      }
    }
    useUIStore.getState().openAddToPlaylistModal(song);
  };
  window.addToQueue = addToQueue;
  window.removeFromPlaylist = removeFromPlaylist;
  window.showToast = showToast;
  window.loadPlaylistsFromApp = loadPlaylists;
  window.addSongToPlaylistFromApp = addSongToPlaylist;
  window.refreshCurrentPlaylistHeaderCover = (id) => {
    if (id) useLibraryStore.getState().setCoverBust(`playlist_${id}`);
  };
  window.clearUserQueue = () => {
    usePlayerStore.getState().setUserQueue([]);
    showToast('Queue cleared', 'FromBottom', 'accent', 2000);
  };
  window.removeFromUserQueue = (idx) => {
    const next = [...usePlayerStore.getState().userQueue];
    next.splice(idx, 1);
    usePlayerStore.getState().setUserQueue(next);
  };
  window.playFromUserQueue = (idx) => {
    const next = [...usePlayerStore.getState().userQueue];
    const [played] = next.splice(idx, 1);
    usePlayerStore.getState().setUserQueue(next);
    if (played) loadAndPlaySong(played);
  };
  window.jumpToContextQueueIndex = (actualIndex) => {
    const player = usePlayerStore.getState();
    if (actualIndex >= 0 && actualIndex < player.currentQueue.length) {
      player.setCurrentQueueIndex(actualIndex);
      loadAndPlaySong(player.currentQueue[actualIndex]);
    }
  };
  window.shuffleQueueOrder = () => {
    const player = usePlayerStore.getState();
    const shuffleSlice = (arr, start = 0) => {
      for (let i = arr.length - 1; i > start; i--) {
        const j = start + Math.floor(Math.random() * (i - start + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    };
    let shuffled = false;
    const uq = [...player.userQueue];
    if (uq.length > 1) {
      shuffleSlice(uq, 0);
      player.setUserQueue(uq);
      shuffled = true;
    }
    const cq = [...player.currentQueue];
    if (cq.length - (player.currentQueueIndex + 1) > 1 && player.currentQueueIndex >= 0) {
      shuffleSlice(cq, player.currentQueueIndex + 1);
      player.setCurrentQueue(cq);
      shuffled = true;
    }
    if (!shuffled) {
      showToast('Not enough songs to shuffle', 'FromBottom', 'none', 2000);
      return;
    }
    devLog('Queue order shuffled');
    showToast('Queue shuffled', 'FromBottom', 'accent', 2000);
  };
  window.DownloadManager = DownloadManager;
  window.fetchLyricsForCurrentSong = fetchLyricsForCurrentSong;
  window.fetchNotificationsFromApp = fetchNotifications;
  window.animateDownloadToBadge = animateDownloadToBadge;
  window.refreshLibraryFromApp = refreshLibrary;
  window.bumpSongCoverFromApp = (songId) => {
    if (songId) useLibraryStore.getState().setCoverBust(songId);
    refreshCoverImages();
  };
  window.updateTitlebarPageFromApp = (title) => useLibraryStore.getState().setTitlebarPage(title);
  window.restoreTitlebarPageFromApp = () => {
    const lib = useLibraryStore.getState();
    lib.setActiveView(lib.activeView);
  };
  window.openDiscovery = (section = 'download') => useUIStore.getState().openDiscovery(section);
  window.setCurrentPlayingPlaylistId = (id) => usePlayerStore.getState().setCurrentPlayingPlaylistId(id);
  window.onPlaylistReordered = async (playlistId, newOrder) => {
    await fetch(`/api/playlists/${playlistId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ songs: newOrder }),
    });
    await loadPlaylists();
    const lib = useLibraryStore.getState();
    const player = usePlayerStore.getState();
    const pl = lib.playlists.find((p) => p.id === playlistId);
    if (pl) {
      const plSongs = pl.songs.map((id) => lib.allSongs.find((s) => s.id === id)).filter(Boolean);
      if (
        player.currentPlayingPlaylistId === playlistId ||
        player.currentPlayingContext === `Playlist: ${toTitleCase(pl.name)}` ||
        player.currentPlayingContext === `playlist-${playlistId}`
      ) {
        player.setCurrentPlayingPlaylistId(playlistId);
        player.setCurrentPlayingContext(`Playlist: ${toTitleCase(pl.name)}`);
        const cur = player.currentQueue[player.currentQueueIndex];
        player.setCurrentQueue(plSongs);
        const newIdx = plSongs.findIndex((s) => s.id === cur?.id);
        if (newIdx !== -1) player.setCurrentQueueIndex(newIdx);
      }
    }
    showToast('Order saved', 'FromBottom', 'green');
  };
  window.openImageCropper = ({ file, title = 'Crop & Optimize Cover Art' }) =>
    new Promise((resolve) => {
      if (!file || !file.type.startsWith('image/')) {
        showToast('Please select a valid image file', 'FromBottom', 'red');
        return resolve(null);
      }
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        useUIStore.getState().openCropperModal({ image: img, title, resolve });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        showToast('Unable to read image file', 'FromBottom', 'red');
        resolve(null);
      };
      img.src = objectUrl;
    });
}
