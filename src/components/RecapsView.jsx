// src/components/RecapsView.jsx
// Collections Hub: organizes Recaps, discovered Flames, and Miscellaneous (Visual Walkthrough, Streaks, Shortcuts).
import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  Compass,
  Disc3,
  Flame,
  Keyboard,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { loadAnalyticsCache } from '../engine/playback.js';
import {
  generateRecap,
  getAvailableRecapYears,
  getNextRecapReleaseInfo,
} from '../recap/recapEngine.js';
import EvolvingFlame, {
  formatEvolutionLabel,
  generateFlameEvolution,
  getFlameEvolutionForDays,
} from './EvolvingFlame.jsx';
import EmojiText from './AppleEmoji.jsx';

const COLLECTION_TABS = [
  { id: 'recaps', label: 'Recaps', Icon: Disc3 },
  { id: 'flames', label: 'Flames', Icon: Flame },
  { id: 'miscellaneous', label: 'Miscellaneous', Icon: Sparkles },
];

const SHORTCUTS = [
  { keys: 'Space', label: 'Play / Pause' },
  { keys: '← / →', label: 'Seek 5s (Shift: Prev / Next)' },
  { keys: 'F', label: 'Toggle Fullscreen' },
  { keys: 'L', label: 'Toggle Lyrics (Fullscreen)' },
  { keys: 'Q', label: 'Open Queue' },
  { keys: '/', label: 'Focus Global Search' },
  { keys: 'C', label: 'Toggle Dev Console' },
];

