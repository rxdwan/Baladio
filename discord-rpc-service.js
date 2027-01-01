'use strict';

const https = require('https');
const { Client } = require('@xhayper/discord-rpc');

const DISCORD_CLIENT_ID = '1562852959128129717';
const BALADIO_WEBSITE_URL = 'https://rxdwan.github.io/baladio-product-page/';
const RPC_BUTTONS = [{ label: 'Get Baladio', url: BALADIO_WEBSITE_URL }];
const ASSET_FALLBACK_LOGO = 'logo';
const ASSET_PAUSED_BADGE = 'pause_icon';
const RECONNECT_INTERVAL_MS = 15000;
const SEEK_DRIFT_THRESHOLD_MS = 900;
const ACTIVITY_TYPE_LISTENING = 2;
const ITUNES_TIMEOUT_MS = 4500;
const COVER_CACHE_MAX = 200;

let client = null;
let enabled = false;
let discordFetchArtwork = true;
let isConnecting = false;
let isReady = false;
let isQuitting = false;
let reconnectTimer = null;

// Latest normalized playback state received from renderer
let latestPayload = null;

// Last state sent to Discord for strict change-only rate limiting
let lastSent = null; // { songKey, isPlaying, expectedStartMs, durationMs, artworkKey }

// In-memory cache of iTunes artwork results: cacheKey -> { url, album } | null
const coverCache = new Map();
const inflightCoverLookups = new Map();

/**
 * Clamp and normalize a Discord Rich Presence text field to 2..128 characters.
 * Discord rejects strings shorter than 2 chars or longer than 128 chars.
 */
function formatField(raw, fallback) {
  let str = typeof raw === 'string' ? raw.trim() : '';
  if (!str) str = fallback;
  if (str.length < 2) str = `${str} ·`;
  if (str.length > 128) str = `${str.slice(0, 125).trimEnd()}...`;
  return str;
}

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect() {
  if (!enabled || isQuitting || isReady || isConnecting || reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (enabled && !isQuitting && !isReady) {
      connectClient().catch(() => {});
    }
  }, RECONNECT_INTERVAL_MS);
  if (typeof reconnectTimer.unref === 'function') reconnectTimer.unref();
}

async function destroyClient() {
  clearReconnectTimer();
  const prev = client;
  client = null;
  isReady = false;
  isConnecting = false;
  lastSent = null;

  if (!prev) return;
  try {
    if (prev.user && prev.isConnected) {
      await prev.user.clearActivity().catch(() => {});
    }
  } catch {}
  try {
    await prev.destroy().catch(() => {});
  } catch {}
}

async function connectClient() {
  if (!enabled || isQuitting || isConnecting || isReady) return;
  isConnecting = true;

  try {
    const rpc = new Client({ clientId: DISCORD_CLIENT_ID });
    client = rpc;

    rpc.on('ready', () => {
      if (client !== rpc) return;
      isConnecting = false;
      isReady = true;
      clearReconnectTimer();
      // Attach silent socket error guard in case Discord closes unexpectedly
      try {
        rpc.transport?.socket?.on?.('error', () => {});
      } catch {}
      // Push latest playback state right away once Discord is ready
      if (enabled && latestPayload) {
        sendActivityNow(latestPayload, true).catch(() => {});
      }
    });

    rpc.on('disconnected', () => {
      if (client !== rpc) return;
      isReady = false;
      isConnecting = false;
      lastSent = null;
      client = null;
      scheduleReconnect();
    });

    await rpc.login();
  } catch {
    // Discord not installed / not running — fail silently and retry gently later
    isReady = false;
    isConnecting = false;
    if (client) {
      try { await client.destroy().catch(() => {}); } catch {}
      client = null;
    }
    scheduleReconnect();
  }
}

function getSongKey(state) {
  return `${state?.songId ?? ''}|${state?.title ?? ''}|${state?.artist ?? ''}|${state?.speed ?? 1}`;
}

function normalizeTrackForSearch(title, artist) {
  const cleanTitle = (title || '')
    .replace(/\s*[\(\[](?:slowed|reverb|sped up|nightcore|audio|official[^)\]]*|lyrics?|hd|4k|8d)[^)\]]*[\)\]]/gi, '')
    .replace(/\s*\([^)]*\)/g, '')
    .trim();
  const rawArtist = (artist || '').trim();
  const cleanArtist = /^unknown(\s+artist)?$/i.test(rawArtist) ? '' : rawArtist;
  return { cleanTitle, cleanArtist };
}

function getCoverCacheKey(title, artist) {
  return `${(artist || '').trim().toLowerCase()}::${(title || '').trim().toLowerCase()}`;
}

