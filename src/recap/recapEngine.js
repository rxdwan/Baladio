// src/recap/recapEngine.js
// 100% Local & Offline Analytics Engine for Baladio 2026 Year Recap.
// Aggregates qualified streams, monthly mood/behavioral chapters, Sound Status,
// Listening Place, Dopamine deep cuts, deterministic template copy, and privacy redactions.

import {
  BEHAVIORAL_ARCHETYPES,
  CLOCK_SPLIT_TEMPLATES,
  INTRO_TRACK_TEMPLATES,
  LISTENING_AGE_BEHAVIORAL_TEMPLATES,
  LISTENING_AGE_TAGGED_TEMPLATES,
  LISTENING_PLACES,
  MOOD_LEXICON,
  OBSESSION_TEMPLATES,
  RABBIT_HOLE_TEMPLATES,
  SOUND_STATUSES,
  STREAK_TEMPLATES,
  TOP_ARTIST_TEMPLATES,
  TOP_TRACK_TEMPLATES,
  TOTAL_TIME_TEMPLATES,
  buildTimeCapsuleComparison,
  createSeededRng,
  interpolate,
  pickTemplate,
} from './recapCopy.js';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Precompile strict word-boundary regexes once for fast local scoring
const COMPILED_MOOD_PATTERNS = Object.fromEntries(
  Object.entries(MOOD_LEXICON).map(([moodKey, cfg]) => [
    moodKey,
    cfg.keywords.map((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      return new RegExp(`(?:^|[^\\p{L}\\p{N}_])${escaped}(?:$|[^\\p{L}\\p{N}_])`, 'iu');
    }),
  ])
);

function cleanArtistName(raw) {
  const s = (raw || '').trim();
  if (!s || /^unknown(\s+artist)?$/i.test(s)) return 'Unknown Artist';
  return s;
}

function cleanTrackTitle(raw) {
  const s = (raw || '').trim();
  return s || 'Untitled Track';
}

function isKnownArtist(artist) {
  return Boolean(artist && !/^unknown(\s+artist)?$/i.test(artist.trim()));
}