export default function RecapsView() {
  const allSongs = useLibraryStore((s) => s.allSongs);
  const analyticsCache = useLibraryStore((s) => s.analyticsCache);
  const [category, setCategory] = useState('recaps');
  const [rawPlays, setRawPlays] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('/api/recap')
      .then((r) => (r.ok ? r.json() : { plays: [] }))
      .then((data) => {
        if (active) setRawPlays(Array.isArray(data?.plays) ? data.plays : []);
      })
      .catch(() => {
        if (active) setRawPlays([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!analyticsCache?.streakData) {
      loadAnalyticsCache();
    }
  }, [analyticsCache?.streakData]);

  const now = new Date();
  const releaseInfo = useMemo(() => getNextRecapReleaseInfo(now), [now.getFullYear(), now.getMonth(), now.getDate()]);
  const releasedYears = useMemo(() => getAvailableRecapYears(rawPlays, now), [rawPlays, releaseInfo.year, releaseInfo.isLiveNow]);

  const yearCards = useMemo(() => {
    return releasedYears.map((yr) => {
      const recap = generateRecap({
        plays: rawPlays,
        librarySongs: allSongs,
        year: yr,
        mode: 'year',
      });
      return { year: yr, recap };
    });
  }, [releasedYears, rawPlays, allSongs]);

  const streakData = analyticsCache?.streakData || null;
  const currentStreak = streakData?.currentStreak ?? 0;
  const activeFlameStage = streakData?.flameStage ?? getFlameEvolutionForDays(currentStreak).stage;
  const bestFlameStage = Math.max(activeFlameStage, streakData?.bestFlameStage || 1);
  const discoveredFlames = useMemo(
    () => Array.from({ length: bestFlameStage }, (_, i) => generateFlameEvolution(i + 1)),
    [bestFlameStage]
  );

  return (
    <div id="view-recaps" className="view active">
      <section className="recaps-archive-section">
        <div className="collections-header-row">
          <div>
            <h2>Collections</h2>
            <p className="recaps-archive-sub">
              Your saved Year Recaps, discovered Flames, and extras.
            </p>
          </div>

          <LayoutGroup id="collections-category-tabs">
            <div className="collections-tabs" role="tablist" aria-label="Collection categories">
              {COLLECTION_TABS.map(({ id, label, Icon }) => {
                const isActive = category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`collections-tab-btn${isActive ? ' active' : ''}`}
                    onClick={() => setCategory(id)}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="collections-tab-pill"
                        className="collections-tab-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.78 }}
                      />
                    )}
                    <span className="collections-tab-label">
                      <Icon size={15} strokeWidth={2.1} />
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* 1. Recaps Category */}
        {category === 'recaps' && (
          <>
            <div className={`recaps-schedule-banner${releaseInfo.isLiveNow ? ' is-live' : ''}`}>
              <div className="recaps-schedule-icon">
                {releaseInfo.isLiveNow ? <Sparkles size={18} strokeWidth={2.2} /> : <CalendarClock size={18} strokeWidth={2.2} />}
              </div>
              <div className="recaps-schedule-meta">
                <strong>
                  {releaseInfo.isLiveNow
                    ? `${releaseInfo.year} Year Recap is live right now!`
                    : `${releaseInfo.year} Year Recap releases ${releaseInfo.releaseDateStr}`}
                </strong>
                <span>
                  {releaseInfo.isLiveNow
                    ? `Spotlighted on your Home Hero banner through December 31, ${releaseInfo.year}.`
                    : `Unlocks in ${releaseInfo.daysUntil} day${releaseInfo.daysUntil === 1 ? '' : 's'} — keep listening locally so your chapters are ready.`}
                </span>
              </div>
            </div>

            {loading ? (
              <div className="recaps-archive-grid">
                <div className="recaps-year-card is-loading">Loading your recap archive…</div>
              </div>
            ) : (
              <div className="recaps-archive-grid">
                {yearCards.map(({ year, recap }, idx) => (
                  <motion.article
                    key={year}
                    className="recaps-year-card"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => useUIStore.getState().openRecap(year)}
                  >
                    <div className="recaps-year-top">
                      <span className="recaps-year-pill">
                        <Disc3 size={13} strokeWidth={2.2} />
                        {year}
                      </span>
                      {recap.listeningAge?.age && (
                        <span className="recaps-age-tag">Listening Age · {recap.listeningAge.age}</span>
                      )}
                    </div>

                    <div className="recaps-year-body">
                      <h3>{year} Year Recap</h3>
                      <p className="recaps-year-status">
                        {recap.isEmpty ? 'No recorded plays logged for this year' : <EmojiText text={recap.soundStatus.title} />}
                      </p>
                    </div>

                    <div className="recaps-year-stats">
                      <div>
                        <span>Minutes</span>
                        <strong>{recap.totals.totalMinutes.toLocaleString()}</strong>
                      </div>
                      <div>
                        <span>Plays</span>
                        <strong>{recap.totals.totalPlays}</strong>
                      </div>
                      <div>
                        <span>Top Artist</span>
                        <strong className="ellipsis">
                          {recap.topArtists[0]?.artist ? <EmojiText text={recap.topArtists[0].artist} /> : '—'}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-primary recaps-open-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        useUIStore.getState().openRecap(year);
                      }}
                    >
                      Open {year} Recap
                      <ArrowRight size={14} strokeWidth={2.3} />
                    </button>
                  </motion.article>
                ))}
              </div>
            )}
          </>
        )}

        {/* 2. Flames Category */}
        {category === 'flames' && (
          <div className="collections-flames-grid">
            {discoveredFlames.map((flame, idx) => {
              const isCurrent = flame.stage === activeFlameStage && currentStreak > 0;
              return (
                <motion.div
                  key={flame.stage}
                  className={`collection-flame-card${isCurrent ? ' is-current' : ''}`}
                  style={isCurrent ? { borderColor: `${flame.accent}66` } : undefined}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.04 }}
                >
                  <div className="collection-flame-top">
                    <span className="collection-flame-roman" style={{ color: flame.accent }}>
                      Form {formatEvolutionLabel(flame.stage)}
                    </span>
                    {isCurrent && (
                      <span className="collection-flame-live" style={{ color: flame.accent, background: `${flame.accent}20` }}>
                        Active
                      </span>
                    )}
                  </div>
                  <div className="collection-flame-stage">
                    <EvolvingFlame stageConfig={flame} size={132} />
                  </div>
                  <strong className="collection-flame-name">{flame.name}</strong>
                </motion.div>
              );
            })}

            <div className="collection-flame-card is-locked">
              <div className="collection-flame-top">
                <span className="collection-flame-roman">
                  Form {formatEvolutionLabel(bestFlameStage + 1)}
                </span>
              </div>
              <div className="collection-flame-locked-icon">
                <Lock size={30} strokeWidth={1.9} />
              </div>
              <strong className="collection-flame-name">Undiscovered Flame</strong>
              <span className="collection-flame-sub">Keep listening daily to awaken this evolution</span>
            </div>
          </div>
        )}

        {/* 3. Miscellaneous Category */}
        {category === 'miscellaneous' && (
          <div className="collections-misc-grid">
            <motion.article
              className="collections-misc-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="collections-misc-head">
                <span className="collections-misc-icon is-purple">
                  <Compass size={20} strokeWidth={2.1} />
                </span>
                <div>
                  <h3>Visual Walkthrough</h3>
                  <p>Take an interactive visual tour of Baladio&apos;s workspace and features.</p>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary collections-misc-btn"
                onClick={() => useUIStore.getState().openWalkthrough()}
              >
                <Sparkles size={14} strokeWidth={2.2} />
                Replay Visual Walkthrough
              </button>
            </motion.article>

            <motion.article
              className="collections-misc-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.05 }}
            >
              <div className="collections-misc-head">
                <span className="collections-misc-icon is-amber">
                  <Flame size={20} strokeWidth={2.1} />
                </span>
                <div>
                  <h3>Listening Streak &amp; Calendar</h3>
                  <p>Check your daily streak timeline, Streak Freezes, and monthly calendar capsule.</p>
                </div>
              </div>
              <button
                type="button"
                className="btn-glass collections-misc-btn"
                onClick={() => useUIStore.getState().openStreakModal()}
              >
                Open Streak Tracker
                <ArrowRight size={14} strokeWidth={2.2} />
              </button>
            </motion.article>

            <motion.article
              className="collections-misc-card is-wide"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.1 }}
            >
              <div className="collections-misc-head">
                <span className="collections-misc-icon is-cyan">
                  <Keyboard size={20} strokeWidth={2.1} />
                </span>
                <div>
                  <h3>Keyboard Shortcuts</h3>
                  <p>Quick desktop controls available anywhere outside text inputs.</p>
                </div>
              </div>
              <div className="collections-shortcuts-list">
                {SHORTCUTS.map((s) => (
                  <div key={s.keys} className="collections-shortcut-row">
                    <span>{s.label}</span>
                    <kbd>{s.keys}</kbd>
                  </div>
                ))}
              </div>
            </motion.article>
          </div>
        )}
      </section>
    </div>
  );
}