function setCoverCache(key, value) {
  if (coverCache.size >= COVER_CACHE_MAX) {
    const oldest = coverCache.keys().next().value;
    if (oldest !== undefined) coverCache.delete(oldest);
  }
  coverCache.set(key, value);
}

function fetchItunesJson(url) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };
    try {
      const req = https.get(url, { timeout: ITUNES_TIMEOUT_MS }, (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          return done(null);
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          try { done(JSON.parse(body)); } catch { done(null); }
        });
      });
      req.on('timeout', () => {
        req.destroy();
        done(null);
      });
      req.on('error', () => done(null));
    } catch {
      done(null);
    }
  });
}

async function resolveItunesArtwork(title, artist) {
  const cacheKey = getCoverCacheKey(title, artist);
  if (coverCache.has(cacheKey)) {
    return coverCache.get(cacheKey);
  }
  if (inflightCoverLookups.has(cacheKey)) {
    return inflightCoverLookups.get(cacheKey);
  }

  const lookupPromise = (async () => {
    try {
      const { cleanTitle, cleanArtist } = normalizeTrackForSearch(title, artist);
      const searchTerm = [cleanArtist, cleanTitle].filter(Boolean).join(' ').trim();
      if (!searchTerm) {
        setCoverCache(cacheKey, null);
        return null;
      }

      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&media=music&entity=song&limit=5`;
      const data = await fetchItunesJson(url);
      if (!data) return null; // Transient offline/timeout — allow retry next play
      const results = Array.isArray(data.results) ? data.results : [];
      if (!results.length) {
        setCoverCache(cacheKey, null);
        return null;
      }

      const artistLower = cleanArtist.toLowerCase();
      const pick = (artistLower && results.find((r) =>
        r.artistName && r.artistName.toLowerCase().includes(artistLower)
      )) || results[0];

      const rawArt = pick?.artworkUrl100 || pick?.artworkUrl60 || '';
      const artUrl = rawArt.replace(/\/\d+x\d+bb/, '/600x600bb');
      if (!artUrl || !artUrl.startsWith('https://') || artUrl.length > 256) {
        setCoverCache(cacheKey, null);
        return null;
      }

      const resolved = {
        url: artUrl,
        album: typeof pick?.collectionName === 'string' ? pick.collectionName.trim() : '',
      };
      setCoverCache(cacheKey, resolved);
      return resolved;
    } catch {
      return null;
    } finally {
      inflightCoverLookups.delete(cacheKey);
    }
  })();

  inflightCoverLookups.set(cacheKey, lookupPromise);
  return lookupPromise;
}

function buildActivityPayload(state, artworkMeta = null) {
  const title = formatField(state.title, 'Unknown Track');
  const artistRaw = (state.artist || '').trim() || 'Unknown Artist';
  const isPlaying = Boolean(state.isPlaying);

  const details = title;
  const artistLine = isPlaying ? `by ${artistRaw}` : `Paused • ${artistRaw}`;
  const stateText = formatField(artistLine, isPlaying ? 'by Unknown Artist' : 'Paused');

  const allowArtwork = discordFetchArtwork && state.discord_fetch_artwork !== false;
  const hasRemoteArt = allowArtwork && Boolean(artworkMeta?.url);
  const largeImageKey = hasRemoteArt ? artworkMeta.url : ASSET_FALLBACK_LOGO;
  const largeImageText = hasRemoteArt && artworkMeta.album
    ? formatField(artworkMeta.album, 'Baladio (Offline)')
    : 'Baladio (Offline)';

  const activity = {
    type: ACTIVITY_TYPE_LISTENING,
    details,
    state: stateText,
    largeImageKey,
    largeImageText,
    buttons: RPC_BUTTONS,
    instance: false,
  };

  if (isPlaying) {
    const duration = Number(state.duration);
    const currentTime = Math.max(0, Number(state.currentTime) || 0);
    const speed = Number(state.speed) > 0 ? Number(state.speed) : 1;

    if (Number.isFinite(duration) && duration > 0) {
      const nowMs = Date.now();
      const clampedCur = Math.min(duration, currentTime);
      const startTimestamp = Math.round(nowMs - (clampedCur / speed) * 1000);
      const endTimestamp = Math.round(nowMs + ((duration - clampedCur) / speed) * 1000);
      if (endTimestamp > startTimestamp) {
        activity.startTimestamp = startTimestamp;
        activity.endTimestamp = endTimestamp;
      }
    }
  } else {
    activity.smallImageKey = ASSET_PAUSED_BADGE;
    activity.smallImageText = 'Paused';
  }

  return activity;
}

function shouldUpdateActivity(state, artworkKey, force = false) {
  if (force || !lastSent) return true;

  const songKey = getSongKey(state);
  if (lastSent.songKey !== songKey) return true;
  if (lastSent.artworkKey !== artworkKey) return true;

  const isPlaying = Boolean(state.isPlaying);
  if (lastSent.isPlaying !== isPlaying) return true;

  const durationMs = Math.round((Number(state.duration) || 0) * 1000);
  if (Math.abs(lastSent.durationMs - durationMs) > 1000) return true;

  if (isPlaying) {
    const currentTime = Math.max(0, Number(state.currentTime) || 0);
    const speed = Number(state.speed) > 0 ? Number(state.speed) : 1;
    const newStartMs = Date.now() - (currentTime / speed) * 1000;
    if (Math.abs(newStartMs - lastSent.expectedStartMs) > SEEK_DRIFT_THRESHOLD_MS) {
      return true;
    }
  }

  return false;
}

async function sendActivityNow(state, force = false) {
  if (!enabled || isQuitting) return;
  if (!isReady || !client?.user || !client.isConnected) {
    scheduleReconnect();
    return;
  }

  if (!state || !state.hasSong) {
    if (lastSent !== null) {
      lastSent = null;
      await client.user.clearActivity().catch(() => {});
    }
    return;
  }

  const allowArtwork = discordFetchArtwork && state.discord_fetch_artwork !== false;
  const cacheKey = getCoverCacheKey(state.title, state.artist);
  const cachedArt = allowArtwork && coverCache.has(cacheKey) ? coverCache.get(cacheKey) : null;
  const artworkKey = cachedArt?.url || ASSET_FALLBACK_LOGO;

  if (shouldUpdateActivity(state, artworkKey, force)) {
    const activity = buildActivityPayload(state, cachedArt);
    const currentTime = Math.max(0, Number(state.currentTime) || 0);
    const speed = Number(state.speed) > 0 ? Number(state.speed) : 1;

    lastSent = {
      songKey: getSongKey(state),
      artworkKey,
      isPlaying: Boolean(state.isPlaying),
      expectedStartMs: activity.startTimestamp ?? (Date.now() - (currentTime / speed) * 1000),
      durationMs: Math.round((Number(state.duration) || 0) * 1000),
    };

    try {
      await client.user.setActivity(activity);
    } catch {
      // Fallback once without ActivityType.Listening if local Discord rejects type: 2
      if (activity.type === ACTIVITY_TYPE_LISTENING) {
        try {
          const fallbackActivity = { ...activity, type: 0 };
          await client.user.setActivity(fallbackActivity);
        } catch {
          isReady = false;
          lastSent = null;
          scheduleReconnect();
          return;
        }
      } else {
        isReady = false;
        lastSent = null;
        scheduleReconnect();
        return;
      }
    }
  }

  // Enrich with iTunes artwork in background on cache miss (only when enabled)
  if (allowArtwork && !coverCache.has(cacheKey)) {
    const sentSongKey = getSongKey(state);
    resolveItunesArtwork(state.title, state.artist).then((artworkMeta) => {
      if (!enabled || !discordFetchArtwork || isQuitting || !isReady) return;
      if (!artworkMeta?.url) return;
      if (!latestPayload || !latestPayload.hasSong) return;
      if (getSongKey(latestPayload) !== sentSongKey) return;
      sendActivityNow(latestPayload, true).catch(() => {});
    }).catch(() => {});
  }
}

function setEnabled(nextEnabled) {
  const flag = Boolean(nextEnabled);
  if (flag === enabled) return;
  enabled = flag;

  if (!enabled) {
    destroyClient().catch(() => {});
    return;
  }

  if (!isQuitting) {
    connectClient().catch(() => {});
  }
}

function setFetchArtwork(nextFetch) {
  const flag = Boolean(nextFetch);
  if (flag === discordFetchArtwork) return;
  discordFetchArtwork = flag;
  if (enabled && !isQuitting && latestPayload) {
    sendActivityNow(latestPayload, true).catch(() => {});
  }
}

function updatePresence(state) {
  latestPayload = state && state.hasSong ? { ...state } : { hasSong: false };
  if (!enabled || isQuitting) return;
  sendActivityNow(latestPayload, false).catch(() => {});
}

async function shutdown() {
  isQuitting = true;
  enabled = false;
  latestPayload = null;
  await destroyClient();
}

module.exports = {
  setEnabled,
  setFetchArtwork,
  updatePresence,
  shutdown,
  isEnabled: () => enabled,
  isFetchArtworkEnabled: () => discordFetchArtwork,
};