function formatDateLong(ms) {
  const d = new Date(ms);
  return `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function toDayKey(ms) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayKeyToEpochDay(dayKey) {
  const [y, m, d] = dayKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/**
 * Normalize raw DB/cache history row and enrich with current library metadata if available.
 */
export function normalizePlayRecord(raw, songById = new Map()) {
  if (!raw) return null;
  const playedAt = Number(raw.playedAt ?? raw.played_at ?? 0);
  if (!Number.isFinite(playedAt) || playedAt <= 0) return null;

  const songId = String(raw.songId ?? raw.song_id ?? raw.id ?? '');
  const metaSong = songId ? songById.get(songId) : null;

  const duration = Math.max(0, Number(raw.duration ?? metaSong?.duration ?? 0) || 0);
  const rawListened = raw.durationListened ?? raw.duration_listened;
  const hasExplicitListened = rawListened !== undefined && rawListened !== null && Number.isFinite(Number(rawListened));
  const durationListened = hasExplicitListened ? Math.max(0, Number(rawListened)) : null;
  const skipped = Boolean(raw.skipped);

  const d = new Date(playedAt);
  const title = cleanTrackTitle(raw.title ?? metaSong?.title);
  const artist = cleanArtistName(raw.artist ?? metaSong?.artist);
  const album = (raw.album ?? metaSong?.album ?? '').trim();
  const genre = (raw.genre ?? metaSong?.genre ?? '').trim();
  const rawRelYear = Number(raw.releaseYear ?? raw.yearReleased ?? metaSong?.releaseYear ?? 0);
  const releaseYear = Number.isFinite(rawRelYear) && rawRelYear >= 1930 && rawRelYear <= 2099
    ? Math.round(rawRelYear)
    : null;

  return {
    songId: songId || `${title.toLowerCase()}::${artist.toLowerCase()}`,
    filename: raw.filename ?? metaSong?.filename ?? '',
    title,
    artist,
    album,
    genre,
    releaseYear,
    duration,
    durationListened,
    skipped,
    playedAt,
    hour: Number.isFinite(Number(raw.hour)) ? Number(raw.hour) : d.getHours(),
    dayOfWeek: Number.isFinite(Number(raw.dayOfWeek ?? raw.day_of_week))
      ? Number(raw.dayOfWeek ?? raw.day_of_week)
      : d.getDay(),
    month: Number.isFinite(Number(raw.month)) ? Number(raw.month) : d.getMonth(),
    year: Number.isFinite(Number(raw.year)) ? Number(raw.year) : d.getFullYear(),
    dayKey: toDayKey(playedAt),
  };
}

/**
 * Qualified stream threshold:
 * - Must not be explicitly marked skipped before qualification
 * - If durationListened is recorded: >= 30s OR >= 50% of track duration (when duration > 0)
 * - Legacy Baladio history rows (where durationListened is null, already gated at >= 20s): qualified
 */
export function isQualifiedPlay(play) {
  if (!play) return false;
  if (play.skipped) return false;
  if (play.durationListened !== null && play.durationListened !== undefined) {
    if (play.durationListened >= 30) return true;
    if (play.duration > 0 && play.durationListened >= play.duration * 0.5) return true;
    return false;
  }
  return true;
}

function getEffectiveMinutes(play) {
  if (play.durationListened !== null && play.durationListened !== undefined) {
    return Math.max(0, play.durationListened) / 60;
  }
  return Math.max(0.5, (play.duration || 180) / 60);
}

/**
 * Score a month's plays against MOOD_LEXICON using word-boundary regexes.
 * Guardrail: requires >= 3 matching plays AND >= 20% of month's plays to avoid false positives.
 */
export function detectMonthMood(monthPlays) {
  if (!Array.isArray(monthPlays) || monthPlays.length < 3) return null;

  const scores = {};
  for (const play of monthPlays) {
    const haystack = `${play.title || ''} ${play.album || ''}`.trim();
    if (!haystack) continue;
    for (const [moodKey, patterns] of Object.entries(COMPILED_MOOD_PATTERNS)) {
      if (patterns.some((re) => re.test(haystack))) {
        scores[moodKey] = (scores[moodKey] || 0) + 1;
      }
    }
  }

  let bestMood = null;
  let bestCount = 0;
  for (const [moodKey, count] of Object.entries(scores)) {
    const ratio = count / monthPlays.length;
    if (count >= 3 && ratio >= 0.2 && count > bestCount) {
      bestMood = moodKey;
      bestCount = count;
    }
  }

  if (!bestMood) return null;
  return {
    moodKey: bestMood,
    count: bestCount,
    pct: Math.round((bestCount / monthPlays.length) * 100),
    config: MOOD_LEXICON[bestMood],
  };
}

/**
 * Compute longest consecutive calendar day streak from a sorted or unsorted list of qualified plays.
 */
export function computeLongestStreak(qualifiedPlays) {
  if (!qualifiedPlays.length) return { days: 0, startDate: null, endDate: null };
  const uniqueDays = Array.from(
    new Set(qualifiedPlays.map((p) => p.dayKey || toDayKey(p.playedAt)).filter(Boolean))
  ).sort();
  if (!uniqueDays.length) return { days: 0, startDate: null, endDate: null };
  let bestLen = 1;
  let bestStart = uniqueDays[0];
  let bestEnd = uniqueDays[0];

  let curLen = 1;
  let curStart = uniqueDays[0];
  let prevEpoch = dayKeyToEpochDay(uniqueDays[0]);

  for (let i = 1; i < uniqueDays.length; i++) {
    const epoch = dayKeyToEpochDay(uniqueDays[i]);
    if (epoch === prevEpoch + 1) {
      curLen += 1;
      if (curLen > bestLen) {
        bestLen = curLen;
        bestStart = curStart;
        bestEnd = uniqueDays[i];
      }
    } else {
      curLen = 1;
      curStart = uniqueDays[i];
    }
    prevEpoch = epoch;
  }

  return {
    days: bestLen,
    startDate: bestStart,
    endDate: bestEnd,
    startStr: formatDateLong(dayKeyToEpochDay(bestStart) * 86400000 + 43200000),
    endStr: formatDateLong(dayKeyToEpochDay(bestEnd) * 86400000 + 43200000),
  };
}

/**
 * Sliding 24-hour window across sorted timestamps per songId to find peak 24h replay frenzy.
 */
export function computeMax24hTrackPlays(qualifiedPlays) {
  const byTrack = new Map();
  for (const p of qualifiedPlays) {
    if (!byTrack.has(p.songId)) byTrack.set(p.songId, []);
    byTrack.get(p.songId).push(p);
  }

  let best = { songId: null, title: '', artist: '', count: 0, windowStart: null };
  const WINDOW_MS = 86400000;

  for (const [songId, list] of byTrack.entries()) {
    const sorted = [...list].sort((a, b) => a.playedAt - b.playedAt);
    let left = 0;
    for (let right = 0; right < sorted.length; right++) {
      while (sorted[right].playedAt - sorted[left].playedAt > WINDOW_MS) {
        left++;
      }
      const spanCount = right - left + 1;
      if (spanCount > best.count) {
        best = {
          songId,
          title: sorted[right].title,
          artist: sorted[right].artist,
          count: spanCount,
          windowStart: sorted[left].playedAt,
        };
      }
    }
  }
  return best;
}

function selectBehavioralChapter(monthStats, prevMonthTopArtist, rng) {
  const {
    topArtist,
    artistShare,
    uniqueArtists,
    uniqueTracks,
    plays,
    skipRate,
    completionRate,
    latePct,
    morningPct,
    weekendPct,
    minutes,
    topTrackPlays,
    isPeakMonth,
    isQuietestMonth,
  } = monthStats;

  let archetypeKey = 'steadyPulse';

  if (prevMonthTopArtist && topArtist && isKnownArtist(topArtist) && topArtist !== prevMonthTopArtist && artistShare >= 22) {
    archetypeKey = 'plotTwist';
  } else if (isKnownArtist(topArtist) && artistShare >= 40 && plays >= 4) {
    archetypeKey = 'residency';
  } else if (topTrackPlays >= Math.max(4, Math.ceil(plays * 0.35))) {
    archetypeKey = 'replaySpiral';
  } else if (skipRate >= 30 && plays >= 4) {
    archetypeKey = 'restlessEra';
  } else if (latePct >= 42 && plays >= 3) {
    archetypeKey = 'nightShift';
  } else if (morningPct >= 38 && plays >= 3) {
    archetypeKey = 'morningSpark';
  } else if (isPeakMonth && minutes >= 120) {
    archetypeKey = 'peakObsession';
  } else if (weekendPct >= 58 && plays >= 3) {
    archetypeKey = 'weekendWarrior';
  } else if (uniqueArtists >= 8 && artistShare < 22) {
    archetypeKey = 'discoveryMode';
  } else if (completionRate >= 90 && plays >= 5) {
    archetypeKey = 'albumPurist';
  } else if (uniqueTracks >= 10) {
    archetypeKey = 'deepCutDiver';
  } else if (isQuietestMonth) {
    archetypeKey = 'quietReset';
  } else if (latePct >= 22) {
    archetypeKey = 'lateDrift';
  }

  const arch = BEHAVIORAL_ARCHETYPES[archetypeKey];
  const vars = {
    topArtist,
    prevTopArtist: prevMonthTopArtist || 'your usual lineup',
    artistShare,
    topTrack: monthStats.topTrack,
    skipPct: Math.round(skipRate),
    completionPct: Math.round(completionRate),
    latePct: Math.round(latePct),
    morningPct: Math.round(morningPct),
    weekendPct: Math.round(weekendPct),
    uniqueArtists,
    uniqueTracks,
    minutes: Math.round(minutes),
    plays,
  };

  return {
    type: 'behavioral',
    archetypeKey,
    nickname: pickTemplate(arch.nicknames, rng, vars),
    story: pickTemplate(arch.lines, rng, vars),
    accent: archetypeKey === 'plotTwist' ? '#e879f9' : '#c084fc',
  };
}

export const RECAP_FIRST_YEAR = 2026;
export const RECAP_RELEASE_MONTH = 11; // December (0-indexed)
export const RECAP_RELEASE_DAY = 15;

/**
 * True from Dec 15 through Dec 31 of any calendar year (inclusive).
 * During this window, the active year's Recap appears in the Home Hero Banner.
 */
export function isHeroRecapWindow(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  return d.getMonth() === RECAP_RELEASE_MONTH && d.getDate() >= RECAP_RELEASE_DAY;
}

/**
 * True once Dec 15 of `year` (00:00 local time) has arrived.
 */
export function isYearRecapReleased(year, now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const y = Number(year);
  if (!Number.isFinite(y)) return false;
  return d.getTime() >= new Date(y, RECAP_RELEASE_MONTH, RECAP_RELEASE_DAY, 0, 0, 0, 0).getTime();
}

/**
 * Collect all calendar years with a released Recap (newest first).
 * - Includes any year found in `rawPlays` whose Dec 15 release date has passed.
 * - Ensures RECAP_FIRST_YEAR (2026) appears once Dec 15, 2026 has arrived so users have an archive entry even if brand new.
 */
export function getAvailableRecapYears(rawPlays = [], now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const years = new Set();

  if (isYearRecapReleased(RECAP_FIRST_YEAR, d)) {
    years.add(RECAP_FIRST_YEAR);
  }
  const currentYear = d.getFullYear();
  if (isYearRecapReleased(currentYear, d)) {
    years.add(currentYear);
  }

  for (const raw of Array.isArray(rawPlays) ? rawPlays : []) {
    const ts = Number(raw?.playedAt ?? raw?.played_at ?? 0);
    const y = Number.isFinite(Number(raw?.year))
      ? Number(raw.year)
      : (Number.isFinite(ts) && ts > 0 ? new Date(ts).getFullYear() : NaN);
    if (Number.isFinite(y) && y >= 2000 && y <= currentYear + 1 && isYearRecapReleased(y, d)) {
      years.add(y);
    }
  }

  return Array.from(years).sort((a, b) => b - a);
}

/**
 * Release countdown / active status for the next or currently live annual Recap.
 */
export function getNextRecapReleaseInfo(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const y = d.getFullYear();
  const isLiveNow = isHeroRecapWindow(d);
  const targetYear = y;
  const releaseDate = new Date(targetYear, RECAP_RELEASE_MONTH, RECAP_RELEASE_DAY, 0, 0, 0, 0);
  const msDiff = releaseDate.getTime() - d.getTime();
  const daysUntil = msDiff > 0 ? Math.ceil(msDiff / 86400000) : 0;
  return {
    year: targetYear,
    isLiveNow,
    releaseDateStr: `Dec 15, ${targetYear}`,
    daysUntil,
  };
}

function getEraLabelForAge(age) {
  if (age >= 56) return 'Golden-Age Crate Purist';
  if (age >= 44) return 'Classic 90s Vinyl Soul';
  if (age >= 34) return '2000s / Indie Mainstay';
  if (age >= 26) return '2010s Neon Vanguard';
  return 'Ultra-Current Sound Explorer';
}

export function computeListeningAge({
  qualifiedPlays = [],
  recapYear = new Date().getFullYear(),
  completionRate = 75,
  repeatRatio = 1.5,
  nightPct = 40,
  uniqueArtists = 1,
  uniqueTracks = 1,
  rng = Math.random,
} = {}) {
  if (!qualifiedPlays.length) {
    return {
      age: null,
      eraLabel: 'Unmapped',
      badge: 'Awaiting Spins',
      avgReleaseYear: null,
      dominantDecade: null,
      taggedSharePct: 0,
      source: 'empty',
      copy: 'Listen to tracks across your library to calculate your Listening Age.',
    };
  }

  const tagged = qualifiedPlays.filter((p) => Number.isFinite(p.releaseYear));
  const taggedSharePct = Math.round((tagged.length / qualifiedPlays.length) * 100);
  let age;
  let avgReleaseYear = null;
  let dominantDecade = null;
  let source = 'behavioral';

  if (tagged.length >= Math.max(3, Math.floor(qualifiedPlays.length * 0.15))) {
    source = 'tags';
    const yearSum = tagged.reduce((s, p) => s + p.releaseYear, 0);
    avgReleaseYear = Math.round(yearSum / tagged.length);
    const decadeCounts = new Map();
    for (const p of tagged) {
      const dec = `${Math.floor(p.releaseYear / 10) * 10}s`;
      decadeCounts.set(dec, (decadeCounts.get(dec) || 0) + 1);
    }
    dominantDecade = Array.from(decadeCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    // Formative listening anchor (~age 19 at track release year) + mild behavioral offset
    const culturalAge = Math.max(0, recapYear - avgReleaseYear) + 19;
    const patienceShift = completionRate >= 85 ? 2 : completionRate < 55 ? -2 : 0;
    const breadthShift = uniqueArtists >= 15 && repeatRatio < 2.2 ? -1 : repeatRatio >= 4 ? 1 : 0;
    age = Math.max(16, Math.min(82, Math.round(culturalAge + patienceShift + breadthShift)));
  } else {
    // Behavioral vintage score when audio files lack ID3 year tags
    let nostalgiaHits = 0;
    for (const p of qualifiedPlays) {
      const hay = `${p.title} ${p.album}`;
      if (COMPILED_MOOD_PATTERNS.nostalgia?.some((re) => re.test(hay))) nostalgiaHits += 1;
    }
    const nostalgiaPct = (nostalgiaHits / qualifiedPlays.length) * 100;
    const raw =
      23 +
      (completionRate - 65) * 0.18 +
      (Math.min(repeatRatio, 6) - 1.5) * 1.9 +
      (nightPct < 35 ? 3.5 : nightPct > 55 ? -2.5 : 0) +
      Math.min(12, nostalgiaPct * 0.35) -
      (uniqueArtists >= 16 && repeatRatio < 2.2 ? 3 : 0);
    age = Math.max(17, Math.min(64, Math.round(raw)));
  }

  const eraLabel = getEraLabelForAge(age);
  const badge =
    age >= 48
      ? 'Old-Soul Purist'
      : age >= 35
        ? 'Vintage Compass'
        : age >= 26
          ? 'In-Sync Tastemaker'
          : 'Fresh Frequency';

  const vars = {
    age,
    eraLabel,
    avgReleaseYear: avgReleaseYear || 'recent rotation',
    completionPct: completionRate,
    repeatRatio,
    nightPct,
    uniqueArtists,
    uniqueTracks,
  };

  const copy = pickTemplate(
    source === 'tags' ? LISTENING_AGE_TAGGED_TEMPLATES : LISTENING_AGE_BEHAVIORAL_TEMPLATES,
    rng,
    vars
  );

  return {
    age,
    eraLabel,
    badge,
    avgReleaseYear,
    dominantDecade,
    taggedSharePct,
    source,
    copy,
  };
}

/**
 * Main Recap Aggregation Engine.
 */
export function generateRecap({
  plays: rawPlays = [],
  librarySongs = [],
  year = 2026,
  mode = 'year', // 'year' | 'last365'
  nowMs = Date.now(),
} = {}) {
  const songById = new Map();
  for (const s of librarySongs) {
    if (s?.id) songById.set(String(s.id), s);
  }

  const normalizedAll = rawPlays
    .map((r) => normalizePlayRecord(r, songById))
    .filter(Boolean);

  const windowStartMs = mode === 'last365'
    ? nowMs - 365 * 86400000
    : new Date(year, 0, 1, 0, 0, 0, 0).getTime();
  const windowEndMs = mode === 'last365'
    ? nowMs + 1
    : new Date(year + 1, 0, 1, 0, 0, 0, 0).getTime();

  const windowPlays = normalizedAll
    .filter((p) => p.playedAt >= windowStartMs && p.playedAt < windowEndMs)
    .sort((a, b) => a.playedAt - b.playedAt);

  const qualifiedPlays = windowPlays.filter(isQualifiedPlay);
  const yearLabel = mode === 'last365' ? 'Last 365 Days' : String(year);

  // Sparse / Empty Guard
  if (qualifiedPlays.length === 0) {
    const emptyRng = createSeededRng(`${yearLabel}|0|empty`);
    return {
      isEmpty: true,
      isSparse: true,
      year,
      mode,
      yearLabel,
      totals: {
        totalMinutes: 0,
        totalPlays: 0,
        totalAttempts: windowPlays.length,
        uniqueTracks: 0,
        uniqueArtists: 0,
        completionRate: 0,
        skipRate: 0,
        timeCapsule: buildTimeCapsuleComparison(0, emptyRng),
        copy: 'Your local vault is still waiting for its first chapter—hit play on any track and Baladio will craft your recap right here on-device.',
      },
      introTrack: null,
      topTracks: [],
      topArtists: [],
      topAlbum: null,
      months: MONTH_NAMES.map((name, idx) => ({
        monthIndex: idx,
        name,
        shortName: SHORT_MONTHS[idx],
        plays: 0,
        minutes: 0,
        nickname: 'Quiet Interlude',
        story: 'No qualified spins logged in this chapter.',
        accent: '#64748b',
        topTrack: null,
        topArtist: null,
        plotTwist: false,
      })),
      recordedMonths: [],
      skippedMonths: [...SHORT_MONTHS],
      soundStatus: {
        ...SOUND_STATUSES[SOUND_STATUSES.length - 1],
        reason: 'Play a few tracks in Baladio to unlock your listening personality.',
      },
      listeningAge: {
        age: null,
        eraLabel: 'Unmapped',
        badge: 'Awaiting Spins',
        avgReleaseYear: null,
        dominantDecade: null,
        taggedSharePct: 0,
        source: 'empty',
        copy: 'Listen to tracks across your library to reveal your Listening Age.',
      },
      listeningPlace: LISTENING_PLACES[LISTENING_PLACES.length - 1],
      dopamine: {
        rabbitHole: null,
        longestStreak: { days: 0, startStr: '', endStr: '' },
        oneHitObsession: null,
        clockSplit: {
          histogram: new Array(24).fill(0),
          nightPct: 50,
          dayPct: 50,
          dominantLabel: 'Balanced',
          copy: 'Once your library spins up, your listening rhythm will map out here.',
        },
        peakMonth: null,
        quietestMonth: null,
      },
    };
  }

  // Headline totals
  const totalMinutesRaw = qualifiedPlays.reduce((sum, p) => sum + getEffectiveMinutes(p), 0);
  const totalMinutes = Math.round(totalMinutesRaw);
  const totalPlays = qualifiedPlays.length;
  const totalAttempts = windowPlays.length;
  const skippedCount = windowPlays.filter((p) => !isQualifiedPlay(p)).length;
  const completionRate = totalAttempts > 0 ? Math.round((totalPlays / totalAttempts) * 100) : 100;
  const skipRate = totalAttempts > 0 ? Math.round((skippedCount / totalAttempts) * 100) : 0;

  // Intro track + deterministic seed
  const firstPlay = qualifiedPlays[0];
  const seed = `${yearLabel}|${totalMinutes}|${firstPlay.songId}`;
  const rng = createSeededRng(seed);

  const firstTrackReplays = Math.max(
    0,
    qualifiedPlays.filter((p) => p.songId === firstPlay.songId).length - 1
  );

  const introTrack = {
    songId: firstPlay.songId,
    title: firstPlay.title,
    artist: firstPlay.artist,
    album: firstPlay.album || 'Local Archive',
    playedAt: firstPlay.playedAt,
    dateStr: formatDateLong(firstPlay.playedAt),
    replays: firstTrackReplays,
    copy: pickTemplate(INTRO_TRACK_TEMPLATES, rng, {
      dateStr: formatDateLong(firstPlay.playedAt),
      title: firstPlay.title,
      artist: firstPlay.artist,
      replays: firstTrackReplays,
      yearLabel,
    }),
  };

  // Aggregate Tracks, Artists, Albums
  const trackMap = new Map();
  const attemptTrackMap = new Map();
  const artistMap = new Map();
  const albumMap = new Map();

  for (const p of windowPlays) {
    attemptTrackMap.set(p.songId, (attemptTrackMap.get(p.songId) || 0) + 1);
  }

  for (const p of qualifiedPlays) {
    // Tracks
    const tPrev = trackMap.get(p.songId) || {
      songId: p.songId,
      title: p.title,
      artist: p.artist,
      album: p.album,
      plays: 0,
      minutes: 0,
    };
    tPrev.plays += 1;
    tPrev.minutes += getEffectiveMinutes(p);
    trackMap.set(p.songId, tPrev);

    // Artists
    if (isKnownArtist(p.artist)) {
      const aPrev = artistMap.get(p.artist) || {
        artist: p.artist,
        plays: 0,
        minutes: 0,
        uniqueTrackIds: new Set(),
      };
      aPrev.plays += 1;
      aPrev.minutes += getEffectiveMinutes(p);
      aPrev.uniqueTrackIds.add(p.songId);
      artistMap.set(p.artist, aPrev);
    }

    // Albums
    if (p.album) {
      const albKey = `${p.album}::${p.artist}`;
      const albPrev = albumMap.get(albKey) || {
        album: p.album,
        artist: p.artist,
        songId: p.songId,
        plays: 0,
        minutes: 0,
      };
      albPrev.plays += 1;
      albPrev.minutes += getEffectiveMinutes(p);
      albumMap.set(albKey, albPrev);
    }
  }

  const topTracks = Array.from(trackMap.values())
    .sort((a, b) => b.plays - a.plays || b.minutes - a.minutes)
    .slice(0, 5)
    .map((t, idx) => {
      const attempts = attemptTrackMap.get(t.songId) || t.plays;
      const tComp = Math.min(100, Math.round((t.plays / attempts) * 100));
      return {
        rank: idx + 1,
        songId: t.songId,
        title: t.title,
        artist: t.artist,
        album: t.album,
        plays: t.plays,
        minutes: Math.round(t.minutes),
        completionRate: tComp,
      };
    });

  const topArtists = Array.from(artistMap.values())
    .sort((a, b) => b.plays - a.plays || b.minutes - a.minutes)
    .slice(0, 5)
    .map((a, idx) => {
      const share = Math.round((a.plays / totalPlays) * 100);
      const badge = share >= 40
        ? 'Crown Loyalist'
        : a.uniqueTrackIds.size >= 4
          ? 'Deep Catalog'
          : share >= 20
            ? 'Core Anchor'
            : 'Heavy Rotation';
      return {
        rank: idx + 1,
        artist: a.artist,
        plays: a.plays,
        minutes: Math.round(a.minutes),
        uniqueTracks: a.uniqueTrackIds.size,
        share,
        badge,
      };
    });

  const topAlbum = albumMap.size > 0
    ? Array.from(albumMap.values()).sort((a, b) => b.plays - a.plays || b.minutes - a.minutes)[0]
    : null;

  const uniqueTracks = trackMap.size;
  const uniqueArtists = artistMap.size;

  // Totals copy & top copies
  const timeCapsule = buildTimeCapsuleComparison(totalMinutes, rng);
  const totalsCopy = pickTemplate(TOTAL_TIME_TEMPLATES, rng, {
    totalMinutes: totalMinutes.toLocaleString(),
    totalPlays,
    uniqueTracks,
    uniqueArtists,
    completionPct: completionRate,
    yearLabel,
  });

  const topTrackCopy = topTracks[0]
    ? pickTemplate(TOP_TRACK_TEMPLATES, rng, {
      title: topTracks[0].title,
      artist: topTracks[0].artist,
      plays: topTracks[0].plays,
      completionPct: topTracks[0].completionRate,
      yearLabel,
    })
    : '';

  const topArtistCopy = topArtists[0]
    ? pickTemplate(TOP_ARTIST_TEMPLATES, rng, {
      artist: topArtists[0].artist,
      rank: 1,
      plays: topArtists[0].plays,
      share: topArtists[0].share,
      uniqueArtists,
      yearLabel,
    })
    : 'You kept things eclectic across the archive.';

  // 24h Clock & Time-of-day distribution
  const histogram = new Array(24).fill(0);
  let nightPlays = 0; // 21:00 - 04:59
  let morningPlays = 0; // 05:00 - 11:59
  let afternoonPlays = 0; // 12:00 - 16:59
  let eveningPlays = 0; // 17:00 - 20:59
  let hypeTotalMatches = 0;

  for (const p of qualifiedPlays) {
    const h = ((p.hour % 24) + 24) % 24;
    histogram[h] += 1;
    if (h >= 21 || h < 5) nightPlays += 1;
    else if (h < 12) morningPlays += 1;
    else if (h < 17) afternoonPlays += 1;
    else eveningPlays += 1;

    const hay = `${p.title} ${p.album}`;
    if (COMPILED_MOOD_PATTERNS.hype.some((re) => re.test(hay))) {
      hypeTotalMatches += 1;
    }
  }

  let peakHour = 0;
  for (let h = 1; h < 24; h++) {
    if (histogram[h] > histogram[peakHour]) peakHour = h;
  }
  const nightPct = Math.round(((nightPlays + Math.round(eveningPlays * 0.45)) / totalPlays) * 100);
  const clampedNightPct = Math.min(100, Math.max(0, nightPct));
  const dayPct = 100 - clampedNightPct;
  const dominantLabel = clampedNightPct >= 55 ? 'Night Owl' : dayPct >= 55 ? 'Early Bird' : 'Twilight Balanced';
  const dominantPct = Math.max(clampedNightPct, dayPct);
  const dominantWindow = clampedNightPct >= dayPct ? 'after-dark hours' : 'daylight hours';
  const verdict = clampedNightPct >= 58
    ? 'your speakers wake up after sunset'
    : dayPct >= 58
      ? 'sunlight fueled your main queue'
      : 'you kept a balanced 24-hour rhythm';

  const clockCopy = pickTemplate(CLOCK_SPLIT_TEMPLATES, rng, {
    nightPct: clampedNightPct,
    dayPct,
    verdict,
    dominantLabel,
    dominantPct,
    dominantWindow,
  });

  // Monthly Time Machine (Jan–Dec)
  const monthBuckets = Array.from({ length: 12 }, () => ({ qualified: [], attempts: [] }));
  for (const p of windowPlays) {
    const m = Math.min(11, Math.max(0, p.month));
    monthBuckets[m].attempts.push(p);
    if (isQualifiedPlay(p)) monthBuckets[m].qualified.push(p);
  }

  const monthRawStats = monthBuckets.map((bucket, mIdx) => {
    const q = bucket.qualified;
    const mins = q.reduce((s, p) => s + getEffectiveMinutes(p), 0);
    return { monthIndex: mIdx, plays: q.length, minutes: mins };
  });

  const activeMonths = monthRawStats.filter((m) => m.plays > 0);
  const peakMonthIdx = activeMonths.length
    ? activeMonths.reduce((a, b) => (b.minutes > a.minutes ? b : a)).monthIndex
    : -1;
  const quietestMonthIdx = activeMonths.length > 1
    ? activeMonths.reduce((a, b) => (b.minutes < a.minutes ? b : a)).monthIndex
    : -1;

  let prevTopArtist = null;
  const months = monthBuckets.map((bucket, mIdx) => {
    const q = bucket.qualified;
    const attempts = bucket.attempts;
    if (q.length === 0) {
      return {
        monthIndex: mIdx,
        name: MONTH_NAMES[mIdx],
        shortName: SHORT_MONTHS[mIdx],
        plays: 0,
        minutes: 0,
        nickname: 'Quiet Interlude',
        story: 'No streams logged during this month.',
        accent: '#64748b',
        topTrack: null,
        topArtist: null,
        plotTwist: false,
      };
    }

    const mTrackCounts = new Map();
    const mArtistCounts = new Map();
    let mNight = 0;
    let mMorning = 0;
    let mWeekend = 0;
    let mMinutes = 0;

    for (const p of q) {
      mMinutes += getEffectiveMinutes(p);
      mTrackCounts.set(p.songId, (mTrackCounts.get(p.songId) || 0) + 1);
      if (isKnownArtist(p.artist)) {
        mArtistCounts.set(p.artist, (mArtistCounts.get(p.artist) || 0) + 1);
      }
      if (p.hour >= 22 || p.hour < 5) mNight += 1;
      if (p.hour >= 5 && p.hour < 12) mMorning += 1;
      if (p.dayOfWeek === 0 || p.dayOfWeek === 6) mWeekend += 1;
    }

    const topTrackEntry = q
      .slice()
      .sort((a, b) => (mTrackCounts.get(b.songId) || 0) - (mTrackCounts.get(a.songId) || 0))[0];
    const topTrackTitle = topTrackEntry.title;
    const topTrackPlays = mTrackCounts.get(topTrackEntry.songId) || 1;

    let mTopArtist = null;
    let mTopArtistPlays = 0;
    for (const [art, cnt] of mArtistCounts.entries()) {
      if (cnt > mTopArtistPlays) {
        mTopArtist = art;
        mTopArtistPlays = cnt;
      }
    }

    const artistShare = mTopArtist ? Math.round((mTopArtistPlays / q.length) * 100) : 0;
    const mSkipped = attempts.filter((a) => !isQualifiedPlay(a)).length;
    const mSkipRate = attempts.length > 0 ? (mSkipped / attempts.length) * 100 : 0;
    const mCompletion = 100 - mSkipRate;

    const plotTwist = Boolean(
      prevTopArtist && mTopArtist && isKnownArtist(mTopArtist) && mTopArtist !== prevTopArtist && artistShare >= 22
    );

    const moodMatch = detectMonthMood(q);
    let chapter;
    if (moodMatch) {
      const vars = {
        pct: moodMatch.pct,
        count: moodMatch.count,
        topTrack: topTrackTitle,
        topArtist: mTopArtist || topTrackEntry.artist,
      };
      chapter = {
        type: 'mood',
        moodKey: moodMatch.moodKey,
        nickname: pickTemplate(moodMatch.config.nicknames, rng, vars),
        story: pickTemplate(moodMatch.config.lines, rng, vars),
        accent: moodMatch.config.accent,
      };
    } else {
      chapter = selectBehavioralChapter(
        {
          topArtist: mTopArtist || topTrackEntry.artist,
          topTrack: topTrackTitle,
          topTrackPlays,
          artistShare,
          uniqueArtists: mArtistCounts.size,
          uniqueTracks: mTrackCounts.size,
          plays: q.length,
          skipRate: mSkipRate,
          completionRate: mCompletion,
          latePct: (mNight / q.length) * 100,
          morningPct: (mMorning / q.length) * 100,
          weekendPct: (mWeekend / q.length) * 100,
          minutes: mMinutes,
          isPeakMonth: mIdx === peakMonthIdx,
          isQuietestMonth: mIdx === quietestMonthIdx,
        },
        prevTopArtist,
        rng
      );
    }

    if (mTopArtist && isKnownArtist(mTopArtist)) {
      prevTopArtist = mTopArtist;
    }

    return {
      monthIndex: mIdx,
      name: MONTH_NAMES[mIdx],
      shortName: SHORT_MONTHS[mIdx],
      plays: q.length,
      minutes: Math.round(mMinutes),
      nickname: chapter.nickname,
      story: chapter.story,
      accent: chapter.accent,
      chapterType: chapter.type,
      topTrack: topTrackTitle,
      topTrackId: topTrackEntry.songId,
      topArtist: mTopArtist || topTrackEntry.artist,
      artistShare,
      plotTwist,
    };
  });

  // Dopamine stats: Rabbit Hole Day, Longest Streak, One-Hit Obsession
  const dayBuckets = new Map();
  for (const p of qualifiedPlays) {
    const prev = dayBuckets.get(p.dayKey) || {
      dayKey: p.dayKey,
      playedAt: p.playedAt,
      minutes: 0,
      plays: 0,
      trackCounts: new Map(),
      tracks: new Map(),
    };
    prev.minutes += getEffectiveMinutes(p);
    prev.plays += 1;
    prev.trackCounts.set(p.songId, (prev.trackCounts.get(p.songId) || 0) + 1);
    prev.tracks.set(p.songId, p);
    dayBuckets.set(p.dayKey, prev);
  }

  let bestDay = null;
  for (const b of dayBuckets.values()) {
    if (!bestDay || b.minutes > bestDay.minutes) bestDay = b;
  }

  let rabbitHole = null;
  if (bestDay) {
    let dayTopTrackId = null;
    let dayTopCount = 0;
    for (const [sid, cnt] of bestDay.trackCounts.entries()) {
      if (cnt > dayTopCount) {
        dayTopCount = cnt;
        dayTopTrackId = sid;
      }
    }
    const dayTopSong = bestDay.tracks.get(dayTopTrackId);
    const dateStr = formatDateLong(bestDay.playedAt);
    const mins = Math.max(1, Math.round(bestDay.minutes));
    rabbitHole = {
      dayKey: bestDay.dayKey,
      dateStr,
      minutes: mins,
      plays: bestDay.plays,
      topTrack: dayTopSong?.title || topTracks[0]?.title || '',
      topArtist: dayTopSong?.artist || '',
      copy: pickTemplate(RABBIT_HOLE_TEMPLATES, rng, {
        dateStr,
        minutes: mins,
        topTrack: dayTopSong?.title || 'your favorite track',
      }),
    };
  }

  const streakRaw = computeLongestStreak(qualifiedPlays);
  const longestStreak = {
    ...streakRaw,
    copy: pickTemplate(STREAK_TEMPLATES, rng, {
      days: streakRaw.days,
      startStr: streakRaw.startStr,
      endStr: streakRaw.endStr,
    }),
  };

  const obsessionRaw = computeMax24hTrackPlays(qualifiedPlays);
  const oneHitObsession = obsessionRaw.count > 0
    ? {
      ...obsessionRaw,
      copy: pickTemplate(OBSESSION_TEMPLATES, rng, {
        title: obsessionRaw.title,
        artist: obsessionRaw.artist,
        plays: obsessionRaw.count,
      }),
    }
    : null;

  // Session length estimation (gap > 30 minutes starts a new session)
  let sessionCount = 1;
  for (let i = 1; i < qualifiedPlays.length; i++) {
    if (qualifiedPlays[i].playedAt - qualifiedPlays[i - 1].playedAt > 30 * 60000) {
      sessionCount += 1;
    }
  }
  const avgSessionMinutes = totalMinutesRaw / sessionCount;

  // Sound Status & Listening Place matching
  const topArtistShare = topArtists[0]?.share ?? 0;
  const repeatRatio = uniqueTracks > 0 ? Number((totalPlays / uniqueTracks).toFixed(1)) : 1;
  const archetypeMetrics = {
    topArtist: topArtists[0]?.artist || 'your favorites',
    topArtistShare,
    completionRate,
    completionPct: completionRate,
    skipRate,
    skipPct: skipRate,
    repeatRatio,
    max24hPlays: obsessionRaw.count || 1,
    uniqueArtists,
    uniqueTracks,
    totalMinutes,
    nightPct: clampedNightPct,
    morningPct: Math.round((morningPlays / totalPlays) * 100),
    afternoonPct: Math.round((afternoonPlays / totalPlays) * 100),
    eveningPct: Math.round((eveningPlays / totalPlays) * 100),
    longestStreak: streakRaw.days,
    avgSessionMinutes,
    hypeShare: Math.round((hypeTotalMatches / totalPlays) * 100),
  };

  const chosenStatus = SOUND_STATUSES.find((s) => s.check(archetypeMetrics)) || SOUND_STATUSES[SOUND_STATUSES.length - 1];
  const soundStatus = {
    id: chosenStatus.id,
    title: chosenStatus.title,
    badge: chosenStatus.badge,
    badgeIcon: chosenStatus.badgeIcon,
    subtitle: interpolate(chosenStatus.subtitle, archetypeMetrics),
    reason: pickTemplate(chosenStatus.reasons, rng, archetypeMetrics),
  };

  const chosenPlace = LISTENING_PLACES.find((loc) => loc.check(archetypeMetrics)) || LISTENING_PLACES[LISTENING_PLACES.length - 1];
  const listeningPlace = {
    id: chosenPlace.id,
    name: chosenPlace.name,
    badge: chosenPlace.badge,
    badgeIcon: chosenPlace.badgeIcon,
    description: chosenPlace.description,
  };

  const listeningAge = computeListeningAge({
    qualifiedPlays,
    recapYear: mode === 'last365' ? new Date(nowMs).getFullYear() : year,
    completionRate,
    repeatRatio,
    nightPct: clampedNightPct,
    uniqueArtists,
    uniqueTracks,
    rng,
  });

  const peakMonth = peakMonthIdx >= 0 ? months[peakMonthIdx] : null;
  const quietestMonth = quietestMonthIdx >= 0 ? months[quietestMonthIdx] : null;
  const recordedMonths = months.filter((m) => m.plays > 0);
  const skippedMonths = months.filter((m) => m.plays === 0).map((m) => m.shortName);

  return {
    isEmpty: false,
    isSparse: totalPlays < 8,
    year,
    mode,
    yearLabel,
    seed,
    totals: {
      totalMinutes,
      totalPlays,
      totalAttempts,
      uniqueTracks,
      uniqueArtists,
      completionRate,
      skipRate,
      repeatRatio,
      timeCapsule,
      copy: totalsCopy,
    },
    introTrack,
    topTracks,
    topTrackCopy,
    topArtists,
    topArtistCopy,
    topAlbum,
    months,
    recordedMonths,
    skippedMonths,
    soundStatus,
    listeningAge,
    listeningPlace,
    dopamine: {
      rabbitHole,
      longestStreak,
      oneHitObsession,
      clockSplit: {
        histogram,
        nightPct: clampedNightPct,
        dayPct,
        dominantLabel,
        copy: clockCopy,
      },
      peakMonth,
      quietestMonth,
    },
  };
}

/**
 * Apply user-controlled Privacy Redaction before viewing or exporting.
 */
export function applyRedactions(recap, {
  hideArtists = false,
  hideTitles = false,
  blurCovers = false,
  redactedTerms = [],
} = {}) {
  if (!recap) return recap;
  const cloned = JSON.parse(JSON.stringify(recap));
  const terms = (Array.isArray(redactedTerms) ? redactedTerms : [])
    .map((t) => String(t || '').trim().toLowerCase())
    .filter(Boolean);

  const shouldMask = (val) => {
    if (!val) return false;
    const low = String(val).toLowerCase();
    return terms.some((term) => low.includes(term));
  };

  const maskTitle = (t) => (hideTitles || shouldMask(t) ? 'Redacted Track' : t);
  const maskArtist = (a) => (hideArtists || shouldMask(a) ? 'Redacted Artist' : a);
  const maskText = (txt) => {
    if (!txt) return txt;
    let out = txt;
    if (hideTitles && recap.introTrack?.title) out = out.split(recap.introTrack.title).join('Redacted Track');
    if (hideTitles && recap.topTracks?.[0]?.title) out = out.split(recap.topTracks[0].title).join('Redacted Track');
    if (hideArtists && recap.topArtists?.[0]?.artist) out = out.split(recap.topArtists[0].artist).join('Redacted Artist');
    for (const term of terms) {
      if (!term) continue;
      const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(esc, 'gi'), '••••••');
    }
    return out;
  };

  cloned.privacy = { hideArtists, hideTitles, blurCovers, redactedTerms: terms };

  if (cloned.introTrack) {
    cloned.introTrack.title = maskTitle(cloned.introTrack.title);
    cloned.introTrack.artist = maskArtist(cloned.introTrack.artist);
    cloned.introTrack.copy = maskText(cloned.introTrack.copy);
  }
  if (Array.isArray(cloned.topTracks)) {
    cloned.topTracks = cloned.topTracks.map((t) => ({
      ...t,
      title: maskTitle(t.title),
      artist: maskArtist(t.artist),
    }));
  }
  if (Array.isArray(cloned.topArtists)) {
    cloned.topArtists = cloned.topArtists.map((a) => ({
      ...a,
      artist: maskArtist(a.artist),
    }));
  }
  if (cloned.topAlbum) {
    cloned.topAlbum.album = hideTitles || shouldMask(cloned.topAlbum.album) ? 'Redacted Album' : cloned.topAlbum.album;
    cloned.topAlbum.artist = maskArtist(cloned.topAlbum.artist);
  }
  cloned.topTrackCopy = maskText(cloned.topTrackCopy);
  cloned.topArtistCopy = maskText(cloned.topArtistCopy);

  if (Array.isArray(cloned.months)) {
    cloned.months = cloned.months.map((m) => ({
      ...m,
      topTrack: m.topTrack ? maskTitle(m.topTrack) : m.topTrack,
      topArtist: m.topArtist ? maskArtist(m.topArtist) : m.topArtist,
      nickname: maskText(m.nickname),
      story: maskText(m.story),
    }));
    cloned.recordedMonths = cloned.months.filter((m) => m.plays > 0);
    cloned.skippedMonths = cloned.months.filter((m) => m.plays === 0).map((m) => m.shortName);
  }
  if (cloned.soundStatus) {
    cloned.soundStatus.subtitle = maskText(cloned.soundStatus.subtitle);
    cloned.soundStatus.reason = maskText(cloned.soundStatus.reason);
  }
  if (cloned.dopamine?.rabbitHole) {
    cloned.dopamine.rabbitHole.topTrack = maskTitle(cloned.dopamine.rabbitHole.topTrack);
    cloned.dopamine.rabbitHole.copy = maskText(cloned.dopamine.rabbitHole.copy);
  }
  if (cloned.dopamine?.oneHitObsession) {
    cloned.dopamine.oneHitObsession.title = maskTitle(cloned.dopamine.oneHitObsession.title);
    cloned.dopamine.oneHitObsession.artist = maskArtist(cloned.dopamine.oneHitObsession.artist);
    cloned.dopamine.oneHitObsession.copy = maskText(cloned.dopamine.oneHitObsession.copy);
  }

  return cloned;
}

/**
 * Build ordered horizontal chapter deck slides.
 * Recorded months become individual monthly cards; unrecorded months are skipped cleanly and disclosed.
 */
export function buildRecapSlides(recap) {
  if (!recap) return [];
  const recordedMonths = Array.isArray(recap.recordedMonths)
    ? recap.recordedMonths
    : (recap.months || []).filter((m) => m.plays > 0);
  const skippedMonths = Array.isArray(recap.skippedMonths)
    ? recap.skippedMonths
    : (recap.months || []).filter((m) => m.plays === 0).map((m) => m.shortName);

  const slides = [
    { id: 'opening', kind: 'opening', label: 'Intro', title: 'Welcome' },
    { id: 'first-spin', kind: 'first-spin', label: 'First Spin', title: 'Opening Track' },
    { id: 'totals', kind: 'totals', label: 'Minutes', title: 'Listening Time' },
    { id: 'top-tracks', kind: 'top-tracks', label: 'Top Tracks', title: 'Top 5 Tracks' },
    { id: 'top-artists', kind: 'top-artists', label: 'Top Artists', title: 'Top 5 Artists' },
  ];

  if (recordedMonths.length > 0) {
    recordedMonths.forEach((m, idx) => {
      slides.push({
        id: `month-${m.monthIndex}`,
        kind: 'month',
        label: m.shortName,
        title: m.name,
        month: m,
        chapterNumber: idx + 1,
        totalChapters: recordedMonths.length,
        skippedMonths,
      });
    });
  } else {
    slides.push({
      id: 'months-empty',
      kind: 'month-empty',
      label: 'Arc',
      title: 'Listening Arc',
      skippedMonths,
    });
  }

  slides.push(
    { id: 'status', kind: 'status', label: 'Status', title: 'Sound Status' },
    { id: 'age', kind: 'age', label: 'Age', title: 'Listening Age' },
    { id: 'place', kind: 'place', label: 'Place', title: 'Listening Place' },
    { id: 'deep-cuts', kind: 'deep-cuts', label: 'Deep Cuts', title: 'Dopamine Stats' },
    { id: 'poster', kind: 'poster', label: 'Poster', title: 'Summary Poster' }
  );

  return slides;
}

/**
 * Rich realistic sample dataset for developer/preview testing on empty/new libraries.
 */
export function createSampleRecapPlays(year = 2026) {
  const tracks = [
    { id: 'sample-1', title: 'Midnight Love Letter', artist: 'Luna Vale', album: 'Velvet Hours', duration: 214, releaseYear: 2016 },
    { id: 'sample-2', title: 'Ishq & Raindrops', artist: 'Zayn Noor', album: 'Monsoon Tapes', duration: 198, releaseYear: 2012 },
    { id: 'sample-3', title: 'After Dark Skyline', artist: 'Kairo', album: 'Neon Drift', duration: 242, releaseYear: 2019 },
    { id: 'sample-4', title: 'Sunday Coffee Haze', artist: 'Milo Park', album: 'Warm Room', duration: 185, releaseYear: 2008 },
    { id: 'sample-5', title: 'Broken Neon Goodbye', artist: 'Sora', album: 'Glass Echoes', duration: 226, releaseYear: 2014 },
    { id: 'sample-6', title: 'Turbo Bassline Riot', artist: 'Vexx', album: 'Voltage', duration: 176, releaseYear: 2023 },
    { id: 'sample-7', title: 'Golden Polaroid Summer', artist: 'The Analogues', album: 'Rewind Tape', duration: 205, releaseYear: 1998 },
  ];

  const plays = [];
  const addPlay = (trackIdx, month, day, hour, opts = {}) => {
    const t = tracks[trackIdx];
    const ts = new Date(year, month, day, hour, opts.min ?? 15, 0, 0).getTime();
    plays.push({
      songId: t.id,
      title: t.title,
      artist: t.artist,
      album: t.album,
      releaseYear: t.releaseYear,
      durationListened: opts.durationListened ?? t.duration,
      skipped: Boolean(opts.skipped),
      playedAt: ts,
      hour,
      dayOfWeek: new Date(ts).getDay(),
      month,
      year,
    });
  };

  // Intro track Jan 1 at 10:14 AM
  addPlay(3, 0, 1, 10, { min: 14 });
  // Jan: Chill morning brew
  [2, 3, 4, 5, 7, 9, 12, 15, 18, 22].forEach((d) => addPlay(3, 0, d, 9));
  // Feb: Romance (Love Letter + Ishq)
  [1, 3, 5, 8, 10, 14, 14, 16, 20, 24].forEach((d) => addPlay(0, 1, d, 22));
  [2, 6, 14, 19].forEach((d) => addPlay(1, 1, d, 23));
  // Mar: Luna Vale Residency
  for (let d = 2; d <= 16; d++) addPlay(0, 2, d, 21);
  addPlay(2, 2, 18, 23);
  addPlay(3, 2, 20, 11);
  // Apr: Heartbreak
  [2, 4, 6, 9, 11, 15, 19, 23].forEach((d) => addPlay(4, 3, d, 1));
  addPlay(2, 3, 12, 2);
  // May: High-energy Hype + skipped experiments
  [1, 3, 5, 8, 12, 16, 20, 24].forEach((d) => addPlay(5, 4, d, 18));
  addPlay(3, 4, 9, 14, { durationListened: 12, skipped: true });
  addPlay(4, 4, 10, 15, { durationListened: 18, skipped: true });
  // Jun–Jul: Nostalgia & Rabbit Hole Day (Jul 19 + 12-day streak)
  [2, 5, 9, 14, 18, 22, 27].forEach((d) => addPlay(6, 5, d, 17));
  for (let d = 10; d <= 21; d++) {
    addPlay(2, 6, d, 23);
    addPlay(0, 6, d, 23, { min: 40 });
  }
  // Rabbit hole frenzy on Jul 19 (8 back-to-back spins + extra tracks)
  for (let h = 1; h <= 8; h++) addPlay(2, 6, 19, h % 24, { min: (h * 5) % 55 });
  // Aug–Dec varied chapters
  [3, 6, 11, 15, 20, 26].forEach((d) => addPlay(1, 7, d, 22));
  [4, 9, 14, 19, 24].forEach((d) => addPlay(2, 8, d, 23));
  [2, 8, 13, 17, 22, 28].forEach((d) => addPlay(3, 9, d, 8));
  [1, 5, 11, 16, 21, 25].forEach((d) => addPlay(0, 10, d, 22));
  [3, 7, 12, 18, 24, 30].forEach((d) => addPlay(6, 11, d, 20));

  return plays;
}
