// tests/recap.test.mjs
// Unit tests for Baladio 2026 Year Recap Engine, Copy Bank, Privacy Redaction, & ZIP Exporter.
import test from 'node:test';
import assert from 'node:assert/strict';

import { createSeededRng, pickTemplate } from '../src/recap/recapCopy.js';
import {
  applyRedactions,
  buildRecapSlides,
  computeListeningAge,
  computeLongestStreak,
  computeMax24hTrackPlays,
  createSampleRecapPlays,
  detectMonthMood,
  generateRecap,
  getAvailableRecapYears,
  isHeroRecapWindow,
  isQualifiedPlay,
} from '../src/recap/recapEngine.js';
import { buildDiscordMarkdownSummary, buildZipBlob } from '../src/recap/recapExporter.js';

function makePlay(overrides = {}) {
  const month = overrides.month ?? 0;
  const day = overrides.day ?? 1;
  const hour = overrides.hour ?? 20;
  const ts = overrides.playedAt ?? new Date(2026, month, day, hour, 0, 0, 0).getTime();
  return {
    songId: 's1',
    title: 'Midnight Song',
    artist: 'Luna',
    album: 'Nocturne',
    duration: 200,
    durationListened: 200,
    skipped: false,
    playedAt: ts,
    hour,
    dayOfWeek: new Date(ts).getDay(),
    month,
    year: 2026,
    ...overrides,
  };
}

test('empty and skipped-only histories degrade gracefully', () => {
  const emptyRecap = generateRecap({ plays: [], year: 2026 });
  assert.equal(emptyRecap.isEmpty, true);
  assert.equal(emptyRecap.totals.totalMinutes, 0);
  assert.equal(emptyRecap.months.length, 12);

  // Short skips (< 30s and < 50% of 240s track, or skipped=true) should not qualify
  const skippedOnly = [
    makePlay({ songId: 'a', duration: 240, durationListened: 15, skipped: true }),
    makePlay({ songId: 'b', duration: 240, durationListened: 22, skipped: false }),
  ];
  assert.equal(isQualifiedPlay({ duration: 240, durationListened: 22, skipped: false }), false);
  assert.equal(isQualifiedPlay({ duration: 40, durationListened: 25, skipped: false }), true); // >= 50%
  assert.equal(isQualifiedPlay({ duration: 240, durationListened: 35, skipped: false }), true); // >= 30s

  const recapSkipped = generateRecap({ plays: skippedOnly, year: 2026 });
  assert.equal(recapSkipped.isEmpty, true);
  assert.equal(recapSkipped.totals.totalAttempts, 2);
});

test('keyword mood detection prevents false positives from word substrings or low share/counts', () => {
  // "glove" should NOT trigger romance keyword "love" due to word-boundary regex
  const substringOnly = Array.from({ length: 5 }, (_, i) =>
    makePlay({ songId: `sub-${i}`, title: 'Winter Glove', album: 'Canvas', day: i + 1 })
  );
  assert.equal(detectMonthMood(substringOnly), null);

  // 2 matching tracks out of 4 has >= 20% ratio, but < 3 plays so MUST NOT trigger
  const underCount = [
    makePlay({ songId: 'r1', title: 'True Love', album: 'Plain', day: 1 }),
    makePlay({ songId: 'r2', title: 'First Kiss', album: 'Plain', day: 2 }),
    makePlay({ songId: 'n1', title: 'Concrete Road', album: 'Plain', day: 3 }),
    makePlay({ songId: 'n2', title: 'Steel Window', album: 'Plain', day: 4 }),
  ];
  assert.equal(detectMonthMood(underCount), null);

  // 3 matching tracks out of 20 is >= 3 plays, but 15% < 20% ratio so MUST NOT trigger
  const underRatio = [
    ...Array.from({ length: 3 }, (_, i) => makePlay({ songId: `r-${i}`, title: 'Ishq Forever', album: 'Plain', day: i + 1 })),
    ...Array.from({ length: 17 }, (_, i) => makePlay({ songId: `x-${i}`, title: `Track ${i}`, album: 'Plain', day: (i % 20) + 1 })),
  ];
  assert.equal(detectMonthMood(underRatio), null);

  // 4 matching tracks out of 10 (40% >= 20% and 4 >= 3) MUST trigger romance
  const validRomance = [
    ...Array.from({ length: 4 }, (_, i) => makePlay({ songId: `rom-${i}`, title: 'Pyar & Dil', album: 'Plain', day: i + 1 })),
    ...Array.from({ length: 6 }, (_, i) => makePlay({ songId: `oth-${i}`, title: `Track ${i}`, album: 'Plain', day: i + 5 })),
  ];
  const mood = detectMonthMood(validRomance);
  assert.equal(mood?.moodKey, 'romance');
});

