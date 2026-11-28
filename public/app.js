// --- Icons --------------------------------------------------------------------
const Icons = {
    playCircle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`,
    settings:   `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    music:      `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.4"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    edit:       `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    trash:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`,
    remove:     `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    plus:       `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    check:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    flame:      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    mic:        `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>`,
    disc:       `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>`,
    musicNote:  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    globe:      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    calendar:   `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    queueAdd:   `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><circle cx="19" cy="22" r="3"/><polyline points="16 18 19 15 22 18"/></svg>`,
    queue:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`
};

// --- Dev Log (in-memory, cleared on page reload / server restart) -------------
const _clientLog = [];
const _MAX_CLIENT_LOGS = 2000;
const _origConsole = {
    log: console.log.bind(console),
    warn: console.warn.bind(console),
    error: console.error.bind(console)
};

function _appendToDevTerminal(ts, message, type) {
    const modal = document.getElementById('developer-modal');
    const term  = document.getElementById('dev-terminal');
    if (term && modal && !modal.classList.contains('hidden')) {
        const span = document.createElement('span');
        span.style.color = type === 'error' ? '#f87171' : type === 'warn' ? '#fbbf24' : '#818cf8';
        span.textContent = `[${ts}][client] ${message}\n`;
        term.appendChild(span);
        const bottom = term.scrollHeight - term.scrollTop - term.clientHeight < 60;
        if (bottom) term.scrollTop = term.scrollHeight;
        const ind = document.getElementById('dev-scroll-indicator');
        if (ind && !bottom) ind.classList.add('visible');
    }
}

function devLog(message, type = 'info') {
    const ts = new Date().toISOString();
    _clientLog.push({ ts, message, type });
    if (_clientLog.length > _MAX_CLIENT_LOGS) _clientLog.shift();
    _appendToDevTerminal(ts, message, type);
    const fn = type === 'error' ? _origConsole.error : type === 'warn' ? _origConsole.warn : _origConsole.log;
    fn(`[devLog][${type}] ${message}`);
}

function _formatConsoleArgs(args) {
    return Array.from(args).map(a => {
        if (typeof a === 'object' && a !== null) {
            try { return JSON.stringify(a); } catch { return String(a); }
        }
        return String(a);
    }).join(' ');
}

console.log = function(...args) {
    _origConsole.log(...args);
    const msg = _formatConsoleArgs(args);
    const ts = new Date().toISOString();
    _clientLog.push({ ts, message: msg, type: 'info' });
    if (_clientLog.length > _MAX_CLIENT_LOGS) _clientLog.shift();
    _appendToDevTerminal(ts, msg, 'info');
};

console.warn = function(...args) {
    _origConsole.warn(...args);
    const msg = _formatConsoleArgs(args);
    const ts = new Date().toISOString();
    _clientLog.push({ ts, message: msg, type: 'warn' });
    if (_clientLog.length > _MAX_CLIENT_LOGS) _clientLog.shift();
    _appendToDevTerminal(ts, msg, 'warn');
};

console.error = function(...args) {
    _origConsole.error(...args);
    const msg = _formatConsoleArgs(args);
    const ts = new Date().toISOString();
    _clientLog.push({ ts, message: msg, type: 'error' });
    if (_clientLog.length > _MAX_CLIENT_LOGS) _clientLog.shift();
    _appendToDevTerminal(ts, msg, 'error');
};

// --- Network Helpers ----------------------------------------------------------
async function fetchWithTimeout(resource, options = {}) {
    const { timeout = 10000 } = options;
    
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    
    const response = await fetch(resource, {
        ...options,
        signal: controller.signal  
    });
    clearTimeout(id);
    return response;
}
// --- State --------------------------------------------------------------------
let allSongs        = [];
let playlists       = [];
let currentQueue    = [];
let currentQueueIndex = -1;
let userQueue       = []; // Dedicated priority FIFO queue for user-queued songs
let playedSongHistory = []; // Tracks played history for smart playPrev()
let _isNavigatingHistory = false;
let currentPlaylistId = null;
let currentPlayingPlaylistId = null;
let currentSong     = null;
let isPlaying       = false;
let historyLoggedForCurrentSong = false;
let _listenedSeconds  = 0;   // actual seconds of active playback for current song
let _lastTickTime     = null; // wall-clock timestamp of last timeupdate tick while playing
let upNextToastShown  = false;
let autoAdvanceTimeout = null;
let is8DActive      = false;
let reverbActive    = false;
let loopMode        = 0; // 0=off 1=loop-song 2=loop-all
let coverBustMap    = {}; // song id (UUID) -> timestamp, for cache-busting after cover upload
let defaultCoverVersion = Date.now(); // Global timestamp for default cover updates/resets
let openDiscovery   = null;
let playerVisible   = true;

// Temp state for create-playlist modal cover
let createCoverFile = null;

// --- Theme Toggle -------------------------------------------------------------
function initTheme() {
    const saved = localStorage.getItem('lofi-theme') || 'dark';
    applyTheme(saved);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');
    if (theme === 'light') {
        sunIcon.style.display = 'none';
        moonIcon.style.display = '';
    } else {
        sunIcon.style.display = '';
        moonIcon.style.display = 'none';
    }
    localStorage.setItem('lofi-theme', theme);
}

document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
});

initTheme();

// Web Audio API
const EffectConfig = {
    reverb: {
        duration: 3.0,
        decay: 2.8,
        wetGain: 0.85,
        dryGain: 0.45,
        damping: 0.72,
        preDelay: 0.035,
        mode: 'plate'   // 'plate' = smooth/lush (default), 'room' = realistic/echoey
    },
    eightD: {
        speed: 0.8,       // Speed of the audio rotating around your head
        sideSpeed: -0.6   // Side channel rotation speed (negative = opposite direction)
    },
    eq: {
        bass: 0,
        treble: 0
    }
};

let audioCtx, analyser, source, normalizationGain, masterVolumeGain, compressor;
let isAudioInitialized = false;

// 8D nodes
let hrtfPanner, preGain, postGain;
let roomConvolver, dryGain, wetGain;
let depthFilter;
let _8dRafId = null;
let _8dAngle  = 0;

// Mid/Side 8D Split nodes
let msSplitter;          // ChannelSplitter(2) to extract L and R
let midGainL, midGainR;  // +0.5 each → Mid = (L+R)/2
let sideGainL, sideGainRinv; // +0.5 and -0.5 → Side = (L-R)/2
let midBus, sideBus;     // Summing buses for mid and side
let hrtfPannerSide, postGainSide; // Second HRTF panner for side channel
let is8DSplitActive = false;
let _8dSideAngle = 0;

// AI Stem Separation (Demucs) — dual-source Split 8D
let stemInstrumentsEl = null;     // Hidden <audio> element for instruments stem
let stemInstrumentsSource = null; // MediaElementSource for instruments
let _stemsLoaded = false;         // Whether dual-source stems are active right now
let _stemsSongId = null;          // Song ID whose stems are currently loaded
let _stemPollTimer = null;        // setTimeout handle for polling stem status
let _demucsAvailable = null;      // null=unchecked, true/false after check
let _stemSeparationToast = null;  // Active "Separating..." toast handle
let _originalSongSrc = null;      // Original audioElement.src before swapping to vocal stem

// Volume
const MAX_GAIN = 2.0;
function applyVolume(sliderVal) {
    const gain = (sliderVal / 2.0) * MAX_GAIN; // slider 0–2 → gain 0–MAX_GAIN
    if (isAudioInitialized && masterVolumeGain) {
        masterVolumeGain.gain.value = gain;
    } else {
        // Web Audio not yet started - fall back to native volume (clamped 0-1)
        audioElement.volume = Math.min(sliderVal, 1);
    }
}

// Reverb & EQ nodes
let reverbConvolver, reverbDry, reverbWet;
let reverbOutput, bassFilter, trebleFilter;
let reverbPreDelay;          // Pre-delay before reverb convolver
let earlyReflConvolver;      // Early reflections layer
let earlyReflGain;           // Gain for early reflections
let reverbAirAbsorb;         // High-shelf filter for air absorption on wet tail
let reverbSplitter;          // ChannelSplitter to correctly feed Haas L/R delays
let reverbStereoL, reverbStereoR; // Haas stereo spread delays
let reverbMerger;            // ChannelMerger for Haas output
let _8dLastTime = null;

// --- DOM refs -----------------------------------------------------------------
const views = {
    home:     document.getElementById('view-home'),
    explore:  document.getElementById('view-explore'),
    library:  document.getElementById('view-library'),
    playlist: document.getElementById('view-playlist'),
    settings: document.getElementById('view-settings'),
    notifications: document.getElementById('view-notifications'),
    appSettings: document.getElementById('view-app-settings')
};
const appContainer  = document.getElementById('app');
const playerBar     = document.getElementById('player-bar');
const btnTogglePlayer = document.getElementById('btn-toggle-player');
const audioElement  = document.getElementById('audio-element');
const canvas        = document.getElementById('visualizer');
const canvasCtx     = canvas.getContext('2d', { willReadFrequently: true });

// Lyrics & Notifications state
let currentLyrics = null;
let lyricsPosition = 'left';
let lyricsMode = 'standard'; // 'standard' | 'cinematic'
let fuzzyNotificationId = null;
let fuzzySongId = null;

const btnNotifications = document.getElementById('btn-notifications');
const notifDot = document.getElementById('notif-dot');
const notifList = document.getElementById('notif-list');
const btnNotifBack = document.getElementById('btn-notif-back');
const btnClearNotifs = document.getElementById('btn-clear-notifs');

const fuzzyModal = document.getElementById('lyrics-fuzzy-modal');
const fuzzyCandidatesList = document.getElementById('fuzzy-candidates-list');
const btnFuzzyConfirm = document.getElementById('btn-fuzzy-confirm');

const btnFsLyrics = document.getElementById('btn-fs-lyrics');
const fsLyrics = document.getElementById('fs-lyrics');
const lyricsInner = document.getElementById('lyrics-inner');
const fsContent = document.getElementById('fs-content');
const fsDropzoneTop = document.getElementById('fs-dropzone-top');
const fsDropzoneSide = document.getElementById('fs-dropzone-side');

// --- Helpers ------------------------------------------------------------------
function formatTime(s) {
    if (isNaN(s) || s === 0) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
}

function toTitleCase(str) {
    if (!str) return str;
    return str.replace(/\w\S*/g, txt =>
        txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
}

function getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
}

// Returns formatted playlist tags for a song, e.g. ['#lofi', '#chill-vibes']
function getSongPlaylistTags(songId) {
    return playlists
        .filter(pl => pl.songs.includes(songId))
        .map(pl => '#' + pl.name.trim().toLowerCase().replace(/\s+/g, '-'));
}

function getCoverUrl(song) {
    if (!song) return '/api/cover/default?t=' + defaultCoverVersion;
    const settingsRaw = localStorage.getItem('lofi-settings');
    const settings = settingsRaw ? JSON.parse(settingsRaw) : {};
    const qs = [];
    if (coverBustMap[song.id]) {
        qs.push(`t=${coverBustMap[song.id]}`);
    } else if (!song.hasAnyCover || !song.hasCustomCover) {
        qs.push(`dcv=${defaultCoverVersion}`);
    }
    if (settings.onlineCovers) qs.push('onlineOnly=1');
    const qStr = qs.length ? `?${qs.join('&')}` : '';
    return `/api/cover/${encodeURIComponent(song.id)}${qStr}`;
}

// Returns the cover HTML for a playlist â€” uses custom cover if set, else mosaic/default
function getPlaylistCoverHtml(pl, plSongs) {
    if (pl.hasCover) {
        // Always use Date.now() to bust browser cache after cover uploads
        return `<img src="/api/playlist-cover/${pl.id}?t=${Date.now()}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'">`;
    }
    return buildMosaic(plSongs);
}

function isNameTaken(name, excludeId = null) {
    return playlists.some(p => p.name.trim().toLowerCase() === name.trim().toLowerCase() && p.id !== excludeId);
}

// --- Toggle Player Visibility -------------------------------------------------
function updateTogglePlayerBtn() {
    document.getElementById('toggle-player-hide-icon').style.display = playerVisible ? '' : 'none';
    document.getElementById('toggle-player-show-icon').style.display = playerVisible ? 'none' : '';
    btnTogglePlayer.title = playerVisible ? 'Hide player' : 'Show player';
}

btnTogglePlayer.addEventListener('click', () => {
    playerVisible = !playerVisible;
    if (playerVisible) {
        playerBar.classList.remove('hidden');
        appContainer.classList.add('has-player');
    } else {
        playerBar.classList.add('hidden');
        appContainer.classList.remove('has-player');
    }
    updateTogglePlayerBtn();
});

// --- Playback State Persistence -----------------------------------------------
function savePlaybackState() {
    if (!currentQueue.length || currentQueueIndex < 0) return;
    const song = currentQueue[currentQueueIndex] || currentSong;
    if (!song) return;
    try {
        localStorage.setItem('lofi-playback', JSON.stringify({
            filename: song.filename,
            currentTime: audioElement.currentTime,
            queueFilenames: currentQueue.map(s => s.filename),
            queueIndex: currentQueueIndex,
            context: currentPlayingContext,
            userQueueFilenames: userQueue.map(s => s.filename)
        }));
    } catch(e) {}
}

// == Desktop Widget Synchronization ===========================================
let _lastWidgetBroadcastTime = 0;
function broadcastWidgetPlaybackState(force = false) {
    if (!window.electronAPI || typeof window.electronAPI.sendPlaybackState !== 'function') return;
    const now = Date.now();
    if (!force && (now - _lastWidgetBroadcastTime < 250)) return;
    _lastWidgetBroadcastTime = now;

    const hasSong = !!(currentSong && audioElement && audioElement.src && audioElement.src !== window.location.href);
    const coverUrl = hasSong ? getCoverUrl(currentSong) : '';
    const dominant = window.currentSongDominantColors || { primary: '192, 132, 252', secondary: '30, 20, 50' };

    const state = {
        hasSong: hasSong,
        songId: hasSong ? currentSong.id : null,
        title: hasSong ? toTitleCase(currentSong.title || 'Untitled') : 'No song playing',
        artist: hasSong ? toTitleCase(currentSong.artist || 'Unknown Artist') : 'Baladio',
        duration: (audioElement && !isNaN(audioElement.duration)) ? audioElement.duration : (currentSong && currentSong.duration ? currentSong.duration : 0),
        currentTime: (audioElement && !isNaN(audioElement.currentTime)) ? audioElement.currentTime : 0,
        isPlaying: !!(hasSong && !audioElement.paused && !audioElement.ended),
        loopMode: typeof loopMode !== 'undefined' ? loopMode : 0,
        coverUrl: coverUrl,
        primaryColor: dominant.primary,
        secondaryColor: dominant.secondary
    };

    window.electronAPI.sendPlaybackState(state);
    if (typeof updateWidgetLivePreviewState === 'function') {
        updateWidgetLivePreviewState(state);
    }
}

// Listen for remote widget commands
if (window.electronAPI && typeof window.electronAPI.onPlayerCommand === 'function') {
    window.electronAPI.onPlayerCommand((cmd, arg) => {
        switch (cmd) {
            case 'play-pause':
                togglePlay();
                break;
            case 'next':
                playNext();
                break;
            case 'prev':
                playPrev();
                break;
            case 'random':
                if (typeof playRandomSong === 'function') {
                    playRandomSong();
                } else {
                    document.getElementById('btn-random')?.click();
                }
                break;
            case 'loop':
                document.getElementById('btn-loop')?.click();
                broadcastWidgetPlaybackState(true);
                break;
            case 'seek':
                if (audioElement && typeof arg === 'number' && !isNaN(arg)) {
                    audioElement.currentTime = arg;
                    broadcastWidgetPlaybackState(true);
                }
                break;
        }
    });
}

async function restorePlaybackState() {
    const raw = localStorage.getItem('lofi-playback');
    if (!raw) return;
    try {
        const { filename, currentTime, queueFilenames, queueIndex, context, userQueueFilenames } = JSON.parse(raw);
        const queue = (queueFilenames || []).map(f => allSongs.find(s => s.filename === f)).filter(Boolean);
        if (!queue.length) return;
        const idx = Math.min(Math.max(queueIndex || 0, 0), queue.length - 1);
        const song = queue[idx];
        if (!song) return;

        currentQueue = queue;
        currentQueueIndex = idx;
        currentSong = song;
        isPlaying = false;
        if (context) currentPlayingContext = context;
        if (Array.isArray(userQueueFilenames)) {
            userQueue = userQueueFilenames.map(f => allSongs.find(s => s.filename === f)).filter(Boolean);
            if (typeof updateQueueUI === 'function') updateQueueUI();
        }
        
        if (typeof fetchLyricsForCurrentSong === 'function') {
            currentLyrics = null;
            fetchLyricsForCurrentSong();
        }

        playerBar.classList.remove('hidden');
        appContainer.classList.add('has-player');
        playerVisible = true;
        btnTogglePlayer.classList.remove('hidden');
        updateTogglePlayerBtn();

        audioElement.src = song.url || `/stream/${song.id}`;
        audioElement.addEventListener('loadedmetadata', () => {
            const t = Math.min(currentTime || 0, audioElement.duration || 0);
            audioElement.currentTime = t;
            const seekBar = document.getElementById('seek-bar');
            seekBar.max   = audioElement.duration;
            seekBar.value = t;
            document.getElementById('time-current').textContent = formatTime(t);
            document.getElementById('time-total').textContent   = formatTime(audioElement.duration);
        }, { once: true });

        updatePlayerUI(song);

        // Check auto-play setting
        const settingsRaw = localStorage.getItem('lofi-settings');
        const settings = settingsRaw ? JSON.parse(settingsRaw) : {};
        if (settings.autoplay) {
            audioElement.play().then(() => {
                isPlaying = true;
                setPlayPauseIcon(true);
            }).catch(e => {
                console.warn('Auto-play prevented by browser:', e);
                setPlayPauseIcon(false);
            });
        } else {
            setPlayPauseIcon(false);
        }
    } catch(e) {
        console.error('Failed to restore playback state:', e);
    }
}

// --- Init ---------------------------------------------------------------------
function hideLoadingScreen() {
    const ls = document.getElementById('loading-screen');
    if (ls) {
        ls.classList.add('fade-out');
        setTimeout(() => ls.remove(), 600);
    }
}

// Silently fetch cover art from iTunes for songs that have none.
// Never touches songs that already have a custom/user cover.
async function fetchMissingCovers(songs) {
    if (!navigator.onLine) return;

    const settingsRaw = localStorage.getItem('lofi-settings');
    const settings = settingsRaw ? JSON.parse(settingsRaw) : {};
    
    const missing = songs.filter(s => {
        if (settings.onlineCovers) return s.coverSource !== 'itunes';
        return !s.hasCustomCover && !s.hasItunesCover;
    });
    if (missing.length === 0) return;

    // Batch in groups of 5 to avoid hammering iTunes API
    const BATCH = 5;
    let totalFetched = 0;

    for (let i = 0; i < missing.length; i += BATCH) {
        const batch = missing.slice(i, i + BATCH).map(s => ({
            id: s.id,
            title: s.title || '',
            artist: s.artist || ''
        }));

        try {
            const res = await fetchWithTimeout('/api/fetch-cover', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ songs: batch }),
                timeout: 60000 // generous - each song can take up to 15s
            });
            const data = await res.json();

            if (data.fetched > 0) {
                totalFetched += data.fetched;
                // Bust cache for successfully fetched songs so UI refreshes
                data.results.filter(r => r.success).forEach(r => {
                    coverBustMap[r.id] = Date.now();
                    // Update in-memory song to reflect new cover state
                    const song = allSongs.find(s => s.id === r.id);
                    if (song) { song.hasCustomCover = true; song.hasAnyCover = true; song.coverSource = 'itunes'; }
                });
                // Refresh whatever is currently visible
                refreshCoverImages();
            }
        } catch (e) {
            console.warn('[cover-fetch] batch failed:', e.message);
        }

        // Small pause between batches to be polite to the API
        if (i + BATCH < missing.length) {
            await new Promise(r => setTimeout(r, 500));
        }
    }

    if (totalFetched > 0) {
        showToast(`Found cover art for ${totalFetched} song${totalFetched !== 1 ? 's' : ''}`, 'FromBottom', 'green');
    }
}

// Refresh cover images in the UI after new covers have been fetched or reset
function refreshCoverImages() {
    defaultCoverVersion = Date.now();
    // Re-render song cards in the explore view and home so new covers show up
    renderExploreSongs();
    renderHome();
    // Refresh the currently playing song's cover in the player and fullscreen
    if (currentSong) {
        const pc = document.getElementById('player-cover');
        if (pc) pc.src = getCoverUrl(currentSong);
        const fsCover = document.getElementById('fs-cover-img');
        if (fsCover) fsCover.src = getCoverUrl(currentSong);
    }
    if (typeof updateQueueUI === 'function') updateQueueUI();
}


function initMediaSession() {
    if ('mediaSession' in navigator) {
        navigator.mediaSession.setActionHandler('play', () => { togglePlay(); });
        navigator.mediaSession.setActionHandler('pause', () => { togglePlay(); });
        navigator.mediaSession.setActionHandler('previoustrack', () => { playPrev(); });
        navigator.mediaSession.setActionHandler('nexttrack', () => { playNext(); });
        navigator.mediaSession.setActionHandler('seekto', (details) => {
            if (details.fastSeek && 'fastSeek' in audioElement) {
                audioElement.fastSeek(details.seekTime);
            } else {
                audioElement.currentTime = details.seekTime;
            }
        });
    }
}

async function init() {
    initMediaSession();
    DownloadManager.init();
    try {
        const res = await fetch('/api/library');
        allSongs = await res.json();
        
        await loadPlaylists();
        renderExploreSongs();
        await loadHistoryCache();
        await loadAnalyticsCache();
        renderHome();
        await restorePlaybackState();
        hideLoadingScreen();
        
        // Check Dev Status
        try {
            const devRes = await fetch('/api/dev/status');
            if (devRes.ok) {
                const devData = await devRes.json();
                if (devData.enabled) {
                    document.getElementById('dev-tools-card').classList.remove('hidden');
                }
            }
        } catch (e) {
            // Ignore dev check errors
        }

        // Fire-and-forget: fetch covers in the background after app is ready
        fetchMissingCovers(allSongs);
    } catch (e) {
        console.error('Failed to load library:', e);
        hideLoadingScreen();
    }
}

// --- Incognito Mode -----------------------------------------------------------
// When enabled: skip history saves, analytics saves, and download record saves.
let _incognitoMode = (() => {
    try { return localStorage.getItem('baladio_incognito') === '1'; } catch { return false; }
})();

function isIncognito() { return _incognitoMode; }

// --- Play History -------------------------------------------------------------
const HISTORY_KEY = 'lofi-history';
const MAX_HISTORY  = 50;

let _historyCache = null;
let _analyticsCache = null;

async function loadHistoryCache() {
    if (_historyCache !== null) return;
    try {
        const res = await fetch('/api/history');
        _historyCache = await res.json();
    } catch(e) {
        console.error('History load failed:', e);
        _historyCache = [];
    }
}

async function loadAnalyticsCache() {
    try {
        const res = await fetch('/api/analytics');
        _analyticsCache = await res.json();
    } catch(e) {
        console.error('Analytics load failed:', e);
        _analyticsCache = null;
    }
}

function addToHistory(song) {
    if (_incognitoMode) { devLog(`History skipped (incognito): ${song.title}`, 'warn'); return; }
    devLog(`History: recorded ${song.title}`);
    const now = Date.now();
    const d   = new Date(now);
    const entry = {
        id:        song.id,
        filename:  song.filename, // kept for display fallback only
        title:     song.title,
        artist:    song.artist,
        duration:  song.duration || 0,
        playedAt:  now,
        hour:      d.getHours(),
        dayOfWeek: d.getDay(),
        weekNum:   getISOWeek(d),
        month:     d.getMonth(),
        year:      d.getFullYear(),
        playlists: playlists.filter(pl => pl.songs.includes(song.id)).map(pl => pl.id),
        effects: {
            speed:  parseFloat(document.getElementById('speed-input')?.value || 1),
            reverb: reverbActive,
            eightD: is8DActive,
            deep:   !!document.getElementById('btn-deep')?.classList.contains('active')
        }
    };
    // Update caches
    if (_historyCache) _historyCache.unshift(entry);
    _analyticsCache = null; // force re-fetch on next home render

    // Persist to server in background
    fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
    }).catch(e => console.error('History save failed:', e));
}

function getISOWeek(d) {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
}

function getHistory() {
    return _historyCache || [];
}

// --- Home view ----------------------------------------------------------------
function getGreeting() {
    const h = new Date().getHours();
    if (h < 5)  return '\u{1F319} Late night session';
    if (h < 12) return '\u2600\uFE0F Good morning';
    if (h < 17) return '\u{1F3B5} Good afternoon';
    if (h < 21) return '\u{1F306} Good evening';
    return '\u{1F319} Good night';
}

async function renderHome() {
    const greetEl = document.getElementById('hero-greeting');
    if (greetEl) greetEl.textContent = getGreeting();

    const statsRow = document.getElementById('home-stats-row');
    const recentSection = document.getElementById('home-recent-section');
    if (!statsRow) return;

    if (!allSongs.length) {
        statsRow.innerHTML = `
            <div style="grid-column: 1 / -1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; text-align: center; color: var(--text-secondary); background: rgba(0,0,0,0.2); border-radius: 16px; border: 1px dashed rgba(255,255,255,0.1); margin-top: 20px;">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 16px; opacity: 0.5;">
                    <path d="M9 18V5l12-2v13"></path>
                    <circle cx="6" cy="18" r="3"></circle>
                    <circle cx="18" cy="16" r="3"></circle>
                </svg>
                <h3 style="color: var(--text-primary); margin-bottom: 8px; font-weight: 600; font-size: 1.1rem;">Your library is empty</h3>
                <p style="max-width: 440px; line-height: 1.5; font-size: 0.9rem; margin-bottom: 18px;">
                    Download music via the <strong>Discovery</strong> section, or drop your audio files into your songs folder.
                </p>
                <div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;">
                    <button class="btn-glass" id="btn-empty-open-folder" style="display: inline-flex; align-items: center; gap: 7px; padding: 8px 18px; border-radius: 999px; cursor: pointer; font-size: 0.88rem;">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                        Open Songs Folder
                    </button>
                    <button class="btn-primary" id="btn-empty-discovery" style="display: inline-flex; align-items: center; gap: 7px; padding: 8px 18px; border-radius: 999px; cursor: pointer; font-size: 0.88rem;">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
                        Discover Music
                    </button>
                </div>
            </div>
        `;
        const btnOpenFolder = document.getElementById('btn-empty-open-folder');
        if (btnOpenFolder) {
            btnOpenFolder.addEventListener('click', () => {
                if (window.electronAPI && window.electronAPI.openSongsFolder) {
                    window.electronAPI.openSongsFolder();
                } else {
                    showToast('Place audio files in your Baladio music folder and refresh', 'FromBottom', 'accent');
                }
            });
        }
        const btnDisc = document.getElementById('btn-empty-discovery');
        if (btnDisc) {
            btnDisc.addEventListener('click', () => {
                if (typeof openDiscovery === 'function') openDiscovery('download');
                else document.getElementById('btn-discovery')?.click();
            });
        }
        if (recentSection) recentSection.style.display = 'none';
        return;
    }

    // If analytics cache was invalidated (new play logged), re-fetch before rendering
    if (_analyticsCache === null) {
        await loadAnalyticsCache();
    }

    const s = _analyticsCache || {};
    const none = !s.totalPlays || s.totalPlays === 0;

    const topSong = s.topSongId ? allSongs.find(song => song.id === s.topSongId) : null;
    const topPl = s.topPlaylistId ? playlists.find(p => p.id === s.topPlaylistId) : null;

    statsRow.innerHTML = [
        { icon: Icons.flame, label: 'Top Song',         value: none ? '-' : toTitleCase(topSong?.title || '-'), sub: none ? 'Play some songs first' : `${s.topSongPlays} play${s.topSongPlays!==1?'s':''}`, accent: 'pink', color: '#f97316' },
        { icon: Icons.mic, label: 'Top Artist',        value: none ? '-' : toTitleCase(s.topArtist || '-'),      sub: none ? 'No history yet'       : `${s.topArtistPlays} play${s.topArtistPlays!==1?'s':''}`, accent: 'purple', color: '#a78bfa' },
        { icon: Icons.disc, label: 'Hottest Playlist',  value: none ? '-' : toTitleCase(topPl?.name || 'None yet'),   sub: none ? 'Add songs to playlists': topPl ? 'Most played playlist' : 'Play songs in a playlist', accent: 'blue', color: '#60a5fa' },
        { icon: Icons.musicNote, label: 'Played Today',      value: `${s.todayCount ?? 0}`, sub: (s.todayCount ?? 0)===0?'Nothing yet today':`song${s.todayCount!==1?'s':''} so far`, accent: 'pink', color: '#34d399' },
        { icon: Icons.globe, label: 'Artists Explored',  value: `${s.uniqueArtists ?? 0}`, sub: 'unique artists played', accent: 'purple', color: '#4ade80' },
        { icon: Icons.calendar, label: 'Day Streak',        value: `${s.streak ?? 0}`, sub: (s.streak ?? 0)===0?'No streak yet':(s.streak ?? 0)===1?'day in a row':'days in a row', accent: 'blue', color: '#fbbf24' }
    ].map(c => `<div class="home-stat-card home-stat-${c.accent}">
        <span class="stat-icon" style="color:${c.color}">${c.icon}</span>
        <span class="stat-label">${c.label}</span>
        <span class="stat-value">${c.value}</span>
        <span class="stat-sub">${c.sub}</span>
    </div>`).join('');

    const streakCard = statsRow.children[5];
    if (streakCard) {
        const val = streakCard.querySelector('.stat-value');
        if (val) val.style.color = '#fbbf24';
    }

    renderRecentlyPlayed();
}

function renderRecentlyPlayed() {
    const row = document.getElementById('home-recent-row');
    const section = document.getElementById('home-recent-section');
    if (!row) return;
    const seen = new Set();
    const recent = getHistory()
        .filter(h => { if (seen.has(h.id)) return false; seen.add(h.id); return true; })
        .slice(0, 12)
        .map(h => allSongs.find(s => s.id === h.id))
        .filter(Boolean);
    if (section) section.style.display = recent.length === 0 ? 'none' : '';
    row.innerHTML = '';
    recent.forEach((song, i) => {
        const card = document.createElement('div');
        card.className = 'recent-card';
        card.style.animationDelay = `${i * 0.04}s`;
        card.innerHTML = `
            <div class="recent-card-img">
                <img src="${getCoverUrl(song)}" loading="lazy"
                     onerror="this.src='/api/cover/default'">
                <div class="recent-play-overlay">${Icons.playCircle}</div>
            </div>
            <span class="recent-card-title">${toTitleCase(song.title)}</span>
            <span class="recent-card-artist">${toTitleCase(song.artist)}</span>`;
        card.addEventListener('click', () => {
            const artistSongs = (song.artist && song.artist.trim()) 
                ? allSongs.filter(s => s.artist && s.artist.toLowerCase() === song.artist.toLowerCase())
                : [];
            if (artistSongs.length > 1) {
                const idx = artistSongs.findIndex(s => s.id === song.id || s.filename === song.filename);
                playSongFromList(artistSongs, idx >= 0 ? idx : 0, `Artist: ${toTitleCase(song.artist)}`);
            } else {
                const idx = allSongs.findIndex(s => s.id === song.id || s.filename === song.filename);
                playSongFromList(allSongs, idx >= 0 ? idx : 0, 'Library');
            }
        });
        row.appendChild(card);
    });
}

async function loadPlaylists() {
    const res = await fetch('/api/playlists');
    playlists = await res.json();
    renderSidebarPlaylists();
    renderLibraryPlaylists();
}

const viewTitles = {
    home: 'Home',
    explore: 'Explore',
    library: 'Library',
    playlist: 'Playlist',
    notifications: 'Notifications',
    appSettings: 'Settings',
    settings: 'Settings'
};

function updateTitlebarPage(pageTitle) {
    const pageTextEl = document.getElementById('custom-titlebar-page-text');
    if (pageTextEl) {
        pageTextEl.style.opacity = '0';
        pageTextEl.style.transform = 'translateY(-2px)';
        setTimeout(() => {
            pageTextEl.textContent = pageTitle;
            pageTextEl.style.opacity = '0.85';
            pageTextEl.style.transform = 'translateY(0)';
        }, 120);
    }
    try {
        document.title = pageTitle ? `${pageTitle} - Baladio` : 'Baladio';
    } catch {}
}

// Navigation 
function switchView(viewName) {
    Object.values(views).forEach(v => { if (v) v.classList.add('hidden'); });
    if (views[viewName]) views[viewName].classList.remove('hidden');
    // keep nav active state in sync for top-level views
    if (['home','explore','library'].includes(viewName)) {
        document.querySelectorAll('.nav-link').forEach(l =>
            l.classList.toggle('active', l.dataset.view === viewName));
    }
    const btnNotif = document.getElementById('btn-notifications');
    if (btnNotif) {
        btnNotif.classList.toggle('active', viewName === 'notifications');
    }
    const btnAppSet = document.getElementById('btn-app-settings');
    if (btnAppSet) {
        btnAppSet.classList.toggle('active', viewName === 'appSettings');
    }
    // Show/hide the top-bar Back button only on the playlist view
    const btnBack = document.getElementById('btn-back-home');
    if (btnBack) {
        btnBack.classList.toggle('hidden', viewName !== 'playlist');
    }
    // Update centered titlebar page indicator
    if (viewTitles[viewName]) {
        updateTitlebarPage(viewTitles[viewName]);
    }
    // Always re-render home when navigating to it so analytics are fresh
    if (viewName === 'home') {
        renderHome();
    }
}

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        switchView(e.currentTarget.dataset.view);
    });
});

document.getElementById('btn-back-home').addEventListener('click', () => switchView('library'));
document.getElementById('btn-settings-back').addEventListener('click', () => {
    if (currentEditingSong) {
        const titleVal = document.getElementById('settings-title').value;
        const artistVal = document.getElementById('settings-artist').value;
        const cbRename = document.getElementById('cb-rename-file');
        const fileInput = document.getElementById('settings-cover-upload');
        
        let hasUnsaved = false;
        if (titleVal !== currentEditingSong.title) hasUnsaved = true;
        if (artistVal !== currentEditingSong.artist) hasUnsaved = true;
        if (cbRename && cbRename.checked) hasUnsaved = true;
        if (fileInput && fileInput.files.length > 0) hasUnsaved = true;
        if (songCoverRemoved) hasUnsaved = true;
        
        if (hasUnsaved) {
            const modal = document.getElementById('unsaved-modal');
            const btnCancel = document.getElementById('btn-unsaved-cancel');
            const btnDiscard = document.getElementById('btn-unsaved-discard');
            
            const cleanup = () => {
                btnCancel.removeEventListener('click', onCancel);
                btnDiscard.removeEventListener('click', onDiscard);
            };
            
            const onCancel = () => {
                modal.classList.add('hidden');
                cleanup();
            };
            
            const onDiscard = () => {
                modal.classList.add('hidden');
                cleanup();
                switchView(settingsCallerView || 'explore');
            };
            
            btnCancel.addEventListener('click', onCancel);
            btnDiscard.addEventListener('click', onDiscard);
            modal.classList.remove('hidden');
            return;
        }
    }
    switchView(settingsCallerView || 'explore');
});

//  Mosaic helper 
function buildMosaic(plSongs) {
    if (plSongs.length >= 4) {
        return `<div class="mosaic">
            <img src="${getCoverUrl(plSongs[0])}" onerror="this.src='/api/cover/default'">
            <img src="${getCoverUrl(plSongs[1])}" onerror="this.src='/api/cover/default'">
            <img src="${getCoverUrl(plSongs[2])}" onerror="this.src='/api/cover/default'">
            <img src="${getCoverUrl(plSongs[3])}" onerror="this.src='/api/cover/default'">
        </div>`;
    } else if (plSongs.length > 0) {
        return `<img src="${getCoverUrl(plSongs[0])}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='/api/cover/default'">`;
    }
    return `<div class="mosaic-default">${Icons.music}</div>`;
}

// --- Explore view 
function renderExploreSongs() {
    const container = document.getElementById('explore-songs');
    if (!container) return;
    
    if (allSongs.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 20px; text-align: center; color: var(--text-secondary); height: 100%;">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 24px; opacity: 0.5;">
                    <path d="M9 18V5l12-2v13"></path>
                    <circle cx="6" cy="18" r="3"></circle>
                    <circle cx="18" cy="16" r="3"></circle>
                </svg>
                <h3 style="color: var(--text-primary); margin-bottom: 12px; font-weight: 600; font-size: 1.2rem;">Your library is empty</h3>
                <p style="max-width: 440px; line-height: 1.6; font-size: 0.95rem; margin-bottom: 20px;">
                    Download music via the <strong>Discovery</strong> section, or place your audio files into your songs folder and refresh.
                </p>
                <div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;">
                    <button class="btn-glass" id="btn-explore-empty-open-folder" style="display: inline-flex; align-items: center; gap: 7px; padding: 8px 18px; border-radius: 999px; cursor: pointer; font-size: 0.88rem;">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                        Open Songs Folder
                    </button>
                    <button class="btn-primary" id="btn-explore-empty-discovery" style="display: inline-flex; align-items: center; gap: 7px; padding: 8px 18px; border-radius: 999px; cursor: pointer; font-size: 0.88rem;">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
                        Discover Music
                    </button>
                </div>
            </div>
        `;
        const btnOpenFolder = document.getElementById('btn-explore-empty-open-folder');
        if (btnOpenFolder) {
            btnOpenFolder.addEventListener('click', () => {
                if (window.electronAPI && window.electronAPI.openSongsFolder) {
                    window.electronAPI.openSongsFolder();
                } else {
                    showToast('Place audio files in your Baladio music folder and refresh', 'FromBottom', 'accent');
                }
            });
        }
        const btnDisc = document.getElementById('btn-explore-empty-discovery');
        if (btnDisc) {
            btnDisc.addEventListener('click', () => {
                if (typeof openDiscovery === 'function') openDiscovery('download');
                else document.getElementById('btn-discovery')?.click();
            });
        }
        const badge = document.getElementById('explore-count');
        if (badge) badge.textContent = '';
        return;
    }
    
    container.innerHTML = '';
    const sorted = [...allSongs].sort((a, b) =>
        (a.title || '').trim().localeCompare((b.title || '').trim(), undefined, { sensitivity: 'base' })
    );
    sorted.forEach((song, index) => {
        container.appendChild(buildSongCard(song, index, sorted));
    });
    // Update count badge
    const badge = document.getElementById('explore-count');
    if (badge) badge.textContent = allSongs.length ? `${allSongs.length} songs` : '';
}


// Library view card grid with pointer-based drag & rearrange 
let libraryEditMode      = false;
let libraryOrderSnapshot = []; // playlist id order saved when edit mode opens
let dragSourceId         = null;
let lastDragOverId       = null;

function renderLibraryPlaylists() {
    const container = document.getElementById('library-playlists');
    if (!container) return;
    container.innerHTML = '';
    if (playlists.length === 0) {
        container.innerHTML = '<p style="color:var(--text-secondary);">No playlists yet.</p>';
        return;
    }
    playlists.forEach((pl, i) => {
        const plSongs = pl.songs.map(id => allSongs.find(s => s.id === id)).filter(Boolean);
        const card = document.createElement('div');
        card.className = 'playlist-card library-card';
        card.dataset.id = pl.id;
        card.innerHTML = `
            ${getPlaylistCoverHtml(pl, plSongs)}
            <div class="playlist-card-actions">
                <button class="playlist-card-action-btn lib-rename" data-id="${pl.id}" title="Rename">${Icons.edit}</button>
                <button class="playlist-card-action-btn lib-delete btn-danger" data-id="${pl.id}" title="Delete">${Icons.trash}</button>
            </div>
            <div class="overlay"><h4>${toTitleCase(pl.name)}</h4><p>${plSongs.length} song${plSongs.length !== 1 ? 's' : ''}</p></div>`;

        // Prevent the action buttons from triggering a drag or the open-playlist click
        const actions = card.querySelector('.playlist-card-actions');
        actions.addEventListener('mousedown', e => e.stopPropagation());
        actions.addEventListener('click', e => e.stopPropagation());

        card.querySelector('.lib-rename').addEventListener('click', e => {
            e.stopPropagation();
            openRenameModal(pl.id);
        });
        card.querySelector('.lib-delete').addEventListener('click', e => {
            e.stopPropagation();
            openDeleteModal(pl.id);
        });

        if (libraryEditMode) {
            // Show action buttons always in edit mode
            actions.style.opacity = '1';

            card.addEventListener('pointerdown', e => {
                // Don't start drag on action buttons
                if (e.target.closest('.playlist-card-actions')) return;

                e.preventDefault();
                card.setPointerCapture(e.pointerId);

                const rect = card.getBoundingClientRect();
                const offsetX = e.clientX - rect.left;
                const offsetY = e.clientY - rect.top;

                // Create ghost
                const ghost = card.cloneNode(true);
                ghost.className = 'library-drag-ghost';
                ghost.style.width  = rect.width + 'px';
                ghost.style.height = rect.height + 'px';
                ghost.style.left   = (e.clientX - offsetX) + 'px';
                ghost.style.top    = (e.clientY - offsetY) + 'px';
                document.body.appendChild(ghost);

                // Make original a placeholder
                card.classList.add('is-placeholder');

                dragSourceId   = pl.id;
                lastDragOverId = pl.id;

                function onPointerMove(ev) {
                    ghost.style.left = (ev.clientX - offsetX) + 'px';
                    ghost.style.top  = (ev.clientY - offsetY) + 'px';

                    // Hit-test other cards
                    const els = container.querySelectorAll('.playlist-card:not(.is-placeholder)');
                    for (const el of els) {
                        const r = el.getBoundingClientRect();
                        if (ev.clientX >= r.left && ev.clientX <= r.right &&
                            ev.clientY >= r.top  && ev.clientY <= r.bottom) {
                            const targetId = el.dataset.id;
                            if (targetId !== dragSourceId && targetId !== lastDragOverId) {
                                lastDragOverId = targetId;
                                reorderPlaylists(dragSourceId, targetId);
                            }
                            break;
                        }
                    }
                }

                function onPointerUp() {
                    document.removeEventListener('pointermove', onPointerMove);
                    document.removeEventListener('pointerup', onPointerUp);
                    ghost.remove();
                    // Remove placeholder from the source card (re-find it since re-renders may have occurred)
                    container.querySelectorAll('.playlist-card').forEach(el => {
                        el.classList.remove('is-placeholder');
                    });
                    dragSourceId   = null;
                    lastDragOverId = null;
                    persistPlaylistOrder();
                }

                document.addEventListener('pointermove', onPointerMove);
                document.addEventListener('pointerup', onPointerUp);
            });
        } else {
            card.addEventListener('click', () => openPlaylist(pl.id));
        }
        container.appendChild(card);
    });
}

// Moves the dragged playlist next to the target, re-renders, then plays a FLIP
// animation so the other cards visibly "slide" out of the way â€” Android-style.
function reorderPlaylists(sourceId, targetId) {
    const container = document.getElementById('library-playlists');
    const firstRects = new Map();
    container.querySelectorAll('.playlist-card').forEach(el => {
        firstRects.set(el.dataset.id, el.getBoundingClientRect());
    });

    const fromIndex = playlists.findIndex(p => p.id === sourceId);
    const toIndex   = playlists.findIndex(p => p.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const [moved] = playlists.splice(fromIndex, 1);
    playlists.splice(toIndex, 0, moved);

    const sourceCard = container.querySelector(`.playlist-card[data-id="${sourceId}"]`);
    const targetCard = container.querySelector(`.playlist-card[data-id="${targetId}"]`);
    
    if (sourceCard && targetCard) {
        if (fromIndex < toIndex) {
            targetCard.after(sourceCard);
        } else {
            targetCard.before(sourceCard);
        }
    }

    container.querySelectorAll('.playlist-card').forEach(el => {
        // Skip the placeholder (the dragged card)
        if (el.dataset.id === dragSourceId) { el.classList.add('is-placeholder'); return; }
        const first = firstRects.get(el.dataset.id);
        if (!first) return;
        const last = el.getBoundingClientRect();
        const dx = first.left - last.left;
        const dy = first.top - last.top;
        if (dx || dy) {
            el.style.transition = 'none';
            el.style.transform = `translate(${dx}px, ${dy}px)`;
            requestAnimationFrame(() => {
                el.style.transition = 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)';
                el.style.transform = '';
            });
        }
    });
}

async function persistPlaylistOrder() {
    try {
        await fetch('/api/playlists/reorder', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order: playlists.map(p => p.id) })
        });
    } catch (e) {
        console.error('Failed to save playlist order:', e);
    }
}

function setLibraryEditMode(on) {
    libraryEditMode = on;
    const cancelBtn = document.getElementById('btn-library-cancel');
    document.getElementById('library-edit-label').textContent = on ? 'Done' : 'Edit Arrangement';
    document.getElementById('library-edit-icon').innerHTML    = on ? Icons.check : Icons.edit;
    document.getElementById('btn-library-edit').classList.toggle('active', on);
    if (cancelBtn) cancelBtn.classList.toggle('hidden', !on);
    renderLibraryPlaylists();
}

document.getElementById('btn-library-edit').addEventListener('click', () => {
    if (!libraryEditMode) {
        // Entering edit mode â€” snapshot current order
        libraryOrderSnapshot = playlists.map(p => p.id);
    } else {
        // Confirming â€” persist the new order
        persistPlaylistOrder();
    }
    setLibraryEditMode(!libraryEditMode);
});

document.getElementById('btn-library-cancel').addEventListener('click', () => {
    // Restore original order without saving
    const byId = new Map(playlists.map(p => [p.id, p]));
    playlists = libraryOrderSnapshot.map(id => byId.get(id)).filter(Boolean);
    setLibraryEditMode(false);
});

// --- Song Card builder --------------------------------------------------------
function buildSongCard(song, index, list) {
    const card = document.createElement('div');
    card.className = 'song-card';
    card.dataset.songId = song.id;
    if (currentQueue[currentQueueIndex]?.id === song.id) card.classList.add('playing');
    card.innerHTML = `
        <div class="song-card-img-wrapper">
            <img src="${getCoverUrl(song)}" alt="Cover" loading="lazy" onerror="this.src='/api/cover/default'">
            <div class="play-overlay"><span class="icon">${Icons.playCircle}</span></div>
        </div>
        <div class="song-card-info">
            <span class="song-card-title">${toTitleCase(song.title)}</span>
            <span class="song-card-artist">${toTitleCase(song.artist)}</span>
        </div>
        <div class="song-card-actions">
            <div class="add-to-queue-icon" title="Add to Queue">${Icons.queueAdd}</div>
            <div class="settings-icon" title="Edit">${Icons.settings}</div>
            <div class="add-to-playlist-icon" title="Add to Playlist">${Icons.plus}</div>
        </div>`;
    card.addEventListener('click', e => {
        if (e.target.closest('.settings-icon')) openSettings(song);
        else if (e.target.closest('.add-to-playlist-icon')) openAddToPlaylistModal(song);
        else if (e.target.closest('.add-to-queue-icon')) addToQueue(song, e.target.closest('.add-to-queue-icon'));
        else playSongFromList(list, index, 'Explore');
    });
    return card;
}

// --- Sidebar ------------------------------------------------------------------
function renderSidebarPlaylists() {
    return;
}

// --- Playlist view ----------------------------/* == Playlist Reorder state == */
let _reorderMode = false;
let _dragSrc = null;   // row element being dragged

function _buildDragHandle() {
    const h = document.createElement('div');
    h.className = 'ps-drag-handle';
    h.title = 'Drag to reorder';
    h.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="18" x2="16" y2="18"/></svg>`;
    return h;
}

/* Ghost element that visually follows the cursor */
function _createGhost(row) {
    const existing = document.getElementById('ps-drag-ghost');
    if (existing) existing.remove();
    const ghost = row.cloneNode(true);
    ghost.id = 'ps-drag-ghost';
    // Match exact width/height of the source row
    const rect = row.getBoundingClientRect();
    ghost.style.width  = rect.width  + 'px';
    ghost.style.height = rect.height + 'px';
    ghost.style.left   = rect.left   + 'px';
    ghost.style.top    = rect.top    + 'px';
    // Remove interactive elements from ghost
    ghost.querySelectorAll('button').forEach(b => b.remove());
    document.body.appendChild(ghost);
    return ghost;
}

function _clearDragClasses() {
    document.querySelectorAll('.playlist-song-row').forEach(r => {
        r.classList.remove('dragging', 'drag-over-top', 'drag-over-bottom');
    });
}

function _enableReorderDrag(container, playlistId) {
    let ghost = null;
    let offsetX = 0, offsetY = 0;

    container.querySelectorAll('.ps-drag-handle').forEach(handle => {
        handle.addEventListener('pointerdown', e => {
            if (!_reorderMode) return;
            e.preventDefault();
            handle.setPointerCapture(e.pointerId);

            const row = handle.closest('.playlist-song-row');
            _dragSrc = row;
            row.classList.add('dragging');

            const rect = row.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;

            ghost = _createGhost(row);

            handle.addEventListener('pointermove', onMove);
            handle.addEventListener('pointerup',   onUp, { once: true });
        });
    });

    function onMove(e) {
        if (!ghost) return;
        ghost.style.left = (e.clientX - offsetX) + 'px';
        ghost.style.top  = (e.clientY - offsetY) + 'px';

        // Find row under ghost centre
        ghost.style.display = 'none';
        const el = document.elementFromPoint(e.clientX, e.clientY - offsetY + 20);
        ghost.style.display = '';
        const target = el && el.closest('.playlist-song-row');

        document.querySelectorAll('.playlist-song-row').forEach(r => {
            r.classList.remove('drag-over-top', 'drag-over-bottom');
        });

        if (target && target !== _dragSrc) {
            const rect = target.getBoundingClientRect();
            const mid  = rect.top + rect.height / 2;
            if (e.clientY < mid) {
                target.classList.add('drag-over-top');
            } else {
                target.classList.add('drag-over-bottom');
            }
        }
    }

    async function onUp(e) {
        if (ghost) { ghost.remove(); ghost = null; }

        // Find where we dropped
        const overTop    = container.querySelector('.drag-over-top');
        const overBottom = container.querySelector('.drag-over-bottom');
        _clearDragClasses();

        if (!_dragSrc) return;

        const rows = [...container.querySelectorAll('.playlist-song-row')];

        if (overTop && overTop !== _dragSrc) {
            overTop.parentNode.insertBefore(_dragSrc, overTop);
        } else if (overBottom && overBottom !== _dragSrc) {
            overBottom.parentNode.insertBefore(_dragSrc, overBottom.nextSibling);
        } else {
            _dragSrc = null;
            return; // dropped in same spot – nothing to do
        }
        _dragSrc = null;

        // Persist new order
        const newOrder = [...container.querySelectorAll('.playlist-song-row')]
            .map(r => r.dataset.songId);
        await fetch(`/api/playlists/${playlistId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ songs: newOrder })
        });
        await loadPlaylists();
        // Re-render plSongs index so click-to-play stays in sync
        // (openPlaylist would reset reorder mode; keep it on)
        const pl = playlists.find(p => p.id === playlistId);
        if (pl) {
            const plSongs = pl.songs.map(id => allSongs.find(s => s.id === id)).filter(Boolean);
            
            if (currentPlayingPlaylistId === playlistId || currentPlayingContext === `Playlist: ${toTitleCase(pl.name)}` || currentPlayingContext === `playlist-${playlistId}`) {
                currentPlayingPlaylistId = playlistId;
                currentPlayingContext = `Playlist: ${toTitleCase(pl.name)}`;
                const currentPlayingSong = currentQueue[currentQueueIndex];
                currentQueue = plSongs;
                const newIdx = currentQueue.findIndex(s => s.id === (currentPlayingSong && currentPlayingSong.id));
                if (newIdx !== -1) currentQueueIndex = newIdx;
                if (typeof buildQueue === 'function') buildQueue();
            }

            container.querySelectorAll('.playlist-song-row').forEach((row, idx) => {
                row.onclick = null;
                row.addEventListener('click', ev => {
                    if (!_reorderMode) {
                        currentPlayingPlaylistId = playlistId;
                        playSongFromList(plSongs, idx, `Playlist: ${toTitleCase(pl.name)}`);
                    }
                });
            });
        }
        showToast('Order saved', 'FromBottom', 'green');
    }
}

function openPlaylist(id) {
    const pl = playlists.find(p => p.id === id);
    if (!pl) return;
    currentPlaylistId = id;
    _reorderMode = false;   // reset on every open

    document.getElementById('playlist-title').textContent = toTitleCase(pl.name);
    const plSongs = pl.songs.map(id => allSongs.find(s => s.id === id)).filter(Boolean);
    const totalDur = plSongs.reduce((acc, s) => acc + (s.duration || 0), 0);
    document.getElementById('playlist-duration').textContent =
        `${Math.round(totalDur / 60)} min· ${plSongs.length} song${plSongs.length !== 1 ? 's' : ''}`;

    // Cover – uses custom cover if set, falls back to mosaic
    const mosaicEl = document.getElementById('playlist-cover-mosaic');
    if (mosaicEl) mosaicEl.innerHTML = getPlaylistCoverHtml(pl, plSongs);

    // Action buttons
    document.getElementById('btn-playlist-add-songs').onclick = () => openBrowseSongsModal(id);
    document.getElementById('btn-playlist-rename').onclick   = () => openRenameModal(id);
    document.getElementById('btn-playlist-delete').onclick   = () => openDeleteModal(id);
    document.getElementById('btn-playlist-cover').onclick    = () => openCoverModal(id);

    // Reorder button
    const btnReorder = document.getElementById('btn-playlist-reorder');
    btnReorder.classList.remove('active');
    btnReorder.onclick = () => {
        _reorderMode = !_reorderMode;
        btnReorder.classList.toggle('active', _reorderMode);
        container.classList.toggle('reorder-mode', _reorderMode);
        showToast(_reorderMode ? 'Drag songs to reorder' : 'Reorder mode off', 'FromBottom', _reorderMode ? 'accent' : 'gray');
    };

    // Song list
    const container = document.getElementById('playlist-songs');
    container.innerHTML = '';
    container.classList.remove('reorder-mode');

    if (plSongs.length === 0) {
        container.innerHTML = `<p style="color:var(--text-secondary);padding:1rem 0;">This playlist is empty. Go to Explore to add songs!</p>`;
    } else {
        plSongs.forEach((song, index) => {
            const row = document.createElement('div');
            row.className = 'playlist-song-row';
            row.dataset.songId = song.id;
            if (currentQueue[currentQueueIndex]?.id === song.id) row.classList.add('playing');
            row.innerHTML = `
                <img src="${getCoverUrl(song)}" onerror="this.src='/api/cover/default'">
                <span class="ps-title">${toTitleCase(song.title)}</span>
                <span class="ps-artist">${toTitleCase(song.artist)}</span>
                <span class="ps-duration">${formatTime(song.duration)}</span>
                <button class="ps-queue" title="Add to Queue">${Icons.queueAdd}</button>
                <button class="ps-settings" title="Settings">${Icons.settings}</button>
                <button class="ps-remove" title="Remove">${Icons.remove}</button>`;
            row.prepend(_buildDragHandle());
            row.addEventListener('click', e => {
                if (_reorderMode) return;
                if (e.target.closest('.ps-remove')) removeFromPlaylist(pl.id, song.id);
                else if (e.target.closest('.ps-settings')) openSettings(song, 'playlist');
                else if (e.target.closest('.ps-queue')) addToQueue(song, e.target.closest('.ps-queue'));
                else {
                    currentPlayingPlaylistId = pl.id;
                    playSongFromList(plSongs, index, `Playlist: ${toTitleCase(pl.name)}`);
                }
            });
            container.appendChild(row);
        });

        _enableReorderDrag(container, id);
    }
    switchView('playlist');
}

async function removeFromPlaylist(playlistId, songId) {
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) return;
    const newSongs = pl.songs.filter(s => s !== songId);
    await fetch(`/api/playlists/${playlistId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songs: newSongs })
    });
    await loadPlaylists();
    openPlaylist(playlistId);
}

// Rename Modal 
function openRenameModal(id) {
    const pl = playlists.find(p => p.id === id);
    if (!pl) return;
    const input = document.getElementById('rename-playlist-input');
    const err   = document.getElementById('rename-playlist-error');
    input.value = pl.name;
    err.classList.add('hidden');
    document.getElementById('rename-modal').classList.remove('hidden');
    input.focus(); input.select();

    document.getElementById('btn-rename-confirm').onclick = async () => {
        const newName = input.value.trim();
        if (!newName) return;
        if (isNameTaken(newName, id)) { err.classList.remove('hidden'); return; }
        err.classList.add('hidden');
        await fetch(`/api/playlists/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName })
        });
        document.getElementById('rename-modal').classList.add('hidden');
        await loadPlaylists();
        // refresh title if we're currently viewing this playlist
        if (currentPlaylistId === id) document.getElementById('playlist-title').textContent = toTitleCase(newName);
    };
}
document.getElementById('btn-rename-cancel').addEventListener('click', () =>
    document.getElementById('rename-modal').classList.add('hidden'));
document.getElementById('rename-playlist-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btn-rename-confirm').click();
    if (e.key === 'Escape') document.getElementById('rename-modal').classList.add('hidden');
});

// Delete Modal 
function openDeleteModal(id) {
    const pl = playlists.find(p => p.id === id);
    if (!pl) return;
    document.getElementById('delete-modal-msg').textContent =
        `"${toTitleCase(pl.name)}" will be permanently deleted. This cannot be undone.`;
    document.getElementById('delete-modal').classList.remove('hidden');

    document.getElementById('btn-delete-confirm').onclick = async () => {
        await fetch(`/api/playlists/${id}`, { method: 'DELETE' });
        document.getElementById('delete-modal').classList.add('hidden');
        if (currentPlayingPlaylistId === id) {
            currentPlayingPlaylistId = null;
        }
        await loadPlaylists();
        if (currentPlaylistId === id) switchView('library');
    };
}
document.getElementById('btn-delete-cancel').addEventListener('click', () =>
    document.getElementById('delete-modal').classList.add('hidden'));

// Cover Modal
function openCoverModal(id) {
    const pl = playlists.find(p => p.id === id);
    if (!pl) return;

    const img        = document.getElementById('cover-modal-img');
    const defaultEl  = document.getElementById('cover-modal-default');
    const removeBtn  = document.getElementById('btn-cover-remove');
    const uploadInput = document.getElementById('playlist-cover-upload-modal');
    const modal      = document.getElementById('cover-modal');

    let newCoverFile = null;
    let shouldRemove = false;

    // Show current cover or default
    if (pl.hasCover) {
        img.src = `/api/playlist-cover/${id}?t=${Date.now()}`;
        img.style.display = '';
        defaultEl.style.display = 'none';
        removeBtn.style.display = '';
    } else {
        img.style.display = 'none';
        defaultEl.style.display = '';
        removeBtn.style.display = 'none';
    }
    uploadInput.value = '';

    modal.classList.remove('hidden');

    // Upload handler
    uploadInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        uploadInput.value = '';
        const cropped = await window.openImageCropper({ file, title: 'Crop Playlist Cover' });
        if (!cropped) return;
        newCoverFile = cropped.file;
        shouldRemove = false;
        img.src = cropped.dataUrl;
        img.style.display = '';
        defaultEl.style.display = 'none';
        removeBtn.style.display = '';
    };

    // Remove cover handler
    removeBtn.onclick = () => {
        shouldRemove = true;
        newCoverFile = null;
        img.style.display = 'none';
        defaultEl.style.display = '';
        removeBtn.style.display = 'none';
    };

    // Cleanup and close
    const closeAndCleanup = () => {
        modal.classList.add('hidden');
        document.getElementById('btn-save-cover-modal').onclick = null;
        document.getElementById('btn-cancel-cover-modal').onclick = null;
    };

    document.getElementById('btn-cancel-cover-modal').onclick = closeAndCleanup;

    // Save handler
    document.getElementById('btn-save-cover-modal').onclick = async () => {
        if (shouldRemove) {
            await fetch(`/api/playlist-cover/${id}`, { method: 'DELETE' });
        } else if (newCoverFile) {
            const formData = new FormData();
            formData.append('cover', newCoverFile);
            await fetch(`/api/playlist-cover/${id}`, { method: 'POST', body: formData });
        }
        await loadPlaylists();
        if (currentPlaylistId === id) {
            const pl2 = playlists.find(p => p.id === id);
            const plSongs2 = pl2 ? pl2.songs.map(id => allSongs.find(s => s.id === id)).filter(Boolean) : [];
            const mosaicEl = document.getElementById('playlist-cover-mosaic');
            if (mosaicEl) {
                if (pl2 && pl2.hasCover) {
                    mosaicEl.innerHTML = getPlaylistCoverHtml(pl2, []);
                } else {
                    mosaicEl.innerHTML = buildMosaic(plSongs2);
                }
            }
        }
        closeAndCleanup();
    };
}
document.getElementById('btn-cover-modal-close').addEventListener('click', () =>
    document.getElementById('cover-modal').classList.add('hidden'));

// Settings / Edit Metadata
let currentEditingSong = null;
let songCoverRemoved = false;
let modalCoverAction = null; // null, 'upload', 'remove'

// These direct event listeners are no longer used since the buttons were moved to the modal.
// Their logic is now handled by the handleModalCover* functions and the main Save button.

let settingsCallerView = 'explore';

function openSettings(song, callerView = 'explore') {
    currentEditingSong = song;
    settingsCallerView = callerView;
    songCoverRemoved = false;
    document.getElementById('settings-cover').src = getCoverUrl(song);
    document.getElementById('settings-title').value = song.title;
    document.getElementById('settings-artist').value = song.artist;
    document.getElementById('settings-cover-upload').value = '';
    document.getElementById('btn-remove-song-cover').style.display = song.hasAnyCover ? '' : 'none';
    switchView('settings');
}

// Direct change listener replaced by handleModalCoverUpload


document.getElementById('btn-save-settings').addEventListener('click', async () => {
    if (!currentEditingSong) return;
    const btn = document.getElementById('btn-save-settings');
    const originalText = btn.textContent;
    btn.textContent = 'Saving...';
    btn.disabled = true;

    const newTitle  = document.getElementById('settings-title').value;
    const newArtist = document.getElementById('settings-artist').value;
    const fileInput = document.getElementById('settings-cover-upload');
    const cbRename  = document.getElementById('cb-rename-file');
    const songId = currentEditingSong.id;

    // 1. Save metadata overrides
    await fetch('/api/save-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: songId, newTitle, newArtist })
    });

    // 2. Remove existing cover if dustbin clicked
    if (songCoverRemoved) {
        await fetch(`/api/cover/${encodeURIComponent(songId)}`, { method: 'DELETE' });
        coverBustMap[songId] = Date.now();
    }

    // 3. Revert iTunes cover if revert was selected in the cover modal
    const actionTaken = modalCoverAction;
    if (actionTaken === 'revert') {
        await fetch(`/api/itunes-cover/${encodeURIComponent(songId)}`, { method: 'DELETE' });
        coverBustMap[songId] = Date.now();
        currentEditingSong.coverSource = null;
        currentEditingSong.hasItunesCover = false;
        currentEditingSong.coverReverted = true;
    }
    
    // 4. Upload custom cover if one was selected
    if (fileInput.files.length > 0 && !songCoverRemoved) {
        const formData = new FormData();
        formData.append('id', songId);
        formData.append('cover', fileInput.files[0]);
        await fetch('/api/upload-cover', { method: 'POST', body: formData });
        coverBustMap[songId] = Date.now();
    }

    // 3. Rename file on disk if checkbox is checked
    if (cbRename && cbRename.checked) {
        btn.textContent = 'Renaming...';
        try {
            const renameRes = await fetch('/api/rename-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: songId })
            });
            const renameData = await renameRes.json();
            if (renameData.success && !renameData.unchanged) {
                // UUID stays the same; filename updated in metadata on server
                // No coverBustMap migration needed - cover is keyed by UUID
            }
        } catch(e) {
            console.error('Rename failed:', e);
        }
    }

    // 4. Refresh library + playlists
    const res = await fetch('/api/library');
    allSongs = await res.json();
    await loadPlaylists();
    renderExploreSongs();
    renderRecentlyPlayed(); // refresh recent cards with updated metadata

    // Re-render current playlist if user navigated to settings from playlist view
    if (settingsCallerView === 'playlist' && currentPlaylistId) {
        openPlaylist(currentPlaylistId);
    }

    // 5. Update player UI and queue if this song is in currentQueue
    currentQueue.forEach((s, idx) => {
        if (s.id === songId) {
            const updated = allSongs.find(u => u.id === songId);
            if (updated) currentQueue[idx] = updated;
        }
    });
    const playingSong = currentQueue[currentQueueIndex];
    if (playingSong && playingSong.id === currentEditingSong.id) {
        const updated = allSongs.find(s => s.id === songId);
        if (updated) {
            currentQueue[currentQueueIndex] = updated;
            updatePlayerUI(updated);
        }
    }

    // Reset UI state
    btn.textContent = originalText;
    btn.disabled = false;
    if (cbRename) cbRename.checked = false;
    songCoverRemoved = false;

    if (actionTaken === 'revert') {
        showToast('iTunes cover reverted - auto-fetch blocked for this song', 'FromBottom', 'green', 3000);
    } else if (actionTaken === 'remove' || songCoverRemoved) {
        showToast('Cover removed', 'FromBottom', 'green', 3000);
    } else {
        showToast('Metadata saved!', 'FromBottom', 'green', 3000);
    }
    modalCoverAction = null;
    switchView(settingsCallerView || 'explore');
});


// --- Search -------------------------------------------------------------------
const searchInput   = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

let searchSelectedIndex = -1;

function updateSearchSelection(idx) {
    if (!searchResults) return;
    const items = searchResults.querySelectorAll('.search-result-item');
    if (!items.length) {
        searchSelectedIndex = -1;
        return;
    }
    searchSelectedIndex = Math.max(-1, Math.min(idx, items.length - 1));
    items.forEach((item, i) => {
        if (i === searchSelectedIndex) {
            item.classList.add('selected');
            item.scrollIntoView({ block: 'nearest' });
        } else {
            item.classList.remove('selected');
        }
    });
}

function performSearch(query) {
    if (!searchInput || !searchResults) return;
    const q = (query !== undefined ? query : searchInput.value).toLowerCase().trim();
    if (!q) {
        searchResults.classList.add('hidden');
        searchResults.innerHTML = '';
        searchSelectedIndex = -1;
        return;
    }
    const matches = allSongs.filter(s =>
        s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q));
    searchResults.innerHTML = '';
    searchSelectedIndex = -1;
    if (matches.length > 0) {
        matches.slice(0, 10).forEach((song, idx) => {
            const div = document.createElement('div');
            div.className = 'search-result-item';
            div.dataset.index = idx;
            const tags = getSongPlaylistTags(song.id);
            const tagsHtml = tags.length > 0
                ? `<div class="song-tags">${tags.map(t => `<em class="song-tag">${t}</em>`).join('')}</div>`
                : '';
            div.innerHTML = `
                <img src="${getCoverUrl(song)}" onerror="this.src='/api/cover/default'">
                <div style="flex:1;min-width:0">
                    <div style="font-weight:600;font-size:.9rem">${toTitleCase(song.title)}</div>
                    <div style="font-size:.75rem;color:var(--text-secondary)">${toTitleCase(song.artist)}</div>
                    ${tagsHtml}
                </div>
                <span class="search-song-duration">${formatTime(song.duration)}</span>
                <button class="search-queue-btn" title="Add to Queue">${Icons.queueAdd}</button>
                <button class="search-settings-btn" title="Edit">${Icons.settings}</button>
                <button class="search-add-btn" title="Add to Playlist">${Icons.plus}</button>`;

            div.addEventListener('mouseenter', () => {
                updateSearchSelection(idx);
            });

            div.addEventListener('click', (e) => {
                if (e.target.closest('.search-settings-btn')) {
                    e.stopPropagation();
                    openSettings(song);
                    searchResults.classList.add('hidden');
                    searchInput.value = '';
                } else if (e.target.closest('.search-add-btn')) {
                    e.stopPropagation();
                    openAddToPlaylistModal(song);
                    searchResults.classList.add('hidden');
                    searchInput.value = '';
                } else if (e.target.closest('.search-queue-btn')) {
                    e.stopPropagation();
                    addToQueue(song, e.target.closest('.search-queue-btn'));
                } else {
                    // Play the selected song without creating a new queue from the search results
                    const existingIdx = currentQueue.findIndex(s => s.id === song.id);
                    if (existingIdx !== -1) {
                        currentQueueIndex = existingIdx;
                    } else if (currentQueue.length > 0) {
                        currentQueue.splice(currentQueueIndex + 1, 0, song);
                        currentQueueIndex++;
                    } else {
                        const libIdx = allSongs.findIndex(s => s.id === song.id);
                        if (libIdx !== -1) {
                            currentQueue = [...allSongs];
                            currentQueueIndex = libIdx;
                            currentPlayingContext = 'Library';
                        } else {
                            currentQueue = [song];
                            currentQueueIndex = 0;
                        }
                    }
                    loadAndPlaySong(song);
                    updateQueueUI();
                    searchResults.classList.add('hidden');
                    searchInput.value = '';
                }
            });
            searchResults.appendChild(div);
        });
        searchResults.classList.remove('hidden');
    } else {
        searchResults.classList.add('hidden');
    }
}

if (searchInput) {
    searchInput.addEventListener('input', () => performSearch());
    searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim()) performSearch();
    });
    searchInput.addEventListener('click', () => {
        if (searchInput.value.trim() && searchResults.classList.contains('hidden')) {
            performSearch();
        }
    });
    searchInput.addEventListener('keydown', e => {
        const isResultsVisible = searchResults && !searchResults.classList.contains('hidden');
        const items = searchResults ? searchResults.querySelectorAll('.search-result-item') : [];

        if (e.key === 'ArrowDown') {
            if (!isResultsVisible) {
                if (searchInput.value.trim()) performSearch();
                return;
            }
            if (items.length > 0) {
                e.preventDefault();
                const nextIdx = searchSelectedIndex + 1 >= items.length ? 0 : searchSelectedIndex + 1;
                updateSearchSelection(nextIdx);
            }
        } else if (e.key === 'ArrowUp') {
            if (isResultsVisible && items.length > 0) {
                e.preventDefault();
                const prevIdx = searchSelectedIndex <= 0 ? items.length - 1 : searchSelectedIndex - 1;
                updateSearchSelection(prevIdx);
            }
        } else if (e.key === 'Enter') {
            if (isResultsVisible && items.length > 0) {
                e.preventDefault();
                const targetIdx = searchSelectedIndex >= 0 ? searchSelectedIndex : 0;
                items[targetIdx]?.click();
            }
        } else if (e.key === 'Escape') {
            if (isResultsVisible) {
                e.preventDefault();
                e.stopPropagation();
                searchResults.classList.add('hidden');
                searchSelectedIndex = -1;
                searchInput.blur();
            }
        }
    });
}

document.addEventListener('click', e => {
    if (!e.target.closest('.search-container')) {
        searchResults.classList.add('hidden');
        searchSelectedIndex = -1;
    }
});

// --- Create Playlist Modal ----------------------------------------------------
const modalOverlay = document.getElementById('modal-overlay');
const createError  = document.getElementById('create-playlist-error');

document.getElementById('btn-new-playlist').addEventListener('click', () => {
    document.getElementById('new-playlist-name').value = '';
    createError.classList.add('hidden');
    // Reset cover preview
    createCoverFile = null;
    document.getElementById('create-cover-img').style.display = 'none';
    document.getElementById('create-cover-default').style.display = '';
    document.getElementById('btn-create-remove-cover').style.display = 'none';
    document.getElementById('create-cover-upload').value = '';
    modalOverlay.classList.remove('hidden');
    document.getElementById('new-playlist-name').focus();
});

document.getElementById('btn-cancel-playlist').addEventListener('click', () => {
    modalOverlay.classList.add('hidden');
    createCoverFile = null;
});

// Cover upload in create modal
document.getElementById('create-cover-upload').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    const cropped = await window.openImageCropper({ file, title: 'Crop Playlist Cover' });
    if (!cropped) return;
    createCoverFile = cropped.file;
    const img = document.getElementById('create-cover-img');
    img.src = cropped.dataUrl;
    img.style.display = '';
    document.getElementById('create-cover-default').style.display = 'none';
    document.getElementById('btn-create-remove-cover').style.display = '';
});

document.getElementById('btn-create-remove-cover').addEventListener('click', () => {
    createCoverFile = null;
    document.getElementById('create-cover-img').style.display = 'none';
    document.getElementById('create-cover-default').style.display = '';
    document.getElementById('btn-create-remove-cover').style.display = 'none';
    document.getElementById('create-cover-upload').value = '';
});

document.getElementById('btn-create-playlist').addEventListener('click', async () => {
    const name = document.getElementById('new-playlist-name').value.trim();
    if (!name) {
        createError.textContent = "You must provide a name for the playlist.";
        createError.classList.remove('hidden');
        return;
    }
    if (isNameTaken(name)) {
        createError.textContent = "A playlist with this name already exists.";
        createError.classList.remove('hidden');
        return;
    }
    createError.classList.add('hidden');

    const res  = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
    });
    const newPl = await res.json();

    // Upload cover if one was selected
    if (createCoverFile) {
        const formData = new FormData();
        formData.append('cover', createCoverFile);
        await fetch(`/api/playlist-cover/${newPl.id}`, { method: 'POST', body: formData });
    }

    createCoverFile = null;
    await loadPlaylists();
    modalOverlay.classList.add('hidden');
});

document.getElementById('new-playlist-name').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btn-create-playlist').click();
    if (e.key === 'Escape') document.getElementById('btn-cancel-playlist').click();
});

// Close modals on backdrop click
[modalOverlay,
 document.getElementById('rename-modal'),
 document.getElementById('delete-modal'),
 document.getElementById('cover-modal'),
 document.getElementById('add-to-playlist-modal'),
 document.getElementById('browse-songs-modal'),
 document.getElementById('unsaved-modal')
].forEach(el => {
    el.addEventListener('click', e => { if (e.target === el) el.classList.add('hidden'); });
});

// --- Add to Playlist Modal ----------------------------------------------------
function openAddToPlaylistModal(song) {
    // If user is actively viewing a playlist, just add it directly to that playlist
    if (!views.playlist.classList.contains('hidden') && currentPlaylistId) {
        const pl = playlists.find(p => p.id === currentPlaylistId);
        if (pl) {
            if (pl.songs.includes(song.id)) {
                showToast(`Already in "${toTitleCase(pl.name)}"`, 'FromBottom', 'gray');
            } else {
                addSongToPlaylist(currentPlaylistId, song.id).then(() => {
                    showToast(`Added to "${toTitleCase(pl.name)}"`, 'FromBottom', 'accent');
                });
            }
            return; // Skip the modal
        }
    }

    const modal = document.getElementById('add-to-playlist-modal');
    const list = document.getElementById('atp-playlist-list');
    const msg = document.getElementById('atp-msg');
    msg.classList.add('hidden');

    list.innerHTML = '';
    if (playlists.length === 0) {
        list.innerHTML = '<p style="color:var(--text-secondary);font-size:0.85rem;text-align:center;padding:16px 0;">No playlists yet. Create one first!</p>';
    } else {
        playlists.forEach(pl => {
            const alreadyIn = pl.songs.includes(song.id);
            const row = document.createElement('div');
            row.className = 'atp-row' + (alreadyIn ? ' atp-row-disabled' : '');
            const plSongs = pl.songs.map(id => allSongs.find(s => s.id === id)).filter(Boolean);
            row.innerHTML = `
                <div class="atp-row-cover">${getPlaylistCoverHtml(pl, plSongs)}</div>
                <div class="atp-row-info">
                    <span class="atp-row-name">${toTitleCase(pl.name)}</span>
                    <span class="atp-row-count">${plSongs.length} song${plSongs.length !== 1 ? 's' : ''}</span>
                </div>
                ${alreadyIn ? '<span class="atp-already">Added</span>' : `<button class="btn-glass btn-small atp-add-btn">${Icons.plus} Add</button>`}`;
            if (!alreadyIn) {
                row.querySelector('.atp-add-btn').addEventListener('click', async (e) => {
                    e.stopPropagation();
                    await addSongToPlaylist(pl.id, song.id);
                    msg.textContent = `Added to "${toTitleCase(pl.name)}"`;
                    msg.classList.remove('hidden');
                    // Refresh the list
                    setTimeout(() => openAddToPlaylistModal(song), 300);
                });
            }
            list.appendChild(row);
        });
    }
    modal.classList.remove('hidden');
}

async function addSongToPlaylist(playlistId, songId) {
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) return;
    if (pl.songs.includes(songId)) return; // already there
    const newSongs = [...pl.songs, songId];
    await fetch(`/api/playlists/${playlistId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songs: newSongs })
    });
    await loadPlaylists();
    if (currentPlaylistId === playlistId) openPlaylist(playlistId);

}

document.getElementById('btn-atp-close').addEventListener('click', () =>
    document.getElementById('add-to-playlist-modal').classList.add('hidden'));

// --- Browse Songs Modal (Add Songs from playlist page) ------------------------
function openBrowseSongsModal(playlistId) {
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) return;

    const modal = document.getElementById('browse-songs-modal');
    const list = document.getElementById('browse-songs-list');
    const searchInput = document.getElementById('browse-search-input');
    const msg = document.getElementById('browse-msg');
    msg.classList.add('hidden');
    searchInput.value = '';

    function renderBrowseList(filter = '') {
        list.innerHTML = '';
        // Re-read playlist to get fresh song list
        const freshPl = playlists.find(p => p.id === playlistId);
        const q = filter.toLowerCase().trim();
        const filtered = q
            ? allSongs.filter(s => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q))
            : allSongs;

        if (filtered.length === 0) {
            list.innerHTML = '<p style="color:var(--text-secondary);font-size:0.85rem;text-align:center;padding:24px 0;">No songs found.</p>';
            return;
        }

        filtered.forEach(song => {
            const alreadyIn = freshPl && freshPl.songs.includes(song.id);
            const row = document.createElement('div');
            row.className = 'browse-song-row' + (alreadyIn ? ' browse-song-added' : '');
            const browseTags = getSongPlaylistTags(song.id);
            const browseTagsHtml = browseTags.length > 0
                ? `<div class="song-tags">${browseTags.map(t => `<em class="song-tag">${t}</em>`).join('')}</div>`
                : '';
            row.innerHTML = `
                <img src="${getCoverUrl(song)}" onerror="this.src='/api/cover/default'">
                <div class="browse-song-info">
                    <span class="browse-song-title">${toTitleCase(song.title)}</span>
                    <span class="browse-song-artist">${toTitleCase(song.artist)}</span>
                    ${browseTagsHtml}
                </div>
                <span class="browse-song-duration">${formatTime(song.duration)}</span>
                ${alreadyIn
                    ? '<span class="atp-already">Added</span>'
                    : `<button class="btn-glass btn-small browse-add-btn">${Icons.plus} Add</button>`
                }`;
            if (!alreadyIn) {
                row.querySelector('.browse-add-btn').addEventListener('click', async (e) => {
                    e.stopPropagation();
                    await addSongToPlaylist(playlistId, song.id);
                    msg.textContent = `"${toTitleCase(song.title)}" added!`;
                    msg.classList.remove('hidden');
                    setTimeout(() => msg.classList.add('hidden'), 2000);
                    renderBrowseList(searchInput.value);
                });
            }
            list.appendChild(row);
        });
    }

    renderBrowseList();
    searchInput.oninput = () => renderBrowseList(searchInput.value);
    modal.classList.remove('hidden');
    searchInput.focus();
}

document.getElementById('btn-browse-close').addEventListener('click', () => {
    document.getElementById('browse-songs-modal').classList.add('hidden');
    document.getElementById('browse-search-input').value = '';
});

// --- Player -------------------------------------------------------------------
let currentPlayingContext = null;

function playSongFromList(list, index, context = null) {
    if (!list || !list.length) return;
    currentQueue = list;
    currentQueueIndex = Math.max(0, Math.min(index, list.length - 1));
    currentPlayingContext = context || 'Music Library';
    if (!context || !/playlist/i.test(context)) {
        currentPlayingPlaylistId = null;
    }
    loadAndPlaySong(currentQueue[currentQueueIndex]);
    updateQueueUI();
}

function addToQueue(song, btnEl) {
    if (!song) return;

    // If nothing is playing yet, just start playing this song
    if (!currentSong) {
        currentQueue = [song];
        currentQueueIndex = 0;
        currentPlayingContext = 'Queue';
        loadAndPlaySong(song);
        updateQueueUI();
        return;
    }

    // Append to explicit user queue (FIFO)
    userQueue.push(song);
    updateQueueUI();

    // Visual feedback on the button
    if (btnEl) {
        btnEl.innerHTML = Icons.check;
        btnEl.classList.add('queue-added');
        setTimeout(() => {
            btnEl.innerHTML = Icons.queueAdd;
            btnEl.classList.remove('queue-added');
        }, 1800);
    }

    showToast(`"${toTitleCase(song.title)}" added to queue`, 'FromBottom', 'green', 2500);
}

function updateQueueUI() {
    const badge = document.getElementById('queue-badge');
    if (badge) {
        badge.textContent = userQueue.length;
        badge.classList.toggle('hidden', userQueue.length === 0);
    }
    const overlay = document.getElementById('queue-overlay');
    if (overlay && !overlay.classList.contains('hidden')) {
        renderQueueModal();
    }
}

function renderQueueModal() {
    const overlay = document.getElementById('queue-overlay');
    if (!overlay || overlay.classList.contains('hidden')) return;

    const contextLabel = document.getElementById('queue-context-label');
    if (contextLabel) {
        contextLabel.textContent = currentPlayingContext ? `Playing from ${currentPlayingContext}` : 'Playing from Library';
    }

    const userCount = document.getElementById('queue-user-count');
    if (userCount) {
        userCount.textContent = userQueue.length;
    }

    const btnClear = document.getElementById('btn-clear-queue');
    if (btnClear) {
        btnClear.style.display = userQueue.length > 0 ? '' : 'none';
    }

    // 1. Now Playing
    const npContainer = document.getElementById('queue-now-playing');
    if (npContainer) {
        npContainer.innerHTML = '';
        if (currentSong) {
            const div = document.createElement('div');
            div.className = 'queue-item active';
            div.innerHTML = `
                <img src="${getCoverUrl(currentSong)}" onerror="this.src='/api/cover/default'">
                <div class="queue-item-info">
                    <span class="queue-item-title">${toTitleCase(currentSong.title)}</span>
                    <span class="queue-item-artist">${toTitleCase(currentSong.artist)}</span>
                </div>
                <div style="font-size:0.75rem; color:var(--accent-purple); font-weight:600; padding:0 6px;">Playing</div>
            `;
            npContainer.appendChild(div);
        } else {
            npContainer.innerHTML = `<div class="queue-empty-hint">No song currently playing</div>`;
        }
    }

    // 2. User Queue (Next in Queue)
    const userList = document.getElementById('queue-user-list');
    if (userList) {
        userList.innerHTML = '';
        if (userQueue.length === 0) {
            userList.innerHTML = `<div class="queue-empty-hint">Queue is empty. Click the queue button on any song to add it here.</div>`;
        } else {
            userQueue.forEach((song, idx) => {
                const div = document.createElement('div');
                div.className = 'queue-item';
                div.innerHTML = `
                    <img src="${getCoverUrl(song)}" onerror="this.src='/api/cover/default'">
                    <div class="queue-item-info">
                        <span class="queue-item-title">${toTitleCase(song.title)}</span>
                        <span class="queue-item-artist">${toTitleCase(song.artist)}</span>
                    </div>
                    <div class="queue-item-actions">
                        <button class="queue-btn-remove" title="Remove from queue">${Icons.remove}</button>
                    </div>
                `;
                div.addEventListener('click', (e) => {
                    if (e.target.closest('.queue-btn-remove')) {
                        e.stopPropagation();
                        userQueue.splice(idx, 1);
                        updateQueueUI();
                    } else {
                        // Play immediately and remove from user queue
                        const played = userQueue.splice(idx, 1)[0];
                        updateQueueUI();
                        loadAndPlaySong(played);
                    }
                });
                userList.appendChild(div);
            });
        }
    }

    // 3. Next Up from Context
    const contextTitle = document.getElementById('queue-context-title');
    if (contextTitle) {
        contextTitle.textContent = currentPlayingContext ? `Next from ${currentPlayingContext}` : 'Next Up';
    }
    const contextList = document.getElementById('queue-context-list');
    if (contextList) {
        contextList.innerHTML = '';
        const upcoming = (currentQueue && currentQueueIndex >= 0)
            ? currentQueue.slice(currentQueueIndex + 1, currentQueueIndex + 25)
            : [];
        if (upcoming.length === 0) {
            contextList.innerHTML = `<div class="queue-empty-hint">End of playlist</div>`;
        } else {
            upcoming.forEach((song, i) => {
                const actualIndex = currentQueueIndex + 1 + i;
                const div = document.createElement('div');
                div.className = 'queue-item';
                div.innerHTML = `
                    <img src="${getCoverUrl(song)}" onerror="this.src='/api/cover/default'">
                    <div class="queue-item-info">
                        <span class="queue-item-title">${toTitleCase(song.title)}</span>
                        <span class="queue-item-artist">${toTitleCase(song.artist)}</span>
                    </div>
                    <div class="queue-item-actions">
                        <button class="queue-btn-add" title="Add to user queue" style="background:none;border:none;color:var(--text-secondary);cursor:pointer;padding:4px;display:flex;align-items:center;">${Icons.queueAdd}</button>
                        <span style="font-size:0.75rem; color:var(--text-secondary);">${formatTime(song.duration)}</span>
                    </div>
                `;
                div.addEventListener('click', (e) => {
                    if (e.target.closest('.queue-btn-add')) {
                        e.stopPropagation();
                        addToQueue(song, e.target.closest('.queue-btn-add'));
                    } else {
                        currentQueueIndex = actualIndex;
                        loadAndPlaySong(currentQueue[currentQueueIndex]);
                        updateQueueUI();
                    }
                });
                contextList.appendChild(div);
            });
        }
    }
}

function openQueueModal() {
    const overlay = document.getElementById('queue-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
        renderQueueModal();
    }
}

function closeQueueModal() {
    const overlay = document.getElementById('queue-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }
}

function toggleQueueModal() {
    const overlay = document.getElementById('queue-overlay');
    if (overlay) {
        if (overlay.classList.contains('hidden')) {
            openQueueModal();
        } else {
            closeQueueModal();
        }
    }
}

// Queue modal button & overlay listeners
document.getElementById('btn-queue')?.addEventListener('click', toggleQueueModal);
document.getElementById('btn-close-queue')?.addEventListener('click', closeQueueModal);
document.getElementById('btn-clear-queue')?.addEventListener('click', () => {
    userQueue = [];
    updateQueueUI();
    showToast('Queue cleared', 'FromBottom', 'accent', 2000);
});
document.getElementById('btn-shuffle-queue')?.addEventListener('click', () => {
    const shuffleSlice = (arr, start = 0) => {
        for (let i = arr.length - 1; i > start; i--) {
            const j = start + Math.floor(Math.random() * (i - start + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    };
    let shuffled = false;
    if (userQueue.length > 1) {
        shuffleSlice(userQueue, 0);
        shuffled = true;
    }
    if (currentQueue && currentQueueIndex >= 0 && currentQueue.length - (currentQueueIndex + 1) > 1) {
        shuffleSlice(currentQueue, currentQueueIndex + 1);
        shuffled = true;
    }
    if (!shuffled) {
        showToast('Not enough songs to shuffle', 'FromBottom', 'none', 2000);
        return;
    }
    updateQueueUI();
    devLog('Queue order shuffled');
    showToast('Queue shuffled', 'FromBottom', 'accent', 2000);
});
document.getElementById('queue-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'queue-overlay') {
        closeQueueModal();
    }
});

function updateMediaSession(song) {
    if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: song.title || 'Unknown Title',
            artist: song.artist || 'Unknown Artist',
            album: 'Baladio',
            artwork: [
                { src: window.location.origin + `/api/cover/${song.id}`, sizes: '96x96', type: 'image/jpeg' },
                { src: window.location.origin + `/api/cover/${song.id}`, sizes: '128x128', type: 'image/jpeg' },
                { src: window.location.origin + `/api/cover/${song.id}`, sizes: '192x192', type: 'image/jpeg' },
                { src: window.location.origin + `/api/cover/${song.id}`, sizes: '256x256', type: 'image/jpeg' },
                { src: window.location.origin + `/api/cover/${song.id}`, sizes: '384x384', type: 'image/jpeg' },
                { src: window.location.origin + `/api/cover/${song.id}`, sizes: '512x512', type: 'image/jpeg' }
            ]
        });
    }
}

function loadAndPlaySong(song) {
    devLog(`Playing: ${song.title} by ${song.artist || 'Unknown'}`);
    if (currentSong && !_isNavigatingHistory && currentSong.id !== song.id) {
        playedSongHistory.push(currentSong);
        if (playedSongHistory.length > 50) playedSongHistory.shift();
    }
    currentSong = song; // must be set before anything else (lyrics, history, etc. depend on it)
    clearTimeout(autoAdvanceTimeout);
    upNextToastShown = false;
    audioElement.playbackRate = 1; 
    document.getElementById('speed-input').value = '1.00';
    playerBar.classList.remove('hidden');
    appContainer.classList.add('has-player');
    playerVisible = true;
    btnTogglePlayer.classList.remove('hidden');
    updateTogglePlayerBtn();
    audioElement.src = `/stream/${song.id}`;
    initWebAudio();
    _onSongChangedStemReset(song.id); // Reset stems for new song & auto-check if split 8D is active
    // Ensure AudioContext is running before play
    const doPlay = () => audioElement.play().then(() => {
        updateMediaSession(song);
    }).catch(err => console.error('Playback error:', err));
    if (audioCtx && audioCtx.state !== 'running') {
        audioCtx.resume().then(doPlay).catch(doPlay);
    } else {
        doPlay();
    }
    isPlaying = true;
    historyLoggedForCurrentSong = false;
    _listenedSeconds = 0;
    _lastTickTime    = null;
    updatePlayerUI(song);
    setPlayPauseIcon(true);
    savePlaybackState();
    broadcastWidgetPlaybackState(true);

    if (typeof fetchLyricsForCurrentSong === 'function') {
        // Reset lyrics state silently before background fetch
        currentLyrics = null;
        _cachedLyricLines = [];
        _lastActiveLineIdx = -2;
        _lastActiveWordIdx = -2;
        fsLyrics.classList.add('hidden');
        if (fsContent) fsContent.classList.remove('layout-left', 'layout-right', 'layout-top', 'mode-cinematic');
        lyricsInner.innerHTML = '';
        fetchLyricsForCurrentSong();
    }

    // Apply loudness normalization
    if (normalizationGain) {
        let offsetDb = (typeof song.lufsOffset === 'number') ? song.lufsOffset : 0;
        const clamped = Math.max(-12, Math.min(12, offsetDb));
        normalizationGain.gain.value = Math.pow(10, clamped / 20);
        if (typeof song.lufsOffset === 'number') {
            devLog(`LUFS applied: ${song.lufsOffset}dB for ${song.title}`);
        }

        // If offset was not in local cache (background scan finished after initial library load), fetch persisted DB value
        if (song.lufsOffset === null || song.lufsOffset === undefined) {
            fetch(`/api/song-normalization/${encodeURIComponent(song.id)}`)
                .then(r => r.json())
                .then(data => {
                    if (data && typeof data.lufsOffset === 'number' && isFinite(data.lufsOffset)) {
                        song.lufsOffset = data.lufsOffset;
                        const c = Math.max(-12, Math.min(12, data.lufsOffset));
                        if (currentSong && currentSong.id === song.id && normalizationGain) {
                            const now = (audioCtx && audioCtx.currentTime) || 0;
                            normalizationGain.gain.setTargetAtTime(Math.pow(10, c / 20), now, 0.1);
                            devLog(`LUFS applied (async): ${data.lufsOffset}dB for ${song.title}`);
                        }
                    }
                })
                .catch(() => {});
        }
    }
    
    document.querySelectorAll('.song-card, .playlist-song-row').forEach(c => {
        if (c.dataset.songId === song.id) {
            c.classList.add('playing');
        } else {
            c.classList.remove('playing');
        }
    });
}
// Color Extraction Cache
const dominantColorCache = {};

function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) { h = s = 0; }
    else {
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
        if (dominantColorCache[key]) return resolve(dominantColorCache[key]);

        const canvas = document.createElement('canvas');
        const SIZE = 80; // downsample for speed
        canvas.width = SIZE; canvas.height = SIZE;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        const process = (src) => {
            try {
                ctx.clearRect(0, 0, SIZE, SIZE);
                ctx.drawImage(src, 0, 0, SIZE, SIZE);
                const data = ctx.getImageData(0, 0, SIZE, SIZE).data;

                // Build a list of vibrant opaque pixels
                let buckets = [];
                for (let i = 0; i < data.length; i += 16) {
                    const a = data[i+3];
                    if (a < 100) continue;
                    const r = data[i], g = data[i+1], b = data[i+2];
                    const [h, s, l] = rgbToHsl(r, g, b);
                    if (s < 0.12 || l < 0.08 || l > 0.92) continue;
                    buckets.push({ r, g, b, h, s, l, score: s * (1 - Math.abs(l - 0.5) * 2) });
                }

                // Tier 2: if no vibrant pixels (grayscale art etc), relax thresholds
                if (buckets.length === 0) {
                    for (let i = 0; i < data.length; i += 16) {
                        const a = data[i+3];
                        if (a < 100) continue;
                        const r = data[i], g = data[i+1], b = data[i+2];
                        const [h, s, l] = rgbToHsl(r, g, b);
                        if (l < 0.05 || l > 0.97) continue; // only skip true black/white
                        buckets.push({ r, g, b, h, s, l, score: s * (1 - Math.abs(l - 0.5) * 2) });
                    }
                }

                // Final fallback: truly neutral dark (e.g. pure black/white art)
                if (buckets.length === 0) {
                    return resolve({ primary: '50,50,65', secondary: '20,20,30' });
                }

                // Sort by vibrance score, pick top primary
                buckets.sort((a, b) => b.score - a.score);
                const top = buckets[0];

                // Secondary = plain average of ALL non-transparent, non-black pixels
                // This captures whites/creams/grays that the saturation filter misses
                let ar = 0, ag = 0, ab = 0, ac = 0;
                for (let i = 0; i < data.length; i += 16) {
                    if (data[i+3] < 100) continue;
                    const br2 = data[i], bg2 = data[i+1], bb2 = data[i+2];
                    if (br2 < 15 && bg2 < 15 && bb2 < 15) continue; // skip true black
                    ar += br2; ag += bg2; ab += bb2; ac++;
                }
                const secondary = ac > 0
                    ? { r: Math.floor(ar / ac), g: Math.floor(ag / ac), b: Math.floor(ab / ac) }
                    : { r: Math.floor(top.r * 0.4), g: Math.floor(top.g * 0.4), b: Math.floor(top.b * 0.4) };

                const result = {
                    primary: `${top.r},${top.g},${top.b}`,
                    secondary: `${secondary.r},${secondary.g},${secondary.b}`
                };
                dominantColorCache[key] = result;
                resolve(result);
            } catch(e) {
                console.warn('Color extract error:', e);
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

async function applyFullscreenAurora(coverUrl) {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.src = coverUrl;

    const { primary, secondary } = await extractVibrantPalette(img);
    window.currentSongDominantColors = { primary, secondary };
    broadcastWidgetPlaybackState(true);
    const fsBg = document.getElementById('fs-bg');

    // Clear old orbs
    fsBg.querySelectorAll('.fs-orb').forEach(o => o.remove());

    // Cap secondary brightness - average can come out near-white for some covers
    // Convert secondary to HSL, clamp lightness to max 55%, convert back
    const [sr, sg, sb] = secondary.split(',').map(Number);
    const [sh, ss, sl] = rgbToHsl(sr, sg, sb);
    let cappedSecondary = secondary;
    if (sl > 0.55) {
        const factor = 0.55 / sl;
        cappedSecondary = `${Math.floor(sr * factor)},${Math.floor(sg * factor)},${Math.floor(sb * factor)}`;
    }

    // 4 ambient orbs
    // Orbs must be large enough to overlap across the full screen from any corner
    const orbs = [
        // Primary - top-left, very large, strong
        { color: primary,         size: '130vmax', top: '-35%', left: '-35%', opacity: 0.70, blur: 110, anim: 'orbDrift0', dur: '24s', delay: '0s'   },
        // Secondary - bottom-right, also very large so it bleeds to center
        { color: cappedSecondary, size: '120vmax', top: '15%',  left: '15%',  opacity: 0.60, blur: 120, anim: 'orbDrift1', dur: '30s', delay: '-8s'  },
        // Primary echo - bottom-left for depth
        { color: primary,         size: '90vmax',  top: '50%',  left: '-20%', opacity: 0.35, blur: 90,  anim: 'orbDrift2', dur: '20s', delay: '-5s'  },
        // Secondary echo - top-right for depth
        { color: cappedSecondary, size: '80vmax',  top: '-20%', left: '50%',  opacity: 0.30, blur: 80,  anim: 'orbDrift3', dur: '26s', delay: '-12s' },
    ];

    orbs.forEach(def => {
        const orb = document.createElement('div');
        orb.className = 'fs-orb';
        orb.style.cssText = `
            width: ${def.size};
            aspect-ratio: 1;
            top: ${def.top};
            left: ${def.left};
            background: rgba(${def.color}, ${def.opacity});
            filter: blur(${def.blur}px);
            animation: ${def.anim} ${def.dur} ${def.delay} ease-in-out infinite alternate;
        `;
        fsBg.appendChild(orb);
    });

    const mixWhite = (str) => {
        const [r, g, b] = str.split(',').map(Number);
        return `${Math.min(255, Math.floor(r + (255-r)*0.4))},${Math.min(255, Math.floor(g + (255-g)*0.4))},${Math.min(255, Math.floor(b + (255-b)*0.4))}`;
    };
    window.fsUiPrimary = `rgb(${mixWhite(primary)})`;
    window.fsUiSecondary = `rgb(${mixWhite(secondary)})`;
    
    // Export raw colors for the play button, lightened ones for slider/visualizer
    document.documentElement.style.setProperty('--fs-primary', `rgb(${primary})`);
    document.documentElement.style.setProperty('--fs-secondary', `rgb(${secondary})`);
    document.documentElement.style.setProperty('--fs-ui-primary', window.fsUiPrimary);
    document.documentElement.style.setProperty('--fs-ui-secondary', window.fsUiSecondary);
}

function updatePlayerUI(song) {
    document.getElementById('player-title').textContent  = toTitleCase(song.title);
    document.getElementById('player-artist').textContent = toTitleCase(song.artist);
    const coverUrl = getCoverUrl(song);
    const pc = document.getElementById('player-cover');
    pc.src = coverUrl;
    pc.onerror = () => { pc.src = '/api/cover/default'; };
    document.getElementById('fs-title').textContent = toTitleCase(song.title);
    document.getElementById('fs-artist').textContent = toTitleCase(song.artist);
    document.getElementById('fs-cover').src = coverUrl;
    applyFullscreenAurora(coverUrl);
    broadcastWidgetPlaybackState(true);
}

function setPlayPauseIcon(playing) {
    document.getElementById('icon-play').style.display  = playing ? 'none' : '';
    document.getElementById('icon-pause').style.display = playing ? ''     : 'none';
}

function togglePlay() {
    if (!audioElement.src || audioElement.src === window.location.href) return;
    
    if (isPlaying) {
        audioElement.pause();
        setPlayPauseIcon(false);
        isPlaying = false;
        broadcastWidgetPlaybackState(true);
    } else {
        initWebAudio();
        const doPlay = () => {
            audioElement.play().then(() => {
                if (currentQueue[currentQueueIndex]) {
                    updateMediaSession(currentQueue[currentQueueIndex]);
                }
            }).catch(err => console.error('Playback error:', err));
            setPlayPauseIcon(true);
            isPlaying = true;
            broadcastWidgetPlaybackState(true);
        };
        if (audioCtx && audioCtx.state !== 'running') {
            audioCtx.resume().then(doPlay).catch(doPlay);
        } else {
            doPlay();
        }
    }
}

function playNext() {
    if (loopMode === 1) {
        audioElement.currentTime = 0;
        audioElement.play();
        return;
    }

    // 1. Explicit User Queue has absolute priority (FIFO)
    if (userQueue.length > 0) {
        const nextSong = userQueue.shift();
        updateQueueUI();
        loadAndPlaySong(nextSong);
        return;
    }

    // 2. Natural Context Queue
    if (!currentQueue.length) return;
    currentQueueIndex++;
    if (currentQueueIndex >= currentQueue.length) {
        if (loopMode !== 2) {
            currentQueueIndex = currentQueue.length - 1;
            audioElement.pause();
            isPlaying = false;
            setPlayPauseIcon(false);
            return;
        }
        currentQueueIndex = 0;
    }
    loadAndPlaySong(currentQueue[currentQueueIndex]);
    updateQueueUI();
}

function playPrev() {
    if (audioElement.currentTime > 3) {
        audioElement.currentTime = 0;
        return;
    }
    // Return to the previously played song if history exists
    if (playedSongHistory.length > 0) {
        const prevSong = playedSongHistory.pop();
        _isNavigatingHistory = true;
        const qIdx = currentQueue.findIndex(s => s.id === prevSong.id);
        if (qIdx !== -1) currentQueueIndex = qIdx;
        loadAndPlaySong(prevSong);
        _isNavigatingHistory = false;
        updateQueueUI();
        return;
    }
    if (currentQueue.length > 0) {
        currentQueueIndex = (currentQueueIndex - 1 + currentQueue.length) % currentQueue.length;
        loadAndPlaySong(currentQueue[currentQueueIndex]);
        updateQueueUI();
    }
}

function isUserInPlaylistQueue() {
    // 1. Explicitly playing from a playlist queue
    if (currentPlayingPlaylistId) {
        const pl = playlists.find(p => p.id === currentPlayingPlaylistId);
        if (pl && currentQueue && currentQueue.length > 0) return true;
    }

    // 2. Current playback queue context indicates a playlist
    if (typeof currentPlayingContext === 'string' && /playlist/i.test(currentPlayingContext)) {
        if (currentQueue && currentQueue.length > 0) return true;
    }

    return false;
}

function playRandomSong() {
    const inPlaylistQueue = isUserInPlaylistQueue();

    if (inPlaylistQueue) {
        // --- In Playlist Queue: Shuffle within this playlist ---
        let pl = null;
        let plSongs = [];

        if (currentPlayingPlaylistId) {
            pl = playlists.find(p => p.id === currentPlayingPlaylistId);
        }

        if (pl) {
            plSongs = pl.songs.map(id => allSongs.find(s => s.id === id)).filter(Boolean);
        } else if (currentQueue && currentQueue.length > 0) {
            plSongs = [...currentQueue];
        }

        if (!plSongs || plSongs.length === 0) {
            showToast('No songs available in this playlist', 'FromBottom', 'warning', 3000);
            return;
        }

        let candidates = plSongs;
        if (plSongs.length > 1 && currentSong) {
            candidates = plSongs.filter(s => s.id !== currentSong.id);
            if (candidates.length === 0) candidates = plSongs;
        }

        const randomIndex = Math.floor(Math.random() * candidates.length);
        const chosenSong = candidates[randomIndex];

        currentQueue = plSongs;
        if (pl) {
            currentPlayingPlaylistId = pl.id;
            currentPlayingContext = `Playlist: ${toTitleCase(pl.name)}`;
        } else if (!currentPlayingContext || !/playlist/i.test(currentPlayingContext)) {
            currentPlayingContext = 'Playlist';
        }

        const qIdx = currentQueue.findIndex(s => s.id === chosenSong.id);
        currentQueueIndex = qIdx !== -1 ? qIdx : 0;

        loadAndPlaySong(chosenSong);
        updateQueueUI();
        return;
    }

    // --- Not in a Playlist: Randomly play from entire Library (songs folder) ---
    if (!allSongs || allSongs.length === 0) {
        showToast('No songs available in your library', 'FromBottom', 'warning', 3000);
        return;
    }

    let candidates = allSongs;
    if (allSongs.length > 1 && currentSong) {
        candidates = allSongs.filter(s => s.id !== currentSong.id);
        if (candidates.length === 0) candidates = allSongs;
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    const chosenSong = candidates[randomIndex];

    currentQueue = [...allSongs];
    currentPlayingPlaylistId = null;
    currentPlayingContext = 'Library';

    const qIdx = currentQueue.findIndex(s => s.id === chosenSong.id);
    currentQueueIndex = qIdx !== -1 ? qIdx : 0;

    loadAndPlaySong(chosenSong);
    updateQueueUI();
}

function getNextSong() {
    if (userQueue.length > 0) return userQueue[0];
    if (currentQueue && currentQueueIndex + 1 < currentQueue.length) return currentQueue[currentQueueIndex + 1];
    if (loopMode === 2 && currentQueue && currentQueue.length > 0) return currentQueue[0];
    return null;
}

// --- Player Controls ----------------------------------------------------------


// ══════════════════════════════════════════════════
// DOWNLOADS ANIMATION & MANAGER
// ══════════════════════════════════════════════════
function animateDownloadToBadge(sourceElement) {
    try {
        // Remove any in-flight flash so rapid clicks stay clean
        document.querySelectorAll('.download-flash-overlay').forEach(el => el.remove());

        const overlay = document.createElement('div');
        overlay.className = 'download-flash-overlay';
        overlay.innerHTML = `
            <div class="download-flash-circle">
                <div class="download-flash-ring"></div>
                <svg class="download-flash-icon" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
            </div>
        `;
        document.body.appendChild(overlay);

        setTimeout(() => {
            overlay.remove();
        }, 1180);

        // Also pulse the downloads badge softly
        let btnDownloads = document.getElementById('btn-downloads');
        const mobileBtn = document.getElementById('btn-mobile-downloads');
        if ((!btnDownloads || btnDownloads.getBoundingClientRect().width === 0) && mobileBtn && mobileBtn.getBoundingClientRect().width > 0) {
            btnDownloads = mobileBtn;
        }
        if (btnDownloads && btnDownloads.getBoundingClientRect().width > 0) {
            btnDownloads.classList.remove('download-btn-pulse');
            void btnDownloads.offsetWidth;
            btnDownloads.classList.add('download-btn-pulse');
            setTimeout(() => {
                btnDownloads.classList.remove('download-btn-pulse');
            }, 540);
        }
    } catch (e) {
        console.warn('animateDownloadToBadge error:', e);
    }
}

const DownloadManager = {
    activeJobs: new Map(),
    history: [],
    serverExports: [],
    currentTab: 'all',

    escape(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    },

    init() {
        this.loadHistory();
        this.fetchServerExports();
        this.setupEventListeners();
        this.updateBadge();
    },

    loadHistory() {
        try {
            const raw = localStorage.getItem('baladio_download_history');
            if (raw) {
                this.history = JSON.parse(raw);
                if (!Array.isArray(this.history)) this.history = [];
            }
        } catch (e) {
            this.history = [];
        }
    },

    saveHistory() {
        if (_incognitoMode) return; // incognito: skip download record save
        try {
            if (this.history.length > 60) this.history = this.history.slice(0, 60);
            localStorage.setItem('baladio_download_history', JSON.stringify(this.history));
        } catch (e) {
            console.warn('Failed to save download history:', e);
        }
    },

    async fetchServerExports() {
        try {
            const res = await fetch('/api/exports');
            if (res.ok) {
                const data = await res.json();
                if (data && Array.isArray(data.exports)) {
                    this.serverExports = data.exports;
                    if (this.isModalOpen()) this.render();
                }
            }
        } catch (e) {}
    },

    setupEventListeners() {
        const btnDownloads = document.getElementById('btn-downloads');
        const overlay = document.getElementById('downloads-overlay');
        const btnClose = document.getElementById('btn-close-downloads');
        const btnClear = document.getElementById('btn-clear-downloads-history');
        const btnGotoDisc = document.getElementById('btn-empty-goto-discovery');

        if (btnDownloads) {
            btnDownloads.addEventListener('click', () => {
                this.openModal();
            });
        }

        if (btnClose) {
            btnClose.addEventListener('click', () => {
                this.closeModal();
            });
        }

        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) this.closeModal();
            });
        }

        const tabs = document.querySelectorAll('.downloads-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentTab = tab.getAttribute('data-tab') || 'all';
                this.render();
            });
        });

        if (btnClear) {
            btnClear.addEventListener('click', () => {
                this.clearHistory();
            });
        }

        if (btnGotoDisc) {
            btnGotoDisc.addEventListener('click', () => {
                this.closeModal();
                const navDiscovery = document.getElementById('nav-discovery') || document.querySelector('[data-view="discovery"]');
                if (navDiscovery) navDiscovery.click();
            });
        }

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isModalOpen()) {
                this.closeModal();
            }
        });
    },

    isModalOpen() {
        const overlay = document.getElementById('downloads-overlay');
        return overlay && !overlay.classList.contains('hidden');
    },

    openModal() {
        const overlay = document.getElementById('downloads-overlay');
        if (!overlay) return;
        overlay.classList.remove('hidden');
        this.fetchServerExports();
        this.render();
    },

    closeModal() {
        const overlay = document.getElementById('downloads-overlay');
        if (overlay) overlay.classList.add('hidden');
    },

    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.render();
        if (typeof showToast === 'function') {
            showToast('Download history cleared', 'FromBottom', 'gray');
        }
    },

    deleteHistoryItem(id) {
        this.history = this.history.filter(item => item.id !== id);
        this.saveHistory();
        this.render();
    },

    addJob({ type = 'download', title = 'Untitled', details = '' }) {
        const id = 'job_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
        this.activeJobs.set(id, {
            id,
            type,
            title,
            details,
            progress: 0,
            status: 'active',
            startedAt: Date.now()
        });
        this.updateBadge();
        if (this.isModalOpen()) this.render();
        return id;
    },

    updateProgress(id, progress) {
        const job = this.activeJobs.get(id);
        if (!job) return;
        job.progress = Math.min(100, Math.max(0, Math.round(progress)));

        if (this.isModalOpen()) {
            const card = document.querySelector(`.download-item-card[data-job-id="${id}"]`);
            if (card) {
                const bar = card.querySelector('.download-progress-bar');
                const text = card.querySelector('.download-progress-pct');
                if (bar) bar.style.width = `${job.progress}%`;
                if (text) text.textContent = `${job.progress}%`;
            }
        }
    },

    completeJob(id, { filename = '', size = null } = {}) {
        const job = this.activeJobs.get(id);
        if (!job) return;
        devLog(`Download complete: ${job.title}`);
        this.activeJobs.delete(id);

        this.history.unshift({
            id: 'hist_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            type: job.type,
            title: job.title,
            filename: filename || job.title,
            size: size || null,
            completedAt: Date.now(),
            status: 'completed'
        });

        this.saveHistory();
        this.updateBadge();
        this.fetchServerExports();
        if (this.isModalOpen()) this.render();
    },

    failJob(id, errorMsg = 'Failed') {
        const job = this.activeJobs.get(id);
        if (!job) return;
        devLog(`Download failed: ${job.title} — ${errorMsg}`, 'error');
        this.activeJobs.delete(id);

        this.history.unshift({
            id: 'hist_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            type: job.type,
            title: job.title,
            filename: job.title,
            completedAt: Date.now(),
            status: 'error',
            error: errorMsg
        });

        this.saveHistory();
        this.updateBadge();
        if (this.isModalOpen()) this.render();
    },

    updateBadge() {
        const badge = document.getElementById('downloads-badge');
        const dot = document.getElementById('downloads-indicator-dot');
        const activeCountEl = document.getElementById('downloads-tab-active-count');
        const count = this.activeJobs.size;

        if (badge) {
            if (count > 0) {
                badge.textContent = count;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }

        if (dot) {
            if (count > 0) {
                dot.classList.remove('hidden');
            } else {
                dot.classList.add('hidden');
            }
        }

        if (activeCountEl) {
            if (count > 0) {
                activeCountEl.textContent = count;
                activeCountEl.classList.remove('hidden');
            } else {
                activeCountEl.classList.add('hidden');
            }
        }
    },

    formatBytes(bytes) {
        if (!bytes || bytes <= 0) return '';
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + sizes[i];
    },

    formatTime(ts) {
        if (!ts) return '';
        const diff = Date.now() - ts;
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        const d = new Date(ts);
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    },

    playTrack(item) {
        if (item.type === 'export' || item.url) {
            const streamUrl = item.url || `/api/exports/file/${encodeURIComponent(item.filename)}`;
            const virtualSong = {
                id: 'export_' + (item.filename || Date.now()),
                title: (item.title || item.filename || 'Exported Audio').replace(/\.mp3$/i, ''),
                artist: 'Baladio Export',
                album: 'Exports',
                duration: 0,
                url: streamUrl,
                isExport: true
            };
            loadAndPlaySong(virtualSong);
            if (typeof showToast === 'function') {
                showToast(`Playing export: ${virtualSong.title}`, 'FromBottom', 'purple');
            }
            return;
        }

        const norm = (s) => (s || '').toLowerCase().replace(/\.mp3$/i, '').trim();
        const targetTitle = norm(item.title);
        const targetFilename = norm(item.filename);

        let songIndex = allSongs.findIndex(s => {
            const st = norm(s.title);
            const sf = norm(s.filename);
            return (targetFilename && sf === targetFilename) || (targetTitle && st === targetTitle);
        });

        if (songIndex !== -1) {
            playSongFromList(allSongs, songIndex, 'Downloads');
            if (typeof showToast === 'function') {
                showToast(`Playing "${allSongs[songIndex].title}"`, 'FromBottom', 'purple');
            }
        } else {
            fetch('/api/library')
                .then(r => r.json())
                .then(songs => {
                    allSongs = songs;
                    if (typeof renderExploreSongs === 'function') renderExploreSongs();
                    const idx = allSongs.findIndex(s => {
                        const st = norm(s.title);
                        const sf = norm(s.filename);
                        return (targetFilename && sf === targetFilename) || (targetTitle && st === targetTitle);
                    });
                    if (idx !== -1) {
                        playSongFromList(allSongs, idx, 'Downloads');
                    } else if (typeof showToast === 'function') {
                        showToast('Song not yet scanned into library', 'FromBottom', 'gray');
                    }
                })
                .catch(() => {
                    if (typeof showToast === 'function') {
                        showToast('Could not load song from library', 'FromBottom', 'red');
                    }
                });
        }
    },

    render() {
        const liveSection = document.getElementById('downloads-live-section');
        const liveList = document.getElementById('downloads-live-list');
        const histSection = document.getElementById('downloads-history-section');
        const histList = document.getElementById('downloads-history-list');
        const emptyState = document.getElementById('downloads-empty-state');
        const histCountBadge = document.getElementById('downloads-history-count');

        if (!liveSection || !liveList || !histSection || !histList || !emptyState) return;

        const tab = this.currentTab;

        const activeList = Array.from(this.activeJobs.values()).filter(j => {
            if (tab === 'downloads' && j.type !== 'download') return false;
            if (tab === 'exports' && j.type !== 'export') return false;
            return true;
        });

        let completedList = this.history.filter(h => {
            if (tab === 'active') return false;
            if (tab === 'downloads' && h.type !== 'download') return false;
            if (tab === 'exports' && h.type !== 'export') return false;
            return true;
        });

        if (tab === 'all' || tab === 'exports') {
            this.serverExports.forEach(sf => {
                const exists = completedList.some(h => h.filename === sf.filename);
                if (!exists) {
                    completedList.push({
                        id: 'srv_exp_' + sf.filename,
                        type: 'export',
                        title: sf.filename.replace(/\.mp3$/i, ''),
                        filename: sf.filename,
                        size: sf.size,
                        completedAt: sf.modifiedAt ? sf.modifiedAt : null,
                        status: 'completed',
                        url: sf.url || `/api/exports/file/${encodeURIComponent(sf.filename)}`,
                        isServerExport: true
                    });
                }
            });
        }

        completedList.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

        const totalVisible = activeList.length + completedList.length;

        if (totalVisible === 0) {
            liveSection.classList.add('hidden');
            histSection.classList.add('hidden');
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');

        if (activeList.length > 0) {
            liveSection.classList.remove('hidden');
            liveList.innerHTML = activeList.map(job => {
                const isExport = job.type === 'export';
                const iconSvg = isExport ? `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>` : `
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>`;
                const typeLabel = isExport ? 'Audio Export' : 'Music Download';
                return `
                    <div class="download-item-card" data-job-id="${job.id}">
                        <div class="download-item-top">
                            <div class="download-item-main">
                                <div class="download-item-icon-box ${isExport ? 'export-icon' : ''}">
                                    ${iconSvg}
                                </div>
                                <div class="download-item-info">
                                    <div class="download-item-title" title="${this.escape(job.title)}">${this.escape(job.title)}</div>
                                    <div class="download-item-meta">
                                        <span class="download-status-badge active">In Progress</span>
                                        <span>•</span>
                                        <span>${typeLabel}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="download-progress-container">
                            <div class="download-progress-track">
                                <div class="download-progress-bar" style="width: ${job.progress}%"></div>
                            </div>
                            <div class="download-progress-text-row">
                                <span>${this.escape(job.details || 'Processing...')}</span>
                                <span class="download-progress-pct">${job.progress}%</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            liveSection.classList.add('hidden');
            liveList.innerHTML = '';
        }

        if (completedList.length > 0 && tab !== 'active') {
            histSection.classList.remove('hidden');
            if (histCountBadge) histCountBadge.textContent = completedList.length;

            histList.innerHTML = completedList.map(item => {
                const isExport = item.type === 'export';
                const isErr = item.status === 'error';
                const iconSvg = isExport ? `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>` : `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 18V5l12-2v13"/>
                        <circle cx="6" cy="18" r="3"/>
                        <circle cx="18" cy="16" r="3"/>
                    </svg>`;
                const timeStr = this.formatTime(item.completedAt);
                const sizeStr = item.size ? this.formatBytes(item.size) : '';
                const metaParts = [
                    isExport ? 'Audio Export' : 'Music Download',
                    sizeStr,
                    timeStr
                ].filter(Boolean).join(' • ');

                const downloadUrl = item.url || (item.filename ? `/api/exports/file/${encodeURIComponent(item.filename)}` : null);

                return `
                    <div class="download-item-card" data-hist-id="${item.id}">
                        <div class="download-item-top">
                            <div class="download-item-main">
                                <div class="download-item-icon-box ${isExport ? 'export-icon' : ''}">
                                    ${iconSvg}
                                </div>
                                <div class="download-item-info">
                                    <div class="download-item-title" title="${this.escape(item.title)}">${this.escape(item.title)}</div>
                                    <div class="download-item-meta">
                                        <span class="download-status-badge ${isErr ? 'error' : 'completed'}">
                                            ${isErr ? 'Failed' : 'Completed'}
                                        </span>
                                        <span>•</span>
                                        <span>${this.escape(isErr ? (item.error || 'Failed') : metaParts)}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="download-item-actions">
                                ${!isErr ? `
                                    <button class="download-action-btn btn-play-download" title="Play Now">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                            <polygon points="5 3 19 12 5 21 5 3"/>
                                        </svg>
                                    </button>
                                ` : ''}
                                ${downloadUrl ? `
                                    <a href="${downloadUrl}" download="${this.escape(item.filename)}" class="download-action-btn" title="Download File">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                            <polyline points="7 10 12 15 17 10"/>
                                            <line x1="12" y1="15" x2="12" y2="3"/>
                                        </svg>
                                    </a>
                                ` : ''}
                                <button class="download-action-btn btn-delete btn-delete-download" title="Remove from list">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18"/>
                                        <line x1="6" y1="6" x2="18" y2="18"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            completedList.forEach(item => {
                const card = histList.querySelector(`.download-item-card[data-hist-id="${item.id}"]`);
                if (!card) return;

                const playBtn = card.querySelector('.btn-play-download');
                if (playBtn) {
                    playBtn.addEventListener('click', () => {
                        this.playTrack(item);
                    });
                }

                const delBtn = card.querySelector('.btn-delete-download');
                if (delBtn) {
                    delBtn.addEventListener('click', () => {
                        if (item.isServerExport) {
                            this.serverExports = this.serverExports.filter(s => s.filename !== item.filename);
                            this.render();
                        } else {
                            this.deleteHistoryItem(item.id);
                        }
                    });
                }
            });

        } else {
            histSection.classList.add('hidden');
            histList.innerHTML = '';
        }
    }
};

// --- Download with effects -----------------------------------------------------
// Uses OfflineAudioContext to render the full effect chain to a buffer,
// then encodes it to MP3 via lamejs and saves it directly to the exports folder.
// Supports: playback speed, reverb, 8D spatial audio, deep (pitch shift via speed).
async function downloadWithEffects() {
    const song = currentQueue[currentQueueIndex];
    if (!song) return;

    const btn = document.getElementById('btn-download');
    animateDownloadToBadge(btn);
    const exportSongTitle = song.title || song.filename || 'export';
    const exportJobId = DownloadManager.addJob({
        type: 'export',
        title: exportSongTitle,
        details: 'Rendering effects chain...'
    });
    const blob = document.getElementById('cursor-blob');
    document.body.classList.add('rendering');

    const songTitle = song.title || song.filename || 'export';
    // Show persistent FromRight toast with spinning loading circle animation (per-song)
    const exportToast = showToast(`Exporting "${songTitle}"...`, 'FromRight', 'loading', 0);

    try {
        // Fetch the raw audio
        const resp = await fetch(`/stream/${song.id}`);
        if (!resp.ok) throw new Error(`Could not fetch audio stream (${resp.status})`);
        const arrayBuf = await resp.arrayBuffer();

        // Decode with a temporary context to get the source buffer
        const decodeCtx = new (window.AudioContext || window.webkitAudioContext)();
        const sourceBuf = await decodeCtx.decodeAudioData(arrayBuf);
        await decodeCtx.close();

        const sampleRate = sourceBuf.sampleRate;
        const numChannels = sourceBuf.numberOfChannels;
        const speedRate = parseFloat(document.getElementById('speed-input')?.value || 1);
        // OfflineAudioContext renders at 1x; we adjust duration for speed
        const durationSec = sourceBuf.duration / speedRate;
        const offlineCtx = new OfflineAudioContext(
            2, // always stereo output
            Math.ceil(durationSec * sampleRate),
            sampleRate
        );

        // Source node
        const src = offlineCtx.createBufferSource();
        src.buffer = sourceBuf;
        src.playbackRate.value = speedRate;

        let lastNode = src;

        // Reverb chain
        if (reverbActive) {
            const convolver = offlineCtx.createConvolver();
            convolver.buffer = buildImpulseResponse(offlineCtx, EffectConfig.reverb.duration, EffectConfig.reverb.decay, false, EffectConfig.reverb.damping);
            const dryG = offlineCtx.createGain(); dryG.gain.value = EffectConfig.reverb.dryGain;
            const wetG = offlineCtx.createGain(); wetG.gain.value = EffectConfig.reverb.wetGain;
            const merger = offlineCtx.createGain();
            lastNode.connect(dryG);   dryG.connect(merger);
            lastNode.connect(convolver); convolver.connect(wetG); wetG.connect(merger);
            lastNode = merger;
        }

        // EQ chain
        if (EffectConfig.eq.bass !== 0 || EffectConfig.eq.treble !== 0) {
            const bass = offlineCtx.createBiquadFilter();
            bass.type = 'lowshelf'; bass.frequency.value = 150; bass.gain.value = EffectConfig.eq.bass;
            const treble = offlineCtx.createBiquadFilter();
            treble.type = 'highshelf'; treble.frequency.value = 4000; treble.gain.value = EffectConfig.eq.treble;
            lastNode.connect(bass);
            bass.connect(treble);
            lastNode = treble;
        }

        // 8D HRTF chain
        if (is8DActive) {
            const pan = offlineCtx.createPanner();
            pan.panningModel  = 'HRTF';
            pan.distanceModel = 'inverse';
            pan.refDistance   = 1;
            pan.rolloffFactor = 0.8;
            pan.coneInnerAngle = 360;

            const roomConv = offlineCtx.createConvolver();
            roomConv.buffer = buildImpulseResponse(offlineCtx, 0.6, 2.0, false);
            const dryG2 = offlineCtx.createGain(); dryG2.gain.value = 0.7;
            const wetG2 = offlineCtx.createGain(); wetG2.gain.value = 0.3;
            const filt  = offlineCtx.createBiquadFilter();
            filt.type = 'lowpass'; filt.frequency.value = 20000; filt.Q.value = 0.5;

            lastNode.connect(filt);
            filt.connect(dryG2);   dryG2.connect(pan);
            filt.connect(roomConv); roomConv.connect(wetG2); wetG2.connect(pan);

            // Pre-bake the rotation as AudioParam automation
            const speed = EffectConfig.eightD.speed;
            const steps = Math.ceil(durationSec * 30); // 30 keyframes/sec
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

        DownloadManager.updateProgress(exportJobId, 40);
        const renderedBuf = await offlineCtx.startRendering();
        DownloadManager.updateProgress(exportJobId, 70);

        // Encode to MP3 via lamejs (async to avoid freezing the UI)
        const mp3Chunks = await encodeMP3Async(renderedBuf);

        // Merge chunks into a single Uint8Array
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
            is8DActive  ? '8D'    : '',
            reverbActive? 'reverb': '',
            document.getElementById('btn-deep')?.classList.contains('active') ? 'deep' : ''
        ].filter(Boolean).join('-');
        const filename = suffix ? `${safeName} (${suffix}).mp3` : `${safeName}.mp3`;

        // Convert merged bytes to base64 for safe transmission
        let binary = '';
        const len = mergedBytes.byteLength;
        const chunkSz = 0x8000;
        for (let i = 0; i < len; i += chunkSz) {
            binary += String.fromCharCode.apply(null, mergedBytes.subarray(i, Math.min(i + chunkSz, len)));
        }
        const b64 = btoa(binary);

        let savedLocally = false;
        let exportDirName = 'baladio_exports';

        // 1. Electron IPC save
        if (window.electronAPI && typeof window.electronAPI.saveExport === 'function') {
            try {
                const saveRes = await window.electronAPI.saveExport({ filename, data: b64 });
                if (saveRes && saveRes.success) {
                    savedLocally = true;
                    if (saveRes.exportDir) {
                        const parts = saveRes.exportDir.split(/[\\/]/).filter(Boolean);
                        exportDirName = parts[parts.length - 1] || 'baladio_exports';
                    }
                }
            } catch (ipcErr) {
                console.warn('Electron saveExport IPC error:', ipcErr);
            }
        }

        // 2. Server API save fallback
        if (!savedLocally) {
            try {
                const srvRes = await fetch('/api/export/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filename, data: b64 })
                });
                if (srvRes.ok) {
                    const srvData = await srvRes.json();
                    savedLocally = true;
                    if (srvData && srvData.exportDir) {
                        const parts = srvData.exportDir.split(/[\\/]/).filter(Boolean);
                        exportDirName = parts[parts.length - 1] || 'baladio_exports';
                    }
                }
            } catch (srvErr) {
                console.warn('Server export save error:', srvErr);
            }
        }

        // 3. Browser direct file download fallback if not saved via desktop/server
        if (!savedLocally) {
            const blob = new Blob([mergedBytes], { type: 'audio/mp3' });
            const url  = URL.createObjectURL(blob);
            const a    = document.createElement('a');
            a.download = filename;
            a.href = url;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 5000);
        }

        // Dismiss the "Exporting..." loading toast
        if (exportToast && typeof exportToast.dismiss === 'function') {
            exportToast.dismiss();
        }

        // Fire the download finished toast notification (stacks in FromRight)
        DownloadManager.completeJob(exportJobId, { filename, size: mergedBytes ? mergedBytes.byteLength : null });
        showToast(`Export finished: ${songTitle}`, 'FromRight', 'green', 4000);

    } catch(err) {
        console.error('Download / Export failed:', err);
        DownloadManager.failJob(exportJobId, err.message || 'Export failed');
        if (exportToast && typeof exportToast.dismiss === 'function') {
            exportToast.dismiss();
        }
        showToast('Export failed: ' + (err.message || 'Unknown error'), 'FromRight', 'red', 4000);
    } finally {
        document.body.classList.remove('rendering');
        if (blob) blob.style.opacity = '';
    }
}

// Encode an AudioBuffer to MP3 using lamejs — async to avoid freezing the page
async function encodeMP3Async(buffer) {
    const Lame = (typeof lamejs !== 'undefined' ? lamejs : (typeof window !== 'undefined' ? window.lamejs : null));
    if (!Lame || !Lame.Mp3Encoder) {
        throw new Error('MP3 encoder (lamejs) is not loaded.');
    }

    const numCh   = buffer.numberOfChannels;
    const sr      = buffer.sampleRate;
    const kbps    = 192;
    const samples = buffer.length;

    // lamejs requires Int16 input
    const toInt16 = (floatArr) => {
        const out = new Int16Array(floatArr.length);
        for (let i = 0; i < floatArr.length; i++) {
            const s = Math.max(-1, Math.min(1, floatArr[i]));
            out[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        return out;
    };

    const leftData  = toInt16(buffer.getChannelData(0));
    const rightData = toInt16(numCh > 1 ? buffer.getChannelData(1) : buffer.getChannelData(0));

    const encoder = new Lame.Mp3Encoder(2, sr, kbps);
    const mp3Chunks = [];
    const chunkSize = 1152 * 32; // yield every ~32 lamejs frames to keep UI alive

    const yieldFrame = () => new Promise(resolve => setTimeout(resolve, 0));

    for (let i = 0; i < samples; i += chunkSize) {
        // Process one large batch
        for (let j = i; j < Math.min(i + chunkSize, samples); j += 1152) {
            const left  = leftData.subarray(j, j + 1152);
            const right = rightData.subarray(j, j + 1152);
            const chunk = encoder.encodeBuffer(left, right);
            if (chunk.length > 0) mp3Chunks.push(new Uint8Array(chunk));
        }
        // Yield control back to the browser between batches
        await yieldFrame();
    }
    const final = encoder.flush();
    if (final.length > 0) mp3Chunks.push(new Uint8Array(final));
    return mp3Chunks;
}

// Show a toast notification
// position: 'FromBottom' | 'FromRight'
// colorType: 'none' | 'red' | 'yellow' | 'green' | 'accent' | 'loading' | 'spinner'
function showToast(message, position = 'FromBottom', colorType = 'none', duration = 3000) {
    const containerId = position === 'FromRight' ? 'toast-container-right'
                      : position === 'FromLeft'  ? 'toast-container-left'
                      : 'toast-container-bottom';
    const container = document.getElementById(containerId);
    if (!container) return null;
    
    // For bottom toasts, we typically want only the most recent one
    if (position === 'FromBottom') container.innerHTML = '';

    const toast = document.createElement('div');
    toast.className = `toast toast-${position.toLowerCase()}`;
    
    let indicatorHtml = '';
    if (colorType === 'loading' || colorType === 'spinner') {
        indicatorHtml = `<div class="toast-spinner"></div>`;
    } else if (colorType !== 'none') {
        indicatorHtml = `<div class="toast-circle circle-${colorType}"></div>`;
    }
    
    toast.innerHTML = `${indicatorHtml}<span class="toast-msg">${message}</span>`;
    if (colorType === 'red') {
        toast.style.cursor = 'pointer';
        toast.title = 'Click to copy error message';
        toast.addEventListener('click', () => {
            const sel = window.getSelection();
            if (sel && sel.toString().trim().length > 0) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(message).then(() => {
                    const msgEl = toast.querySelector('.toast-msg');
                    if (msgEl) {
                        const orig = msgEl.textContent;
                        msgEl.textContent = 'Copied to clipboard!';
                        setTimeout(() => { if (msgEl) msgEl.textContent = orig; }, 1200);
                    }
                }).catch(() => {});
            }
        });
    }
    container.appendChild(toast);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => toast.classList.add('toast-visible'));
    });
    
    let timer = null;
    const dismiss = () => {
        if (timer) { clearTimeout(timer); timer = null; }
        toast.classList.remove('toast-visible');
        toast.addEventListener('transitionend', () => toast.remove(), { once: true });
        setTimeout(() => { if (toast.parentNode) toast.remove(); }, 350);
    };

    if (duration > 0) {
        timer = setTimeout(dismiss, duration);
    }

    return {
        el: toast,
        dismiss,
        update: (newMsg) => {
            const msgEl = toast.querySelector('.toast-msg');
            if (msgEl) msgEl.textContent = newMsg;
        }
    };
}

(function setupEventListeners() {
    const btnEffectConfig = document.getElementById('btn-effect-config');
    const effectPanel = document.getElementById('effect-config-panel');
    if (btnEffectConfig && effectPanel) {
        // Initialize as collapsed instead of hidden
        if (effectPanel.classList.contains('hidden')) {
            effectPanel.classList.remove('hidden');
            effectPanel.classList.add('collapsed');
        }
        btnEffectConfig.addEventListener('click', e => {
            e.stopPropagation();
            const isHidden = effectPanel.classList.toggle('collapsed');
            btnEffectConfig.classList.toggle('active', !isHidden);
        });
        document.addEventListener('click', e => {
            if (!effectPanel.contains(e.target) && e.target !== btnEffectConfig) {
                effectPanel.classList.add('collapsed');
                btnEffectConfig.classList.remove('active');
            }
        });
        const wire = (id, fn, valId, fmt) => {
            const el = document.getElementById(id);
            const vl = document.getElementById(valId);
            if (!el) return;
            el.addEventListener('input', () => {
                fn(parseFloat(el.value));
                if (vl) vl.textContent = fmt(parseFloat(el.value));
            });
        };
        wire('cfg-8d-speed',      v => { EffectConfig.eightD.speed     = v; }, 'cfg-8d-speed-val',      v => v.toFixed(2));
        wire('cfg-8d-side-speed', v => { EffectConfig.eightD.sideSpeed = v; }, 'cfg-8d-side-speed-val', v => v.toFixed(2));
        wire('cfg-reverb-wet', v => { EffectConfig.reverb.wetGain = v; if (reverbActive && reverbWet) reverbWet.gain.linearRampToValueAtTime(v, audioCtx.currentTime + 0.06); }, 'cfg-reverb-wet-val', v => v.toFixed(2));
        wire('cfg-reverb-dry', v => { EffectConfig.reverb.dryGain = v; if (reverbActive && reverbDry) reverbDry.gain.linearRampToValueAtTime(v, audioCtx.currentTime + 0.06); }, 'cfg-reverb-dry-val', v => v.toFixed(2));

        // Debounce timer for IR rebuilds (avoids choppy buffer swaps while dragging)
        let _irRebuildTimer = null;
        function scheduleIRRebuild() {
            clearTimeout(_irRebuildTimer);
            _irRebuildTimer = setTimeout(() => {
                if (!reverbConvolver || !audioCtx) return;
                const t = audioCtx.currentTime;
                // Crossfade: fade wet out, swap buffer, fade wet back in
                reverbWet.gain.linearRampToValueAtTime(0, t + 0.08);
                setTimeout(() => {
                    if (!reverbConvolver || !audioCtx) return;
                    reverbConvolver.buffer = buildImpulseResponse(
                        audioCtx, EffectConfig.reverb.duration, EffectConfig.reverb.decay,
                        false, EffectConfig.reverb.damping
                    );
                    const now = audioCtx.currentTime;
                    reverbWet.gain.setValueAtTime(0, now);
                    reverbWet.gain.linearRampToValueAtTime(EffectConfig.reverb.wetGain, now + 0.12);
                }, 90);
            }, 120);
        }

        wire('cfg-reverb-dur', v => {
            EffectConfig.reverb.duration = v;
            if (reverbActive) scheduleIRRebuild();
        }, 'cfg-reverb-dur-val', v => v.toFixed(1) + 's');
        wire('cfg-reverb-damp', v => {
            EffectConfig.reverb.damping = v;
            if (reverbActive) scheduleIRRebuild();
        }, 'cfg-reverb-damp-val', v => v.toFixed(2));
        wire('cfg-bass', v => { EffectConfig.eq.bass = v; if(bassFilter) bassFilter.gain.setTargetAtTime(v, audioCtx.currentTime, 0.05); }, 'cfg-bass-val', v => (v > 0 ? '+' : '') + v.toFixed(1) + 'dB');
        wire('cfg-treble', v => { EffectConfig.eq.treble = v; if(trebleFilter) trebleFilter.gain.setTargetAtTime(v, audioCtx.currentTime, 0.05); }, 'cfg-treble-val', v => (v > 0 ? '+' : '') + v.toFixed(1) + 'dB');
    }

    document.getElementById('btn-play-pause').addEventListener('click', togglePlay);

    // Download
    const btnDownload = document.getElementById('btn-download');
    if (btnDownload) btnDownload.addEventListener('click', downloadWithEffects);
    const btnRandom = document.getElementById('btn-random');
    if (btnRandom) btnRandom.addEventListener('click', playRandomSong);
    document.getElementById('btn-next').addEventListener('click', playNext);
    document.getElementById('btn-prev').addEventListener('click', playPrev);

    const seekBar     = document.getElementById('seek-bar');
    const timeCurrent = document.getElementById('time-current');
    const timeTotal   = document.getElementById('time-total');

    let _lastSaveTime = 0;
    audioElement.addEventListener('timeupdate', () => {
        if (isNaN(audioElement.duration)) return;
        seekBar.max   = audioElement.duration;
        seekBar.value = audioElement.currentTime;
        const miniProgFill = document.getElementById('mobile-mini-progress-fill');
        if (miniProgFill && audioElement.duration > 0) {
            miniProgFill.style.width = `${Math.min(100, Math.max(0, (audioElement.currentTime / audioElement.duration) * 100))}%`;
        }
        timeCurrent.textContent = formatTime(audioElement.currentTime);
        timeTotal.textContent   = formatTime(audioElement.duration);
        const now = Date.now();
        if (now - _lastSaveTime > 5000) { _lastSaveTime = now; savePlaybackState(); }
        broadcastWidgetPlaybackState(false);

        // Up Next Toast Notification (show 10 seconds before end)
        if (!upNextToastShown && audioElement.duration - audioElement.currentTime <= 10) {
            upNextToastShown = true;
            const nextSong = getNextSong();
            if (nextSong) {
                showToast(`Up Next: ${toTitleCase(nextSong.title || 'Unknown')} - ${toTitleCase(nextSong.artist || 'Unknown')}`, 'FromRight', 'accent', 5000);
            }
        }

        // Industry-standard listen tracking: only accumulate time while audio is ACTIVELY playing.
        // This means page restores, seeks, and paused states never count toward the threshold.
        if (!audioElement.paused && !historyLoggedForCurrentSong) {
            if (_lastTickTime !== null) {
                const delta = (now - _lastTickTime) / 1000;
                // Cap delta to 2s to guard against tab-hidden gaps
                _listenedSeconds += Math.min(delta, 2);
            }
            _lastTickTime = now;

            if (_listenedSeconds >= 20) {
                const song = currentQueue[currentQueueIndex];
                if (song) {
                    addToHistory(song);
                    renderHome();
                }
                historyLoggedForCurrentSong = true;
            }
        } else {
            // Paused or not playing - reset tick anchor so we don't count gap time on resume
            _lastTickTime = null;
        }
    });
    seekBar.addEventListener('input', () => {
        audioElement.currentTime = seekBar.value;
        broadcastWidgetPlaybackState(true);
    });
    audioElement.addEventListener('ended', () => {
        clearTimeout(autoAdvanceTimeout);
        autoAdvanceTimeout = setTimeout(() => {
            playNext();
        }, 1000);
    });

    // Volume
    const volSlider = document.getElementById('volume-slider');
    const btnMute   = document.getElementById('btn-mute');

    // Set initial volume (slider starts at 1.0 = half of max range)
    volSlider.value = 1.0;
    applyVolume(1.0);

    function setMuteIcon(muted) {
        document.getElementById('icon-vol-up').style.display   = muted ? 'none' : '';
        document.getElementById('icon-vol-mute').style.display = muted ? ''     : 'none';
    }

    volSlider.addEventListener('input', e => {
        let val = parseFloat(e.target.value);
        if (Math.abs(val - 1.0) < 0.05) {
            val = 1.0;
            volSlider.value = 1.0;
        }
        applyVolume(val);
        setMuteIcon(val === 0);
    });

    btnMute.addEventListener('click', () => {
        const curVal = parseFloat(volSlider.value);
        if (curVal > 0) {
            volSlider.dataset.lastVol = curVal;
            volSlider.value = 0; applyVolume(0); setMuteIcon(true);
        } else {
            const v = parseFloat(volSlider.dataset.lastVol) || 1.0;
            volSlider.value = v; applyVolume(v); setMuteIcon(false);
        }
    });

    // Loop
    const btnLoop = document.getElementById('btn-loop');
    const svgAll = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
    const svgOne = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><text x="9" y="14" font-size="7" fill="currentColor" stroke="none" font-weight="bold">1</text></svg>`;
    btnLoop.addEventListener('click', () => {
        loopMode = (loopMode + 1) % 3;
        btnLoop.classList.toggle('active', loopMode > 0);
        btnLoop.innerHTML = loopMode === 1 ? svgOne : svgAll;
        btnLoop.title = ['No Loop','Loop Song','Loop All'][loopMode];
        broadcastWidgetPlaybackState(true);
    });

    // Playback Speed
    const speedInput = document.getElementById('speed-input');
    speedInput.addEventListener('change', () => {
        let v = parseFloat(speedInput.value);
        if (isNaN(v)) { v = 1; }
        if (v < 0.5) v = 0.5;
        if (v > 2) v = 2;
        speedInput.value = v.toFixed(2);
        audioElement.playbackRate = v;
    });
    speedInput.addEventListener('input', () => {
        let v = parseFloat(speedInput.value);
        if (isNaN(v)) return;
        if (v < 0.5) v = 0.5;
        if (v > 2) v = 2;
        audioElement.playbackRate = v;
    });
    speedInput.addEventListener('wheel', (e) => {
        e.preventDefault();
        let v = parseFloat(speedInput.value) || 1;
        if (e.deltaY < 0) v += 0.05;
        else v -= 0.05;
        if (v < 0.5) v = 0.5;
        if (v > 2) v = 2;
        speedInput.value = v.toFixed(2);
        audioElement.playbackRate = v;
    });

    // Effect Config Reset
    const btnEffectReset = document.getElementById('btn-effect-reset');
    if (btnEffectReset) {
        btnEffectReset.addEventListener('click', (e) => {
            e.stopPropagation();
            const defaults = {
                'cfg-8d-speed':      1.2,
                'cfg-8d-side-speed': -0.6,
                'cfg-reverb-wet':    0.75,
                'cfg-reverb-dry':    0.40,
                'cfg-reverb-dur':    3.0,
                'cfg-reverb-damp':   0.72,
                'cfg-bass':          0,
                'cfg-treble':        0
            };
            for (const [id, val] of Object.entries(defaults)) {
                const el = document.getElementById(id);
                if (el) {
                    el.value = val;
                    el.dispatchEvent(new Event('input',  { bubbles: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
        });
    }

    // Reverb mode toggle (Plate / Room)
    const btnPlate = document.getElementById('btn-reverb-plate');
    const btnRoom  = document.getElementById('btn-reverb-room');
    function setReverbMode(mode) {
        EffectConfig.reverb.mode = mode;
        if (btnPlate) {
            btnPlate.style.background = mode === 'plate' ? 'var(--accent,#818cf8)' : 'transparent';
            btnPlate.style.color      = mode === 'plate' ? '#fff' : 'var(--text-secondary,#94a3b8)';
        }
        if (btnRoom) {
            btnRoom.style.background  = mode === 'room'  ? 'var(--accent,#818cf8)' : 'transparent';
            btnRoom.style.color       = mode === 'room'  ? '#fff' : 'var(--text-secondary,#94a3b8)';
        }
        if (reverbActive && isAudioInitialized) updateAudioRouting();
    }
    if (btnPlate) btnPlate.addEventListener('click', e => { e.stopPropagation(); setReverbMode('plate'); });
    if (btnRoom)  btnRoom.addEventListener('click',  e => { e.stopPropagation(); setReverbMode('room');  });

    // 8D
    const btn8D      = document.getElementById('btn-8d');
    const btn8DSplit = document.getElementById('btn-8d-split');
    btn8D.addEventListener('click', () => {
        is8DActive = !is8DActive;
        btn8D.classList.toggle('active',     is8DActive);
        btn8D.classList.toggle('glow-pulse', is8DActive);
        // Show/hide the split button alongside 8D
        if (btn8DSplit) btn8DSplit.style.display = is8DActive ? '' : 'none';
        // Turn off split mode when 8D is disabled
        if (!is8DActive && is8DSplitActive) {
            is8DSplitActive = false;
            if (btn8DSplit) btn8DSplit.classList.remove('active');
            _unloadStems(); // Clean up stems when 8D is turned off
        }
        is8DActive ? enable8D() : disable8D();
    });
    if (btn8DSplit) {
        btn8DSplit.style.display = 'none'; // hidden until 8D is on
        btn8DSplit.addEventListener('click', () => {
            is8DSplitActive = !is8DSplitActive;
            btn8DSplit.classList.toggle('active',     is8DSplitActive);
            btn8DSplit.classList.toggle('glow-pulse', is8DSplitActive);
            // Trigger AI stem separation when split is activated (loads stems first if ready, avoiding M/S flash)
            if (is8DSplitActive) {
                _onSplit8DActivated();
            } else {
                _unloadStems(); // Clean up when split is turned off
                if (isAudioInitialized) updateAudioRouting();
            }
        });
    }

    // Reverb
    const btnReverb = document.getElementById('btn-reverb');
    if (btnReverb) {
        btnReverb.addEventListener('click', () => {
            reverbActive = !reverbActive;
            btnReverb.classList.toggle('active', reverbActive);
            btnReverb.classList.toggle('glow-pulse', reverbActive);
            reverbActive ? enableReverb() : disableReverb();
        });
    }

    // Deep (Pitch Shift)
    const btnDeep = document.getElementById('btn-deep');
    let isDeepActive = false;
    if (btnDeep) {
        btnDeep.addEventListener('click', () => {
            isDeepActive = !isDeepActive;
            btnDeep.classList.toggle('active', isDeepActive);
            btnDeep.classList.toggle('glow-pulse', isDeepActive);
            audioElement.preservesPitch = !isDeepActive;
            if (audioElement.mozPreservesPitch !== undefined) audioElement.mozPreservesPitch = !isDeepActive;
            if (audioElement.webkitPreservesPitch !== undefined) audioElement.webkitPreservesPitch = !isDeepActive;
        });
    }

    // Fullscreen
    const fsView = document.getElementById('fullscreen-player');
    const fsBtn = document.getElementById('btn-fullscreen');
    const iconExpand = document.getElementById('icon-fs-expand');
    const iconCompress = document.getElementById('icon-fs-compress');
    let isFullscreen = false;
    let preFullscreenTheme = null;

    function isAnyModalOpen() {
        return Array.from(document.querySelectorAll('.modal-backdrop, .discovery-overlay'))
            .some(el => !el.classList.contains('hidden') && el.style.display !== 'none');
    }

    window.toggleFullscreen = function() {
        if (!currentSong) return; // Disable fullscreen when no song is loaded
        if (isAnyModalOpen()) return; // Disable fullscreen toggle when a modal is open
        
        isFullscreen = !isFullscreen;

        // Suppress all CSS transitions while we swap the theme attribute.
        // This is the canonical fix: add a class that kills transitions,
        // force a synchronous repaint, do the work, then re-enable.
        const root = document.documentElement;
        root.classList.add('no-transitions');
        // Force reflow so the class takes effect immediately
        void root.offsetHeight;

        if (isFullscreen) {
            preFullscreenTheme = root.getAttribute('data-theme');
            if (preFullscreenTheme === 'light') root.setAttribute('data-theme', 'dark');
            
            document.body.classList.add('fullscreen-open');
            fsView.classList.remove('hidden');
            playerBar.style.zIndex = '2001';
            if (iconExpand) iconExpand.style.display = 'none';
            if (iconCompress) iconCompress.style.display = '';
        } else {
            if (preFullscreenTheme === 'light') root.setAttribute('data-theme', 'light');
            
            document.body.classList.remove('fullscreen-open');
            fsView.classList.add('hidden');
            playerBar.style.zIndex = '1000';
            if (iconExpand) iconExpand.style.display = '';
            if (iconCompress) iconCompress.style.display = 'none';
        }

        // Re-enable transitions after one frame so they don't animate the theme swap
        requestAnimationFrame(() => {
            root.classList.remove('no-transitions');
        });
    };

    if (fsBtn) {
        fsBtn.addEventListener('click', toggleFullscreen);
    }
})();

// Keyboard Shortcuts
document.addEventListener('keydown', e => {
    const tag  = e.target.tagName;
    const type = (e.target.type || '').toLowerCase();
    // Block shortcuts when user is typing in a text field
    const isTextEntry = (tag === 'TEXTAREA') ||
                        (tag === 'INPUT' && ['text','search','password','email','number','url'].includes(type)) ||
                        e.target.isContentEditable;
    if (isTextEntry) return;

    if (e.key === '/' || (e.code === 'Slash' && !e.shiftKey)) {
        const modalOverlay = document.getElementById('modal-overlay');
        const queueOverlay = document.getElementById('queue-overlay');
        const fsView = document.getElementById('fullscreen-player');
        const isModalOpen = (modalOverlay && !modalOverlay.classList.contains('hidden')) ||
                            (queueOverlay && !queueOverlay.classList.contains('hidden')) ||
                            (fsView && !fsView.classList.contains('hidden'));
        if (!isModalOpen) {
            e.preventDefault();
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
                if (searchInput.value.trim()) {
                    performSearch();
                }
            }
            return;
        }
    }

    if (e.code === 'Space') {
        e.preventDefault(); togglePlay();
    }
    else if (e.code === 'ArrowRight') {
        if (e.shiftKey) playNext();
        else { e.preventDefault(); audioElement.currentTime = Math.min(audioElement.duration || 0, audioElement.currentTime + 5); }
    }
    else if (e.code === 'ArrowLeft') {
        if (e.shiftKey) playPrev();
        else { e.preventDefault(); audioElement.currentTime = Math.max(0, audioElement.currentTime - 5); }
    }
    else if (e.code === 'ArrowUp') {
        e.preventDefault();
        const volSliderUp = document.getElementById('volume-slider');
        if (volSliderUp) {
            let v = parseFloat(volSliderUp.value) + 0.05;
            if (v > 2) v = 2;
            if (Math.abs(v - 1.0) < 0.05) v = 1.0;
            volSliderUp.value = v;
            applyVolume(v);
            const btnMute = document.getElementById('btn-mute');
            if (v > 0 && document.getElementById('icon-vol-up')) {
                document.getElementById('icon-vol-up').style.display = '';
                document.getElementById('icon-vol-mute').style.display = 'none';
            }
        }
    }
    else if (e.code === 'ArrowDown') {
        e.preventDefault();
        const volSliderDown = document.getElementById('volume-slider');
        if (volSliderDown) {
            let v = parseFloat(volSliderDown.value) - 0.05;
            if (v < 0) v = 0;
            if (Math.abs(v - 1.0) < 0.05) v = 1.0;
            volSliderDown.value = v;
            applyVolume(v);
            if (v === 0 && document.getElementById('icon-vol-up')) {
                document.getElementById('icon-vol-up').style.display = 'none';
                document.getElementById('icon-vol-mute').style.display = '';
            }
        }
    }
    else if (e.code === 'KeyM') {
        document.getElementById('btn-mute')?.click();
    }
    else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        document.getElementById('btn-random')?.click();
    }
    else if (e.code === 'KeyF') {
        // F key - toggle fullscreen
        document.getElementById('btn-fullscreen')?.click();
    }
    else if (e.code === 'KeyL') {
        // L key - toggle lyrics (fullscreen only)
        const fsPlayer = document.getElementById('fullscreen-player');
        if (fsPlayer && !fsPlayer.classList.contains('hidden')) {
            document.getElementById('btn-fs-lyrics')?.click();
        }
    }
    else if (e.code === 'KeyQ') {
        // Q key - toggle play queue
        toggleQueueModal();
    }
    else if (e.code === 'Escape') {
        // Esc priority: 0) close queue modal, 1) exit fullscreen, 2) go back from playlist/settings
        const queueOverlay = document.getElementById('queue-overlay');
        if (queueOverlay && !queueOverlay.classList.contains('hidden')) {
            closeQueueModal();
            return;
        }
        const fsPlayer = document.getElementById('fullscreen-player');
        if (!fsPlayer.classList.contains('hidden')) {
            document.getElementById('btn-exit-fullscreen')?.click();
            return;
        }
        // Back from settings
        if (views.settings && !views.settings.classList.contains('hidden')) {
            document.getElementById('btn-settings-back')?.click();
            return;
        }
        // Back from playlist view
        if (views.playlist && !views.playlist.classList.contains('hidden')) {
            document.getElementById('btn-back-home')?.click();
        }
    }
});

// Web Audio
function initWebAudio() {
    if (isAudioInitialized) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    source   = audioCtx.createMediaElementSource(audioElement);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;

    normalizationGain = audioCtx.createGain();
    normalizationGain.gain.value = 1.0; // default: no adjustment

    masterVolumeGain = audioCtx.createGain();
    masterVolumeGain.gain.value = 1.0; // VOLUME KNOB

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -3.0; // Starts compressing at -3dB
    compressor.knee.value = 0.0;       // Hard knee
    compressor.ratio.value = 20.0;     // High ratio to act as a limiter
    compressor.attack.value = 0.005;   // Fast attack to catch peaks
    compressor.release.value = 0.050;  // Fast release

    reverbConvolver = audioCtx.createConvolver();
    reverbConvolver.buffer = buildImpulseResponse(audioCtx, EffectConfig.reverb.duration, EffectConfig.reverb.decay, false, EffectConfig.reverb.damping);

    // Pre-delay before reverb convolver (key for perceived depth)
    reverbPreDelay = audioCtx.createDelay(0.5);
    reverbPreDelay.delayTime.value = EffectConfig.reverb.preDelay;

    // Early reflections: 8 discrete wall reflections before the diffuse tail
    earlyReflConvolver = audioCtx.createConvolver();
    earlyReflConvolver.buffer = buildEarlyReflectionsIR(audioCtx);
    earlyReflGain = audioCtx.createGain();
    earlyReflGain.gain.value = 0;

    // Air absorption: high freqs die faster (nature of real acoustics)
    reverbAirAbsorb = audioCtx.createBiquadFilter();
    reverbAirAbsorb.type = 'highshelf';
    reverbAirAbsorb.frequency.value = 4000;
    reverbAirAbsorb.gain.value = -6;

    // Haas stereo spread - FIXED: use ChannelSplitter first so merger gets mono inputs
    reverbSplitter = audioCtx.createChannelSplitter(2);
    reverbStereoL  = audioCtx.createDelay(0.1); reverbStereoL.delayTime.value = 0.008;
    reverbStereoR  = audioCtx.createDelay(0.1); reverbStereoR.delayTime.value = 0.023;
    reverbMerger   = audioCtx.createChannelMerger(2);

    reverbDry = audioCtx.createGain(); reverbDry.gain.value = 1;
    reverbWet = audioCtx.createGain(); reverbWet.gain.value = 0;

    // Mid/Side Split nodes
    msSplitter   = audioCtx.createChannelSplitter(2);
    midGainL     = audioCtx.createGain(); midGainL.gain.value     =  0.5;
    midGainR     = audioCtx.createGain(); midGainR.gain.value     =  0.5;
    sideGainL    = audioCtx.createGain(); sideGainL.gain.value    =  0.5;
    sideGainRinv = audioCtx.createGain(); sideGainRinv.gain.value = -0.5;
    midBus       = audioCtx.createGain(); midBus.gain.value       = 1.4; // slight boost for mid
    sideBus      = audioCtx.createGain(); sideBus.gain.value      = 1.8; // side is quieter, boost

    hrtfPannerSide = audioCtx.createPanner();
    hrtfPannerSide.panningModel   = 'HRTF';
    hrtfPannerSide.distanceModel  = 'inverse';
    hrtfPannerSide.refDistance    = 1;
    hrtfPannerSide.rolloffFactor  = 0.8;
    hrtfPannerSide.coneInnerAngle = 360;
    hrtfPannerSide.coneOuterAngle = 0;
    hrtfPannerSide.coneOuterGain  = 0;
    hrtfPannerSide.positionX.value = 0;
    hrtfPannerSide.positionY.value = 0;
    hrtfPannerSide.positionZ.value = 1; // starts opposite to main panner
    postGainSide = audioCtx.createGain(); postGainSide.gain.value = 1;

    preGain  = audioCtx.createGain(); preGain.gain.value  = 1;
    postGain = audioCtx.createGain(); postGain.gain.value = 1;

    hrtfPanner = audioCtx.createPanner();
    hrtfPanner.panningModel  = 'HRTF';
    hrtfPanner.distanceModel = 'inverse';
    hrtfPanner.refDistance   = 1;
    hrtfPanner.maxDistance   = 10000;
    hrtfPanner.rolloffFactor = 0.8;
    hrtfPanner.coneInnerAngle = 360;
    hrtfPanner.coneOuterAngle = 0;
    hrtfPanner.coneOuterGain  = 0;
    hrtfPanner.positionX.value = 0;
    hrtfPanner.positionY.value = 0;
    hrtfPanner.positionZ.value = -1;

    roomConvolver = audioCtx.createConvolver();
    roomConvolver.buffer = buildImpulseResponse(audioCtx, 0.6, 2.0, false, EffectConfig.reverb.damping);
    dryGain = audioCtx.createGain(); dryGain.gain.value = 0.7;
    wetGain = audioCtx.createGain(); wetGain.gain.value = 0.3;

    depthFilter = audioCtx.createBiquadFilter();
    depthFilter.type = 'lowpass';
    depthFilter.frequency.value = 20000;
    depthFilter.Q.value = 0.5;

    reverbOutput = audioCtx.createGain(); reverbOutput.gain.value = 1;
    
    bassFilter = audioCtx.createBiquadFilter();
    bassFilter.type = 'lowshelf';
    bassFilter.frequency.value = 150;
    bassFilter.gain.value = EffectConfig.eq.bass;
    
    trebleFilter = audioCtx.createBiquadFilter();
    trebleFilter.type = 'highshelf';
    trebleFilter.frequency.value = 4000;
    trebleFilter.gain.value = EffectConfig.eq.treble;

    isAudioInitialized = true;
    updateAudioRouting();

    // Sync gain to current slider position now that Web Audio is live
    const volSlider = document.getElementById('volume-slider');
    if (volSlider) applyVolume(parseFloat(volSlider.value));

    // Resume context - browsers may suspend it immediately on creation
    audioCtx.resume().catch(() => {});
}

function updateAudioRouting() {
    if (!isAudioInitialized) return;

    // Disconnect all nodes safely
    [source, stemInstrumentsSource, preGain, depthFilter, dryGain, wetGain,
     roomConvolver, hrtfPanner, postGain, hrtfPannerSide, postGainSide,
     msSplitter, midBus, sideBus, midGainL, midGainR, sideGainL, sideGainRinv,
     reverbConvolver, reverbPreDelay, reverbDry, reverbWet, reverbSplitter,
     earlyReflConvolver, earlyReflGain, reverbAirAbsorb,
     reverbStereoL, reverbStereoR, reverbMerger,
     reverbOutput, bassFilter, trebleFilter, analyser]
    .forEach(n => { try { n.disconnect(); } catch(e) {} });

    const t = audioCtx.currentTime;
    const active = reverbActive;

    // == Reverb Stage ========================================================
    source.connect(reverbDry);
    reverbDry.gain.linearRampToValueAtTime(active ? EffectConfig.reverb.dryGain : 1, t + 0.05);

    if (active) {
        // 1. Pre-delay → diffuse reverb tail → air absorption → wet
        source.connect(reverbPreDelay);
        reverbPreDelay.delayTime.setValueAtTime(EffectConfig.reverb.preDelay, t);
        reverbPreDelay.connect(reverbConvolver);
        reverbConvolver.connect(reverbAirAbsorb);
        reverbAirAbsorb.connect(reverbWet);
        reverbWet.gain.setValueAtTime(0, t);
        reverbWet.gain.linearRampToValueAtTime(EffectConfig.reverb.wetGain, t + 0.1);

        // 2. Early reflections - always on, dense and boosted for natural space
        source.connect(earlyReflConvolver);
        earlyReflConvolver.connect(earlyReflGain);
        earlyReflGain.gain.setValueAtTime(0, t);
        earlyReflGain.gain.linearRampToValueAtTime(EffectConfig.reverb.wetGain * 0.9, t + 0.1);
        earlyReflGain.connect(reverbOutput);

        // 3. Haas stereo spread: split wet → asymmetric L/R delays → re-merge
        reverbWet.connect(reverbSplitter);
        reverbSplitter.connect(reverbStereoL, 0);
        reverbSplitter.connect(reverbStereoR, 1);
        reverbStereoL.connect(reverbMerger, 0, 0);
        reverbStereoR.connect(reverbMerger, 0, 1);
        reverbMerger.connect(reverbOutput);
    } else {
        reverbWet.gain.linearRampToValueAtTime(0, t + 0.05);
        earlyReflGain && earlyReflGain.gain.linearRampToValueAtTime(0, t + 0.05);
    }

    reverbDry.connect(reverbOutput);

    // == EQ Stage ============================================================
    reverbOutput.connect(bassFilter);
    bassFilter.connect(trebleFilter);

    // == 8D Stage ============================================================
    if (is8DActive) {
        if (is8DSplitActive) {
            if (_stemsLoaded && stemInstrumentsSource) {
                // === AI Dual-Source Mode ===
                // Vocals (source from main audioElement) → depth filter → room reverb → HRTF Panner #1
                trebleFilter.connect(preGain);
                preGain.connect(depthFilter);
                depthFilter.connect(dryGain);
                depthFilter.connect(roomConvolver);
                roomConvolver.connect(wetGain);
                dryGain.connect(hrtfPanner);
                wetGain.connect(hrtfPanner);
                hrtfPanner.connect(postGain);
                postGain.connect(analyser);

                // Instruments (stemInstrumentsSource) → HRTF Panner #2
                stemInstrumentsSource.connect(hrtfPannerSide);
                hrtfPannerSide.connect(postGainSide);
                postGainSide.connect(analyser);

            } else {
                // === M/S Fallback Mode ===
                // Mid/Side Split: M=(L+R)/2 orbits one direction, S=(L-R)/2 the other
                trebleFilter.connect(msSplitter);

                // Mid bus = (L+R)/2
                msSplitter.connect(midGainL, 0);
                msSplitter.connect(midGainR, 1);
                midGainL.connect(midBus);
                midGainR.connect(midBus);

                // Side bus = (L-R)/2
                msSplitter.connect(sideGainL,    0);
                msSplitter.connect(sideGainRinv, 1);
                sideGainL.connect(sideBus);
                sideGainRinv.connect(sideBus);

                // Mid → room reverb → main HRTF panner
                midBus.connect(preGain);
                preGain.connect(depthFilter);
                depthFilter.connect(dryGain);
                depthFilter.connect(roomConvolver);
                roomConvolver.connect(wetGain);
                dryGain.connect(hrtfPanner);
                wetGain.connect(hrtfPanner);
                hrtfPanner.connect(postGain);
                postGain.connect(analyser);

                // Side → second HRTF panner (rotates independently)
                sideBus.connect(hrtfPannerSide);
                hrtfPannerSide.connect(postGainSide);
                postGainSide.connect(analyser);
            }

        } else {
            // Normal 8D: full signal through single main HRTF panner
            trebleFilter.connect(preGain);
            preGain.connect(depthFilter);
            depthFilter.connect(dryGain);
            depthFilter.connect(roomConvolver);
            roomConvolver.connect(wetGain);
            dryGain.connect(hrtfPanner);
            wetGain.connect(hrtfPanner);
            hrtfPanner.connect(postGain);
            postGain.connect(analyser);
        }

        if (_8dRafId === null) {
            _8dAngle     = 0;
            _8dSideAngle = Math.PI; // start side panner opposite to mid
            start8DLoop();
        }
    } else {
        stop8DLoop();
        trebleFilter.connect(analyser);
    }

    analyser.connect(normalizationGain);
    normalizationGain.connect(masterVolumeGain);
    masterVolumeGain.connect(compressor);
    compressor.connect(audioCtx.destination);
}

function buildImpulseResponse(ctx, duration, decay, reverse, damping = 0.6) {
    const rate    = ctx.sampleRate;
    const length  = rate * duration;
    const impulse = ctx.createBuffer(2, length, rate);

    // Lowpass filter coefficient for warmth (higher = darker room)
    const alpha = Math.max(0, Math.min(0.99, damping));

    for (let ch = 0; ch < 2; ch++) {
        const buf = impulse.getChannelData(ch);
        let lastOut = 0;

        for (let i = 0; i < length; i++) {
            const n = reverse ? length - i : i;
            const noise = (Math.random() * 2 - 1);

            // 1-pole lowpass for natural acoustic dampening
            const filtered = (lastOut * alpha) + (noise * (1 - alpha));
            lastOut = filtered;

            // Natural exponential decay
            const env = Math.exp(-decay * (n / length) * 5.5);

            buf[i] = filtered * env;
        }
    }
    return impulse;
}

// Builds a synthetic early reflections impulse.
// Uses soft Gaussian bell curves per reflection (not hard single-sample spikes)
// so the convolution output sounds smooth and warm rather than metallic/harsh.
function buildEarlyReflectionsIR(ctx) {
    const rate   = ctx.sampleRate;
    const length = Math.floor(rate * 0.15); // 150ms window
    const ir     = ctx.createBuffer(2, length, rate);

    // Slightly asymmetric L/R timings create natural stereo width
    const reflections = [
        { tL: 0.012, tR: 0.013, g: 0.45 }, // 1st reflection
        { tL: 0.024, tR: 0.022, g: 0.32 }, // side wall
        { tL: 0.040, tR: 0.043, g: 0.22 }, // back wall
        { tL: 0.058, tR: 0.055, g: 0.14 }, // 2nd order
        { tL: 0.078, tR: 0.082, g: 0.09 }, // 2nd order
        { tL: 0.100, tR: 0.097, g: 0.05 }, // 3rd order
        { tL: 0.125, tR: 0.128, g: 0.03 }, // 3rd order
    ];

    const bufL = ir.getChannelData(0);
    const bufR = ir.getChannelData(1);
    const spread = Math.floor(rate * 0.001); // 1ms Gaussian spread per spike

    for (const ref of reflections) {
        const cL = Math.floor(ref.tL * rate);
        const cR = Math.floor(ref.tR * rate);
        // Paint a Gaussian bell curve centred on each reflection time
        for (let k = -spread; k <= spread; k++) {
            const env = Math.exp(-(k * k) / (spread * spread * 0.5));
            if (cL + k >= 0 && cL + k < length) bufL[cL + k] += ref.g * env;
            if (cR + k >= 0 && cR + k < length) bufR[cR + k] += ref.g * env;
        }
    }
    return ir;
}

function enable8D() {
    if (!isAudioInitialized) initWebAudio();
    updateAudioRouting();
}

function disable8D() {
    if (!isAudioInitialized) return;
    updateAudioRouting();
}

function rebuildFlatGraph() {
    updateAudioRouting();
}

// Track when 8D loop started in AudioContext time so we can re-sync after tab switch
let _8dStartCtxTime    = 0;
let _8dStartAngle      = 0;
let _8dStartSideAngle  = 0;

function start8DLoop() {
    _8dStartCtxTime   = audioCtx ? audioCtx.currentTime : 0;
    _8dStartAngle    = _8dAngle;
    _8dStartSideAngle = _8dSideAngle;
    _8dLastTime = null;

    function loop(ts) {
        if (!is8DActive) return;
        if (_8dLastTime !== null) {
            const dt = (ts - _8dLastTime) / 1000;
            _8dAngle     += EffectConfig.eightD.speed     * dt;
            _8dSideAngle += EffectConfig.eightD.sideSpeed * dt;
        }
        _8dLastTime = ts;
        _apply8DPosition(_8dAngle, audioCtx.currentTime);
        _8dRafId = requestAnimationFrame(loop);
    }
    _8dRafId = requestAnimationFrame(loop);
}

function _apply8DPosition(angle, t) {
    const x = Math.sin(angle);
    const z = -Math.cos(angle);
    const y = Math.sin(angle * 0.3) * 0.15;
    hrtfPanner.positionX.setTargetAtTime(x, t, 0.02);
    hrtfPanner.positionY.setTargetAtTime(y, t, 0.02);
    hrtfPanner.positionZ.setTargetAtTime(z, t, 0.02);
    const behindness = (z + 1) / 2;
    depthFilter.frequency.setTargetAtTime(18000 - behindness * 12500, t, 0.08);
    postGain.gain.setTargetAtTime(1 - behindness * 0.08, t, 0.1);

    // Side panner orbits at its own independent angle when split is active
    if (is8DSplitActive && hrtfPannerSide) {
        const sx = Math.sin(_8dSideAngle);
        const sz = -Math.cos(_8dSideAngle);
        const sy = Math.sin(_8dSideAngle * 0.3) * 0.15;
        hrtfPannerSide.positionX.setTargetAtTime(sx, t, 0.02);
        hrtfPannerSide.positionY.setTargetAtTime(sy, t, 0.02);
        hrtfPannerSide.positionZ.setTargetAtTime(sz, t, 0.02);
    }
}

// Pre-schedule 90 seconds of 8D rotation into the AudioContext timeline.
// AudioContext runs in a separate thread â€” unaffected by tab visibility.
// This is called when the tab goes hidden so the rotation continues smoothly.
function _preSchedule8D(seconds) {
    if (!audioCtx || !hrtfPanner || !is8DActive) return;
    const speed     = EffectConfig.eightD.speed;
    const sideSpeed = EffectConfig.eightD.sideSpeed;
    const now       = audioCtx.currentTime;
    const steps     = seconds * 15; // keyframe every ~67ms
    // Cancel any in-flight automation before scheduling new
    hrtfPanner.positionX.cancelScheduledValues(now);
    hrtfPanner.positionY.cancelScheduledValues(now);
    hrtfPanner.positionZ.cancelScheduledValues(now);
    depthFilter.frequency.cancelScheduledValues(now);
    postGain.gain.cancelScheduledValues(now);

    // Also cancel side panner automation if split 8D is active
    const scheduleSide = is8DSplitActive && hrtfPannerSide;
    if (scheduleSide) {
        hrtfPannerSide.positionX.cancelScheduledValues(now);
        hrtfPannerSide.positionY.cancelScheduledValues(now);
        hrtfPannerSide.positionZ.cancelScheduledValues(now);
    }

    for (let i = 0; i <= steps; i++) {
        const dt    = i / 15;
        const t     = now + dt;
        const angle = _8dAngle + dt * speed;
        const x     = Math.sin(angle);
        const z     = -Math.cos(angle);
        const y     = Math.sin(angle * 0.3) * 0.15;
        const beh   = (z + 1) / 2;
        hrtfPanner.positionX.linearRampToValueAtTime(x, t);
        hrtfPanner.positionY.linearRampToValueAtTime(y, t);
        hrtfPanner.positionZ.linearRampToValueAtTime(z, t);
        depthFilter.frequency.linearRampToValueAtTime(18000 - beh * 12500, t);
        postGain.gain.linearRampToValueAtTime(1 - beh * 0.08, t);

        // Pre-schedule side panner (instruments) rotation
        if (scheduleSide) {
            const sAngle = _8dSideAngle + dt * sideSpeed;
            const sx     = Math.sin(sAngle);
            const sz     = -Math.cos(sAngle);
            const sy     = Math.sin(sAngle * 0.3) * 0.15;
            hrtfPannerSide.positionX.linearRampToValueAtTime(sx, t);
            hrtfPannerSide.positionY.linearRampToValueAtTime(sy, t);
            hrtfPannerSide.positionZ.linearRampToValueAtTime(sz, t);
        }
    }
    // Advance our angle trackers to where they'll be when the schedule ends
    _8dAngle     += seconds * speed;
    _8dSideAngle += seconds * sideSpeed;
}

function stop8DLoop() {
    if (_8dRafId !== null) { cancelAnimationFrame(_8dRafId); _8dRafId = null; }
    _8dLastTime = null;
}

// Handle tab visibility â€” switch between rAF and pre-scheduled AudioContext params
document.addEventListener('visibilitychange', () => {
    if (!is8DActive || !isAudioInitialized) return;
    if (document.hidden) {
        // Tab going background: stop rAF, pre-schedule 90s of rotation
        stop8DLoop();
        _preSchedule8D(90);
    } else {
        // Tab coming back: re-sync angles to where AudioContext is now
        const elapsed = audioCtx.currentTime - _8dStartCtxTime;
        _8dAngle      = _8dStartAngle     + elapsed * EffectConfig.eightD.speed;
        _8dSideAngle  = _8dStartSideAngle + elapsed * EffectConfig.eightD.sideSpeed;
        // Cancel pre-scheduled values and resume rAF control
        const now = audioCtx.currentTime;
        hrtfPanner.positionX.cancelScheduledValues(now);
        hrtfPanner.positionY.cancelScheduledValues(now);
        hrtfPanner.positionZ.cancelScheduledValues(now);
        depthFilter.frequency.cancelScheduledValues(now);
        postGain.gain.cancelScheduledValues(now);
        // Also cancel side panner scheduled values
        if (hrtfPannerSide) {
            hrtfPannerSide.positionX.cancelScheduledValues(now);
            hrtfPannerSide.positionY.cancelScheduledValues(now);
            hrtfPannerSide.positionZ.cancelScheduledValues(now);
        }
        start8DLoop();
    }
});

// ─── AI Stem Separation (Demucs) Client Engine ──────────────────────────────

/**
 * Check if Demucs is available on the server.
 * Caches the result so we only check once per session.
 */
async function _checkDemucsAvailability() {
    if (_demucsAvailable !== null) return _demucsAvailable;
    try {
        const resp = await fetch('/api/stems/availability');
        const data = await resp.json();
        _demucsAvailable = data.available === true;
        if (!_demucsAvailable) {
            console.log('[Stems] Demucs not available:', data.reason);
        }
    } catch (e) {
        _demucsAvailable = false;
        console.warn('[Stems] Failed to check Demucs availability:', e);
    }
    return _demucsAvailable;
}

/**
 * Initialize the instruments audio element and its MediaElementSource.
 * Called once, lazily, on first use.
 */
function _ensureStemElements() {
    if (stemInstrumentsEl) return;
    stemInstrumentsEl = document.getElementById('stem-instruments-element');
    if (!stemInstrumentsEl) {
        // Create dynamically as fallback
        stemInstrumentsEl = document.createElement('audio');
        stemInstrumentsEl.crossOrigin = 'anonymous';
        stemInstrumentsEl.preload = 'auto';
        stemInstrumentsEl.style.display = 'none';
        document.body.appendChild(stemInstrumentsEl);
    }
    // Create MediaElementSource (can only be done once per element)
    if (!stemInstrumentsSource && audioCtx) {
        stemInstrumentsSource = audioCtx.createMediaElementSource(stemInstrumentsEl);
    }
}

/**
 * Sync the instruments element with the main audioElement.
 * Sets up event listeners to keep them perfectly in sync.
 */
let _stemSyncBound = false;
function _bindStemSync() {
    if (_stemSyncBound) return;
    _stemSyncBound = true;

    audioElement.addEventListener('play', () => {
        if (_stemsLoaded && stemInstrumentsEl && stemInstrumentsEl.src) {
            // Re-sync time before playing
            stemInstrumentsEl.currentTime = audioElement.currentTime;
            stemInstrumentsEl.play().catch(() => {});
        }
    });

    audioElement.addEventListener('pause', () => {
        if (_stemsLoaded && stemInstrumentsEl) {
            stemInstrumentsEl.pause();
        }
    });

    audioElement.addEventListener('seeked', () => {
        if (_stemsLoaded && stemInstrumentsEl && stemInstrumentsEl.src) {
            stemInstrumentsEl.currentTime = audioElement.currentTime;
        }
    });

    audioElement.addEventListener('ratechange', () => {
        if (_stemsLoaded && stemInstrumentsEl) {
            stemInstrumentsEl.playbackRate = audioElement.playbackRate;
        }
    });
}

/**
 * Trigger stem separation for the given song and start polling.
 * Displays a "Separating..." toast with live progress.
 */
async function _triggerStemSeparation(songId) {
    try {
        const resp = await fetch(`/api/stems/${songId}`, { method: 'POST' });
        const data = await resp.json();
        if (data.status === 'ready') {
            await _loadStems(songId);
            return;
        }
        if (data.status === 'processing' || data.status === 'none') {
            devLog(`Demucs stem separation started for ${songId}`);
            _startStemPolling(songId);
        }
        if (data.error) {
            devLog(`Stem separation failed: ${data.error}`, 'error');
        }
    } catch (e) {
        console.warn('[Stems] Failed to trigger separation:', e);
    }
}

/**
 * Poll the server for stem readiness every 3 seconds.
 */
function _startStemPolling(songId) {
    _stopStemPolling();
    let lastLoggedPct = -1;

    async function poll() {
        // Abort if song changed or split 8D was turned off
        if (!is8DSplitActive || !currentSong || currentSong.id !== songId) {
            _stopStemPolling();
            return;
        }
        try {
            const resp = await fetch(`/api/stems/${songId}/status`);
            const data = await resp.json();
            if (data.status === 'ready') {
                _stopStemPolling();
                devLog(`AI stem separation ready for ${songId}`);
                await _loadStems(songId);
                return;
            }
            if (data.status === 'processing' && typeof data.progress === 'number' && data.progress !== lastLoggedPct) {
                if (data.progress - lastLoggedPct >= 15 || lastLoggedPct < 0) {
                    lastLoggedPct = data.progress;
                    devLog(`Demucs separation progress: ${data.progress}%`);
                }
            }
            if (data.status === 'error') {
                _stopStemPolling();
                console.error('[Stems] Separation error:', data.error);
                return;
            }
        } catch (e) {
            console.warn('[Stems] Poll error:', e);
        }
        _stemPollTimer = setTimeout(poll, 3000);
    }
    _stemPollTimer = setTimeout(poll, 2000); // First check after 2s
}

function _stopStemPolling() {
    if (_stemPollTimer) {
        clearTimeout(_stemPollTimer);
        _stemPollTimer = null;
    }
}

/**
 * Load vocal and instrument stems into their audio elements.
 * Swaps audioElement.src to the vocals stem and sets up the instruments element.
 * Preserves playback position and state.
 */
async function _loadStems(songId) {
    if (!isAudioInitialized || !audioCtx) initWebAudio();
    if (!audioCtx) return;

    _ensureStemElements();
    _bindStemSync();

    // Save current playback state
    const wasPlaying = !audioElement.paused;
    const currentPos = audioElement.currentTime;
    const currentRate = audioElement.playbackRate;

    // Save original src so we can restore it when leaving stem mode
    if (!_originalSongSrc) {
        _originalSongSrc = audioElement.src;
    }

    // Set sources to stem URLs
    const vocalsUrl = `/stream/stems/${songId}/vocals`;
    const instrumentsUrl = `/stream/stems/${songId}/instruments`;

    const waitForMeta = (el) => new Promise((resolve, reject) => {
        const timeout = setTimeout(() => { cleanup(); reject(new Error('Stem metadata timeout')); }, 12000);
        const onLoaded = () => { cleanup(); resolve(); };
        const onErr = () => { cleanup(); reject(new Error('Failed to load stem stream')); };
        const cleanup = () => {
            clearTimeout(timeout);
            el.removeEventListener('loadedmetadata', onLoaded);
            el.removeEventListener('error', onErr);
        };
        el.addEventListener('loadedmetadata', onLoaded);
        el.addEventListener('error', onErr);
    });

    const vocalsReady = waitForMeta(audioElement);
    const instrumentsReady = waitForMeta(stemInstrumentsEl);

    audioElement.src = vocalsUrl;
    audioElement.playbackRate = currentRate;
    stemInstrumentsEl.src = instrumentsUrl;
    stemInstrumentsEl.playbackRate = currentRate;

    try {
        await Promise.all([vocalsReady, instrumentsReady]);
    } catch (e) {
        console.error('[Stems] Stem stream load failed, restoring original source:', e);
        _unloadStems();
        return;
    }

    // Abort if song changed or split 8D was turned off while loading
    if (!is8DSplitActive || !currentSong || currentSong.id !== songId) {
        _unloadStems();
        return;
    }

    // Sync position
    audioElement.currentTime = Math.min(currentPos, audioElement.duration || currentPos);
    stemInstrumentsEl.currentTime = audioElement.currentTime;

    // Mark stems as loaded before routing so updateAudioRouting() picks dual-source (not M/S)
    _stemsLoaded = true;
    _stemsSongId = songId;

    // Re-route audio graph to dual-source mode
    updateAudioRouting();

    // Resume playback if it was playing
    if (wasPlaying) {
        audioElement.play().catch(() => {});
        stemInstrumentsEl.play().catch(() => {});
    }

    console.log(`[Stems] Dual-source stems loaded for ${songId}`);
}

/**
 * Unload stems and restore original song source.
 * Called when Split 8D is turned off or song changes.
 */
function _unloadStems() {
    const wasPlaying = !audioElement.paused;
    const currentPos = audioElement.currentTime;
    const currentRate = audioElement.playbackRate;

    _stemsLoaded = false;
    _stemsSongId = null;
    _stopStemPolling();

    // Pause and clear instruments element
    if (stemInstrumentsEl) {
        stemInstrumentsEl.pause();
        stemInstrumentsEl.removeAttribute('src');
        stemInstrumentsEl.load(); // Reset
    }

    // Restore original song source if it was swapped
    if (_originalSongSrc && audioElement.src !== _originalSongSrc) {
        audioElement.src = _originalSongSrc;
        audioElement.playbackRate = currentRate;
        audioElement.addEventListener('loadedmetadata', function handler() {
            audioElement.removeEventListener('loadedmetadata', handler);
            audioElement.currentTime = Math.min(currentPos, audioElement.duration || currentPos);
            if (wasPlaying) audioElement.play().catch(() => {});
        }, { once: true });
    }
    _originalSongSrc = null;
}

/**
 * Called when Split 8D is toggled on — checks stems and sets up routing.
 */
async function _onSplit8DActivated() {
    if (!currentSong) {
        if (isAudioInitialized) updateAudioRouting();
        return;
    }
    const songId = currentSong.id;

    // Check if stems are already cached or currently processing
    try {
        const resp = await fetch(`/api/stems/${songId}/status`);
        const data = await resp.json();
        if (data.status === 'ready') {
            await _loadStems(songId);
            return;
        }
        if (data.status === 'processing') {
            if (isAudioInitialized) updateAudioRouting();
            _startStemPolling(songId);
            return;
        }
    } catch {}

    // Fallback to M/S while checking/separating
    if (isAudioInitialized) updateAudioRouting();

    // Check Demucs availability and trigger if possible
    const available = await _checkDemucsAvailability();
    if (available) {
        await _triggerStemSeparation(songId);
    } else {
        console.log('[Stems] Demucs not available, using M/S fallback');
    }
}

/**
 * Called when the song changes — reset stems for the new song.
 */
function _onSongChangedStemReset(newSongId) {
    if (_stemsLoaded || _stemPollTimer) {
        _unloadStems();
    }
    _originalSongSrc = null;

    // If split 8D is active, auto-check stems for the new song
    if (is8DSplitActive && is8DActive && newSongId) {
        setTimeout(() => _onSplit8DActivated(), 500); // Small delay for song load
    }
}

function enableReverb() {
    if (!isAudioInitialized) initWebAudio();
    updateAudioRouting();
}

function disableReverb() {
    if (!isAudioInitialized) return;
    updateAudioRouting();
}

// --- Visualizer ---------------------------------------------------------------
// Visualizer theme state
let vizTheme = localStorage.getItem('viz-theme') || 'standard';

function drawVisualizer() {
    requestAnimationFrame(drawVisualizer);

    const w = canvas.clientWidth  || canvas.offsetWidth  || canvas.parentElement?.clientWidth  || 0;
    const h = canvas.clientHeight || canvas.offsetHeight || 28;

    // Always clear to prevent Chrome compositing glitches
    if (w > 0 && h > 0) {
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        canvasCtx.clearRect(0, 0, w, h);
    }

    if (!isAudioInitialized || !analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray    = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    // Dynamic colors from fullscreen album art
    let c1 = '#818cf8', c2 = '#e879f9';
    if (document.body.classList.contains('fullscreen-open') && window.fsUiPrimary && window.fsUiSecondary) {
        c1 = window.fsUiPrimary;
        c2 = window.fsUiSecondary;
    }

    const barWidth = (w / bufferLength) * 2.5;
    let x = 0;

    switch (vizTheme) {

        // == Standard =================================================
        case 'standard':
        default: {
            const grad = canvasCtx.createLinearGradient(0, h, 0, 0);
            grad.addColorStop(0, c1); grad.addColorStop(1, c2);
            canvasCtx.fillStyle = grad;
            for (let i = 0; i < bufferLength; i++) {
                const barH = (dataArray[i] / 255) * h;
                if (barH < 1) { x += barWidth + 1; continue; }
                canvasCtx.beginPath();
                if (canvasCtx.roundRect) canvasCtx.roundRect(x, h - barH, barWidth - 1, barH, [3, 3, 0, 0]);
                else canvasCtx.rect(x, h - barH, barWidth - 1, barH);
                canvasCtx.fill();
                x += barWidth + 1;
            }
            break;
        }

        // == Oscilloscope Curvy =======================================
        case 'curvy': {
            const timeData = new Uint8Array(bufferLength);
            analyser.getByteTimeDomainData(timeData);

            canvasCtx.lineWidth = 3;
            canvasCtx.strokeStyle = c1;
            canvasCtx.shadowBlur = 8;
            canvasCtx.shadowColor = c1;

            canvasCtx.beginPath();
            const sliceWidth = w * 1.0 / bufferLength;
            let curX = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = timeData[i] / 128.0; 
                const y = v * h / 2;

                if (i === 0) {
                    canvasCtx.moveTo(curX, y);
                } else {
                    canvasCtx.lineTo(curX, y);
                }

                curX += sliceWidth;
            }

            canvasCtx.lineTo(w, h / 2);
            canvasCtx.stroke();
            canvasCtx.shadowBlur = 0;
            break;
        }


        // == Minimal ==================================================
        // Thin white stroke lines only - no fill
        case 'minimal': {
            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            const strokeColor = isLight ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.8)';
            const tickColor = isLight ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,1)';
            canvasCtx.strokeStyle = strokeColor;
            canvasCtx.lineWidth = 1.5;
            for (let i = 0; i < bufferLength; i++) {
                const barH = (dataArray[i] / 255) * h;
                if (barH < 1) { x += barWidth + 1; continue; }
                canvasCtx.beginPath();
                canvasCtx.moveTo(x + (barWidth / 2), h);
                canvasCtx.lineTo(x + (barWidth / 2), h - barH);
                canvasCtx.stroke();
                // Bright top tick
                canvasCtx.strokeStyle = tickColor;
                canvasCtx.beginPath();
                canvasCtx.moveTo(x, h - barH);
                canvasCtx.lineTo(x + barWidth - 1, h - barH);
                canvasCtx.stroke();
                canvasCtx.strokeStyle = strokeColor;
                x += barWidth + 1;
            }
            break;
        }

        // == Spectrum =================================================
        // Each bar cycles through the full rainbow
        case 'spectrum': {
            for (let i = 0; i < bufferLength; i++) {
                const barH = (dataArray[i] / 255) * h;
                if (barH < 1) { x += barWidth + 1; continue; }
                const hue = (i / bufferLength) * 360;
                canvasCtx.fillStyle = `hsl(${hue}, 100%, 60%)`;
                canvasCtx.beginPath();
                if (canvasCtx.roundRect) canvasCtx.roundRect(x, h - barH, barWidth - 1, barH, [3, 3, 0, 0]);
                else canvasCtx.rect(x, h - barH, barWidth - 1, barH);
                canvasCtx.fill();
                x += barWidth + 1;
            }
            break;
        }
    }
}

// --- Boot ---------------------------------------------------------------------
// --- Cursor blob --------------------------------------------------------------
function initCursorBlob() {
    const blob = document.getElementById('cursor-blob');
    if (!blob) return;

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let hasMoved = false;
    const LERP = 0.08;

    document.addEventListener('mousemove', e => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!hasMoved) {
            hasMoved = true;
            currentX = targetX;
            currentY = targetY;
            blob.style.opacity = '1';
        }
    });

    document.addEventListener('mouseleave', () => { blob.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { if (hasMoved) blob.style.opacity = '1'; });
    // Also hide when the browser window itself loses focus (e.g. moving mouse to Chrome tabs/address bar)
    window.addEventListener('blur',  () => { blob.style.opacity = '0'; });
    window.addEventListener('focus', () => { /* keep hidden until mouse re-enters page */ });

    function animate() {
        currentX += (targetX - currentX) * LERP;
        currentY += (targetY - currentY) * LERP;
        // Position the blob so its center follows the cursor
        // Use left/top instead of transform so it doesn't fight the morph animation
        blob.style.left = (currentX - blob.offsetWidth  / 2) + 'px';
        blob.style.top  = (currentY - blob.offsetHeight / 2) + 'px';
        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
}
// --- Lyrics & Notifications ---------------------------------------------------

// Track known notification IDs so we can detect truly new ones
let _knownNotifIds = new Set();
let _notifInitialLoad = true;

async function fetchNotifications() {
    try {
        const res = await fetch('/api/notifications');
        const notifs = await res.json();
        renderNotifications(notifs);
        const hasUnseen = notifs.some(n => !n.seen);
        if (hasUnseen) {
            notifDot.classList.remove('hidden');
        } else {
            notifDot.classList.add('hidden');
        }

        // Fire a FromLeft toast for new unseen notifications (skip the first load to avoid spamming on startup)
        if (!_notifInitialLoad) {
            for (const n of notifs) {
                if (!n.seen && !_knownNotifIds.has(n.id)) {
                    showToast(n.title || 'New notification', 'FromLeft', 'accent', 4000);
                }
            }
        }
        _notifInitialLoad = false;

        // Update the known set
        _knownNotifIds = new Set(notifs.map(n => n.id));
    } catch(e) { console.error('Error fetching notifications', e); }
}

function renderNotifications(notifs) {
    notifList.innerHTML = '';
    if (notifs.length === 0) {
        notifList.innerHTML = '<p style="color:var(--text-secondary); text-align:center; margin-top:40px;">No new notifications</p>';
        return;
    }
    notifs.forEach(n => {
        const div = document.createElement('div');
        div.className = 'notif-item';
        let icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>';
        
        div.innerHTML = `
            <div class="notif-item-icon">${icon}</div>
            <div class="notif-item-content">
                <div class="notif-item-title">${n.title}</div>
                <div class="notif-item-body">${n.body}</div>
                <div class="notif-item-time">${new Date(n.created_at).toLocaleString()}</div>
            </div>
        `;

        if (n.type === 'lyrics_fuzzy_match' && n.payload) {
            div.addEventListener('click', () => {
                const payload = JSON.parse(n.payload);
                fuzzyNotificationId = n.id;
                fuzzySongId = payload.songId;
                showFuzzyModal(payload.originalTitle, payload.candidates);
            });
        }
        notifList.appendChild(div);
    });
}

async function markNotificationsSeen() {
    try {
        await fetch('/api/notifications/seen', { method: 'PATCH' });
        notifDot.classList.add('hidden');
    } catch(e) {}
}

function showFuzzyModal(title, candidates) {
    document.getElementById('fuzzy-orig-title').textContent = title;
    fuzzyCandidatesList.innerHTML = '';
    selectedFuzzyCandidate = null;
    btnFuzzyConfirm.disabled = true;

    candidates.forEach(c => {
        const div = document.createElement('div');
        div.className = 'fuzzy-candidate';
        div.innerHTML = `
            <div style="flex:1;">
                <div style="font-weight:600; display:flex; justify-content:space-between;">
                    <span>${c.trackName}</span>
                    <span style="font-weight:400; color:var(--text-secondary); font-size:0.85rem;">${formatTime(c.duration)}</span>
                </div>
                <div style="font-size:0.85rem; color:var(--text-secondary); margin-top:2px;">${c.artistName} &bull; ${c.albumName}</div>
            </div>
        `;
        div.addEventListener('click', () => {
            document.querySelectorAll('.fuzzy-candidate').forEach(el => el.classList.remove('selected'));
            div.classList.add('selected');
            selectedFuzzyCandidate = c;
            btnFuzzyConfirm.disabled = false;
        });
        fuzzyCandidatesList.appendChild(div);
    });
    fuzzyModal.classList.remove('hidden');
}

async function handleFuzzyConfirm() {
    if (!navigator.onLine) {
        showToast('You are offline', 'FromBottom', 'red');
        return;
    }
    if (!selectedFuzzyCandidate) return;
    const btn = btnFuzzyConfirm;
    const oldText = btn.textContent;
    btn.textContent = 'Saving...';
    try {
        const res = await fetchWithTimeout('/api/lyrics/confirm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                songId: fuzzySongId, 
                lrclib_id: selectedFuzzyCandidate.id, 
                notificationId: fuzzyNotificationId 
            }),
            timeout: 10000
        });
        const data = await res.json();
        if (data.status === 'found') {
            showToast('Lyrics updated', 'FromBottom', 'green');
            fuzzyModal.classList.add('hidden');
            fetchNotifications(); // refresh
            if (currentSong && currentSong.id === fuzzySongId) {
                fetchLyricsForCurrentSong(); // reload in view
            }
        } else {
            showToast('Error updating lyrics', 'FromBottom', 'red');
        }
    } catch(e) {
        showToast('Error updating lyrics', 'FromBottom', 'red');
    } finally {
        btn.textContent = oldText;
    }
}

async function fetchLyricsForCurrentSong(showToastOnFail = false) {
    if (!currentSong) return;

    // Snapshot the song id so we can discard stale results if song changes
    const songIdAtFetch = currentSong.id;

    try {
        const res = await fetchWithTimeout(`/api/lyrics/${songIdAtFetch}`, { timeout: 10000 });
        const data = await res.json();

        if (!currentSong || currentSong.id !== songIdAtFetch) return;

        if (data.status === 'found') {
            const parsedLines = parseLrc(data.content);
            const isEnhanced = parsedLines.some(l => l.words && l.words.length > 0);
            currentLyrics = {
                synced: data.synced,
                enhanced: isEnhanced,
                lines: parsedLines
            };
            
            if (lyricsMode === 'cinematic' && !isEnhanced && btnFsLyrics.classList.contains('active')) {
                showToast('No word-level timestamps, falling back to standard layout', 'FromBottom', 'accent');
            }

            renderLyrics();
            
            if (btnFsLyrics.classList.contains('active')) {
                fsContent.classList.remove('layout-left', 'layout-right', 'layout-top', 'mode-cinematic');
                fsContent.classList.add(lyricsMode === 'cinematic' && isEnhanced ? 'mode-cinematic' : `layout-${lyricsPosition}`);
                fsLyrics.classList.remove('hidden');
            }
        } else if (data.status === 'fuzzy_pending') {
            // Always deactivate button - lyrics aren't loaded yet
            btnFsLyrics.classList.remove('active');
            if (showToastOnFail) {
                showToast('Found multiple lyrics. Check notifications to confirm.', 'FromBottom', 'yellow');
            }
            fetchNotifications();
        } else if (data.status === 'not_found') {
            // Always deactivate button
            btnFsLyrics.classList.remove('active');
            if (showToastOnFail) {
                showToast('No lyrics found for this song.', 'FromBottom', 'yellow');
            }
            fetchNotifications();
        } else if (data.status === 'error' || !res.ok) {
            throw new Error('Server returned an error when fetching lyrics');
        }
    } catch (e) {
        console.error('Failed to fetch lyrics:', e);
        // Always deactivate button on any error (network, timeout, offline)
        btnFsLyrics.classList.remove('active');
        if (showToastOnFail) {
            const isOffline = !navigator.onLine || e.name === 'AbortError' || e instanceof TypeError;
            if (isOffline) {
                showToast('You are offline. Cannot fetch lyrics.', 'FromBottom', 'yellow');
            } else {
                showToast('Error loading lyrics.', 'FromBottom', 'red');
            }
        }
    }
}


function parseTimecode(str) {
    // parse both [MM:SS.xx] and <MM:SS.xx>
    const m = str.match(/(\d{2}):(\d{2})\.(\d{2,3})/);
    if (!m) return null;
    return parseInt(m[1]) * 60 + parseInt(m[2]) + parseInt(m[3]) / (m[3].length === 3 ? 1000 : 100);
}

function parseLrc(lrcString) {
    const lines = lrcString.split('\n');
    const parsed = [];
    const lineTimeRegex = /^\[(\d{2}:\d{2}\.\d{2,3})\]/;
    const wordTimeRegex = /<(\d{2}:\d{2}\.\d{2,3})>/g;
    const metaRegex = /^\[[a-zA-Z]+:/;

    for (let rawLine of lines) {
        let line = rawLine.replace(/^[\uFEFF\u200B]+/, '').trim();
        const lineMatch = line.match(lineTimeRegex);
        if (lineMatch) {
            const lineTime = parseTimecode(lineMatch[1]);
            const rest = line.slice(lineMatch[0].length); // everything after [MM:SS.xx]

            // Detect enhanced (word-level) format: has <timestamp> tags
            const hasWordTimes = wordTimeRegex.test(rest);
            wordTimeRegex.lastIndex = 0; // reset after test()

            if (hasWordTimes) {
                // Parse into word tokens: [{time, text}, ...]
                // Format: word1 <t>word2 <t>word3  OR  word1<t>word2<t>word3
                const words = [];
                // Split on word-time tags, keeping delimiters
                const parts = rest.split(/(<\d{2}:\d{2}\.\d{2,3}>)/);
                let pendingTime = lineTime; // first word's time = line time
                let buf = '';
                for (let i = 0; i < parts.length; i++) {
                    const part = parts[i];
                    if (/^<\d{2}:\d{2}\.\d{2,3}>$/.test(part)) {
                        // This is a time tag. The text before it (buf) belongs to pendingTime
                        const t = buf.trim();
                        if (t) words.push({ time: pendingTime, text: t });
                        buf = '';
                        pendingTime = parseTimecode(part);
                    } else {
                        buf += part;
                    }
                }
                // flush remaining
                const t = buf.trim();
                if (t) words.push({ time: pendingTime, text: t });

                const fullText = words.map(w => w.text).join(' ');
                if (words.length > 0) {
                    parsed.push({ time: lineTime, text: fullText, words });
                }
            } else {
                // Plain synced line - strip any stray <> tags that might be present
                const text = rest.replace(/<[^>]+>/g, '').trim();
                if (text) {
                    parsed.push({ time: lineTime, text, words: null });
                }
            }
        } else if (line && !metaRegex.test(line)) {
            // Unsynced plain text
            parsed.push({ time: null, text: line, words: null });
        }
    }
    return parsed;
}

// Cached list of .lyric-line elements - rebuilt by renderLyrics(), read by updateSyncedLyrics()
let _cachedLyricLines = [];
// Track last active line/word index to skip redundant DOM writes
let _lastActiveLineIdx = -2;
let _lastActiveWordIdx = -2;

function renderLyrics() {
    lyricsInner.innerHTML = '';
    _cachedLyricLines = [];
    _lastActiveLineIdx = -2;
    _lastActiveWordIdx = -2;

    if (!currentLyrics || currentLyrics.lines.length === 0) return;

    const isCinematic = lyricsMode === 'cinematic' && currentLyrics.enhanced;

    currentLyrics.lines.forEach((line, i) => {
        const el = document.createElement('div');
        el.className = 'lyric-line';
        el.dataset.index = i;

        if (isCinematic && line.words && line.words.length > 0) {
            // Pre-build all word spans (created once, never re-created)
            line.words.forEach((word, wi) => {
                const span = document.createElement('span');
                span.className = 'lyric-word';
                span.textContent = word.text;
                span.dataset.time = word.time;
                span.dataset.wordIndex = wi;
                el.appendChild(span);
            });
        } else {
            el.textContent = line.text;
        }

        // Click-to-seek: disabled in cinematic mode
        if (!isCinematic && currentLyrics.synced && line.time !== null) {
            el.style.cursor = 'pointer';
            el.addEventListener('click', () => {
                audioElement.currentTime = line.time;
            });
        }
        lyricsInner.appendChild(el);
        _cachedLyricLines.push(el);
    });
    updateSyncedLyrics(audioElement.currentTime);
}

function updateSyncedLyrics(currentTime) {
    const fsPlayer = document.getElementById('fullscreen-player');
    if (!currentLyrics || fsLyrics.classList.contains('hidden') || (fsPlayer && fsPlayer.classList.contains('hidden'))) return;

    const lines = _cachedLyricLines;
    if (!lines.length) return;

    let activeIndex = -1;
    if (currentLyrics.synced) {
        for (let i = 0; i < currentLyrics.lines.length; i++) {
            if (currentLyrics.lines[i].time === null) continue;
            if (currentTime >= currentLyrics.lines[i].time) {
                activeIndex = i;
            } else {
                break;
            }
        }
    } else {
        activeIndex = 0;
    }

    const isTopLayout = lyricsPosition === 'top';
    const isCinematic = lyricsMode === 'cinematic' && currentLyrics.enhanced;

    // == Cinematic: fast path - only touch the active line ==================
    if (isCinematic) {
        // Deactivate previous line if it changed
        if (_lastActiveLineIdx !== activeIndex) {
            if (_lastActiveLineIdx >= 0 && _lastActiveLineIdx < lines.length) {
                lines[_lastActiveLineIdx].classList.remove('active');
                // Clear all .sung on the old line
                lines[_lastActiveLineIdx].querySelectorAll('.lyric-word.sung')
                    .forEach(s => s.classList.remove('sung'));
            }
            if (activeIndex >= 0) lines[activeIndex].classList.add('active');
            _lastActiveLineIdx = activeIndex;
            _lastActiveWordIdx = -2; // reset word tracking for new line
        }

        // Update word highlight within the active line
        if (activeIndex >= 0) {
            const wordSpans = lines[activeIndex].querySelectorAll('.lyric-word');
            let activeWordIndex = -1;
            for (let j = 0; j < wordSpans.length; j++) {
                const wt = parseFloat(wordSpans[j].dataset.time);
                if (!isNaN(wt) && currentTime >= wt) activeWordIndex = j;
                else break;
            }
            if (activeWordIndex !== _lastActiveWordIdx) {
                // Remove .sung from old word, add to new
                if (_lastActiveWordIdx >= 0 && _lastActiveWordIdx < wordSpans.length) {
                    wordSpans[_lastActiveWordIdx].classList.remove('sung');
                }
                if (activeWordIndex >= 0) {
                    const curWord = wordSpans[activeWordIndex];
                    curWord.classList.add('sung');
                    // Dynamic scaling: keep words massive, but adjust gracefully for long phrases/words
                    const textLen = (curWord.textContent || '').trim().length;
                    if (textLen > 12) {
                        curWord.style.fontSize = 'clamp(3.5rem, 9vw, 9rem)';
                    } else if (textLen > 7) {
                        curWord.style.fontSize = 'clamp(4.5rem, 12vw, 13rem)';
                    } else {
                        curWord.style.fontSize = '';
                    }
                }
                _lastActiveWordIdx = activeWordIndex;
            }
        }
        return; // no scrolling in cinematic
    }

    // == Standard / Top layout ===============================================
    lines.forEach((el, i) => {
        el.classList.remove('active', 'prev-1', 'prev-2', 'next-1', 'next-2');

        if (i === activeIndex) {
            el.classList.add('active');
        } else if (isTopLayout) {
            const offset = i - activeIndex;
            if (offset === -1) el.classList.add('prev-1');
            else if (offset === 1) el.classList.add('next-1');
        }
    });

    if (activeIndex !== -1) {
        const activeEl = lines[activeIndex];
        const containerCenter = fsLyrics.clientHeight / 2;
        const scrollTarget = activeEl.offsetTop - containerCenter + (activeEl.clientHeight / 2);
        lyricsInner.style.transform = `translateY(-${scrollTarget}px)`;
    } else {
        lyricsInner.style.transform = `translateY(0)`;
    }
}

let currentDropzone = null;

fsLyrics.addEventListener('dragstart', (e) => {
    if (lyricsMode === 'cinematic' && currentLyrics && currentLyrics.enhanced) {
        e.preventDefault();
        return; // Disable drag in cinematic mode
    }
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', 'lyrics');
    setTimeout(() => fsLyrics.style.opacity = '0.4', 0);
    // Show only the zone that differs from current layout
    const isTop = fsContent.classList.contains('layout-top');
    fsDropzoneTop.classList.toggle('hidden', isTop);   // hide top if already top
    fsDropzoneSide.classList.toggle('hidden', !isTop); // hide side if already side
});

fsLyrics.addEventListener('dragend', () => {
    if (lyricsMode === 'cinematic' && currentLyrics && currentLyrics.enhanced) return;
    fsLyrics.style.opacity = '1';
    fsDropzoneTop.classList.add('hidden');
    fsDropzoneSide.classList.add('hidden');
    fsDropzoneTop.classList.remove('dragover');
    fsDropzoneSide.classList.remove('dragover');

    if (currentDropzone) {
        fsContent.classList.remove('layout-left', 'layout-right', 'layout-top', 'mode-cinematic');
        lyricsPosition = currentDropzone;
        fsContent.classList.add(lyricsMode === 'cinematic' && currentLyrics && currentLyrics.enhanced ? 'mode-cinematic' : `layout-${currentDropzone}`);
        updateSyncedLyrics(audioElement.currentTime);
        currentDropzone = null;
    }
});

const dropzones = [
    { el: fsDropzoneTop,  pos: 'top' },
    { el: fsDropzoneSide, pos: 'left' }
];

dropzones.forEach(dz => {
    dz.el.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        dz.el.classList.add('dragover');
        currentDropzone = dz.pos;
    });
    dz.el.addEventListener('dragleave', (e) => {
        // Only remove if we're truly leaving this element (not entering a child)
        if (!dz.el.contains(e.relatedTarget)) {
            dz.el.classList.remove('dragover');
            if (currentDropzone === dz.pos) currentDropzone = null;
        }
    });
    dz.el.addEventListener('drop', (e) => {
        e.preventDefault();
        dz.el.classList.remove('dragover');
        // Apply layout immediately on drop (dragend will also fire and skip since currentDropzone already set)
        fsContent.classList.remove('layout-left', 'layout-right', 'layout-top', 'mode-cinematic');
        lyricsPosition = dz.pos;
        fsContent.classList.add(lyricsMode === 'cinematic' && currentLyrics && currentLyrics.enhanced ? 'mode-cinematic' : `layout-${dz.pos}`);
        fsDropzoneTop.classList.add('hidden');
        fsDropzoneSide.classList.add('hidden');
        fsLyrics.style.opacity = '1';
        updateSyncedLyrics(audioElement.currentTime);
        currentDropzone = null; // prevent dragend from double-applying
    });
});

// Script is loaded at end of <body>, DOM is already ready - no need for DOMContentLoaded
(function initEventListeners() {
    // --- Notification & Lyrics Events ---
    btnNotifications.addEventListener('click', () => {
        let prevView = null;
        Object.entries(views).forEach(([k, v]) => {
            if (v && !v.classList.contains('hidden') && k !== 'notifications') prevView = k;
        });
        switchView('notifications');
        btnNotifBack.dataset.prev = prevView || 'home';
        markNotificationsSeen();
    });

    const btnFuzzyCancel = document.getElementById('btn-fuzzy-cancel');
    const btnFuzzyClose = document.getElementById('btn-fuzzy-close');

    btnNotifBack.addEventListener('click', () => switchView(btnNotifBack.dataset.prev || 'home'));

    const btnAppSettings = document.getElementById('btn-app-settings');
    const btnAppSettingsBack = document.getElementById('btn-app-settings-back');
    if (btnAppSettings) {
        btnAppSettings.addEventListener('click', () => {
            let prevView = null;
            Object.entries(views).forEach(([k, v]) => {
                if (v && !v.classList.contains('hidden') && k !== 'appSettings') prevView = k;
            });
            switchView('appSettings');
            if (btnAppSettingsBack) btnAppSettingsBack.dataset.prev = prevView || 'home';
        });
    }
    if (btnAppSettingsBack) {
        btnAppSettingsBack.addEventListener('click', () => switchView(btnAppSettingsBack.dataset.prev || 'home'));
    }

    btnClearNotifs.addEventListener('click', async () => {
        const items = document.querySelectorAll('.notif-item');
        items.forEach(el => el.style.opacity = '0');
        setTimeout(async () => {
            await fetch('/api/notifications', { method: 'DELETE' });
            renderNotifications([]);
        }, 300);
    });

    if (btnFuzzyCancel) btnFuzzyCancel.addEventListener('click', () => fuzzyModal.classList.add('hidden'));
    if (btnFuzzyClose) btnFuzzyClose.addEventListener('click', () => fuzzyModal.classList.add('hidden'));
    if (btnFuzzyConfirm) btnFuzzyConfirm.addEventListener('click', handleFuzzyConfirm);

    if (btnFsLyrics) {
        btnFsLyrics.addEventListener('click', () => {
            console.log('[Lyrics] btn clicked. currentSong:', currentSong, 'currentLyrics:', currentLyrics);
            if (!currentSong) {
                showToast('No song playing.', 'FromBottom', 'red');
                return;
            }
            
            // Toggle logic: if we already have a lyrics layout, remove it
            const hasLayout = !fsLyrics.classList.contains('hidden');
            console.log('[Lyrics] hasLayout:', hasLayout, 'fsContent classes:', fsContent.className);
            
            if (hasLayout) {
                fsContent.classList.remove('layout-left', 'layout-right', 'layout-top', 'mode-cinematic');
                fsLyrics.classList.add('hidden');
                btnFsLyrics.classList.remove('active');
            } else {
                btnFsLyrics.classList.add('active');
                
                if (!currentLyrics) {
                    fetchLyricsForCurrentSong(true);
                } else {
                    if (currentLyrics.lines && currentLyrics.lines.length > 0) {
                        if (lyricsMode === 'cinematic' && !currentLyrics.enhanced) {
                            showToast('No word-level timestamps, falling back to standard layout', 'FromBottom', 'accent');
                        }
                        fsContent.classList.remove('layout-left', 'layout-right', 'layout-top', 'mode-cinematic');
                        fsContent.classList.add(lyricsMode === 'cinematic' && currentLyrics.enhanced ? 'mode-cinematic' : `layout-${lyricsPosition}`);
                        fsLyrics.classList.remove('hidden');
                        renderLyrics();
                    } else {
                        showToast('No lyrics found for this song.', 'FromBottom', 'yellow');
                        btnFsLyrics.classList.remove('active');
                    }
                }
            }
        });
    }
    
    audioElement.addEventListener('timeupdate', () => {
        if (currentLyrics) updateSyncedLyrics(audioElement.currentTime);
    });

    fetchNotifications();
    setInterval(fetchNotifications, 30000);

    const btnRefreshExplore = document.getElementById('btn-refresh-explore');
    if (btnRefreshExplore) {
        btnRefreshExplore.addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            btn.classList.add('spinning');
            try {
                const res = await fetch('/api/library');
                allSongs = await res.json();
                renderExploreSongs();
                showToast('Library refreshed!', 'FromBottom', 'green');
            } catch (err) {
                console.error('Failed to refresh library:', err);
                showToast('Failed to refresh library', 'FromBottom', 'red');
            } finally {
                setTimeout(() => btn.classList.remove('spinning'), 500);
            }
        });
    }

    // == Discovery Modal ======================================================
    const discoveryOverlay  = document.getElementById('discovery-overlay');
    const btnDiscovery      = document.getElementById('btn-discovery');
    const btnCloseDiscovery = document.getElementById('btn-close-discovery');
    const discYtInput       = document.getElementById('disc-yt-input');
    const discYtResults     = document.getElementById('disc-yt-results');
    const discLyricsSongInput    = document.getElementById('disc-lyrics-song-input');
    const discLyricsSongDropdown = document.getElementById('disc-lyrics-song-dropdown');
    const discLyricsResults      = document.getElementById('disc-lyrics-results');

    let discSelectedSongId = null;

    openDiscovery = function(section = 'download') {
        // Exit fullscreen if active so the discovery modal is fully visible
        const fsPlayer = document.getElementById('fullscreen-player');
        if (fsPlayer && !fsPlayer.classList.contains('hidden')) {
            window.toggleFullscreen && window.toggleFullscreen();
        }
        discoveryOverlay.classList.remove('hidden');
        // Force reflow before adding visible so transition fires
        requestAnimationFrame(() => {
            requestAnimationFrame(() => discoveryOverlay.classList.add('visible'));
        });
        switchDiscoverySection(section);
        updateTitlebarPage('Discovery');
    };
    window.openDiscovery = openDiscovery;

    function closeDiscovery() {
        discoveryOverlay.classList.remove('visible');
        discoveryOverlay.addEventListener('transitionend', () => {
            discoveryOverlay.classList.add('hidden');
        }, { once: true });
        // Restore title to currently visible view
        let activeView = 'Home';
        if (views.explore && !views.explore.classList.contains('hidden')) activeView = 'Explore';
        else if (views.library && !views.library.classList.contains('hidden')) activeView = 'Library';
        else if (views.notifications && !views.notifications.classList.contains('hidden')) activeView = 'Notifications';
        else if (views.appSettings && !views.appSettings.classList.contains('hidden')) activeView = 'Settings';
        else if (views.playlist && !views.playlist.classList.contains('hidden')) activeView = 'Playlist';
        else if (views.settings && !views.settings.classList.contains('hidden')) activeView = 'Settings';
        updateTitlebarPage(activeView);
    }

    function switchDiscoverySection(name) {
        document.querySelectorAll('.discovery-nav-item').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.section === name);
        });
        document.querySelectorAll('.discovery-section').forEach(sec => {
            sec.classList.toggle('active', sec.id === `disc-section-${name}`);
        });
        if (name === 'covers') loadCoverArtSection('no-cover');
    }

    // Open / close
    btnDiscovery?.addEventListener('click', () => openDiscovery());
    btnCloseDiscovery?.addEventListener('click', closeDiscovery);
    discoveryOverlay?.addEventListener('click', (e) => {
        if (e.target === discoveryOverlay) closeDiscovery();
    });

    // Nav switching
    document.querySelectorAll('.discovery-nav-item').forEach(btn => {
        btn.addEventListener('click', () => switchDiscoverySection(btn.dataset.section));
    });

    // ESC to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !discoveryOverlay.classList.contains('hidden')) closeDiscovery();
    });

    // == Cover Art Manager ===========================================
    let _coverLibCache = null;

    async function getCoverLib() {
        if (!_coverLibCache) {
            const res = await fetch('/api/library');
            _coverLibCache = await res.json();
        }
        return _coverLibCache;
    }

    function invalidateCoverCache() { _coverLibCache = null; }

    async function loadCoverArtSection(filter) {
        const container = document.getElementById('disc-covers-results');
        const query = (document.getElementById('disc-covers-search-input')?.value || '').trim().toLowerCase();
        document.querySelectorAll('.disc-filter-chip').forEach(c => {
            c.classList.toggle('active', c.dataset.filter === filter);
        });
        container.innerHTML = '<p class="disc-empty-hint">Loading…</p>';
        try {
            const songs = await getCoverLib();
            let filtered;
            switch (filter) {
                case 'no-cover': filtered = songs.filter(s => !s.hasAnyCover); break;
                case 'id3': filtered = songs.filter(s => s.hasID3Cover && !s.hasCustomCover && !s.hasItunesCover); break;
                case 'itunes': filtered = songs.filter(s => s.hasItunesCover); break;
                case 'reverted': filtered = songs.filter(s => s.coverReverted); break;
                case 'custom': filtered = songs.filter(s => s.hasCustomCover); break;
                case 'all':
                default: filtered = songs;
            }
            if (query) {
                filtered = filtered.filter(s =>
                    (s.title || '').toLowerCase().includes(query) ||
                    (s.artist || '').toLowerCase().includes(query)
                );
            }
            if (filtered.length === 0) {
                container.innerHTML = `<p class="disc-empty-hint">${query ? 'No matching songs found' : 'No songs match this filter'}</p>`;
                return;
            }
            container.innerHTML = '';
            for (const song of filtered) {
                container.appendChild(buildCoverRow(song, filter));
            }
        } catch (e) {
            container.innerHTML = '<p class="disc-empty-hint">Failed to load library</p>';
        }
    }

    document.getElementById('disc-covers-search-input')?.addEventListener('input', () => {
        const activeChip = document.querySelector('.disc-filter-chip.active');
        loadCoverArtSection(activeChip ? activeChip.dataset.filter : 'no-cover');
    });

    function getCoverBadge(song) {
        if (song.hasCustomCover) return ['custom', 'User Upload'];
        if (song.hasItunesCover) return ['itunes', 'iTunes'];
        if (song.hasID3Cover)    return ['id3', 'Embedded'];
        if (song.coverReverted)  return ['reverted', 'Reverted'];
        return ['no-cover', 'No Cover'];
    }

    function buildCoverRow(song, activeFilter) {
        const row = document.createElement('div');
        row.className = 'disc-cover-row';
        row.dataset.id = song.id;

        const hasCover = song.hasCustomCover || song.hasItunesCover || song.hasID3Cover;
        const thumbHtml = hasCover
            ? `<img class="disc-cover-thumb" src="/api/cover/${song.id}?t=${Date.now()}" alt="">`
            : `<div class="disc-cover-thumb-placeholder"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>`;

        const [badgeClass, badgeText] = getCoverBadge(song);

        let actions = `<label class="disc-cover-btn" title="Upload cover" style="cursor:pointer;">
            Upload<input type="file" accept="image/jpeg,image/png" style="display:none" onchange="discCoverUpload(this,'${song.id}')">
        </label>`;
        if (song.hasItunesCover) {
            actions += `<button class="disc-cover-btn danger" onclick="discCoverRevert('${song.id}', this)">Revert</button>`;
        }
        if (!song.hasItunesCover && !song.hasCustomCover && !song.coverReverted) {
            actions += `<button class="disc-cover-btn" onclick="discCoverFetch('${song.id}','${escHtml(song.title)}','${escHtml(song.artist)}', this)">Auto-fetch</button>`;
        }
        if (song.coverReverted) {
            actions += `<button class="disc-cover-btn" onclick="discCoverUnrevert('${song.id}', this)">Allow Auto-fetch</button>`;
        }

        row.innerHTML = `
            ${thumbHtml}
            <div class="disc-cover-info">
                <div class="disc-cover-title">${escHtml(song.title)}</div>
                <div class="disc-cover-artist">${escHtml(song.artist)}</div>
            </div>
            <span class="disc-cover-badge ${badgeClass}">${badgeText}</span>
            <div class="disc-cover-actions">${actions}</div>
        `;
        return row;
    }

    function escHtml(str) {
        return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    }

    window.discCoverUpload = async function(input, songId) {
        if (!input.files || !input.files[0]) return;
        const rawFile = input.files[0];
        input.value = '';
        const cropped = await window.openImageCropper({ file: rawFile, title: 'Crop Song Cover Art' });
        if (!cropped) return;
        const fd = new FormData();
        fd.append('cover', cropped.file);
        fd.append('id', songId);
        try {
            const res = await fetch('/api/upload-cover', { method: 'POST', body: fd });
            if (res.ok) {
                invalidateCoverCache();
                showToast('Cover uploaded!', 'FromBottom', 'green');
                const activeChip = document.querySelector('.disc-filter-chip.active');
                if (activeChip) loadCoverArtSection(activeChip.dataset.filter);
                coverBustMap[songId] = Date.now();
                refreshCoverImages();
            } else {
                showToast('Upload failed', 'FromBottom', 'red');
            }
        } catch (e) { showToast('Upload failed', 'FromBottom', 'red'); }
    };

    window.discCoverRevert = async function(songId, btn) {
        btn.disabled = true;
        try {
            const res = await fetch(`/api/itunes-cover/${encodeURIComponent(songId)}`, { method: 'DELETE' });
            if (res.ok) {
                invalidateCoverCache();
                showToast('Reverted - iTunes art removed, auto-fetch blocked', 'FromBottom', 'green');
                coverBustMap[songId] = Date.now();
                refreshCoverImages();
                const activeChip = document.querySelector('.disc-filter-chip.active');
                if (activeChip) loadCoverArtSection(activeChip.dataset.filter);
            } else {
                showToast('Revert failed', 'FromBottom', 'red');
                btn.disabled = false;
            }
        } catch (e) { showToast('Revert failed', 'FromBottom', 'red'); btn.disabled = false; }
    };

    window.discCoverFetch = async function(songId, title, artist, btn) {
        btn.disabled = true;
        try {
            const res = await fetch('/api/fetch-cover', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ songs: [{ id: songId, title, artist, forceOnline: false }] })
            });
            const data = await res.json();
            const result = data.results?.[0];
            if (result?.success) {
                invalidateCoverCache();
                showToast('Cover art fetched!', 'FromBottom', 'green');
                coverBustMap[songId] = Date.now();
                refreshCoverImages();
                const activeChip = document.querySelector('.disc-filter-chip.active');
                if (activeChip) loadCoverArtSection(activeChip.dataset.filter);
            } else {
                showToast(`No cover found (${result?.reason || 'unknown'})`, 'FromBottom', 'red');
                btn.disabled = false;
            }
        } catch (e) { showToast('Fetch failed', 'FromBottom', 'red'); btn.disabled = false; }
    };

    window.discCoverUnrevert = async function(songId, btn) {
        btn.disabled = true;
        try {
            await fetch('/api/save-settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: songId, clearCoverReverted: true })
            });
            invalidateCoverCache();
            showToast('Auto-fetch re-enabled for this song', 'FromBottom', 'green');
            const activeChip = document.querySelector('.disc-filter-chip.active');
            if (activeChip) loadCoverArtSection(activeChip.dataset.filter);
        } catch (e) { showToast('Failed', 'FromBottom', 'red'); btn.disabled = false; }
    };

    document.querySelectorAll('.disc-filter-chip').forEach(chip => {
        chip.addEventListener('click', () => loadCoverArtSection(chip.dataset.filter));
    });    // == YouTube Search ========================================================
    function formatDuration(secs) {
        if (!secs) return '';
        const m = Math.floor(secs / 60);
        const s = Math.floor(secs % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    async function searchYouTube(q) {
        if (!navigator.onLine) {
            discYtResults.innerHTML = '<p class="disc-empty-hint">No internet connection</p>';
            showToast('You are offline', 'FromBottom', 'red');
            return;
        }
        discYtResults.innerHTML = '<p class="disc-empty-hint">Searching…</p>';
        try {
            const res = await fetchWithTimeout(`/api/discovery/search?q=${encodeURIComponent(q)}`, { timeout: 15000 });
            const items = await res.json();
            if (!items.length) {
                discYtResults.innerHTML = '<p class="disc-empty-hint">No results found</p>';
                return;
            }
            discYtResults.innerHTML = '';
            items.forEach(item => {
                const card = document.createElement('div');
                card.className = 'yt-result';
                card.innerHTML = `
                    <img class="yt-thumb" src="${item.thumbnail}" alt="" loading="lazy" onerror="this.style.background='var(--btn-bg)'">
                    <div class="yt-info">
                        <div class="yt-title" title="${item.title}">${item.title}</div>
                        <div class="yt-meta">${item.channel}${item.duration ? ' · ' + formatDuration(item.duration) : ''}</div>
                    </div>
                    <div class="yt-actions">
                        <button class="btn-yt-open" title="Open on YouTube">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                            Open
                        </button>
                        <button class="btn-yt-download" data-id="${item.id}" data-title="${item.title.replace(/"/g,'&quot;')}">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            Download
                        </button>
                    </div>`;

                card.querySelector('.btn-yt-open').addEventListener('click', () => {
                    window.open(`https://www.youtube.com/watch?v=${item.id}`, '_blank');
                });
                card.querySelector('.btn-yt-download').addEventListener('click', async (e) => {
                    await downloadYtTrack(item.id, item.title, e.currentTarget);
                });
                discYtResults.appendChild(card);
            });
        } catch (err) {
            let msg = 'Search failed';
            if (err.name === 'AbortError' || err.message.includes('timeout')) msg = 'Server timeout. Please try again.';
            else if (err.message === 'Failed to fetch') msg = 'Server unreachable. Please check connection.';
            
            discYtResults.innerHTML = `<p class="disc-empty-hint">${msg}</p>`;
            showToast(msg, 'FromBottom', 'red');
            console.error('[Discovery] YT search error:', err);
        }
    }

    async function downloadYtTrack(videoId, title, btn) {
        if (!navigator.onLine) {
            showToast('You are offline', 'FromBottom', 'red');
            return;
        }

        animateDownloadToBadge(btn);
        const ytJobId = DownloadManager.addJob({
            type: 'download',
            title: title || 'YouTube Track',
            details: 'Connecting & downloading...'
        });
        
        // Progress SVG state
        btn.classList.add('loading');
        btn.innerHTML = `
            <svg class="progress-ring" width="20" height="20" viewBox="0 0 24 24" style="transform: rotate(-90deg);">
                <circle cx="12" cy="12" r="10" fill="transparent" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
                <circle class="progress-ring-fill" cx="12" cy="12" r="10" fill="transparent" stroke="var(--accent-purple)" stroke-width="2" stroke-dasharray="62.83" stroke-dashoffset="62.83" style="transition: stroke-dashoffset 0.2s linear; stroke-linecap: round;"/>
            </svg>
        `;
        const circle = btn.querySelector('.progress-ring-fill');
        const circumference = 62.83; // 2 * PI * 10

        try {
            const res = await fetch('/api/discovery/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ videoId, title })
            });

            if (!res.ok) {
                let errText = `Server error (${res.status})`;
                try {
                    const errJson = await res.json();
                    if (errJson && errJson.error) errText = errJson.error;
                } catch {}
                throw new Error(errText);
            }

            if (!res.body) throw new Error('ReadableStream not yet supported in this browser.');

            const reader = res.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let success = false;
            let filename = '';
            let streamError = null;
            let remainder = '';

            function processStreamLine(rawLine) {
                try {
                    const data = JSON.parse(rawLine);
                    if (data.progress !== undefined) {
                        const pct = Math.min(100, Math.max(0, parseFloat(data.progress)));
                        const offset = circumference - (pct / 100) * circumference;
                        circle.style.strokeDashoffset = offset;
                        DownloadManager.updateProgress(ytJobId, pct);
                    }
                    if (data.success === true) {
                        success = true;
                        if (data.filename) filename = data.filename;
                        circle.style.strokeDashoffset = 0;
                    } else if (data.success === false) {
                        streamError = data.error || 'Download failed on server';
                    }
                } catch (e) {
                    console.warn('[Discovery] parseStreamLine skip:', rawLine);
                }
            }

            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    if (remainder.trim()) processStreamLine(remainder.trim());
                    break;
                }

                const chunk = remainder + decoder.decode(value, { stream: true });
                const lines = chunk.split('\n');
                remainder = lines.pop();

                for (const line of lines) {
                    if (line.trim()) processStreamLine(line.trim());
                }
            }

            if (streamError) {
                throw new Error(streamError);
            }

            if (!success) {
                throw new Error('Download stream ended unexpectedly');
            }

            // Done state
            DownloadManager.completeJob(ytJobId, { filename });
            btn.classList.remove('loading');
            btn.classList.add('done');
            btn.innerHTML = `
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
                Done`;

            // Silently refresh library in background
            fetch('/api/library').then(r => r.json()).then(songs => {
                allSongs = songs;
                renderExploreSongs();
            }).catch(() => {});

            showToast(`"${filename.replace(/\.mp3$/i,'')}" downloaded`, 'FromRight', 'green', 4000);

        } catch (err) {
            btn.classList.remove('loading');
            btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Retry`;
            DownloadManager.failJob(ytJobId, err.message || 'Download failed');
            
            let msg = 'Download failed';
            if (err.name === 'AbortError' || err.message.includes('timeout')) msg = 'Download timed out. Server might be busy.';
            else if (err.message === 'Failed to fetch') msg = 'Server offline or unreachable.';
            else msg = err.message || msg;
            
            showToast(msg, 'FromBottom', 'red');
            console.error('[Discovery] download error:', err);
        }
    }

    discYtInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const q = discYtInput.value.trim();
            if (q) searchYouTube(q);
        }
    });

    // == Lyrics Manager ========================================================
    function renderLyricsSongDropdown() {
        if (!discLyricsSongInput || !discLyricsSongDropdown) return;
        const q = discLyricsSongInput.value.trim().toLowerCase();
        const matches = (q
            ? allSongs.filter(s =>
                (s.title || '').toLowerCase().includes(q) ||
                (s.artist || '').toLowerCase().includes(q)
              )
            : allSongs
        ).slice(0, 10);

        if (!matches.length) {
            discLyricsSongDropdown.innerHTML = `<div class="disc-empty-hint" style="padding:14px 0;">No matching songs</div>`;
            discLyricsSongDropdown.classList.remove('hidden');
            return;
        }
        discLyricsSongDropdown.innerHTML = '';
        matches.forEach(song => {
            const opt = document.createElement('div');
            opt.className = 'disc-song-option';
            opt.innerHTML = `
                <img class="disc-song-option-thumb" src="${getCoverUrl(song)}" onerror="this.src='/api/cover/default'" alt="">
                <div class="disc-song-option-meta">
                    <div class="disc-song-option-title">${escHtml(song.title || 'Unknown Title')}</div>
                    <div class="disc-song-option-artist">${escHtml(song.artist || 'Unknown Artist')}</div>
                </div>
            `;
            opt.addEventListener('click', () => {
                discSelectedSongId = song.id;
                discLyricsSongInput.value = `${song.artist || 'Unknown'} - ${song.title}`;
                discLyricsSongDropdown.classList.add('hidden');
                loadLyricsCandidates(song.id);
            });
            discLyricsSongDropdown.appendChild(opt);
        });
        discLyricsSongDropdown.classList.remove('hidden');
    }

    discLyricsSongInput?.addEventListener('input', renderLyricsSongDropdown);
    discLyricsSongInput?.addEventListener('focus', renderLyricsSongDropdown);

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
        if (!discLyricsSongDropdown?.contains(e.target) && e.target !== discLyricsSongInput) {
            discLyricsSongDropdown?.classList.add('hidden');
        }
    });

    async function loadLyricsCandidates(songId) {
        discLyricsResults.innerHTML = '';
        
        // --- 1. Inject Upload Button ---
        const uploadDiv = document.createElement('div');
        uploadDiv.className = 'lyric-upload-container';
        uploadDiv.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 12px 16px; background: rgba(255,255,255,0.05); border-radius: 8px; border: 1px dashed rgba(255,255,255,0.1);';
        uploadDiv.innerHTML = `
            <div>
                <div style="font-weight: 500; font-size: 0.95rem; margin-bottom: 4px; color: var(--text-primary);">Have your own lyrics?</div>
                <div style="font-size: 0.8rem; color: var(--text-secondary);">Upload a .lrc or .txt file directly</div>
            </div>
            <label class="btn-glass" style="cursor: pointer; padding: 6px 14px; font-size: 0.85rem;">
                Upload File
                <input type="file" id="lyrics-upload-input" accept=".lrc,.txt" style="display: none;">
            </label>
        `;
        discLyricsResults.appendChild(uploadDiv);

        uploadDiv.querySelector('#lyrics-upload-input').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async (ev) => {
                const content = ev.target.result;
                try {
                    const upRes = await fetch(`/api/lyrics/upload/${songId}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ content })
                    });
                    const upData = await upRes.json();
                    if (upData.success) {
                        showToast('Lyrics uploaded successfully!', 'FromBottom', 'green');
                        if (currentSong && currentSong.id === songId) {
                            currentLyrics = null;
                            fetchLyricsForCurrentSong();
                        }
                    } else {
                        throw new Error(upData.error || 'Upload failed');
                    }
                } catch (err) {
                    console.error(err);
                    showToast('Failed to upload lyrics', 'FromBottom', 'red');
                }
            };
            reader.readAsText(file);
        });

        const onlineResults = document.createElement('div');
        discLyricsResults.appendChild(onlineResults);

        // --- 2. Fetch Online Lyrics ---
        if (!navigator.onLine) {
            onlineResults.innerHTML = '<p class="disc-empty-hint">No internet connection</p>';
            return;
        }
        
        onlineResults.innerHTML = '<p class="disc-empty-hint">Searching LRCLIB…</p>';
        try {
            const res = await fetchWithTimeout(`/api/discovery/lyrics-candidates?songId=${songId}`, { timeout: 10000 });
            const candidates = await res.json();
            if (!candidates.length) {
                onlineResults.innerHTML = '<p class="disc-empty-hint">No online lyrics found for this song</p>';
                return;
            }
            onlineResults.innerHTML = '';
            candidates.forEach(c => {
                const row = document.createElement('div');
                row.className = 'lyric-candidate';
                const dur = c.duration ? formatDuration(c.duration) : '';
                const badge = c.hasSynced
                    ? '<span class="lyric-synced-badge">Synced</span>'
                    : '<span class="lyric-plain-badge">Plain</span>';
                
                const pillHtml = c.isCurrent ? '<span class="lyric-current-pill" style="font-size: 0.65rem; background: var(--accent-purple); color: #fff; padding: 2px 6px; border-radius: 12px; margin-left: 8px; vertical-align: middle;">Current</span>' : '';
                const btnContent = c.isCurrent ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right: 4px;"><polyline points="20 6 9 17 4 12"/></svg> Saved' : 'Use This';
                const btnClass = c.isCurrent ? 'btn-use-lyric done' : 'btn-use-lyric';
                
                row.innerHTML = `
                    <div class="lyric-candidate-info">
                        <div class="lyric-candidate-title">${c.trackName}${pillHtml}</div>
                        <div class="lyric-candidate-meta">${c.artistName}${c.albumName ? ' · ' + c.albumName : ''}${dur ? ' · ' + dur : ''}</div>
                    </div>
                    ${badge}
                    <button class="${btnClass}">${btnContent}</button>`;
                row.querySelector('.btn-use-lyric').addEventListener('click', async (e) => {
                    await saveLyric(songId, c.trackId, e.currentTarget, c.trackName);
                });
                onlineResults.appendChild(row);
            });
        } catch (err) {
            onlineResults.innerHTML = '<p class="disc-empty-hint">Failed to load candidates</p>';
            console.error('[Discovery] lyrics candidates error:', err);
        }
    }

    async function saveLyric(songId, trackId, btn, trackName) {
        if (!navigator.onLine) {
            showToast('You are offline', 'FromBottom', 'red');
            return;
        }
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = 'Saving…';
        try {
            const res = await fetchWithTimeout('/api/discovery/lyrics-save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ songId, trackId }),
                timeout: 10000
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error || 'Save failed');

            // Reset other buttons
            const allRows = btn.closest('.disc-results').querySelectorAll('.lyric-candidate');
            allRows.forEach(r => {
                const b = r.querySelector('.btn-use-lyric');
                if (b && b !== btn) {
                    b.classList.remove('done');
                    b.innerHTML = 'Use This';
                    b.disabled = false;
                }
                const pill = r.querySelector('.lyric-current-pill');
                if (pill) pill.remove();
            });

            btn.classList.add('done');
            btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right: 4px;"><polyline points="20 6 9 17 4 12"/></svg> Saved`;
            
            const titleDiv = btn.closest('.lyric-candidate').querySelector('.lyric-candidate-title');
            if (titleDiv && !titleDiv.querySelector('.lyric-current-pill')) {
                titleDiv.insertAdjacentHTML('beforeend', '<span class="lyric-current-pill" style="font-size: 0.65rem; background: var(--accent-purple); color: #fff; padding: 2px 6px; border-radius: 12px; margin-left: 8px; vertical-align: middle;">Current</span>');
            }

            // Invalidate lyrics cache for current song if it's the same
            if (currentSong && currentSong.id === songId) {
                currentLyrics = null;
            }

            showToast(`Lyrics updated`, 'FromBottom', 'green');
        } catch (err) {
            btn.disabled = false;
            btn.innerHTML = orig;
            showToast('Failed to save lyrics', 'FromBottom', 'red');
            console.error('[Discovery] save lyric error:', err);
        }
    }
    // =========================================================================

    function initAppSettings() {
        const settingsRaw = localStorage.getItem('lofi-settings');
        const settings = settingsRaw ? JSON.parse(settingsRaw) : { lyricsMode: 'standard' };

        // == Dynamic App Version Sync (Reads package.json via Electron/Server) ==
        let _cachedAppVersion = null;

        async function fetchAppVersion() {
            if (_cachedAppVersion) return _cachedAppVersion;

            // 1. Electron Desktop IPC (app.getVersion() reflects package.json)
            if (window.electronAPI && typeof window.electronAPI.getVersion === 'function') {
                try {
                    const ver = await window.electronAPI.getVersion();
                    if (ver) {
                        _cachedAppVersion = String(ver).replace(/^v/, '');
                        return _cachedAppVersion;
                    }
                } catch(e) {}
            }

            // 2. Server API fallback (/api/version reads package.json)
            try {
                const res = await fetch('/api/version');
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.version) {
                        _cachedAppVersion = String(data.version).replace(/^v/, '');
                        return _cachedAppVersion;
                    }
                }
            } catch(e) {}

            try {
                const res = await fetch('/api/about');
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.version) {
                        _cachedAppVersion = String(data.version).replace(/^v/, '');
                        return _cachedAppVersion;
                    }
                }
            } catch(e) {}

            return '3.0.0';
        }

        async function syncVersionToUI() {
            try {
                const rawVer = await fetchAppVersion();
                const displayVer = `v${rawVer}`;

                const vEl = document.getElementById('about-version');
                const vBadge = document.getElementById('about-version-badge');
                const updateBadge = document.getElementById('updates-current-version-badge');
                const updatesStatus = document.getElementById('updates-status-text');

                if (vEl) vEl.textContent = rawVer;
                if (vBadge) vBadge.textContent = displayVer;
                if (updateBadge) updateBadge.textContent = displayVer;
                if (updatesStatus && (updatesStatus.textContent.includes('up to date') || updatesStatus.textContent.includes('installation is up to date'))) {
                    updatesStatus.textContent = `Baladio is up to date (${displayVer}).`;
                }
            } catch (err) {
                console.warn('[Version] Failed to sync version to UI:', err);
            }
        }

        // Initialize version UI immediately on boot
        syncVersionToUI();

        // == Sidebar navigation ======================================
        const navItems = document.querySelectorAll('.settings-nav-item');
        const panels = document.querySelectorAll('.settings-panel');

        navItems.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.panel;
                navItems.forEach(b => b.classList.remove('active'));
                panels.forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                const targetPanel = document.getElementById(target);
                if (targetPanel) targetPanel.classList.add('active');
                if (target === 'panel-updates' || target === 'panel-about') {
                    syncVersionToUI();
                }
                if (target === 'panel-data') {
                    if (typeof loadSongsFolderSetting === 'function') loadSongsFolderSetting();
                    if (typeof refreshServerStatus === 'function') refreshServerStatus();
                }
                if (target === 'panel-widget') {
                    if (typeof loadWidgetSettingsToUI === 'function') loadWidgetSettingsToUI();
                }
            });
        });

        // == Toggles =================================================
        const chkAutoplay = document.getElementById('setting-autoplay');
        const chkOnline = document.getElementById('setting-online-covers');
        const rdoLyricsStd = document.getElementById('setting-lyrics-standard');

        if (chkAutoplay) {
            chkAutoplay.checked = !!settings.autoplay;
            chkAutoplay.addEventListener('change', e => {
                settings.autoplay = e.target.checked;
                localStorage.setItem('lofi-settings', JSON.stringify(settings));
            });
        }

        // == Launch on OS Startup ====================================
        const chkLaunchStartup = document.getElementById('setting-launch-startup');
        if (chkLaunchStartup) {
            if (window.electronAPI && typeof window.electronAPI.getAutoLaunch === 'function') {
                // Read current state from Electron
                window.electronAPI.getAutoLaunch().then(result => {
                    chkLaunchStartup.checked = !!result.openAtLogin;
                }).catch(() => {});

                chkLaunchStartup.addEventListener('change', async (e) => {
                    try {
                        await window.electronAPI.setAutoLaunch(e.target.checked);
                        showToast(
                            e.target.checked
                                ? 'Baladio will launch on startup'
                                : 'Startup launch disabled',
                            'FromBottom', 'green'
                        );
                    } catch (err) {
                        showToast('Failed to update startup setting', 'FromBottom', 'red');
                        chkLaunchStartup.checked = !e.target.checked; // revert
                    }
                });
            } else {
                // Not running in Electron desktop app - hide the row
                const row = document.getElementById('row-launch-startup');
                if (row) row.style.display = 'none';
            }
        }

        // == Minimize to Tray on Close ================================
        const chkCloseTray = document.getElementById('setting-close-to-tray');
        if (chkCloseTray) {
            if (window.electronAPI && typeof window.electronAPI.getCloseTray === 'function') {
                // Read current value from Electron (defaults to true)
                window.electronAPI.getCloseTray().then(result => {
                    chkCloseTray.checked = result.closeToTray !== false;
                }).catch(() => { chkCloseTray.checked = true; });

                chkCloseTray.addEventListener('change', async (e) => {
                    try {
                        await window.electronAPI.setCloseTray(e.target.checked);
                        showToast(
                            e.target.checked
                                ? 'Closing will minimize Baladio to tray'
                                : 'Closing will exit Baladio',
                            'FromBottom', 'green'
                        );
                    } catch (err) {
                        showToast('Failed to update close behavior', 'FromBottom', 'red');
                        chkCloseTray.checked = !e.target.checked; // revert
                    }
                });
            } else {
                // Not Electron — hide the row
                const row = document.getElementById('row-close-to-tray');
                if (row) row.style.display = 'none';
            }
        }

        // == Desktop Floating Widget Settings & Live Preview ==========
        const chkWidgetEnable = document.getElementById('setting-widget-enable');
        const rdoWidgetTriggers = document.querySelectorAll('input[name="widget-trigger"]');
        const rdoWidgetKinds = document.querySelectorAll('input[name="widget-kind"]');
        const rdoWidgetThemes = document.querySelectorAll('input[name="widget-theme"]');
        const widgetPreviewStage = document.getElementById('widget-live-preview-stage');

        let liveWidgetConfig = {
            enabled: true,
            trigger: 'both',
            kind: 'card',
            theme: 'standard',
            priority: 'top'
        };

        let previewWavePhase = 0;
        let previewRafId = null;

        async function loadWidgetSettingsToUI() {
            if (window.electronAPI && typeof window.electronAPI.getWidgetSettings === 'function') {
                try {
                    const cfg = await window.electronAPI.getWidgetSettings();
                    if (cfg) Object.assign(liveWidgetConfig, cfg);
                } catch (e) {}
            }
            if (chkWidgetEnable) chkWidgetEnable.checked = liveWidgetConfig.enabled !== false;
            rdoWidgetTriggers.forEach(r => { r.checked = r.value === liveWidgetConfig.trigger; });
            rdoWidgetKinds.forEach(r => { r.checked = r.value === liveWidgetConfig.kind; });
            rdoWidgetThemes.forEach(r => { r.checked = r.value === liveWidgetConfig.theme; });
            document.querySelectorAll('input[name="widget-priority"]').forEach(r => { r.checked = r.value === (liveWidgetConfig.priority || 'top'); });
            renderWidgetLivePreview();
        }

        async function saveWidgetConfig() {
            if (window.electronAPI && typeof window.electronAPI.setWidgetSettings === 'function') {
                try {
                    await window.electronAPI.setWidgetSettings(liveWidgetConfig);
                } catch (e) {
                    console.warn('[Widget] Failed to save settings:', e);
                }
            }
            renderWidgetLivePreview();
        }

        if (chkWidgetEnable) {
            chkWidgetEnable.addEventListener('change', (e) => {
                liveWidgetConfig.enabled = e.target.checked;
                saveWidgetConfig();
                showToast(e.target.checked ? 'Desktop widget enabled' : 'Desktop widget disabled', 'FromBottom', 'green', 2500);
            });
        }

        rdoWidgetTriggers.forEach(r => {
            r.addEventListener('change', () => {
                if (r.checked) {
                    liveWidgetConfig.trigger = r.value;
                    saveWidgetConfig();
                }
            });
        });

        rdoWidgetKinds.forEach(r => {
            r.addEventListener('change', () => {
                if (r.checked) {
                    liveWidgetConfig.kind = r.value;
                    saveWidgetConfig();
                }
            });
        });

        rdoWidgetThemes.forEach(r => {
            r.addEventListener('change', () => {
                if (r.checked) {
                    liveWidgetConfig.theme = r.value;
                    saveWidgetConfig();
                }
            });
        });

        document.querySelectorAll('input[name="widget-priority"]').forEach(r => {
            r.addEventListener('change', () => {
                if (r.checked) {
                    liveWidgetConfig.priority = r.value;
                    saveWidgetConfig();
                }
            });
        });

        function buildPreviewWavyPath(width, progress, phase, cy = 8, amplitude = 3.0, wavelength = 14) {
            const knobX = Math.max(0, Math.min(width, progress * width));
            if (knobX <= 0) {
                return {
                    playedD: `M 0 ${cy}`,
                    unplayedD: `M 0 ${cy} L ${width} ${cy}`,
                    knobX: 0,
                    knobY: cy
                };
            }
            let d = `M 0 ${cy}`;
            const step = 2;
            let lastY = cy;
            for (let x = 0; x <= knobX; x += step) {
                const taper = Math.min(1, x / 8);
                const y = cy + Math.sin((x / wavelength) * 2 * Math.PI + phase) * amplitude * taper;
                d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
                lastY = y;
            }
            return {
                playedD: d,
                unplayedD: `M ${knobX.toFixed(1)} ${cy} L ${width} ${cy}`,
                knobX: knobX,
                knobY: lastY
            };
        }

        function renderWidgetLivePreview() {
            if (!widgetPreviewStage) return;
            const hasSong = !!(currentSong && audioElement && audioElement.src && audioElement.src !== window.location.href);
            const title = hasSong ? toTitleCase(currentSong.title || 'Untitled') : 'No song playing';
            const artist = hasSong ? toTitleCase(currentSong.artist || 'Unknown Artist') : 'Baladio';
            const coverUrl = hasSong ? getCoverUrl(currentSong) : '';
            const isAudioPlaying = !!(hasSong && !audioElement.paused && !audioElement.ended);
            const duration = (audioElement && !isNaN(audioElement.duration) && audioElement.duration > 0) ? audioElement.duration : (currentSong && currentSong.duration ? currentSong.duration : 180);
            const curTime = (audioElement && !isNaN(audioElement.currentTime)) ? audioElement.currentTime : 0;
            const kind = liveWidgetConfig.kind || 'card';
            const theme = liveWidgetConfig.theme || 'standard';

            let dominantVars = '';
            if (theme === 'detect') {
                const dom = window.currentSongDominantColors || { primary: '192, 132, 252', secondary: '30, 20, 50' };
                let handleColor = `rgba(${dom.secondary}, 0.88)`;
                try {
                    const pParts = dom.primary.split(',').map(Number);
                    const sParts = dom.secondary.split(',').map(Number);
                    if (pParts.length === 3 && sParts.length === 3) {
                        const pLum = 0.299 * pParts[0] + 0.587 * pParts[1] + 0.114 * pParts[2];
                        const sLum = 0.299 * sParts[0] + 0.587 * sParts[1] + 0.114 * sParts[2];
                        const darkest = sLum <= pLum ? sParts : pParts;
                        const darkestLum = Math.min(pLum, sLum);
                        if (darkestLum > 40) {
                            const dr = Math.max(0, Math.floor(darkest[0] * 0.65));
                            const dg = Math.max(0, Math.floor(darkest[1] * 0.65));
                            const db = Math.max(0, Math.floor(darkest[2] * 0.65));
                            handleColor = `rgba(${dr}, ${dg}, ${db}, 0.88)`;
                        } else {
                            handleColor = `rgba(${darkest[0]}, ${darkest[1]}, ${darkest[2]}, 0.9)`;
                        }
                    }
                } catch(e) {}
                dominantVars = `style="--dominant-primary: ${dom.primary}; --dominant-secondary: ${dom.secondary}; --dominant-handle-color: ${handleColor};"`;
            }

            let innerHtml = '';
            if (kind === 'pill') {
                const coverTag = coverUrl 
                    ? `<img src="${coverUrl}" draggable="false" style="width:100%; height:100%; object-fit:cover; display:block; pointer-events:none; -webkit-user-drag:none;">`
                    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;

                innerHtml = `
                    <div class="widget-preview-box kind-pill theme-${theme}" ${dominantVars}>
                        <div style="display:flex; align-items:center; gap:11px; flex:1; min-height:0;">
                            <div class="drag-handle drag-handle-pill" style="margin-right:2px; display:inline-flex; align-items:center;">
                                <svg class="drag-grid-svg" width="8" height="14" viewBox="0 0 8 14" fill="currentColor"><circle cx="2" cy="2" r="1.2"/><circle cx="6" cy="2" r="1.2"/><circle cx="2" cy="7" r="1.2"/><circle cx="6" cy="7" r="1.2"/><circle cx="2" cy="12" r="1.2"/><circle cx="6" cy="12" r="1.2"/></svg>
                            </div>
                            <div style="width:44px; height:44px; border-radius:50%; overflow:hidden; background:rgba(0,0,0,0.25); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                                ${coverTag}
                            </div>
                            <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:2px;">
                                <div style="font-size:0.86rem; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</div>
                                <div style="font-size:0.72rem; opacity:0.7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${artist}</div>
                            </div>
                            <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
                                <button class="prev-btn" id="prev-action-prev" title="Previous"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg></button>
                                <button class="prev-btn prev-btn-play" id="prev-action-play" title="Play/Pause">
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                                        ${isAudioPlaying ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>' : '<path d="M8 5v14l11-7z"/>'}
                                    </svg>
                                </button>
                                <button class="prev-btn" id="prev-action-next" title="Next"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button>
                            </div>
                        </div>
                        <div style="width:100%; height:13px; margin-top:1px;">
                            <svg class="prev-seek-track" id="prev-wavy-svg" preserveAspectRatio="none">
                                <path class="wavy-track-unplayed" id="prev-track-unplayed" d="M 0 6 L 300 6"></path>
                                <path class="wavy-track-played" id="prev-track-played" d="M 0 6"></path>
                                <circle class="wavy-knob" id="prev-knob" cx="0" cy="6" r="4"></circle>
                            </svg>
                        </div>
                    </div>
                `;
            } else if (kind === 'card') {
                const coverTag = coverUrl 
                    ? `<img src="${coverUrl}" draggable="false" style="width:100%; height:100%; object-fit:cover; display:block; pointer-events:none; -webkit-user-drag:none;">`
                    : `<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;

                innerHtml = `
                    <div class="widget-preview-box kind-card theme-${theme}" ${dominantVars}>
                        <div class="drag-handle drag-handle-card" style="display:flex; justify-content:center; align-items:center; width:100%; height:12px; margin-bottom:2px;">
                            <svg class="drag-grid-svg" width="16" height="8" viewBox="0 0 16 8" fill="currentColor"><circle cx="2" cy="2" r="1.2"/><circle cx="6" cy="2" r="1.2"/><circle cx="10" cy="2" r="1.2"/><circle cx="14" cy="2" r="1.2"/><circle cx="2" cy="6" r="1.2"/><circle cx="6" cy="6" r="1.2"/><circle cx="10" cy="6" r="1.2"/><circle cx="14" cy="6" r="1.2"/></svg>
                        </div>
                        <div style="width:100%; height:184px; border-radius:14px; overflow:hidden; background:rgba(0,0,0,0.25); box-shadow:0 8px 22px rgba(0,0,0,0.35); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                            ${coverTag}
                        </div>
                        <div style="display:flex; flex-direction:column; gap:2px; padding:0 4px; min-width:0;">
                            <div style="font-size:0.95rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</div>
                            <div style="font-size:0.78rem; opacity:0.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${artist}</div>
                        </div>
                        <div style="width:100%; height:16px; padding:0 2px;">
                            <svg class="prev-seek-track" id="prev-wavy-svg" preserveAspectRatio="none">
                                <path class="wavy-track-unplayed" id="prev-track-unplayed" d="M 0 7 L 230 7"></path>
                                <path class="wavy-track-played" id="prev-track-played" d="M 0 7"></path>
                                <circle class="wavy-knob" id="prev-knob" cx="0" cy="7" r="4.5"></circle>
                            </svg>
                        </div>
                        <div style="display:flex; align-items:center; justify-content:center; gap:14px; padding:2px 0;">
                            <button class="prev-btn" id="prev-action-prev" title="Previous"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg></button>
                            <button class="prev-btn prev-btn-play" id="prev-action-play" title="Play/Pause" style="width:38px; height:38px;">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    ${isAudioPlaying ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>' : '<path d="M8 5v14l11-7z"/>'}
                                </svg>
                            </button>
                            <button class="prev-btn" id="prev-action-next" title="Next"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button>
                        </div>
                    </div>
                `;
            } else {
                // Mini
                const coverTag = coverUrl 
                    ? `<img src="${coverUrl}" draggable="false" style="width:100%; height:100%; object-fit:cover; display:block; pointer-events:none; -webkit-user-drag:none;">`
                    : `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;

                const timeLabel = formatTime(curTime) + ' / ' + formatTime(duration);

                innerHtml = `
                    <div class="widget-preview-box kind-mini theme-${theme}" ${dominantVars}>
                        <div style="display:flex; align-items:center; gap:12px;">
                            <div class="drag-handle drag-handle-mini" style="margin-right:2px; display:inline-flex; align-items:center;">
                                <svg class="drag-grid-svg" width="8" height="14" viewBox="0 0 8 14" fill="currentColor"><circle cx="2" cy="2" r="1.2"/><circle cx="6" cy="2" r="1.2"/><circle cx="2" cy="7" r="1.2"/><circle cx="6" cy="7" r="1.2"/><circle cx="2" cy="12" r="1.2"/><circle cx="6" cy="12" r="1.2"/></svg>
                            </div>
                            <div style="width:62px; height:62px; border-radius:12px; overflow:hidden; background:rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                                ${coverTag}
                            </div>
                            <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:3px;">
                                <div style="font-size:0.95rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</div>
                                <div style="font-size:0.78rem; opacity:0.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${artist}</div>
                                <div style="font-size:0.7rem; opacity:0.6; font-variant-numeric:tabular-nums;">${timeLabel}</div>
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; justify-content:center; gap:8px; margin: 4px 0 2px;">
                            <button class="prev-btn" id="prev-action-random" title="Random Song"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg></button>
                            <button class="prev-btn" id="prev-action-prev" title="Previous"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg></button>
                            <button class="prev-btn prev-btn-play" id="prev-action-play" title="Play/Pause">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                    ${isAudioPlaying ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>' : '<path d="M8 5v14l11-7z"/>'}
                                </svg>
                            </button>
                            <button class="prev-btn" id="prev-action-next" title="Next"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button>
                            <button class="prev-btn" id="prev-action-loop" title="Loop"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></button>
                        </div>
                        <div style="width:100%; height:14px;">
                            <svg class="prev-seek-track" id="prev-wavy-svg" preserveAspectRatio="none">
                                <path class="wavy-track-unplayed" id="prev-track-unplayed" d="M 0 7 L 300 7"></path>
                                <path class="wavy-track-played" id="prev-track-played" d="M 0 7"></path>
                                <circle class="wavy-knob" id="prev-knob" cx="0" cy="7" r="4.5"></circle>
                            </svg>
                        </div>
                    </div>
                `;
            }

            widgetPreviewStage.innerHTML = innerHtml;

            // Preview stage controls are for visual layout preview only (no playback actions)
            updatePreviewWavyTrack();
        }

        function updatePreviewWavyTrack() {
            const seekTrack = document.getElementById('prev-wavy-svg');
            const trackPlayed = document.getElementById('prev-track-played');
            const trackUnplayed = document.getElementById('prev-track-unplayed');
            const knob = document.getElementById('prev-knob');
            if (!seekTrack || !trackPlayed || !trackUnplayed || !knob) return;

            const duration = (audioElement && !isNaN(audioElement.duration) && audioElement.duration > 0) ? audioElement.duration : (currentSong && currentSong.duration ? currentSong.duration : 180);
            const curTime = (audioElement && !isNaN(audioElement.currentTime)) ? audioElement.currentTime : 0;
            const progress = duration > 0 ? Math.max(0, Math.min(1, curTime / duration)) : 0;
            const width = seekTrack.clientWidth || (liveWidgetConfig.kind === 'pill' ? 240 : 300);
            const cy = liveWidgetConfig.kind === 'pill' ? 5 : 7;
            const amp = liveWidgetConfig.kind === 'pill' ? 2.0 : 3.0;

            const wave = buildPreviewWavyPath(width, progress, previewWavePhase, cy, amp);
            trackPlayed.setAttribute('d', wave.playedD);
            trackUnplayed.setAttribute('d', wave.unplayedD);
            knob.setAttribute('cx', wave.knobX);
            knob.setAttribute('cy', wave.knobY);
        }

        // Live wave undulation loop
        if (!previewRafId) {
            function previewLoop() {
                if (isPlaying && !audioElement.paused) {
                    // Settings preview wave speed
                    previewWavePhase += 0.016;
                    if (previewWavePhase > Math.PI * 2) previewWavePhase -= Math.PI * 2;
                    updatePreviewWavyTrack();
                }
                previewRafId = requestAnimationFrame(previewLoop);
            }
            previewRafId = requestAnimationFrame(previewLoop);
        }

        window.updateWidgetLivePreviewState = function() {
            renderWidgetLivePreview();
        };

        loadWidgetSettingsToUI();


        if (chkOnline) {
            chkOnline.checked = !!settings.onlineCovers;
            chkOnline.addEventListener('change', e => {
                settings.onlineCovers = e.target.checked;
                localStorage.setItem('lofi-settings', JSON.stringify(settings));
                refreshCoverImages();
            });
        }

        const rdoLyricsCinematic = document.getElementById('setting-lyrics-cinematic');
        const savedLyricsMode = settings.lyricsMode || 'standard';
        lyricsMode = savedLyricsMode;
        if (savedLyricsMode === 'cinematic' && rdoLyricsCinematic) {
            rdoLyricsCinematic.checked = true;
        } else if (rdoLyricsStd) {
            rdoLyricsStd.checked = true;
        }

        document.querySelectorAll('input[name="lyrics-mode"]').forEach(radio => {
            radio.addEventListener('change', e => {
                if (e.target.checked) {
                    lyricsMode = e.target.value;
                    settings.lyricsMode = lyricsMode;
                    localStorage.setItem('lofi-settings', JSON.stringify(settings));
                    
                    if (lyricsMode === 'cinematic' && currentLyrics && !currentLyrics.enhanced) {
                        showToast('No word-level timestamps, falling back to standard layout', 'FromBottom', 'accent');
                    }
                    
                    // Re-render if lyrics are currently visible
                    if (currentLyrics && !fsLyrics.classList.contains('hidden')) {
                        const actualMode = (lyricsMode === 'cinematic' && currentLyrics.enhanced) ? 'mode-cinematic' : `layout-${lyricsPosition}`;
                        fsContent.classList.remove('layout-left', 'layout-right', 'layout-top', 'mode-cinematic');
                        fsContent.classList.add(actualMode);
                        renderLyrics();
                    }
                }
            });
        });

        // == Visualizer Theme =========================================
        const vizRadios = document.querySelectorAll('input[name="viz-theme"]');
        // Restore saved theme
        const savedViz = localStorage.getItem('viz-theme') || 'standard';
        vizRadios.forEach(r => {
            if (r.value === savedViz) r.checked = true;
            r.addEventListener('change', e => {
                if (e.target.checked) {
                    vizTheme = e.target.value;
                    localStorage.setItem('viz-theme', vizTheme);
                }
            });
        });

        // == Incognito Mode ===========================================
        const incognitoToggle = document.getElementById('setting-incognito-mode');
        const incognitoIcon   = document.getElementById('incognito-icon');

        function fireIncognitoScanWipe(enabled, originEl) {
            // Kill any in-flight wipe first
            document.querySelectorAll('.incognito-scan-wipe').forEach(el => el.remove());

            const wipe = document.createElement('div');
            wipe.className = `incognito-scan-wipe ${enabled ? 'wipe-expand' : 'wipe-contract'}`;

            // Calculate origin in px and max diameter to cover the entire viewport
            let ox = window.innerWidth / 2;
            let oy = window.innerHeight / 2;
            if (originEl) {
                const r = originEl.getBoundingClientRect();
                ox = r.left + r.width / 2;
                oy = r.top + r.height / 2;
            }
            const maxDist = Math.hypot(
                Math.max(ox, window.innerWidth - ox),
                Math.max(oy, window.innerHeight - oy)
            );
            const diameter = Math.ceil(maxDist * 2.15);

            ['ring-1', 'ring-2', 'ring-3'].forEach(cls => {
                const circle = document.createElement('div');
                circle.className = `incognito-scan-circle ${cls}`;
                circle.style.left = `${ox}px`;
                circle.style.top = `${oy}px`;
                circle.style.width = `${diameter}px`;
                circle.style.height = `${diameter}px`;
                wipe.appendChild(circle);
            });

            document.body.appendChild(wipe);

            const lastRing = wipe.lastElementChild;
            if (lastRing) {
                lastRing.addEventListener('animationend', () => wipe.remove(), { once: true });
            }
            setTimeout(() => wipe.remove(), 2200); // safety net
        }

        if (incognitoToggle) {
            incognitoToggle.checked = _incognitoMode;
            incognitoToggle.addEventListener('change', () => {
                _incognitoMode = incognitoToggle.checked;
                try { localStorage.setItem('baladio_incognito', _incognitoMode ? '1' : '0'); } catch {}
                if (incognitoIcon) {
                    incognitoIcon.classList.toggle('incognito-active', _incognitoMode);
                }
                // Fire screen-wipe from the toggle's position
                fireIncognitoScanWipe(_incognitoMode, incognitoToggle.parentElement || incognitoToggle);
                showToast(
                    _incognitoMode ? 'Incognito Mode on' : 'Incognito Mode off',
                    'FromBottom', _incognitoMode ? 'accent' : 'green', 3200
                );
            });
            // Apply initial icon state (no wipe on startup)
            if (_incognitoMode && incognitoIcon) incognitoIcon.classList.add('incognito-active');
        }

        // == Reset Analytics ==========================================
        const btnResetAnalytics = document.getElementById('btn-reset-analytics');
        if (btnResetAnalytics) {
            btnResetAnalytics.addEventListener('click', () => {
                const conf = document.getElementById('delete-modal');
                const title = document.getElementById('delete-modal-title');
                const msg = document.getElementById('delete-modal-msg');
                const confirmBtn = document.getElementById('btn-delete-confirm');
                if (conf && title && msg && confirmBtn) {
                    title.textContent = 'Reset Analytics';
                    msg.textContent = 'Are you sure you want to permanently delete all play history and analytics?';
                    conf.classList.remove('hidden');
                    
                    const onConfirm = async () => {
                        confirmBtn.removeEventListener('click', onConfirm);
                        try {
                            const res = await fetchWithTimeout('/api/analytics/reset', { method: 'DELETE' });
                            if (res.ok) {
                                showToast('Analytics reset successfully', 'FromBottom', 'green');
                                _historyCache = null;
                                _analyticsCache = null;
                                loadHistoryCache();
                                loadAnalyticsCache();
                                renderHome();
                            } else throw new Error('Failed to reset');
                        } catch (e) {
                            showToast('Failed to reset analytics', 'FromBottom', 'red');
                        }
                        conf.classList.add('hidden');
                    };
                    confirmBtn.addEventListener('click', onConfirm);
                }
            });
        }

        // == Songs Folder Settings ===================================
        const songsFolderDisplay = document.getElementById('settings-songs-folder-display');
        const btnChangeSongsFolder = document.getElementById('btn-change-songs-folder');
        const btnOpenSongsFolderSetting = document.getElementById('btn-open-songs-folder-setting');

        async function loadSongsFolderSetting() {
            try {
                const res = await fetch('/api/settings/songs-folder');
                if (res.ok) {
                    const data = await res.json();
                    if (songsFolderDisplay && data.songsDir) {
                        songsFolderDisplay.textContent = data.songsDir;
                        songsFolderDisplay.title = data.songsDir;
                    }
                    return data.songsDir;
                }
            } catch (err) {
                console.warn('Failed to load songs folder setting:', err);
            }
            return null;
        }

        loadSongsFolderSetting();

        if (btnOpenSongsFolderSetting) {
            btnOpenSongsFolderSetting.addEventListener('click', async () => {
                if (window.electronAPI && typeof window.electronAPI.openSongsFolder === 'function') {
                    window.electronAPI.openSongsFolder();
                } else {
                    const currentFolder = songsFolderDisplay?.textContent || '';
                    showToast(`Songs folder: ${currentFolder}`, 'FromBottom', 'accent');
                }
            });
        }

        if (btnChangeSongsFolder) {
            btnChangeSongsFolder.addEventListener('click', async () => {
                let selectedPath = null;
                if (window.electronAPI && typeof window.electronAPI.openFolder === 'function') {
                    selectedPath = await window.electronAPI.openFolder();
                } else {
                    const current = songsFolderDisplay?.textContent || '';
                    const promptVal = prompt('Enter the absolute path to your songs folder:', current);
                    if (promptVal && promptVal.trim()) {
                        selectedPath = promptVal.trim();
                    }
                }

                if (!selectedPath) return; // User canceled or provided empty input

                try {
                    btnChangeSongsFolder.disabled = true;
                    const res = await fetch('/api/settings/songs-folder', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ songsDir: selectedPath })
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                        if (songsFolderDisplay) {
                            songsFolderDisplay.textContent = data.songsDir;
                            songsFolderDisplay.title = data.songsDir;
                        }
                        if (window.electronAPI && typeof window.electronAPI.setSongsDir === 'function') {
                            await window.electronAPI.setSongsDir(data.songsDir);
                        }
                        showToast('Songs folder updated successfully', 'FromBottom', 'green');
                        // Invalidate caches and reload music library
                        if (typeof invalidateCoverCache === 'function') invalidateCoverCache();
                        try {
                            const libRes = await fetch('/api/library');
                            allSongs = await libRes.json();
                            renderExploreSongs();
                            renderHome();
                            if (typeof renderLibrary === 'function') renderLibrary();
                        } catch (libErr) {
                            console.error('Failed to reload library after folder change:', libErr);
                        }
                    } else {
                        showToast(data.error || 'Failed to update songs folder', 'FromBottom', 'red');
                    }
                } catch (err) {
                    showToast('Failed to update songs folder: ' + err.message, 'FromBottom', 'red');
                } finally {
                    btnChangeSongsFolder.disabled = false;
                }
            });
        }

        // == Export Folder Settings ===================================
        const exportFolderDisplay = document.getElementById('settings-export-folder-display');
        const btnChangeExportFolder = document.getElementById('btn-change-export-folder');
        const btnOpenExportFolderSetting = document.getElementById('btn-open-export-folder-setting');

        async function loadExportFolderSetting() {
            try {
                if (window.electronAPI && typeof window.electronAPI.getExportDir === 'function') {
                    const dir = await window.electronAPI.getExportDir();
                    if (exportFolderDisplay && dir) {
                        exportFolderDisplay.textContent = dir;
                        exportFolderDisplay.title = dir;
                    }
                    return dir;
                }
                const res = await fetch('/api/settings/export-folder');
                if (res.ok) {
                    const data = await res.json();
                    if (exportFolderDisplay && data.exportDir) {
                        exportFolderDisplay.textContent = data.exportDir;
                        exportFolderDisplay.title = data.exportDir;
                    }
                    return data.exportDir;
                }
            } catch (err) {
                console.warn('Failed to load export folder setting:', err);
            }
            return null;
        }

        loadExportFolderSetting();

        if (btnOpenExportFolderSetting) {
            btnOpenExportFolderSetting.addEventListener('click', async () => {
                if (window.electronAPI && typeof window.electronAPI.openExportFolder === 'function') {
                    window.electronAPI.openExportFolder();
                } else {
                    const currentFolder = exportFolderDisplay?.textContent || '';
                    showToast(`Export folder: ${currentFolder}`, 'FromBottom', 'accent');
                }
            });
        }

        if (btnChangeExportFolder) {
            btnChangeExportFolder.addEventListener('click', async () => {
                let selectedPath = null;
                if (window.electronAPI && typeof window.electronAPI.openFolder === 'function') {
                    selectedPath = await window.electronAPI.openFolder();
                } else {
                    const current = exportFolderDisplay?.textContent || '';
                    const promptVal = prompt('Enter the absolute path to your export folder:', current);
                    if (promptVal && promptVal.trim()) {
                        selectedPath = promptVal.trim();
                    }
                }

                if (!selectedPath) return;

                try {
                    btnChangeExportFolder.disabled = true;
                    const res = await fetch('/api/settings/export-folder', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ exportDir: selectedPath })
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                        if (exportFolderDisplay) {
                            exportFolderDisplay.textContent = data.exportDir;
                            exportFolderDisplay.title = data.exportDir;
                        }
                        if (window.electronAPI && typeof window.electronAPI.setExportDir === 'function') {
                            await window.electronAPI.setExportDir(data.exportDir);
                        }
                        showToast('Export folder updated successfully', 'FromBottom', 'green');
                    } else {
                        showToast(data.error || 'Failed to update export folder', 'FromBottom', 'red');
                    }
                } catch (err) {
                    showToast('Failed to update export folder: ' + err.message, 'FromBottom', 'red');
                } finally {
                    btnChangeExportFolder.disabled = false;
                }
            });
        }

        // == Server Management (Stop & Restart) ========================
        const btnStopServer = document.getElementById('btn-stop-server');
        const btnRestartServer = document.getElementById('btn-restart-server');
        const serverStatusPill = document.getElementById('server-status-pill');

        const offlineOverlay = document.getElementById('server-offline-overlay');
        const offlineTitle = document.getElementById('server-offline-title');
        const offlineDesc = document.getElementById('server-offline-desc');
        const offlineSpinner = document.getElementById('server-offline-spinner');
        const offlineActions = document.getElementById('server-offline-actions');
        const powerRing = document.getElementById('server-power-ring');
        const powerIcon = document.getElementById('server-power-icon');
        const btnOverlayStart = document.getElementById('btn-overlay-start-server');
        const btnOverlayQuit = document.getElementById('btn-overlay-quit-app');

        const restartModal = document.getElementById('server-restart-modal');
        const restartLogBox = document.getElementById('server-restart-log-box');

        async function refreshServerStatus() {
            if (!serverStatusPill) return;
            if (window.electronAPI && window.electronAPI.getServerStatus) {
                try {
                    const running = await window.electronAPI.getServerStatus();
                    serverStatusPill.className = `server-status-pill ${running ? 'running' : 'stopped'}`;
                    serverStatusPill.innerHTML = `<span class="status-pulse-dot"></span> ${running ? 'Running' : 'Stopped'}`;
                } catch(e) {}
            }
        }
        refreshServerStatus();

        if (btnStopServer) {
            btnStopServer.addEventListener('click', async () => {
                if (!window.electronAPI || !window.electronAPI.stopServer) {
                    showToast('Server control is only available in desktop app', 'FromBottom', 'yellow');
                    return;
                }

                if (isPlaying && audioElement) {
                    audioElement.pause();
                    isPlaying = false;
                    setPlayPauseIcon(false);
                }

                offlineOverlay.classList.remove('hidden');
                offlineTitle.textContent = 'Stopping Server…';
                offlineDesc.textContent = 'Safely flushing SQLite database buffers and shutting down background workers…';
                offlineSpinner.style.display = '';
                offlineActions.classList.add('hidden');
                powerRing.classList.remove('stopped');
                powerIcon.classList.remove('stopped');

                if (serverStatusPill) {
                    serverStatusPill.className = 'server-status-pill cycling';
                    serverStatusPill.innerHTML = '<span class="status-pulse-dot"></span> Stopping';
                }

                try {
                    await window.electronAPI.stopServer();
                } catch(err) {
                    console.error('Stop server error:', err);
                }

                await new Promise(r => setTimeout(r, 600));

                offlineTitle.textContent = 'Server is Shut Down';
                offlineDesc.textContent = 'The background music server has been safely stopped. Playback and library sync are offline.';
                offlineSpinner.style.display = 'none';
                offlineActions.classList.remove('hidden');
                powerRing.classList.add('stopped');
                powerIcon.classList.add('stopped');

                if (serverStatusPill) {
                    serverStatusPill.className = 'server-status-pill stopped';
                    serverStatusPill.innerHTML = '<span class="status-pulse-dot"></span> Stopped';
                }
            });
        }

        if (btnOverlayStart) {
            btnOverlayStart.addEventListener('click', async () => {
                if (!window.electronAPI || !window.electronAPI.startServer) return;

                offlineTitle.textContent = 'Starting Server…';
                offlineDesc.textContent = 'Starting background worker, mounting database and audio streams…';
                offlineSpinner.style.display = '';
                offlineActions.classList.add('hidden');
                powerRing.classList.remove('stopped');
                powerIcon.classList.remove('stopped');

                if (serverStatusPill) {
                    serverStatusPill.className = 'server-status-pill cycling';
                    serverStatusPill.innerHTML = '<span class="status-pulse-dot"></span> Starting';
                }

                try {
                    await window.electronAPI.startServer();
                    await new Promise(r => setTimeout(r, 500));
                    offlineOverlay.classList.add('hidden');
                    showToast('Server started successfully!', 'FromBottom', 'green');
                    if (serverStatusPill) {
                        serverStatusPill.className = 'server-status-pill running';
                        serverStatusPill.innerHTML = '<span class="status-pulse-dot"></span> Running';
                    }
                    init();
                } catch(err) {
                    offlineTitle.textContent = 'Startup Failed';
                    offlineDesc.textContent = 'Could not start server: ' + (err.message || 'Unknown error');
                    offlineActions.classList.remove('hidden');
                    offlineSpinner.style.display = 'none';
                }
            });
        }

        if (btnOverlayQuit) {
            btnOverlayQuit.addEventListener('click', () => {
                if (window.electronAPI && window.electronAPI.quit) {
                    window.electronAPI.quit();
                } else {
                    window.close();
                }
            });
        }

        if (btnRestartServer) {
            btnRestartServer.addEventListener('click', async () => {
                if (!window.electronAPI || !window.electronAPI.restartServer) {
                    showToast('Server restart is only available in desktop app', 'FromBottom', 'yellow');
                    return;
                }

                restartModal.classList.remove('hidden');
                restartLogBox.innerHTML = '';

                const appendLog = (msg, type = 'info') => {
                    const time = new Date().toLocaleTimeString();
                    const div = document.createElement('div');
                    div.className = `server-log-line ${type}`;
                    div.textContent = `[${time}] ${msg}`;
                    restartLogBox.appendChild(div);
                    restartLogBox.scrollTop = restartLogBox.scrollHeight;
                };

                appendLog('Initiating graceful shutdown request...', 'info');
                showToast('Stopping server…', 'FromBottom', 'yellow', 4000);

                if (serverStatusPill) {
                    serverStatusPill.className = 'server-status-pill cycling';
                    serverStatusPill.innerHTML = '<span class="status-pulse-dot"></span> Restarting';
                }

                setTimeout(() => appendLog('Closing SQLite WAL connections & audio streams…', 'info'), 300);
                setTimeout(() => appendLog('Terminating background process…', 'info'), 700);

                try {
                    await window.electronAPI.restartServer();
                    appendLog('Process recycled. Re-binding to port 3000…', 'info');
                    appendLog('Database connected and schema validated.', 'success');
                    appendLog('Server healthy & ready.', 'success');

                    await new Promise(r => setTimeout(r, 600));

                    restartModal.classList.add('hidden');
                    showToast('Server restarted successfully!', 'FromBottom', 'green', 3500);

                    if (serverStatusPill) {
                        serverStatusPill.className = 'server-status-pill running';
                        serverStatusPill.innerHTML = '<span class="status-pulse-dot"></span> Running';
                    }

                    init();
                } catch(err) {
                    appendLog('Restart failed: ' + err.message, 'error');
                    showToast('Failed to restart server', 'FromBottom', 'red');
                    setTimeout(() => restartModal.classList.add('hidden'), 2500);
                }
            });
        }

        // == Default Cover Upload =====================================
        const defaultCoverUpload = document.getElementById('setting-default-cover-upload');
        const btnResetDefaultCover = document.getElementById('btn-reset-default-cover');
        const defaultCoverPreview = document.getElementById('setting-default-cover-preview');

        if (defaultCoverUpload) {
            defaultCoverUpload.addEventListener('change', async e => {
                const file = e.target.files[0];
                if (!file) return;
                defaultCoverUpload.value = '';
                const cropped = await window.openImageCropper({ file, title: 'Crop Default Cover' });
                if (!cropped) return;
                const fd = new FormData();
                fd.append('cover', cropped.file);
                try {
                    const res = await fetchWithTimeout('/api/default-cover', { method: 'POST', body: fd }, 15000);
                    if (res.ok) {
                        showToast('Default cover updated', 'FromBottom', 'green');
                        if (defaultCoverPreview) defaultCoverPreview.src = '/api/cover/default?t=' + Date.now();
                        refreshCoverImages();
                    } else throw new Error();
                } catch(err) {
                    showToast('Failed to update default cover', 'FromBottom', 'red');
                }
            });
        }

        if (btnResetDefaultCover) {
            btnResetDefaultCover.addEventListener('click', async () => {
                try {
                    const res = await fetchWithTimeout('/api/default-cover', { method: 'DELETE' });
                    if (res.ok) {
                        showToast('Restored built-in default cover', 'FromBottom', 'green');
                        if (defaultCoverPreview) defaultCoverPreview.src = '/api/cover/default?t=' + Date.now();
                        refreshCoverImages();
                    } else throw new Error();
                } catch(err) {
                    showToast('Failed to restore default cover', 'FromBottom', 'red');
                }
            });
        }

        // == About Panel ==============================================
        async function loadAboutData() {
            try {
                await syncVersionToUI();
                const vEl = document.getElementById('about-version');
                const vBadge = document.getElementById('about-version-badge');
                const licEl = document.getElementById('about-license');
                const repoEl = document.getElementById('about-repo-link');
                const creatorEl = document.getElementById('about-creator');
                const visionEl = document.getElementById('about-vision');

                // 1. Immediately display cached license if available
                const cachedLic = localStorage.getItem('baladio_cached_license');
                if (licEl && cachedLic) {
                    licEl.textContent = cachedLic;
                }

                // 2. Fetch local metadata endpoint (authoritative for this build's LICENSE & package.json)
                let localData = {};
                try {
                    const res = await fetch('/api/about');
                    if (res.ok) localData = await res.json();
                } catch(e) {}

                if (localData.version) {
                    const cleanVer = String(localData.version).replace(/^v/, '');
                    if (vEl) vEl.textContent = cleanVer;
                    if (vBadge) vBadge.textContent = `v${cleanVer}`;
                }
                if (repoEl) {
                    repoEl.href = localData.repo || 'https://github.com/rxdwan/baladio';
                    repoEl.textContent = '';
                    repoEl.insertAdjacentHTML('afterbegin', `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg> github.com/rxdwan/baladio`);
                }
                if (creatorEl) creatorEl.textContent = localData.creator || 'rxdwan';
                if (visionEl) visionEl.textContent = localData.vision || '';

                if (localData.license && localData.license !== 'Unknown') {
                    if (licEl) licEl.textContent = localData.license;
                    localStorage.setItem('baladio_cached_license', localData.license);
                } else if (navigator.onLine) {
                    // 3. Fallback to GitHub API only if local license is unavailable
                    try {
                        const ghRes = await fetchWithTimeout('https://api.github.com/repos/rxdwan/baladio/license', { timeout: 8000 });
                        if (ghRes.ok) {
                            const ghData = await ghRes.json();
                            const finalLicense = ghData.license?.spdx_id || ghData.license?.name || 'MIT';
                            if (licEl) licEl.textContent = finalLicense;
                            localStorage.setItem('baladio_cached_license', finalLicense);
                        }
                    } catch(ghErr) {
                        if (licEl && !licEl.textContent) licEl.textContent = 'MIT';
                    }
                } else if (licEl && !licEl.textContent) {
                    licEl.textContent = 'MIT';
                }
            } catch(e) { /* silent */ }
        }

        // Lazy-load About data when About panel is clicked
        document.querySelector('[data-panel="panel-about"]')?.addEventListener('click', () => {
            loadAboutData();
        });

        // == Prevent accidental browser reloads in desktop app ========
        window.addEventListener('keydown', (e) => {
            const isR = e.key && e.key.toLowerCase() === 'r';
            const isReload = (e.ctrlKey || e.metaKey) && isR;
            const isF5 = e.key === 'F5';
            if (isReload || isF5) {
                e.preventDefault();
            }
        });

        // == Software Updates =========================================
        const btnCheckUpdate = document.getElementById('btn-check-update');
        const updatesStatusText = document.getElementById('updates-status-text');
        const updatesLastChecked = document.getElementById('updates-last-checked');
        const updateAvailableCard = document.getElementById('update-available-card');
        const updateTargetTag = document.getElementById('update-target-tag');
        const updateCommitTag = document.getElementById('update-commit-tag');
        const updateReleaseDate = document.getElementById('update-release-date');
        const updateRevisionNotice = document.getElementById('update-revision-notice');
        const updateNoticeCurrentVer = document.getElementById('update-notice-current-ver');
        const updateNoticeCommitSha = document.getElementById('update-notice-commit-sha');
        const updateOsBar = document.getElementById('update-os-bar');
        const updateOsDot = document.getElementById('update-os-dot');
        const updateOsStatusText = document.getElementById('update-os-status-text');
        const updateOsSize = document.getElementById('update-os-size');
        const updateNotesBody = document.getElementById('update-notes-body');
        const btnDownloadUpdate = document.getElementById('btn-download-update');
        const btnDownloadUpdateText = document.getElementById('btn-download-update-text');
        const updateActionFooter = document.getElementById('update-action-footer');
        const updateDownloadProgressWrap = document.getElementById('update-download-progress-wrap');
        const updateProgressStatus = document.getElementById('update-progress-status');
        const updateProgressPercent = document.getElementById('update-progress-percent');
        const updateProgressFill = document.getElementById('update-progress-fill');
        const updateProgressSpeed = document.getElementById('update-progress-speed');
        const updateProgressEta = document.getElementById('update-progress-eta');
        const updateProgressBytes = document.getElementById('update-progress-bytes');
        const updateErrorBox = document.getElementById('update-error-box');
        const updateErrorText = document.getElementById('update-error-text');
        const btnCopyUpdateError = document.getElementById('btn-copy-update-error');
        const updateReadyBox = document.getElementById('update-ready-box');
        const btnInstallUpdate = document.getElementById('btn-install-update');
        const updateInstallingModal = document.getElementById('update-installing-modal');
        const updateNavDot = document.getElementById('update-nav-dot');
        const settingAutoUpdateCheck = document.getElementById('setting-auto-update-check');

        let currentUpdateData = null;
        let isDownloadingUpdate = false;

        if (btnCopyUpdateError) {
            btnCopyUpdateError.addEventListener('click', async () => {
                const text = updateErrorText ? updateErrorText.textContent : '';
                if (!text) return;
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(text);
                    } else {
                        const ta = document.createElement('textarea');
                        ta.value = text;
                        document.body.appendChild(ta);
                        ta.select();
                        document.execCommand('copy');
                        document.body.removeChild(ta);
                    }
                    showToast('Error copied to clipboard', 'FromBottom', 'green', 2500);
                    btnCopyUpdateError.classList.add('copied');
                    btnCopyUpdateError.innerHTML = `
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        <span>Copied!</span>
                    `;
                    setTimeout(() => {
                        btnCopyUpdateError.classList.remove('copied');
                        btnCopyUpdateError.innerHTML = `
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                            <span>Copy</span>
                        `;
                    }, 2000);
                } catch (e) {
                    showToast('Failed to copy text', 'FromBottom', 'red');
                }
            });
        }

        // Auto-update startup preference
        if (settingAutoUpdateCheck) {
            const savedPref = localStorage.getItem('baladio_auto_update_check');
            settingAutoUpdateCheck.checked = savedPref !== 'false';
            settingAutoUpdateCheck.addEventListener('change', () => {
                localStorage.setItem('baladio_auto_update_check', settingAutoUpdateCheck.checked ? 'true' : 'false');
            });
        }

        function playUpdateSound() {
            try {
                const audio = new Audio('assets/update-sound.wav');
                audio.volume = 0.25; // Gentle volume so it does not disturb songs
                audio.play().catch(e => console.log('[Updater] Sound playback prevented:', e));
            } catch (err) {
                console.warn('[Updater] Could not play update sound:', err);
            }
        }

        /**
         * Client-side semver comparison: returns true if latest > current.
         */
        function isNewerVersionStr(latest, current) {
            if (!latest || !current) return false;
            const lParts = latest.replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
            const cParts = current.replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
            for (let i = 0; i < Math.max(lParts.length, cParts.length); i++) {
                const l = lParts[i] || 0, c = cParts[i] || 0;
                if (l > c) return true;
                if (l < c) return false;
            }
            return false;
        }

        async function checkForAppUpdates(isManual = false) {
            if (!window.electronAPI || !window.electronAPI.checkForUpdates) {
                if (isManual) showToast('Update checks are only available in desktop app', 'FromBottom', 'yellow');
                return;
            }

            if (isManual && btnCheckUpdate) {
                btnCheckUpdate.disabled = true;
                btnCheckUpdate.innerHTML = '<span class="status-pulse-dot"></span> Checking…';
            }
            if (updatesStatusText) updatesStatusText.textContent = 'Checking GitHub for releases…';

            try {
                const res = await window.electronAPI.checkForUpdates();
                const now = new Date();
                if (updatesLastChecked) {
                    updatesLastChecked.textContent = `Last checked: Today at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
                }

                if (res && res.success && res.hasUpdate) {
                    currentUpdateData = res;
                    const isRevision = !!res.isRevisionUpdate;
                    const isReady = res.isOsBuildReady !== false;

                    const updateLabel = isRevision
                        ? `New build of ${res.tagName || ('v' + res.latestVersion)} available!`
                        : `Update ${res.tagName || ('v' + res.latestVersion)} available!`;
                    if (updatesStatusText) {
                        updatesStatusText.innerHTML = `<span class="update-status-available">${updateLabel}</span>`;
                    }
                    if (updateAvailableCard) {
                        updateAvailableCard.classList.remove('hidden');
                        const badgeElem = updateAvailableCard.querySelector('.update-badge');
                        if (badgeElem) {
                            if (isRevision) {
                                badgeElem.textContent = 'Revised Build Available';
                                badgeElem.classList.add('badge-revision');
                            } else {
                                badgeElem.textContent = 'New Release Available';
                                badgeElem.classList.remove('badge-revision');
                            }
                        }
                        if (updateTargetTag) updateTargetTag.textContent = res.tagName || `v${res.latestVersion}`;

                        if (updateCommitTag) {
                            if (res.remoteCommitSha && res.remoteCommitSha !== 'unknown') {
                                updateCommitTag.textContent = res.remoteCommitSha.substring(0, 7);
                                updateCommitTag.title = `Commit ${res.remoteCommitSha}`;
                                updateCommitTag.classList.remove('hidden');
                            } else {
                                updateCommitTag.classList.add('hidden');
                            }
                        }

                        if (updateRevisionNotice) {
                            if (isRevision) {
                                if (updateNoticeCurrentVer) updateNoticeCurrentVer.textContent = res.currentVersion.startsWith('v') ? res.currentVersion : `v${res.currentVersion}`;
                                if (updateNoticeCommitSha) updateNoticeCommitSha.textContent = (res.remoteCommitSha || '').substring(0, 7) || 'latest';
                                updateRevisionNotice.classList.remove('hidden');
                            } else {
                                updateRevisionNotice.classList.add('hidden');
                            }
                        }

                        // OS Readiness Bar
                        if (updateOsBar) {
                            updateOsBar.classList.remove('hidden');
                            if (updateOsDot) {
                                updateOsDot.className = 'update-os-dot ' + (isReady ? 'ready' : 'pending');
                            }
                            if (updateOsStatusText) {
                                if (isReady) {
                                    updateOsStatusText.textContent = `${res.osName || 'Your platform'} package is ready to download`;
                                } else {
                                    updateOsStatusText.textContent = `${res.osName || 'Your platform'} build is in progress on GitHub (check back shortly)`;
                                }
                            }
                            if (updateOsSize) {
                                if (res.assetSize && res.assetSize > 0) {
                                    updateOsSize.textContent = `${(res.assetSize / (1024 * 1024)).toFixed(1)} MB`;
                                } else {
                                    updateOsSize.textContent = '';
                                }
                            }
                        }

                        // Button state based on OS readiness and revision
                        if (btnDownloadUpdate) {
                            btnDownloadUpdate.disabled = !isReady || !res.downloadUrl;
                            const btnText = !isReady
                                ? 'Build in Progress on GitHub'
                                : (isRevision ? 'Download Revised Build' : 'Download Update');
                            if (btnDownloadUpdateText) {
                                btnDownloadUpdateText.textContent = btnText;
                            }
                        }

                        if (updateReleaseDate && res.publishedAt) {
                            try {
                                const d = new Date(res.publishedAt);
                                updateReleaseDate.textContent = `Released on ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
                            } catch(e) {
                                updateReleaseDate.textContent = 'Released recently';
                            }
                        }
                        if (updateNotesBody) {
                            updateNotesBody.textContent = res.notes || 'Performance enhancements, UI refinements, and bug fixes.';
                        }
                    }
                    if (updateNavDot) updateNavDot.classList.remove('hidden');
                    if (isManual) {
                        const toastMsg = isRevision
                            ? `Revised build available: ${res.tagName || 'v' + res.latestVersion}`
                            : `New update found: ${res.tagName || 'v' + res.latestVersion}`;
                        showToast(toastMsg, 'FromBottom', 'green');
                    }
                } else {
                    const resolvedVer = (res && res.currentVersion) ? res.currentVersion : await fetchAppVersion();
                    const verTag = resolvedVer.startsWith('v') ? resolvedVer : `v${resolvedVer}`;
                    if (updatesStatusText) {
                        updatesStatusText.textContent = `Baladio is up to date (${verTag}).`;
                    }
                    const updateBadge = document.getElementById('updates-current-version-badge');
                    if (updateBadge) updateBadge.textContent = verTag;
                    if (updateCommitTag) updateCommitTag.classList.add('hidden');
                    if (updateRevisionNotice) updateRevisionNotice.classList.add('hidden');
                    if (updateAvailableCard && !isDownloadingUpdate) {
                        updateAvailableCard.classList.add('hidden');
                    }
                    if (isManual) {
                        showToast('Baladio is up to date!', 'FromBottom', 'green');
                    }
                }
            } catch (err) {
                console.error('[Updater] Check error:', err);
                if (updatesStatusText) updatesStatusText.textContent = 'Could not reach update server.';
                if (isManual) showToast('Failed to check for updates: ' + err.message, 'FromBottom', 'red');
            } finally {
                if (btnCheckUpdate) {
                    btnCheckUpdate.disabled = false;
                    btnCheckUpdate.innerHTML = `
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/></svg>
                        Check for Updates
                    `;
                }
            }
        }

        if (btnCheckUpdate) {
            btnCheckUpdate.addEventListener('click', () => checkForAppUpdates(true));
        }

        if (btnDownloadUpdate) {
            btnDownloadUpdate.addEventListener('click', async () => {
                if (!currentUpdateData || !currentUpdateData.downloadUrl) {
                    showToast('No update download URL available', 'FromBottom', 'red');
                    return;
                }

                isDownloadingUpdate = true;
                if (updateErrorBox) updateErrorBox.classList.add('hidden');
                if (updateActionFooter) updateActionFooter.classList.add('hidden');
                if (updateDownloadProgressWrap) updateDownloadProgressWrap.classList.remove('hidden');
                if (updateProgressStatus) updateProgressStatus.textContent = 'Downloading update in background…';
                if (updateProgressPercent) updateProgressPercent.textContent = '0%';
                if (updateProgressFill) updateProgressFill.style.width = '0%';
                if (updateProgressSpeed) updateProgressSpeed.textContent = '-- KB/s';
                if (updateProgressEta) updateProgressEta.textContent = 'Calculating ETA…';
                if (updateProgressBytes) {
                    const totalMb = (currentUpdateData && currentUpdateData.assetSize) ? (currentUpdateData.assetSize / (1024 * 1024)).toFixed(1) : '0.0';
                    updateProgressBytes.textContent = `0.0 / ${totalMb} MB`;
                }

                showToast('Downloading update in background…', 'FromBottom', 'default', 3000);

                try {
                    await window.electronAPI.downloadUpdate({
                        downloadUrl: currentUpdateData.downloadUrl,
                        assetName: currentUpdateData.assetName
                    });
                } catch (err) {
                    isDownloadingUpdate = false;
                    console.error('[Updater] Download error:', err);
                    const cleanMsg = (err.message || 'Unknown download error')
                        .replace(/^Error invoking remote method '[^']+':\s*/i, '')
                        .replace(/^Error:\s*/i, '');
                    if (updateProgressStatus) updateProgressStatus.textContent = 'Download failed: ' + cleanMsg;
                    if (updateErrorBox && updateErrorText) {
                        updateErrorText.textContent = `Download failed: ${cleanMsg}`;
                        updateErrorBox.classList.remove('hidden');
                    }
                    if (updateDownloadProgressWrap) updateDownloadProgressWrap.classList.add('hidden');
                    if (updateActionFooter) updateActionFooter.classList.remove('hidden');
                    showToast('Update download failed: ' + cleanMsg, 'FromBottom', 'red');
                }
            });
        }

        // Listen for download progress from Electron
        if (window.electronAPI && window.electronAPI.onUpdateProgress) {
            window.electronAPI.onUpdateProgress((data) => {
                if (!data) return;
                if (updateProgressFill && data.percent !== undefined) {
                    updateProgressFill.style.width = `${data.percent}%`;
                }
                if (updateProgressPercent && data.percent !== undefined) {
                    updateProgressPercent.textContent = `${data.percent}%`;
                }
                if (updateProgressSpeed && data.speed) {
                    updateProgressSpeed.textContent = data.speed;
                }
                if (updateProgressEta && data.eta) {
                    updateProgressEta.textContent = data.eta;
                }
                if (updateProgressBytes && data.total) {
                    const mbRec = (data.received / (1024 * 1024)).toFixed(1);
                    const mbTot = (data.total / (1024 * 1024)).toFixed(1);
                    updateProgressBytes.textContent = `${mbRec} / ${mbTot} MB`;
                }
                if (updateProgressStatus) {
                    if (data.percent >= 100) {
                        updateProgressStatus.textContent = 'Verifying and finalizing installer…';
                    } else {
                        updateProgressStatus.textContent = 'Downloading update in background…';
                    }
                }
            });
        }

        // Listen for download complete from Electron
        if (window.electronAPI && window.electronAPI.onUpdateDownloaded) {
            window.electronAPI.onUpdateDownloaded(() => {
                isDownloadingUpdate = false;
                if (updateDownloadProgressWrap) updateDownloadProgressWrap.classList.add('hidden');
                if (updateReadyBox) updateReadyBox.classList.remove('hidden');

                // Play subtle update sound
                playUpdateSound();

                // OS level notification
                const targetVer = currentUpdateData ? (currentUpdateData.tagName || `v${currentUpdateData.latestVersion}`) : 'new version';
                if (window.electronAPI.notify) {
                    window.electronAPI.notify(
                        'Baladio Update Ready',
                        `Baladio ${targetVer} has been downloaded and is ready to install.`
                    );
                }

                // In-app toast
                showToast(`Baladio ${targetVer} downloaded! Ready to install.`, 'FromBottom', 'green', 5000);
            });
        }

        if (btnInstallUpdate) {
            btnInstallUpdate.addEventListener('click', async () => {
                if (updateInstallingModal) updateInstallingModal.classList.remove('hidden');

                // Stop playback before restarting
                if (isPlaying && audioElement) {
                    audioElement.pause();
                    isPlaying = false;
                    setPlayPauseIcon(false);
                }

                try {
                    await window.electronAPI.installUpdate();
                } catch (err) {
                    console.error('[Updater] Install error:', err);
                    showToast('Failed to install update: ' + err.message, 'FromBottom', 'red');
                    if (updateInstallingModal) updateInstallingModal.classList.add('hidden');
                }
            });
        }

        // Check for updates on startup if enabled (after 4.5s delay so startup is immediate)
        if (localStorage.getItem('baladio_auto_update_check') !== 'false') {
            setTimeout(() => {
                checkForAppUpdates(false);
            }, 4500);
        }

        // == Changelog Modal ==========================================
        const changelogModal = document.getElementById('changelog-modal');
        const changelogContent = document.getElementById('changelog-content');
        const btnChangelogClose = document.getElementById('btn-changelog-close');
        const btnViewChangelog = document.getElementById('btn-view-changelog');
        const btnViewLicenses = document.getElementById('btn-view-licenses');
        const aboutVersionBadge = document.getElementById('about-version-badge');

        window.openChangelogModal = async function() {
            if (!changelogModal || !changelogContent) return;
            const titleEl = changelogModal.querySelector('.modal-title') || changelogModal.querySelector('h2');
            if (titleEl) titleEl.textContent = 'Changelog';
            changelogModal.classList.remove('hidden');

            // 1. Immediately render cached changelog if available
            const cachedChangelog = localStorage.getItem('baladio_cached_changelog');
            if (cachedChangelog) {
                changelogContent.innerHTML = parseMarkdownChangelog(cachedChangelog);
                changelogContent.dataset.loaded = '1';
            } else {
                changelogContent.innerHTML = '<span style="color: var(--text-secondary)">Loading changelog…</span>';
            }

            // 2. Fetch fresh changelog from GitHub if online or not yet cached
            if (navigator.onLine || !cachedChangelog) {
                try {
                    let markdownText = null;

                    // First try raw CHANGELOG.md from GitHub
                    try {
                        const ghRes = await fetchWithTimeout('https://raw.githubusercontent.com/rxdwan/baladio/main/CHANGELOG.md', { timeout: 8000 });
                        if (ghRes.ok) {
                            const t = await ghRes.text();
                            if (t && t.trim()) markdownText = t;
                        }
                    } catch(e) {}

                    // Fallback to local server endpoint
                    if (!markdownText) {
                        try {
                            const localRes = await fetchWithTimeout('/api/changelog', { timeout: 3000 });
                            if (localRes.ok) {
                                const t = await localRes.text();
                                if (t && t.trim()) markdownText = t;
                            }
                        } catch(e) {}
                    }

                    if (markdownText) {
                        localStorage.setItem('baladio_cached_changelog', markdownText);
                        changelogContent.innerHTML = parseMarkdownChangelog(markdownText);
                        changelogContent.dataset.loaded = '1';
                    } else if (!cachedChangelog) {
                        changelogContent.innerHTML = '<span style="color:var(--danger-text)">Could not load changelog. Connect to the internet to view release history.</span>';
                    }
                } catch(err) {
                    if (!cachedChangelog) {
                        changelogContent.innerHTML = '<span style="color:var(--danger-text)">Failed to load changelog.</span>';
                    }
                }
            }
        };

        if (btnViewChangelog) btnViewChangelog.addEventListener('click', openChangelogModal);

        if (btnViewLicenses) {
            btnViewLicenses.addEventListener('click', async () => {
                if (!changelogModal || !changelogContent) return;
                const titleEl = changelogModal.querySelector('.modal-title') || changelogModal.querySelector('h2');
                if (titleEl) titleEl.textContent = 'Third-Party Licenses & Notices';
                changelogModal.classList.remove('hidden');
                changelogContent.innerHTML = '<span style="color: var(--text-secondary)">Loading licenses…</span>';
                try {
                    const res = await fetch('/api/third-party-licenses');
                    if (res.ok) {
                        const text = await res.text();
                        const esc = s => (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
                        changelogContent.innerHTML = `<div style="white-space: pre-wrap; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.8rem; line-height: 1.5; color: var(--text-primary); user-select: text; max-height: 65vh; overflow-y: auto; padding: 12px; background: rgba(0,0,0,0.18); border-radius: 8px;">${esc(text)}</div>`;
                    } else {
                        changelogContent.innerHTML = '<span style="color:var(--danger-text)">Failed to load third-party licenses document.</span>';
                    }
                } catch(e) {
                    changelogContent.innerHTML = '<span style="color:var(--danger-text)">Failed to load third-party licenses.</span>';
                }
            });
        }

        if (btnChangelogClose && changelogModal) {
            btnChangelogClose.addEventListener('click', () => changelogModal.classList.add('hidden'));
        }

        // Click backdrop to close
        if (changelogModal) {
            changelogModal.addEventListener('click', e => {
                if (e.target === changelogModal) changelogModal.classList.add('hidden');
            });
        }
    }

    // Markdown → Structured HTML parser for changelog (Keep-a-Changelog format)
    function parseMarkdownChangelog(md) {
        const escHtmlLocal = s => (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const BADGE_MAP = {
            added:      ['cl-badge-added',      '+ Added'],
            fixed:      ['cl-badge-fixed',      '✕ Fixed'],
            changed:    ['cl-badge-changed',    '~ Changed'],
            deprecated: ['cl-badge-deprecated', '⚠ Deprecated'],
            removed:    ['cl-badge-removed',    '− Removed'],
            security:   ['cl-badge-security',   '⚑ Security'],
        };

        // Split into top-level release blocks (## [version] - date)
        const lines = md.split('\n');
        const releases = [];
        let currentRelease = null;
        let currentGroup = null;

        for (const rawLine of lines) {
            const line = rawLine.trimEnd();

            // Skip preamble lines before any release
            const releaseMatch = line.match(/^## \[(.+?)\]\s*-\s*(.+)$/);
            if (releaseMatch) {
                if (currentRelease) releases.push(currentRelease);
                currentRelease = { version: releaseMatch[1], date: releaseMatch[2].trim(), groups: [] };
                currentGroup = null;
                continue;
            }
            if (!currentRelease) continue;

            const groupMatch = line.match(/^### (.+)$/);
            if (groupMatch) {
                currentGroup = { name: groupMatch[1].trim().toLowerCase(), items: [] };
                currentRelease.groups.push(currentGroup);
                continue;
            }

            const itemMatch = line.match(/^- (.+)$/);
            if (itemMatch && currentGroup) {
                // Bold label: **Label**: rest
                const item = itemMatch[1].replace(/\*\*(.+?)\*\*:\s*(.+)/, '<strong>$1:</strong> $2');
                currentGroup.items.push(item);
            }
        }
        if (currentRelease) releases.push(currentRelease);

        // Build HTML
        return releases.map(rel => {
            const groupsHtml = rel.groups.map(g => {
                const [badgeClass, badgeLabel] = BADGE_MAP[g.name] || ['cl-badge-changed', g.name];
                const itemsHtml = g.items.map(i => `<li class="cl-item">${i}</li>`).join('');
                return `
                <div class="cl-group">
                    <div class="cl-group-header">
                        <span class="cl-badge ${badgeClass}">${badgeLabel}</span>
                    </div>
                    <ul class="cl-items">${itemsHtml}</ul>
                </div>`;
            }).join('');

            return `
            <div class="cl-release">
                <div class="cl-release-meta">
                    <div class="cl-version">v${escHtmlLocal(rel.version)}</div>
                    <div class="cl-date">${escHtmlLocal(rel.date)}</div>
                </div>
                <div class="cl-release-body">${groupsHtml}</div>
            </div>`;
        }).join('');
    }

    // Developer Sandbox Functions
    let devLogSource = null;
    
    window.openDeveloperModal = function() {
        document.getElementById('developer-modal').classList.remove('hidden');
        const term = document.getElementById('dev-terminal');
        term.innerHTML = '[System] Connecting to log stream...\n';

        // Replay prior client logs from this session
        for (const entry of _clientLog) {
            _appendToDevTerminal(entry.ts, entry.message, entry.type);
        }
        
        if (devLogSource) devLogSource.close();
        devLogSource = new EventSource('/api/dev/logs');
        
        devLogSource.onmessage = (e) => {
            const data = JSON.parse(e.data);
            const span = document.createElement('span');
            span.style.color = data.type === 'error' ? '#ff5555' : data.type === 'warn' ? '#fbbf24' : '#00ff66';
            span.textContent = `[${data.timestamp}] ${data.message}\n`;
            term.appendChild(span);
            
            // Smart scroll: only auto-scroll if user is within 60px of the bottom
            const isAtBottom = term.scrollHeight - term.scrollTop - term.clientHeight < 60;
            if (isAtBottom) {
                term.scrollTop = term.scrollHeight;
                // Hide indicator if we just auto-scrolled
                const ind = document.getElementById('dev-scroll-indicator');
                if (ind) ind.classList.remove('visible');
            } else {
                // Show "new logs" indicator
                const ind = document.getElementById('dev-scroll-indicator');
                if (ind) ind.classList.add('visible');
            }
        };
        
        devLogSource.onerror = () => {
            const span = document.createElement('span');
            span.style.color = '#ff5555';
            span.textContent = `[System] Lost connection to log stream. Retrying...\n`;
            term.appendChild(span);
        };

        // Hide indicator when user scrolls to bottom manually
        term.addEventListener('scroll', () => {
            const isAtBottom = term.scrollHeight - term.scrollTop - term.clientHeight < 60;
            const ind = document.getElementById('dev-scroll-indicator');
            if (ind) ind.classList.toggle('visible', !isAtBottom && term.childElementCount > 2);
        });
    };
    
    window.closeDeveloperModal = function() {
        document.getElementById('developer-modal').classList.add('hidden');
        if (devLogSource) {
            devLogSource.close();
            devLogSource = null;
        }
    };
    
    window.clearDevTerminal = async function() {
        _clientLog.length = 0;
        const term = document.getElementById('dev-terminal');
        if (term) term.innerHTML = '[System] Terminal cleared.\n';
        const ind = document.getElementById('dev-scroll-indicator');
        if (ind) ind.classList.remove('visible');
        try { await fetch('/api/dev/logs', { method: 'DELETE' }); } catch {}
    };

    window.devScrollToBottom = function() {
        const term = document.getElementById('dev-terminal');
        term.scrollTop = term.scrollHeight;
        const ind = document.getElementById('dev-scroll-indicator');
        if (ind) ind.classList.remove('visible');
    };
    
    window.triggerTestNotification = function() {
        showToast('This is a test toast notification', 'FromBottom', 'green');
    };

    // Dev toast helpers wired to grouped toolbar buttons
    window._devTestToast = function(type) {
        const map = {
            success: ['Success Toast', 'FromBottom', 'green'],
            error:   ['Error Toast', 'FromBottom', 'red'],
            warn:    ['Warning Toast', 'FromBottom', 'yellow'],
            info:    ['Info Toast', 'FromBottom', 'none'],
            accent:  ['Accent Toast', 'FromBottom', 'accent'],
        };
        const args = map[type] || map.info;
        showToast(args[0], args[1], args[2], 3500);
    };

    window._devForceNotifications = async function() {
        try {
            await fetch('/api/notifications/test', { method: 'POST' });
            devLog('Test notification inserted into DB');
        } catch(e) {
            devLog('Failed to insert test notification: ' + e.message, 'error');
        }
        _notifInitialLoad = false;
        _knownNotifIds = new Set();
        await fetchNotifications();
        showToast('Test notification injected', 'FromBottom', 'accent', 2500);
    };

    window._devSaveLog = async function() {
        const lines = [`# Baladio Dev Log - ${new Date().toISOString()}`, ''];
        lines.push('--- Server Console Logs ---');
        try {
            const res = await fetch('/api/dev/logs/history');
            if (res.ok) {
                const serverLogs = await res.json();
                if (serverLogs.length) {
                    serverLogs.forEach(e => lines.push(`[${e.timestamp}][server][${e.type}] ${e.message}`));
                } else {
                    lines.push('(no server logs)');
                }
            } else {
                const term = document.getElementById('dev-terminal');
                lines.push(term ? term.innerText : '(failed to fetch server logs)');
            }
        } catch {
            const term = document.getElementById('dev-terminal');
            lines.push(term ? term.innerText : '(server unreachable)');
        }

        lines.push('', '--- Client Console Logs ---');
        if (_clientLog.length) {
            _clientLog.forEach(e => lines.push(`[${e.ts}][client][${e.type}] ${e.message}`));
        } else {
            lines.push('(no client logs)');
        }

        lines.push('', '--- Download History ---');
        if (window.DownloadManager && DownloadManager.history && DownloadManager.history.length) {
            DownloadManager.history.forEach(h => {
                const ts = h.completedAt ? new Date(h.completedAt).toISOString() : '?';
                lines.push(`[${ts}] [${h.status}] ${h.title} (${h.filename || ''})`);
            });
        } else {
            lines.push('(no download history)');
        }

        const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `baladio-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.log`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        devLog('Full log saved to file');
        showToast('Log saved', 'FromBottom', 'green', 2000);
    };

    // =========================================================================
    // --- Interactive 1:1 Image Cropper & Sanitizer ---------------------------
    // =========================================================================
    let cropperResolve = null;
    let cropperImage = null;
    let cropperState = {
        zoom: 1.0,
        minScale: 1.0,
        scale: 1.0,
        panX: 0,
        panY: 0,
        rotation: 0,
        isDragging: false,
        dragStartX: 0,
        dragStartY: 0
    };

    const CROP_FRAME_SIZE = 260;
    const CROP_EXPORT_SIZE = 600;

    function initCropperState() {
        if (!cropperImage) return;
        const isRotated = cropperState.rotation % 180 !== 0;
        const w = isRotated ? cropperImage.naturalHeight : cropperImage.naturalWidth;
        const h = isRotated ? cropperImage.naturalWidth : cropperImage.naturalHeight;

        cropperState.minScale = Math.max(CROP_FRAME_SIZE / w, CROP_FRAME_SIZE / h);
        cropperState.scale = cropperState.minScale * cropperState.zoom;
        clampCropperPan();
    }

    function clampCropperPan() {
        if (!cropperImage) return;
        const isRotated = cropperState.rotation % 180 !== 0;
        const w = isRotated ? cropperImage.naturalHeight : cropperImage.naturalWidth;
        const h = isRotated ? cropperImage.naturalWidth : cropperImage.naturalHeight;

        const renderedW = w * cropperState.scale;
        const renderedH = h * cropperState.scale;

        const maxPanX = Math.max(0, (renderedW - CROP_FRAME_SIZE) / 2);
        const maxPanY = Math.max(0, (renderedH - CROP_FRAME_SIZE) / 2);

        cropperState.panX = Math.max(-maxPanX, Math.min(maxPanX, cropperState.panX));
        cropperState.panY = Math.max(-maxPanY, Math.min(maxPanY, cropperState.panY));
    }

    function renderCropper() {
        const canvas = document.getElementById('cropper-canvas');
        if (!canvas || !cropperImage) return;
        const ctx = canvas.getContext('2d');

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();

        const cx = canvas.width / 2;
        const cy = canvas.height / 2;

        ctx.translate(cx + cropperState.panX, cy + cropperState.panY);
        ctx.rotate((cropperState.rotation * Math.PI) / 180);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const nw = cropperImage.naturalWidth;
        const nh = cropperImage.naturalHeight;
        const s = cropperState.scale;

        ctx.drawImage(cropperImage, -nw * s / 2, -nh * s / 2, nw * s, nh * s);
        ctx.restore();
    }

    function setCropperZoom(val) {
        cropperState.zoom = Math.max(1.0, Math.min(3.0, val));
        cropperState.scale = cropperState.minScale * cropperState.zoom;
        const slider = document.getElementById('cropper-zoom-slider');
        if (slider) slider.value = String(cropperState.zoom);
        clampCropperPan();
        renderCropper();
    }

    function exportCroppedImage() {
        if (!cropperImage || !cropperResolve) return;
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = CROP_EXPORT_SIZE;
        exportCanvas.height = CROP_EXPORT_SIZE;
        const expCtx = exportCanvas.getContext('2d');

        expCtx.imageSmoothingEnabled = true;
        expCtx.imageSmoothingQuality = 'high';

        // Background fill
        expCtx.fillStyle = '#0a0a0a';
        expCtx.fillRect(0, 0, CROP_EXPORT_SIZE, CROP_EXPORT_SIZE);

        const ratio = CROP_EXPORT_SIZE / CROP_FRAME_SIZE;

        expCtx.save();
        expCtx.translate(
            (CROP_EXPORT_SIZE / 2) + (cropperState.panX * ratio),
            (CROP_EXPORT_SIZE / 2) + (cropperState.panY * ratio)
        );
        expCtx.rotate((cropperState.rotation * Math.PI) / 180);

        const nw = cropperImage.naturalWidth;
        const nh = cropperImage.naturalHeight;
        const s = cropperState.scale * ratio;

        expCtx.drawImage(cropperImage, -nw * s / 2, -nh * s / 2, nw * s, nh * s);
        expCtx.restore();

        // Convert to sanitized, normalized 600x600 JPEG Blob (strips EXIF, scripts, GPS)
        exportCanvas.toBlob((blob) => {
            if (!blob) {
                showToast('Image processing failed', 'FromBottom', 'red');
                closeCropperModal(null);
                return;
            }
            const file = new File([blob], 'cover.jpg', { type: 'image/jpeg', lastModified: Date.now() });
            const dataUrl = URL.createObjectURL(blob);
            closeCropperModal({ file, blob, dataUrl });
        }, 'image/jpeg', 0.92);
    }

    function closeCropperModal(result) {
        const modal = document.getElementById('image-cropper-modal');
        if (modal) modal.classList.add('hidden');
        cropperImage = null;
        cropperState = {
            zoom: 1.0,
            minScale: 1.0,
            scale: 1.0,
            panX: 0,
            panY: 0,
            rotation: 0,
            isDragging: false,
            dragStartX: 0,
            dragStartY: 0
        };
        if (cropperResolve) {
            const resolve = cropperResolve;
            cropperResolve = null;
            resolve(result);
        }
    }

    window.openImageCropper = function({ file, title = 'Crop & Optimize Cover Art' }) {
        return new Promise((resolve) => {
            if (!file || !file.type.startsWith('image/')) {
                showToast('Please select a valid image file', 'FromBottom', 'red');
                return resolve(null);
            }

            cropperResolve = resolve;
            const modal = document.getElementById('image-cropper-modal');
            const titleEl = document.getElementById('cropper-modal-title');
            if (titleEl) titleEl.textContent = title;

            const slider = document.getElementById('cropper-zoom-slider');
            if (slider) slider.value = '1';

            cropperState.zoom = 1.0;
            cropperState.rotation = 0;
            cropperState.panX = 0;
            cropperState.panY = 0;

            const img = new Image();
            const objectUrl = URL.createObjectURL(file);
            img.onload = () => {
                URL.revokeObjectURL(objectUrl);
                cropperImage = img;
                initCropperState();
                modal.classList.remove('hidden');
                renderCropper();
            };
            img.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                showToast('Unable to read image file', 'FromBottom', 'red');
                resolve(null);
            };
            img.src = objectUrl;
        });
    };

    function initCropperEvents() {
        const stage = document.getElementById('cropper-stage');
        if (!stage) return;

        stage.addEventListener('mousedown', (e) => {
            cropperState.isDragging = true;
            cropperState.dragStartX = e.clientX - cropperState.panX;
            cropperState.dragStartY = e.clientY - cropperState.panY;
            stage.classList.add('dragging');
        });
        window.addEventListener('mousemove', (e) => {
            if (!cropperState.isDragging) return;
            cropperState.panX = e.clientX - cropperState.dragStartX;
            cropperState.panY = e.clientY - cropperState.dragStartY;
            clampCropperPan();
            renderCropper();
        });
        window.addEventListener('mouseup', () => {
            if (cropperState.isDragging) {
                cropperState.isDragging = false;
                stage.classList.remove('dragging');
            }
        });

        // Touch support
        stage.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                cropperState.isDragging = true;
                cropperState.dragStartX = e.touches[0].clientX - cropperState.panX;
                cropperState.dragStartY = e.touches[0].clientY - cropperState.panY;
            }
        }, { passive: true });
        stage.addEventListener('touchmove', (e) => {
            if (cropperState.isDragging && e.touches.length === 1) {
                cropperState.panX = e.touches[0].clientX - cropperState.dragStartX;
                cropperState.panY = e.touches[0].clientY - cropperState.dragStartY;
                clampCropperPan();
                renderCropper();
            }
        }, { passive: true });
        stage.addEventListener('touchend', () => {
            cropperState.isDragging = false;
        });

        // Wheel Zoom
        stage.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.08 : -0.08;
            setCropperZoom(cropperState.zoom + delta);
        }, { passive: false });

        const slider = document.getElementById('cropper-zoom-slider');
        if (slider) {
            slider.addEventListener('input', (e) => {
                setCropperZoom(parseFloat(e.target.value));
            });
        }
        const zoomIn = document.getElementById('cropper-zoom-in');
        if (zoomIn) {
            zoomIn.addEventListener('click', () => setCropperZoom(cropperState.zoom + 0.15));
        }
        const zoomOut = document.getElementById('cropper-zoom-out');
        if (zoomOut) {
            zoomOut.addEventListener('click', () => setCropperZoom(cropperState.zoom - 0.15));
        }
        const rotateBtn = document.getElementById('cropper-rotate-btn');
        if (rotateBtn) {
            rotateBtn.addEventListener('click', () => {
                cropperState.rotation = (cropperState.rotation + 90) % 360;
                initCropperState();
                renderCropper();
            });
        }
        const resetBtn = document.getElementById('cropper-reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                cropperState.zoom = 1.0;
                cropperState.rotation = 0;
                cropperState.panX = 0;
                cropperState.panY = 0;
                initCropperState();
                const sl = document.getElementById('cropper-zoom-slider');
                if (sl) sl.value = '1';
                renderCropper();
            });
        }
        const confirmBtn = document.getElementById('cropper-confirm-btn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', exportCroppedImage);
        }
        const cancelBtn = document.getElementById('cropper-cancel-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => closeCropperModal(null));
        }
    }

    // --- Cover Art Modal Functions ---
    window.openEditCoverModal = function() {
        document.getElementById('edit-cover-modal').classList.remove('hidden');
        document.getElementById('modal-cover-preview').src = document.getElementById('settings-cover').src;
        
        // Show/hide buttons based on current state
        const isReverted = modalCoverAction === 'revert';
        const isRemoved  = modalCoverAction === 'remove' || songCoverRemoved;
        document.getElementById('modal-btn-remove-cover').style.display = currentEditingSong && currentEditingSong.hasAnyCover && !isRemoved && !isReverted ? 'flex' : 'none';
        document.getElementById('btn-revert-itunes-cover').style.display = currentEditingSong && (currentEditingSong.coverSource === 'itunes' || currentEditingSong.hasItunesCover) && !isReverted ? 'flex' : 'none';
    };

    window.handleModalCoverUpload = async function(input) {
        if (input.files && input.files[0]) {
            const rawFile = input.files[0];
            const cropped = await window.openImageCropper({ file: rawFile, title: 'Crop Song Cover Art' });
            if (!cropped) {
                input.value = '';
                return;
            }
            try {
                const dt = new DataTransfer();
                dt.items.add(cropped.file);
                input.files = dt.files;
            } catch(e) {}
            modalCoverAction = 'upload';
            document.getElementById('modal-cover-preview').src = cropped.dataUrl;
            document.getElementById('modal-btn-remove-cover').style.display = 'flex';
            document.getElementById('btn-revert-itunes-cover').style.display = 'none';
        }
    };

    window.handleModalCoverRemove = function() {
        modalCoverAction = 'remove';
        document.getElementById('modal-cover-preview').src = '/api/cover/default';
        document.getElementById('settings-cover-upload').value = ''; // clear any selected file
        document.getElementById('modal-btn-remove-cover').style.display = 'none';
        document.getElementById('btn-revert-itunes-cover').style.display = 'none';
    };

    // handleModalCoverRevert: preview-only, no server call until Save Changes
    window.handleModalCoverRevert = function() {
        if (!currentEditingSong) return;

        // Compute what the cover should fall back to (ID3 embedded > default)
        const fallbackSrc = `/api/cover/${encodeURIComponent(currentEditingSong.id)}?source=id3&t=${Date.now()}`;

        // Update preview immediately so user sees the result
        document.getElementById('modal-cover-preview').src = fallbackSrc;

        // Mark as pending revert - actual DELETE happens on Save Changes
        modalCoverAction = 'revert';

        // Hide the revert button (action already staged)
        document.getElementById('btn-revert-itunes-cover').style.display = 'none';
        // Hide the remove button too (cover will already be gone after revert)
        document.getElementById('modal-btn-remove-cover').style.display = 'none';
    };

    window.closeEditCoverModal = function(saveChanges) {
        document.getElementById('edit-cover-modal').classList.add('hidden');
        
        if (saveChanges && modalCoverAction) {
            // Apply modal state to main settings view
            if (modalCoverAction === 'upload') {
                songCoverRemoved = false;
                const fileInput = document.getElementById('settings-cover-upload');
                if (fileInput.files.length > 0) {
                    document.getElementById('settings-cover').src = URL.createObjectURL(fileInput.files[0]);
                }
            } else if (modalCoverAction === 'remove') {
                songCoverRemoved = true;
                document.getElementById('settings-cover').src = '/api/cover/default';
            } else if (modalCoverAction === 'revert') {
                // Reflect the previewed fallback on the main settings page cover
                const fallbackSrc = `/api/cover/${encodeURIComponent(currentEditingSong.id)}?source=id3&t=${Date.now()}`;
                document.getElementById('settings-cover').src = fallbackSrc;
                // modalCoverAction stays 'revert' so btn-save-settings picks it up
            }
        } else if (!saveChanges) {
            // Cancel - discard any pending action
            if (modalCoverAction === 'upload') {
                document.getElementById('settings-cover-upload').value = '';
            }
            modalCoverAction = null;
            if (currentEditingSong) {
                document.getElementById('settings-cover').src = getCoverUrl(currentEditingSong);
            }
        }
    };

    function initMobileUI() {
        const html = document.documentElement;
        const isElectron = !!(window.electronAPI && window.electronAPI.isElectron);

        function updateDeviceClasses() {
            const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
            const narrowViewport = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
            const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || coarsePointer;
            const isMobile = (!isElectron && (uaMobile || narrowViewport)) || (isElectron && narrowViewport);

            html.classList.toggle('is-mobile', isMobile);
            html.classList.toggle('is-desktop', !isMobile);
            html.classList.toggle('is-touch', !!hasTouch);
        }

        updateDeviceClasses();
        window.addEventListener('resize', updateDeviceClasses);
        window.addEventListener('orientationchange', updateDeviceClasses);

        // Mobile Top Bar & Library actions delegate to existing desktop triggers
        const wireDelegate = (mobileId, targetId) => {
            const mBtn = document.getElementById(mobileId);
            const tBtn = document.getElementById(targetId);
            if (mBtn && tBtn) {
                mBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    tBtn.click();
                });
            }
        };

        wireDelegate('btn-mobile-discovery', 'btn-discovery');
        wireDelegate('btn-mobile-notifications', 'btn-notifications');
        wireDelegate('btn-mobile-settings', 'btn-app-settings');
        wireDelegate('btn-mobile-new-playlist', 'btn-new-playlist');
        wireDelegate('btn-fs-mobile-lyrics', 'btn-fs-lyrics');
        wireDelegate('btn-fs-mobile-queue', 'btn-queue');

        // Mobile Fullscreen close button
        const fsMobileClose = document.getElementById('btn-fs-mobile-close');
        if (fsMobileClose) {
            fsMobileClose.addEventListener('click', () => {
                if (typeof window.toggleFullscreen === 'function') {
                    window.toggleFullscreen();
                }
            });
        }

        // Tap mini-player left area (cover/title/artist) on mobile to open Fullscreen Now Playing
        const playerLeft = document.querySelector('.player-left');
        if (playerLeft) {
            playerLeft.addEventListener('click', (e) => {
                if (!html.classList.contains('is-mobile') && window.innerWidth > 768) return;
                if (document.body.classList.contains('fullscreen-open')) return;
                if (e.target.closest('button, input, .volume-container')) return;
                if (typeof window.toggleFullscreen === 'function') {
                    window.toggleFullscreen();
                }
            });
        }

        // Sync mobile notification dot with desktop #notif-dot
        const desktopNotifDot = document.getElementById('notif-dot');
        const mobileNotifDot = document.getElementById('mobile-notif-dot');
        if (desktopNotifDot && mobileNotifDot) {
            const syncNotifDot = () => {
                mobileNotifDot.classList.toggle('hidden', desktopNotifDot.classList.contains('hidden'));
            };
            syncNotifDot();
            new MutationObserver(syncNotifDot).observe(desktopNotifDot, { attributes: true, attributeFilter: ['class'] });
        }

        // Sync mobile fullscreen lyrics button active state with #btn-fs-lyrics
        const desktopFsLyrics = document.getElementById('btn-fs-lyrics');
        const mobileFsLyrics = document.getElementById('btn-fs-mobile-lyrics');
        if (desktopFsLyrics && mobileFsLyrics) {
            const syncFsLyrics = () => {
                mobileFsLyrics.classList.toggle('active', desktopFsLyrics.classList.contains('active'));
            };
            syncFsLyrics();
            new MutationObserver(syncFsLyrics).observe(desktopFsLyrics, { attributes: true, attributeFilter: ['class'] });
        }

        // Touch swipe-down gesture to close Fullscreen Now Playing on mobile
        const fsPlayerEl = document.getElementById('fullscreen-player');
        if (fsPlayerEl) {
            let touchStartY = 0;
            let touchStartX = 0;
            let trackingSwipe = false;

            fsPlayerEl.addEventListener('touchstart', (e) => {
                if (!document.body.classList.contains('fullscreen-open')) return;
                if (e.touches.length !== 1) return;
                // Don't hijack scrolling inside lyrics container
                if (e.target.closest('.fs-lyrics, input, button')) return;
                touchStartY = e.touches[0].clientY;
                touchStartX = e.touches[0].clientX;
                trackingSwipe = true;
            }, { passive: true });

            fsPlayerEl.addEventListener('touchend', (e) => {
                if (!trackingSwipe || !e.changedTouches.length) return;
                trackingSwipe = false;
                const dy = e.changedTouches[0].clientY - touchStartY;
                const dx = Math.abs(e.changedTouches[0].clientX - touchStartX);
                if (dy > 90 && dy > dx * 1.4 && typeof window.toggleFullscreen === 'function') {
                    window.toggleFullscreen();
                }
            }, { passive: true });
        }
    }

    initMobileUI();
    initAppSettings();
    initCropperEvents();
    init();
    drawVisualizer(); // Start the loop immediately to fix Chrome canvas glitch
})();

