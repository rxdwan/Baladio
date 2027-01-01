// src/recap/recapCopy.js
// Rich, deterministic local copy, mood keyword lexicon, behavioral nicknames,
// Sound Statuses, Listening Places, and Time-Capsule Comparisons for Baladio 2026 Year Recap.

/**
 * Hash any string into an unsigned 32-bit integer (FNV-1a).
 */
export function hashSeed(seedStr) {
  const str = String(seedStr || 'baladio-2026');
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Deterministic PRNG (Mulberry32) so copy stays consistent for the same user stats
 * while giving varied, handcrafted phrasing across different listeners/years.
 */
export function createSeededRng(seedStr) {
  let state = hashSeed(seedStr);
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickTemplate(templates, rng, vars = {}) {
  if (!Array.isArray(templates) || templates.length === 0) return '';
  const r = typeof rng === 'function' ? rng() : Math.random();
  const idx = Math.min(templates.length - 1, Math.floor(r * templates.length));
  return interpolate(templates[idx], vars);
}

export function interpolate(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_match, key) => {
    const val = vars[key];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

// ── Mood Lexicon (Word-boundary regex weighted by qualified play counts) ─────
export const MOOD_LEXICON = {
  romance: {
    id: 'romance',
    label: 'Romance',
    accent: '#f472b6',
    keywords: [
      'love', 'lover', 'loves', 'loved', 'loving', 'heart', 'hearts', 'kiss', 'kisses',
      'romance', 'romantic', 'forever', 'darling', 'crush', 'valentine', 'hold me',
      'adore', 'baby', 'sweetheart', 'honey', 'angel', 'cherish', 'devotion', 'desire',
      'be mine', 'fall for', 'pyaar', 'pyar', 'ishq', 'dil', 'premam', 'prema',
      'kadhal', 'kaadhal', 'sarang', 'mohabbat', 'aashiqui', 'jaan', 'beloved',
    ],
    nicknames: [
      'The Month of Romance',
      'Hopeless Romantic Era',
      'Heart-Eyes Rotation',
      'The Love Letter Chapter',
      'Velvet Crush Season',
      'Soft-Spoken Devotion',
    ],
    lines: [
      'Your queue turned into a love letter—{pct}% of plays leaned straight into romance.',
      'Even offline, your speakers caught feelings: {count} romantic spins set the tone.',
      'Love songs held the aux all month long, led by {topTrack}.',
      'Every chorus felt like a confession—heart-on-sleeve listening from start to finish.',
      'Zero shame, maximum swoon: romance tracks owned {pct}% of your month.',
    ],
  },

  heartbreak: {
    id: 'heartbreak',
    label: 'Heartbreak & Melancholy',
    accent: '#60a5fa',
    keywords: [
      'cry', 'crying', 'cried', 'tears', 'tear', 'alone', 'broken', 'goodbye', 'bye',
      'hurt', 'hurts', 'hurting', 'lonely', 'loneliness', 'miss you', 'missing', 'pain',
      'empty', 'fade', 'faded', 'sorry', 'ghost', 'regret', 'without you', 'leave',
      'left me', 'apart', 'grief', 'ache', 'drowning', 'breakup', 'betray', 'numb',
      'tujhe', 'judai', 'bewafa', 'tanha', 'dard',
    ],
    nicknames: [
      'Main Character Heartbreak',
      'The Heavy Rain Chapter',
      'Catharsis on Repeat',
      'Blue Hour Confession',
      'Tearstained Vinyl Era',
      'The Let-It-Out Month',
    ],
    lines: [
      'You leaned into the ache—{count} melancholy tracks helped carry the weight.',
      'Some months are made for staring out rainy windows with {topTrack} queued.',
      'Bittersweet choruses took {pct}% of your month, turning solitude into cinema.',
      'Not every track needs to be cheerful; this chapter gave feelings full volume.',
      'Heavy lyrics, quiet therapy—{topArtist} and friends stayed right beside you.',
    ],
  },

  lateNight: {
    id: 'lateNight',
    label: 'Late-Night & Dreamy',
    accent: '#c084fc',
    keywords: [
      'night', 'nights', 'midnight', 'moon', 'moonlight', 'dream', 'dreams', 'dreaming',
      'rain', 'stars', 'starlight', '3am', '2am', '4am', 'sleep', 'slow', 'slowed',
      'reverb', 'ambient', 'quiet', 'shadow', 'shadows', 'neon', 'after dark',
      'twilight', 'insomnia', 'haze', 'mist', 'velvet', 'stargazing', 'nocturne',
    ],
    nicknames: [
      'After-Hours Chapter',
      'Midnight Static',
      'Neon Horizon Era',
      'The Dreamstate Month',
      '2 AM Reverie',
      'Nocturnal Drift',
    ],
    lines: [
      'Lights low, reverb high—{pct}% of your plays lived in after-hours territory.',
      'Your library drifted into midnight velvet, anchored by {topTrack}.',
      'Sleep could wait; {count} dreamy spins kept the night shift glowing.',
      'Built for headphones after dark—moonlight frequencies ran the show.',
      'Quiet rooms, huge soundscapes: this month belonged to the night sky.',
    ],
  },

  hype: {
    id: 'hype',
    label: 'Hype & Adrenaline',
    accent: '#f97316',
    keywords: [
      'fire', 'party', 'dance', 'rush', 'wild', 'power', 'bass', 'riot', 'phonk',
      'go', 'energy', 'beast', 'thunder', 'blaze', 'hyper', 'turbo', 'hype',
      'lit', 'boom', 'rage', 'run it', 'unstoppable', 'champion', 'king', 'crown',
      'savage', 'heat', 'fast', 'adrenaline', 'ignite', 'jump',
    ],
    nicknames: [
      'Adrenaline Era',
      'Full-Throttle Rotation',
      'High-Voltage Month',
      'No-Brakes Chapter',
      'Bassline Riot',
      'Peak Kinetic Energy',
    ],
    lines: [
      'Subtlety took a vacation—{pct}% of this month ran on pure adrenaline.',
      'High BPMs and zero hesitation: {count} hype tracks kept the pulse racing.',
      'Every track hit like an anthem, spearheaded by {topTrack}.',
      'The volume knob stayed busy—high-energy tracks hijacked your queue.',
      'Pure momentum from track one: caffeine in audio form.',
    ],
  },

  nostalgia: {
    id: 'nostalgia',
    label: 'Nostalgia & Throwback',
    accent: '#fbbf24',
    keywords: [
      'memories', 'memory', 'old', 'yesterday', 'golden', 'summer', 'youth', 'rewind',
      'vintage', 'throwback', 'classic', 'forever young', 'back then', 'days',
      'childhood', 'flashback', 'remember', 'timeless', 'nineties', '80s', '90s',
      'sunset', 'polaroid', 'photograph', 'tape', 'cassette',
    ],
    nicknames: [
      'The Rewind Era',
      'Golden Hour Archive',
      'Polaroid Memory Tape',
      'Yesterday on Vinyl',
      'Time-Travel Chapter',
      'Warm Throwback Season',
    ],
    lines: [
      'You spent {pct}% of this month revisiting golden-hour memories and timeless cuts.',
      'Warm tape hiss in spirit: {count} throwback tracks pulled you back in time.',
      'Looking backward sounded remarkably good, especially with {topTrack}.',
      'Old favorites and nostalgic hooks turned your library into a time capsule.',
      'Some eras never fade—you kept classic energy spinning all month.',
    ],
  },

  chill: {
    id: 'chill',
    label: 'Chill & Comfort',
    accent: '#34d399',
    keywords: [
      'coffee', 'sunday', 'soft', 'warm', 'breeze', 'peace', 'home', 'morning',
      'chill', 'lofi', 'lo-fi', 'easy', 'calm', 'gentle', 'cozy', 'tea',
      'rainy', 'meadow', 'ocean', 'coast', 'waves', 'float', 'breathe',
      'relax', 'honeycomb', 'still', 'light', 'comfort',
    ],
    nicknames: [
      'The Comfort Era',
      'Sunday Morning Brew',
      'Soft-Focus Sanctuary',
      'The Calm Reset',
      'Warm Blanket Rotation',
      'Breezy Vinyl Drift',
    ],
    lines: [
      'Easygoing warmth won out—{pct}% of plays leaned cozy, calm, and unbothered.',
      'Like a warm mug on a rainy desk: {count} comfort tracks kept things grounded.',
      'No rush, just flow—{topTrack} anchored your softest chapter of the year.',
      'Baladio doubled as a quiet sanctuary with {pct}% chill rotation.',
      'Unwind mode engaged: soft grooves carried you smoothly through the month.',
    ],
  },
};

// ── Behavioral Fallback Archetypes (14 dynamic non-keyword chapters) ──────────
export const BEHAVIORAL_ARCHETYPES = {
  residency: {
    nicknames: ['The {topArtist} Residency', '{topArtist} World Tour', 'All Roads Lead to {topArtist}'],
    lines: [
      '{topArtist} claimed {artistShare}% of every qualified spin—basically a headline residency.',
      'Other artists barely got a turn; {topArtist} held the microphone for {artistShare}% of the month.',
      'If this month had a marquee, {topArtist} was the only name in neon.',
    ],
  },
  plotTwist: {
    nicknames: ['Plot Twist Month', 'The Sharp Left Turn', 'Era Changeover'],
    lines: [
      'Plot twist: you pivoted hard from {prevTopArtist} straight into {topArtist}.',
      'A clean sonic reset—{topArtist} dethroned {prevTopArtist} and rewrote the queue.',
      'Goodbye old obsession, hello {topArtist}: the sharpest taste shift of your year.',
    ],
  },
  replaySpiral: {
    nicknames: ['The Replay Spiral', 'One-Track Tunnel Vision', 'Loop Button Loyalist'],
    lines: [
      'Why move on when {topTrack} exists? That single cut drove a massive replay loop.',
      'You squeezed every ounce of serotonin out of {topTrack} with relentless repeats.',
      'Low track count, maximum devotion—{topTrack} earned its own permanent groove.',
    ],
  },
  nightShift: {
    nicknames: ['The 2 AM Shift', 'Night Owl Broadcast', 'Moonlit Queue'],
    lines: [
      'Most of these plays clocked in between midnight and dawn while the rest of the world slept.',
      '{latePct}% of your month happened after midnight—certified nocturnal curation.',
      'Late-night headphones turned into your main listening ritual.',
    ],
  },
  morningSpark: {
    nicknames: ['The Sunrise Soundtrack', 'Early-Bird Sessions', 'Daybreak Ritual'],
    lines: [
      'You started days with sound—morning sessions powered {morningPct}% of the month.',
      'Coffee and play buttons: sunrise tracks kept your mornings moving.',
      'Fresh-air daytime momentum defined every chapter of this month.',
    ],
  },
  restlessEra: {
    nicknames: ['The Restless Era', 'Skip-Happy Search', 'Channel-Surfing Mood'],
    lines: [
      'A {skipPct}% skip rate says you were hunting for an ultra-specific vibe and settled for nothing less.',
      'Restless thumbs this month—if the first thirty seconds didn’t hit, next track.',
      'Tough critic mode: picky queueing kept only the sharpest hooks alive.',
    ],
  },
  discoveryMode: {
    nicknames: ['Discovery Mode', 'The Crate-Digger Month', 'Wide-Angle Taste'],
    lines: [
      '{uniqueArtists} different artists rotated through your speakers—zero monotony allowed.',
      'Curiosity ran the queue: fresh voices around nearly every corner.',
      'You kept the library wide open with {uniqueTracks} distinct tracks spinning.',
    ],
  },
  peakObsession: {
    nicknames: ['Peak Obsession', 'Wall-to-Wall Sound', 'The Marathon Chapter'],
    lines: [
      '{minutes} minutes in a single month—your speakers barely had time to cool down.',
      'Peak volume, peak hours: your single biggest listening surge of the year.',
      'Music became the wallpaper to almost every waking hour this month.',
    ],
  },
  quietReset: {
    nicknames: ['The Quiet Reset', 'Minimalist Rotation', 'Breathe-Out Month'],
    lines: [
      'A gentler pace with {minutes} deliberate minutes—quality over sheer noise.',
      'Quiet intermission before the next surge: fewer spins, each one chosen intentionally.',
      'Sometimes the best listening chapter leaves room for silence.',
    ],
  },
  weekendWarrior: {
    nicknames: ['Weekend Sanctuary', 'Friday-to-Sunday Arc', 'Off-Clock Grooves'],
    lines: [
      '{weekendPct}% of your listening saved itself for weekends—pure off-clock decompression.',
      'Weekdays stayed busy, then Friday night opened the floodgates.',
      'Weekend marathons carried almost the whole monthly total.',
    ],
  },
  albumPurist: {
    nicknames: ['Deep-Cut Loyalty', 'Zero-Skip Discipline', 'Front-to-Back Focus'],
    lines: [
      'A {completionPct}% completion rate—you actually let tracks breathe all the way through.',
      'No restless skipping here: tracks earned full-length respect.',
      'Locked in from intro note to fade-out across {plays} qualified spins.',
    ],
  },
  deepCutDiver: {
    nicknames: ['Hidden-Gem Hunt', 'Library Deep Dive', 'Crate Explorer'],
    lines: [
      'You dug past the obvious singles into {uniqueTracks} corners of your local archive.',
      'Offline library archaeology at its finest—forgotten tracks came back to life.',
      'Not a single predictable loop: deep-cut tracks carried the story.',
    ],
  },
  steadyPulse: {
    nicknames: ['Steady Pulse', 'In-the-Pocket Month', 'Balanced Orbit'],
    lines: [
      '{plays} qualified plays spread evenly across familiar favorites and fresh picks.',
      'Nothing erratic, just a rock-solid daily listening groove.',
      '{topArtist} and {topTrack} kept the monthly rhythm right in the pocket.',
    ],
  },
  lateDrift: {
    nicknames: ['Afterglow Chapter', 'Twilight Transit', 'Soft Horizon'],
    lines: [
      'Late afternoons rolled smoothly into evenings with {topTrack} leading the way.',
      'Unrushed transitions and warm familiarity anchored {minutes} minutes of sound.',
      'A calm, cinematic stretch anchored by {topArtist}.',
    ],
  },
};

// ── Sound Statuses (9 Relationship-style archetypes) ─────────────────────────
export const SOUND_STATUSES = [
  {
    id: 'devoted',
    title: 'Devoted',
    badge: 'Ride-or-Die Rotation',
    badgeIcon: 'heart',
    subtitle: 'When you love an artist, you move in permanently.',
    check: (m) => m.topArtistShare >= 38 && m.completionRate >= 75,
    reasons: [
      '{topArtist} earned {topArtistShare}% of your spins with a {completionPct}% completion rate.',
      'Zero wandering eyes: {topArtistShare}% loyalty to {topArtist} plus rock-solid full listens.',
    ],
  },
  {
    id: 'serialReplayer',
    title: 'Serial Replayer',
    badge: 'Loop Button Abuser',
    badgeIcon: 'repeat',
    subtitle: 'Found one masterpiece and pressed repeat until the paint wore off.',
    check: (m) => m.repeatRatio >= 3.2 || m.max24hPlays >= 6,
    reasons: [
      'You averaged {repeatRatio}x replays per track—and played one song {max24hPlays} times in 24 hours.',
      'High replay intensity ({repeatRatio}x per track) proves loyalty beats novelty every time.',
    ],
  },
  {
    id: 'itsComplicated',
    title: "It's Complicated",
    badge: 'High Skip Energy',
    badgeIcon: 'zap',
    subtitle: 'You know what you want within 15 seconds—and refuse to settle.',
    check: (m) => m.skipRate >= 32 && m.repeatRatio >= 2.0,
    reasons: [
      'A {skipPct}% skip rate paired with {repeatRatio}x repeats on the songs that survived your filter.',
      'Ruthless curation: {skipPct}% skipped, yet total devotion once a track clicks.',
    ],
  },
  {
    id: 'playingField',
    title: 'Playing the Field',
    badge: 'Sonic Explorer',
    badgeIcon: 'compass',
    subtitle: 'Commitment? Never heard of her. Every artist gets a fair shot.',
    check: (m) => m.uniqueArtists >= 14 && m.topArtistShare < 20,
    reasons: [
      '{uniqueArtists} artists shared the stage, with #1 artist {topArtist} taking only {topArtistShare}%.',
      'Wide curiosity across {uniqueTracks} tracks kept any single artist under {topArtistShare}%.',
    ],
  },
  {
    id: 'situationship',
    title: 'Situationship',
    badge: 'On-Again, Off-Again',
    badgeIcon: 'moon',
    subtitle: 'Texted {topArtist} at midnight, skipped half the queue by noon.',
    check: (m) => m.skipRate >= 22 && m.topArtistShare >= 22,
    reasons: [
      '{topArtist} claimed {topArtistShare}% of plays, yet a {skipPct}% skip rate kept things unpredictable.',
      'Deep attachment to {topArtist} mixed with {skipPct}% restless skipping.',
    ],
  },
  {
    id: 'comfortEra',
    title: 'In Your Comfort Era',
    badge: 'Cozy & Consistent',
    badgeIcon: 'coffee',
    subtitle: 'Safe, warm, zero-skip sanctuary—music as an emotional hoodie.',
    check: (m) => m.completionRate >= 82 && m.repeatRatio >= 1.8,
    reasons: [
      '{completionPct}% completion rate and steady replays across {uniqueTracks} trusted tracks.',
      'Hardly any skips ({skipPct}%)—just warm, uninterrupted sessions from start to finish.',
    ],
  },
  {
    id: 'mainCharacter',
    title: 'Main Character Energy',
    badge: 'Soundtrack Mode',
    badgeIcon: 'film',
    subtitle: 'Every walk, late night, and quiet moment got full cinema scoring.',
    check: (m) => m.totalMinutes >= 600 && m.nightPct >= 30,
    reasons: [
      '{totalMinutes} minutes logged—{nightPct}% after dark—turning ordinary days into scenes.',
      'High volume ({totalMinutes} mins) with cinematic late-night stamina.',
    ],
  },
  {
    id: 'rideOrDie',
    title: 'Ride or Die',
    badge: 'Unshakeable Taste',
    badgeIcon: 'headphones',
    subtitle: 'Steady streak, trusted library, zero algorithm required.',
    check: (m) => m.longestStreak >= 5,
    reasons: [
      'A {longestStreak}-day streak backed by {completionPct}% track completion.',
      'Offline loyalty on display: {longestStreak} straight days without needing a single feed.',
    ],
  },
  {
    id: 'wanderlust',
    title: 'Open-Road Listener',
    badge: 'Fresh Frequency',
    badgeIcon: 'sparkles',
    subtitle: 'Light, unhurried, and open to whatever mood walks in next.',
    check: () => true,
    reasons: [
      '{uniqueTracks} distinct tracks across {uniqueArtists} artists kept every session spontaneous.',
      'Balanced curiosity with {completionPct}% completion across {totalMinutes} total minutes.',
    ],
  },
];

// ── Listening Places (9 Aesthetic Vibe Locations — Zero GPS) ─────────────────
export const LISTENING_PLACES = [
  {
    id: 'midnightRooftop',
    name: 'Midnight Rooftop at 2 AM',
    badge: 'City Lights & Sub-Bass',
    badgeIcon: 'building',
    description: 'Headphones on, skyline blurred below, watching thoughts untangle one chorus at a time.',
    check: (m) => m.nightPct >= 42 && m.avgSessionMinutes >= 15,
  },
  {
    id: 'emptyHighway',
    name: 'Empty Highway After Dark',
    badge: 'Endless Taillights',
    badgeIcon: 'navigation',
    description: 'Sodium streetlights flashing past the glass while long-play tracks stretch out the miles.',
    check: (m) => m.eveningPct + m.nightPct >= 55 && m.completionRate >= 78,
  },
  {
    id: 'rainyCafe',
    name: 'Rainy Corner Café',
    badge: 'Steam on the Window',
    badgeIcon: 'coffee',
    description: 'Rain tapping the pane, warm tea within reach, and a soft local queue keeping time.',
    check: (m) => m.afternoonPct >= 30 && m.completionRate >= 75,
  },
  {
    id: 'bedroomTurntable',
    name: 'Sunlit Bedroom Turntable',
    badge: 'Morning Light & Dust Motes',
    badgeIcon: 'sun',
    description: 'Curtains glowing, favorite tracks spinning smoothly before the rest of the day catches up.',
    check: (m) => m.morningPct >= 34 && m.completionRate >= 70,
  },
  {
    id: 'focusBunker',
    name: 'Focus Desk Bunker',
    badge: 'Deep Work Bubble',
    badgeIcon: 'terminal',
    description: 'Tabs open, notifications silenced, and steady beats locking you into flow state.',
    check: (m) => m.avgSessionMinutes >= 28 && m.skipRate < 25,
  },
  {
    id: 'commuterTrain',
    name: 'Quick-Hit Commuter Train',
    badge: 'Window-Seat Blur',
    badgeIcon: 'train',
    description: 'Fast track switches matching passing stations—punchy bursts of sound on the move.',
    check: (m) => m.skipRate >= 28 || m.avgSessionMinutes < 12,
  },
  {
    id: 'neonGym',
    name: 'Neon Basement Gym',
    badge: 'Heavy Tempo Zone',
    badgeIcon: 'zap',
    description: 'High-impact momentum, zero hesitation, and choruses built to outlast the final rep.',
    check: (m) => m.hypeShare >= 18 || (m.eveningPct >= 35 && m.skipRate < 20),
  },
  {
    id: 'kitchenMorning',
    name: 'Early Morning Kitchen Window',
    badge: '7 AM Kettle Hum',
    badgeIcon: 'sunrise',
    description: 'Fresh air, quiet counters, and clean melodies easing the world awake.',
    check: (m) => m.morningPct >= 26,
  },
  {
    id: 'studio4am',
    name: 'Quiet 4 AM Studio',
    badge: 'Warm Analog Glow',
    badgeIcon: 'sliders',
    description: 'Time suspended between tracks—just pure lossless space and zero distractions.',
    check: () => true,
  },
];

// ── Time-Capsule Real-World Comparisons ─────────────────────────────────────
export function buildTimeCapsuleComparison(totalMinutes, rng) {
  const mins = Math.max(0, Number(totalMinutes) || 0);
  if (mins <= 0) {
    return 'A blank vinyl sleeve waiting for your first spin.';
  }
  const days = (mins / 1440).toFixed(1);
  const movies = Math.max(1, Math.round(mins / 115));
  const albums = Math.max(1, Math.round(mins / 42));
  const flights = (mins / 330).toFixed(1);
  const coffees = Math.max(1, Math.round(mins / 18));

  const templates = [
    `That's ${days} full 24-hour days of pure uninterrupted audio.`,
    `Roughly ${albums} classic front-to-back vinyl albums stacked end to end.`,
    `Enough runtime to watch ${movies} full-length feature films back-to-back.`,
    Number(flights) >= 1
      ? `About ${flights} cross-country flights scored completely offline.`
      : `Equal to ${coffees} unhurried coffee breaks with your favorite tracks.`,
    `Like putting headphones on for ${Math.round(mins / 60)} solid hours—and refusing to take them off.`,
  ];
  return pickTemplate(templates, rng);
}

// ── Multi-Template Card Copy Banks (5–8+ distinct phrasings per metric) ──────
export const INTRO_TRACK_TEMPLATES = [
  'On {dateStr}, "{title}" by {artist} officially unlocked your {yearLabel}. You came back to it {replays} more times.',
  'Your {yearLabel} timeline began with "{title}" ({artist}) on {dateStr}—and stuck around for {replays} encore spins.',
  'Every great year needs an opening needle drop: "{title}" by {artist} on {dateStr}, followed by {replays} replays.',
  '{dateStr}. The moment "{title}" by {artist} set the tone for everything that followed ({replays} replays later).',
  'First track out of the gate: "{title}" by {artist} on {dateStr}. Safe to say it held up across {replays} repeat visits.',
  'Cue the opening credits—"{title}" by {artist} kicked off {yearLabel} on {dateStr} ({replays} additional plays).',
  'Before the rabbit holes and quiet nights, there was "{title}" by {artist} on {dateStr} ({replays} more plays).',
];

export const TOTAL_TIME_TEMPLATES = [
  '{totalMinutes} minutes. {totalPlays} qualified plays. Zero cloud tracking required.',
  'You gave {totalMinutes} real minutes of your life to {uniqueTracks} tracks—and every second stayed on your device.',
  '{totalArtists} artists, {uniqueTracks} tracks, and {totalMinutes} minutes of pure local sound.',
  'Between {totalPlays} qualified spins, Baladio stayed busy for {totalMinutes} unforgettable minutes.',
  'No algorithm forced it: you naturally chose {totalMinutes} minutes across {uniqueArtists} artists.',
  '{completionPct}% completion across {totalPlays} plays—that is {totalMinutes} minutes well spent.',
  '{totalMinutes} minutes pressed into your {yearLabel} capsule, spanning {uniqueTracks} handpicked cuts.',
];

export const TOP_TRACK_TEMPLATES = [
  '"{title}" by {artist} owned the crown with {plays} qualified plays and a {completionPct}% finish rate.',
  'No contest: "{title}" ({artist}) ran the scoreboard at {plays} spins ({completionPct}% completion).',
  'If {yearLabel} had a theme song, it was "{title}" by {artist}—queued up {plays} separate times.',
  'You couldn’t quit "{title}" by {artist}: {plays} qualified spins and barely a skip in sight.',
  '"{title}" by {artist} became muscle memory at {plays} plays ({completionPct}% finished).',
  'Top shelf goes to "{title}" by {artist}—your most trusted {plays}-play obsession.',
];

export const TOP_ARTIST_TEMPLATES = [
  '{artist} claimed #{rank} spot with {plays} plays—capturing {share}% of your entire {yearLabel}.',
  'When {artist} came on, the speakers stayed locked: {plays} plays and {share}% of your listening.',
  '{share}% of your qualified streams belonged to {artist} ({plays} plays total). Certified loyalty.',
  '{artist} didn’t just visit your queue—they lived there for {plays} plays ({share}% share).',
  'Your #1 sonic anchor of {yearLabel}: {artist}, commanding {plays} spins and {share}% of the archive.',
  'Among {uniqueArtists} artists, {artist} rose above the noise with {plays} plays ({share}% share).',
];

export const RABBIT_HOLE_TEMPLATES = [
  'On {dateStr}, you fell into a {minutes}-minute rabbit hole—led by "{topTrack}".',
  '{dateStr} broke the scale: {minutes} nonstop minutes in one day, anchored by "{topTrack}".',
  'Your deepest marathon landed on {dateStr}: {minutes} minutes straight, starring "{topTrack}".',
  'Whatever happened on {dateStr}, "{topTrack}" and {minutes} minutes of music got you through it.',
  'Peak daily gravity hit on {dateStr} with {minutes} listening minutes ("{topTrack}" on deck).',
  '{minutes} minutes in a single calendar day ({dateStr})—with "{topTrack}" holding center stage.',
];

export const STREAK_TEMPLATES = [
  'You spun tracks for {days} consecutive days without missing a beat.',
  '{days} straight days on Baladio—discipline looks pretty good with headphones on.',
  'From {startStr} to {endStr}, your {days}-day streak kept the needles warm.',
  'A {days}-day uninterrupted run proves daily rituals don’t need a streaming subscription.',
  '{days} days in a row showing up for your own local archive.',
  'Streak check: {days} consecutive days of music, completely offline.',
];

export const OBSESSION_TEMPLATES = [
  'You played "{title}" {plays} times inside a single 24-hour window. Respect the commitment.',
  'One-day fever dream: "{title}" spun {plays} times in 24 hours flat.',
  '{plays} plays of "{title}" within 24 hours—sometimes one hook is all you need.',
  'Inside 24 hours, "{title}" hit your speakers {plays} separate times.',
  'Peak replay velocity: "{title}" racked up {plays} spins in just one 24-hour stretch.',
  'Zero apologies: "{title}" owned a 24-hour loop at {plays} plays.',
];

export const CLOCK_SPLIT_TEMPLATES = [
  '{nightPct}% Night Owl vs {dayPct}% Early Bird—{verdict}.',
  'Your daily rhythm leaned {dominantLabel} ({dominantPct}% of all qualified plays).',
  '{dominantPct}% of your spins landed in {dominantWindow}, making your vibe unmistakably {dominantLabel}.',
  'Sunrise or after dark? The numbers say {dominantLabel} by a {nightPct}% / {dayPct}% split.',
  'Your listening arc favored {dominantWindow}—a {nightPct}% night vs {dayPct}% daytime balance.',
];

// ── Listening Age Copy Templates ─────────────────────────────────────────────
export const LISTENING_AGE_TAGGED_TEMPLATES = [
  'With tracks averaging {avgReleaseYear}, your sonic soul clocks in at {age}—{eraLabel}.',
  'Your archive gravitates toward {avgReleaseYear} releases, giving you a {age}-year-old ear ({eraLabel}).',
  'Release dates tell the story: centered around {avgReleaseYear} with a {completionPct}% finish rate, your Listening Age is {age}.',
  'Whether or not your birth certificate agrees, your speakers are {age} years old ({avgReleaseYear} average era).',
  'Digging across {uniqueTracks} tracks peaking near {avgReleaseYear} puts your Listening Age right at {age}.',
];

export const LISTENING_AGE_BEHAVIORAL_TEMPLATES = [
  'Based on your {completionPct}% track patience, {repeatRatio}x replay habits, and crate depth, your Listening Age is {age}.',
  'Even without ID3 release dates, your {nightPct}% late-night flow and {uniqueArtists}-artist range read like age {age}.',
  'An old-school {completionPct}% listen-through rate paired with {repeatRatio}x loyalty clocks your musical age at {age}.',
  'Skip habits and session pacing pin your Listening Age at {age}—{eraLabel}.',
  'Between deep repeats and {uniqueTracks} local cuts, your ear carries the instincts of a {age}-year-old listener.',
];