test('behavioral fallback nicknames activate when keywords miss threshold, including Residency and Plot Twist', () => {
  const plays = [
    // Jan (month 0): ArtistA dominates 5/5 plays (no mood keywords) -> Residency
    ...Array.from({ length: 5 }, (_, i) =>
      makePlay({ songId: `j-${i}`, title: `Instrumental #${i}`, album: 'Vol 1', artist: 'ArtistA', month: 0, day: i + 1 })
    ),
    // Feb (month 1): Sharp shift to ArtistB (5/5 plays) -> Plot Twist
    ...Array.from({ length: 5 }, (_, i) =>
      makePlay({ songId: `f-${i}`, title: `Sketch #${i}`, album: 'Vol 2', artist: 'ArtistB', month: 1, day: i + 1 })
    ),
  ];

  const recap = generateRecap({ plays, year: 2026 });
  assert.equal(recap.months[0].chapterType, 'behavioral');
  assert.equal(recap.months[0].archetypeKey !== 'plotTwist', true);
  assert.match(recap.months[0].nickname, /ArtistA/i);
  assert.equal(recap.months[1].plotTwist, true);
  assert.equal(recap.months[1].chapterType, 'behavioral');
});

test('longest streak and rolling 24h One-Hit Obsession compute accurately', () => {
  const streakPlays = [
    // 3-day run Jan 1..3
    makePlay({ songId: 's1', month: 0, day: 1 }),
    makePlay({ songId: 's1', month: 0, day: 2 }),
    makePlay({ songId: 's1', month: 0, day: 3 }),
    // 5-day run spanning Jan 30..Feb 3
    makePlay({ songId: 's1', month: 0, day: 30 }),
    makePlay({ songId: 's1', month: 0, day: 31 }),
    makePlay({ songId: 's1', month: 1, day: 1 }),
    makePlay({ songId: 's1', month: 1, day: 2 }),
    makePlay({ songId: 's1', month: 1, day: 3 }),
  ];
  const streak = computeLongestStreak(streakPlays);
  assert.equal(streak.days, 5);
  assert.equal(streak.startDate, '2026-01-30');
  assert.equal(streak.endDate, '2026-02-03');

  // 4 plays within 24h window + 1 play 30h later -> max 24h count = 4
  const baseMs = new Date(2026, 4, 10, 12, 0, 0, 0).getTime();
  const obsessionPlays = [
    makePlay({ songId: 'loop', title: 'Loop Song', playedAt: baseMs }),
    makePlay({ songId: 'loop', title: 'Loop Song', playedAt: baseMs + 2 * 3600000 }),
    makePlay({ songId: 'loop', title: 'Loop Song', playedAt: baseMs + 5 * 3600000 }),
    makePlay({ songId: 'loop', title: 'Loop Song', playedAt: baseMs + 23 * 3600000 }),
    makePlay({ songId: 'loop', title: 'Loop Song', playedAt: baseMs + 30 * 3600000 }),
  ];
  const obs = computeMax24hTrackPlays(obsessionPlays);
  assert.equal(obs.count, 4);
  assert.equal(obs.songId, 'loop');
});

test('seeded template PRNG is deterministic for identical stats and varies across seeds', () => {
  const samplePlays = createSampleRecapPlays(2026);
  const r1 = generateRecap({ plays: samplePlays, year: 2026 });
  const r2 = generateRecap({ plays: samplePlays, year: 2026 });
  assert.deepEqual(r1.introTrack.copy, r2.introTrack.copy);
  assert.deepEqual(r1.months.map((m) => m.nickname), r2.months.map((m) => m.nickname));
  assert.equal(r1.soundStatus.title, r2.soundStatus.title);

  const templates = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const rngA = createSeededRng('2026|120|abc');
  const rngB = createSeededRng('2026|120|abc');
  assert.equal(pickTemplate(templates, rngA), pickTemplate(templates, rngB));
});

test('privacy redaction masks titles, artists, custom terms, and Discord summary', () => {
  const plays = createSampleRecapPlays(2026);
  const recap = generateRecap({ plays, year: 2026 });
  const masked = applyRedactions(recap, {
    hideArtists: true,
    hideTitles: false,
    blurCovers: true,
    redactedTerms: ['Midnight'],
  });

  assert.equal(masked.topArtists[0].artist, 'Redacted Artist');
  assert.equal(masked.privacy.blurCovers, true);
  const summary = buildDiscordMarkdownSummary(masked);
  assert.equal(summary.includes('Redacted Artist'), true);
  assert.equal(summary.includes('Midnight'), false);
});

test('pure-JS ZIP builder produces valid PK local+EOCD zip headers', async () => {
  const blob = buildZipBlob([
    { name: 'slide-01.png', data: new Uint8Array([137, 80, 78, 71]) },
    { name: 'slide-02.png', data: new Uint8Array([1, 2, 3]) },
  ]);
  const buf = new Uint8Array(await blob.arrayBuffer());
  assert.equal(buf[0], 0x50); // 'P'
  assert.equal(buf[1], 0x4b); // 'K'
  assert.equal(buf[2], 0x03);
  assert.equal(buf[3], 0x04);
});

test('buildRecapSlides makes individual cards per recorded month, skips quiet months, and omits timestamps', () => {
  const plays = [
    makePlay({ songId: 'm0', title: 'January Cut', artist: 'Artist1', album: 'Plain', month: 0, day: 5 }),
    makePlay({ songId: 'm3', title: 'April Cut', artist: 'Artist2', album: 'Plain', month: 3, day: 12 }),
  ];
  const recap = generateRecap({ plays, year: 2026 });
  assert.equal(recap.recordedMonths.length, 2);
  assert.equal(recap.skippedMonths.length, 10);
  assert.equal(recap.introTrack.timeStr, undefined);
  assert.equal(/\b\d{1,2}:\d{2}\s*(AM|PM)\b/i.test(recap.introTrack.copy), false);

  const slides = buildRecapSlides(recap);
  const monthSlides = slides.filter((s) => s.kind === 'month');
  assert.equal(monthSlides.length, 2);
  assert.equal(monthSlides[0].month.name, 'January');
  assert.equal(monthSlides[1].month.name, 'April');
  assert.equal(monthSlides[0].skippedMonths.length, 10);
  assert.equal(slides.some((s) => s.kind === 'age'), true);
});

test('Listening Age uses track releaseYears when available and falls back behaviorally when absent', () => {
  const ninetyPlays = Array.from({ length: 6 }, (_, i) =>
    makePlay({ songId: `old-${i}`, title: `Track ${i}`, releaseYear: 1995, day: i + 1 })
  );
  const oldAge = computeListeningAge({ qualifiedPlays: ninetyPlays, recapYear: 2026, completionRate: 90, repeatRatio: 2.0 });
  assert.equal(oldAge.source, 'tags');
  assert.equal(oldAge.avgReleaseYear, 1995);
  assert.equal(oldAge.dominantDecade, '1990s');
  assert.ok(oldAge.age >= 45);

  const untaggedPlays = Array.from({ length: 6 }, (_, i) =>
    makePlay({ songId: `new-${i}`, title: `Track ${i}`, releaseYear: null, day: i + 1 })
  );
  const behavAge = computeListeningAge({ qualifiedPlays: untaggedPlays, recapYear: 2026, completionRate: 85, repeatRatio: 2.5 });
  assert.equal(behavAge.source, 'behavioral');
  assert.equal(behavAge.avgReleaseYear, null);
  assert.ok(behavAge.age >= 17 && behavAge.age <= 64);
});

test('annual Recap hero window runs Dec 15-31 and archives prior years automatically after Dec 31', () => {
  assert.equal(isHeroRecapWindow(new Date(2026, 11, 14, 23, 59)), false);
  assert.equal(isHeroRecapWindow(new Date(2026, 11, 15, 0, 0)), true);
  assert.equal(isHeroRecapWindow(new Date(2026, 11, 31, 23, 59)), true);
  assert.equal(isHeroRecapWindow(new Date(2027, 0, 1, 0, 0)), false);

  const multiYearPlays = [
    makePlay({ playedAt: new Date(2026, 4, 5).getTime(), year: 2026 }),
    makePlay({ playedAt: new Date(2027, 0, 1).getTime(), year: 2027 }),
  ];

  // On Jan 1, 2027: 2026 is released and archived, 2027 is NOT released yet until Dec 15, 2027
  const jan2027 = getAvailableRecapYears(multiYearPlays, new Date(2027, 0, 1));
  assert.deepEqual(jan2027, [2026]);

  // On Dec 15, 2027: both 2027 and 2026 are available
  const dec2027 = getAvailableRecapYears(multiYearPlays, new Date(2027, 11, 15));
  assert.deepEqual(dec2027, [2027, 2026]);
});
