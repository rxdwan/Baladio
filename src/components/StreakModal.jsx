// src/components/StreakModal.jsx
// Duolingo-inspired Streak Tracker with WebGL Evolving Flame, sliding 7-spot timeline,
// last-day-of-week evolution prompt, and expandable monthly Streak Calendar.
import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Lock,
  Snowflake,
  X,
} from 'lucide-react';
import {
  ComicCrownIcon,
  ComicFreezeIcon,
  ComicMedalIcon,
} from './ComicIcons.jsx';
import ModalDialog from './ModalDialog.jsx';
import EvolvingFlame, {
  formatEvolutionLabel,
  generateFlameEvolution,
  getFlameEvolutionForDays,
} from './EvolvingFlame.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { loadAnalyticsCache } from '../engine/playback.js';

// Group consecutive played/frozen slots inside a 7-slot row into connected capsules
function buildTimelineRuns(days) {
  const runs = [];
  let i = 0;
  while (i < days.length) {
    const d = days[i];
    if (d.status === 'lit' || d.status === 'frozen') {
      const kind = d.status;
      let j = i + 1;
      while (j < days.length && days[j].status === kind) j++;
      runs.push({ type: kind, start: i, span: j - i, items: days.slice(i, j) });
      i = j;
    } else {
      runs.push({ type: d.status, start: i, span: 1, items: [d] });
      i++;
    }
  }
  return runs;
}

// Build month grid rows (Sunday start) + contiguous pill spans per row
function buildCalendarMonth(year, month, playedSet, frozenSet, todayKey) {
  const firstDay = new Date(year, month, 1);
  const startDow = firstDay.getDay(); // 0=Sun..6=Sat
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const played = playedSet.has(key);
    const frozen = !played && frozenSet.has(key);
    cells.push({
      day: d,
      date: key,
      isToday: key === todayKey,
      status: played ? 'lit' : frozen ? 'frozen' : 'none',
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const rows = [];
  for (let r = 0; r < cells.length; r += 7) {
    const slice = cells.slice(r, r + 7);
    const segments = [];
    let c = 0;
    while (c < 7) {
      const cell = slice[c];
      if (cell && (cell.status === 'lit' || cell.status === 'frozen')) {
        const kind = cell.status;
        let end = c + 1;
        while (end < 7 && slice[end] && slice[end].status === kind) end++;
        segments.push({ type: kind, startCol: c, span: end - c, cells: slice.slice(c, end) });
        c = end;
      } else {
        segments.push({ type: 'single', startCol: c, span: 1, cell });
        c++;
      }
    }
    rows.push({ rowIdx: r / 7, segments });
  }
  return rows;
}

export default function StreakModal() {
  const open = useUIStore((s) => s.streakModalOpen);
  const closeStreakModal = useUIStore((s) => s.closeStreakModal);
  const analyticsCache = useLibraryStore((s) => s.analyticsCache);

  const [view, setView] = useState('overview'); // 'overview' | 'calendar'
  const [calCursor, setCalCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const streakData = analyticsCache?.streakData || null;

  useEffect(() => {
    if (open) {
      setView('overview');
      const now = new Date();
      setCalCursor({ year: now.getFullYear(), month: now.getMonth() });
    }
  }, [open]);

  useEffect(() => {
    if (open && !streakData) {
      loadAnalyticsCache();
    }
  }, [open, streakData]);

  const currentStreak = streakData?.currentStreak ?? 0;
  const longestStreak = streakData?.longestStreak ?? 0;
  const freezesAvailable = streakData?.freezesAvailable ?? 1;
  const maxFreezes = streakData?.maxFreezes ?? 2;
  const status = streakData?.status || 'cold';
  const isDormant = status === 'cold' || status === 'at_risk';
  const isFrozen = status === 'frozen_at_risk';

  const actualFlame = streakData?.flameStage
    ? generateFlameEvolution(streakData.flameStage)
    : getFlameEvolutionForDays(currentStreak);
  const nextFlame = generateFlameEvolution(actualFlame.stage + 1);
  const showDormant = isDormant;
  const showFrozen = isFrozen;

  const timelineDays = streakData?.timelineDays || [];
  const timelineRuns = useMemo(() => buildTimelineRuns(timelineDays), [timelineDays]);
  const timelineWindowKey = timelineDays[0]?.date || 'empty';

  const playedSet = useMemo(() => new Set(streakData?.playedDates || []), [streakData?.playedDates]);
  const frozenSet = useMemo(() => new Set(streakData?.frozenDays || []), [streakData?.frozenDays]);

  const calendarRows = useMemo(
    () => buildCalendarMonth(calCursor.year, calCursor.month, playedSet, frozenSet, streakData?.todayDate),
    [calCursor.year, calCursor.month, playedSet, frozenSet, streakData?.todayDate]
  );

  const monthLabel = useMemo(
    () => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(calCursor.year, calCursor.month, 1)),
    [calCursor.year, calCursor.month]
  );

  const shiftMonth = (delta) => {
    setCalCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const daysRemainingInWeek = streakData?.daysRemainingInWeek ?? 7;
  const evolvesTodayPending = Boolean(streakData?.evolvesTodayPending);

  return (
    <ModalDialog
      open={open}
      onClose={closeStreakModal}
      id="modal-streak"
      contentClassName={`modal streak-duo-modal comic-streak-modal${view === 'calendar' ? ' is-calendar' : ''}`}
      title="Listening Streak"
    >
      <AnimatePresence mode="wait" initial={false}>
        {view === 'overview' ? (
          <motion.div
            key="overview"
            className="streak-duo-pane"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Minimal Top Header */}
            <div className="streak-simple-top">
              <span
                className="streak-stage-chip"
                style={{
                  color: showFrozen ? '#7dd3fc' : showDormant ? '#cbd5e1' : actualFlame.accent,
                  borderColor: showFrozen ? 'rgba(56,189,248,0.38)' : showDormant ? 'rgba(148,163,184,0.22)' : `${actualFlame.accent}4d`,
                  background: showFrozen ? 'rgba(56,189,248,0.14)' : showDormant ? 'rgba(148,163,184,0.08)' : `${actualFlame.accent}1f`,
                }}
              >
                {showFrozen
                  ? 'Streak Freeze Active'
                  : showDormant
                    ? 'Waiting Today'
                    : actualFlame.name}
              </span>

              <div className="streak-top-actions">
                <button
                  type="button"
                  className="streak-cal-toggle-btn"
                  title="Open Streak Calendar"
                  onClick={() => setView('calendar')}
                >
                  <Calendar size={14} strokeWidth={2.2} />
                  <span>Calendar</span>
                </button>
                <button
                  type="button"
                  className="btn-icon streak-close-btn"
                  aria-label="Close Streak"
                  onClick={closeStreakModal}
                >
                  <X size={18} strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Centerpiece WebGL Shader Flame + Counter */}
            <div className="streak-simple-hero">
              <EvolvingFlame
                stageConfig={actualFlame}
                dormant={showDormant}
                frozen={showFrozen}
                size={190}
              />

              <motion.div
                key={currentStreak}
                className="streak-simple-counter"
                initial={{ scale: 0.92, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 340, damping: 24 }}
              >
                <span
                  className="streak-simple-days"
                  style={{
                    color: showFrozen ? '#7dd3fc' : showDormant ? 'var(--text-primary)' : actualFlame.accent,
                  }}
                >
                  {currentStreak}
                </span>
                <span
                  className="streak-simple-label"
                  style={{
                    color: showFrozen ? '#7dd3fc' : showDormant ? 'var(--text-secondary)' : actualFlame.accent,
                  }}
                >
                  day streak
                </span>
              </motion.div>
            </div>

            {/* Duolingo-Style Rolling 7-Spot Connected Timeline */}
            <div className="streak-timeline-outer">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={timelineWindowKey}
                  className="streak-timeline-window"
                  initial={{ x: 44, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -44, opacity: 0 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* Weekday labels row */}
                  <div className="streak-timeline-labels">
                    {timelineDays.map((d) => (
                      <span
                        key={d.date}
                        className={`streak-tl-day${d.isToday ? ' is-today' : ''}`}
                        style={d.isToday && d.status === 'lit' ? { color: actualFlame.accent } : undefined}
                      >
                        {d.shortLabel}
                      </span>
                    ))}
                  </div>

                  {/* Connected Pill Track (7 columns) */}
                  <div className="streak-timeline-grid">
                    {timelineRuns.map((run) => {
                      if (run.type === 'lit' || run.type === 'frozen') {
                        const isIce = run.type === 'frozen';
                        return (
                          <div
                            key={`${run.type}-${run.start}`}
                            className={`streak-tl-capsule${isIce ? ' is-frozen' : ''}`}
                            style={{
                              gridColumn: `${run.start + 1} / span ${run.span}`,
                              ...(isIce
                                ? {}
                                : {
                                    background: `linear-gradient(90deg, ${actualFlame.accent}, #ff9f1c)`,
                                    boxShadow: `0 6px 18px ${actualFlame.accent}44`,
                                  }),
                            }}
                          >
                            {run.items.map((item) => (
                              <span
                                key={item.date}
                                className="streak-tl-capsule-node"
                                title={`${item.date}: ${item.plays} play${item.plays === 1 ? '' : 's'}`}
                              >
                                <span className="streak-tl-check-dot">
                                  {isIce ? <Snowflake size={12} strokeWidth={2.5} /> : <Check size={13} strokeWidth={3} />}
                                </span>
                              </span>
                            ))}
                          </div>
                        );
                      }

                      const slot = run.items[0];
                      return (
                        <div
                          key={slot.date}
                          className={`streak-tl-single${slot.isToday ? ' is-today' : ''}${slot.isWeekEnd ? ' is-goal' : ''}`}
                          style={{ gridColumn: `${run.start + 1}` }}
                          title={slot.isToday ? 'Play 1 track today' : slot.date}
                        >
                          {slot.isWeekEnd && slot.isFuture ? (
                            <span className="streak-tl-chest" title="Perfect Week Reward">
                              <ComicMedalIcon size={20} />
                            </span>
                          ) : (
                            <span className={`streak-tl-empty-circle${slot.isToday ? ' is-today' : ''}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              <p className="streak-timeline-sub">
                {evolvesTodayPending ? (
                  'Play 1 track today — your flame is ready to evolve!'
                ) : status === 'at_risk' || status === 'frozen_at_risk' ? (
                  `Play 1 track today to keep your ${currentStreak}-day streak alive.`
                ) : status === 'cold' ? (
                  'Listen to 1 song today to ignite your flame.'
                ) : (
                  <>
                    Listen <strong>{daysRemainingInWeek} more day{daysRemainingInWeek === 1 ? '' : 's'}</strong> in a row for a Perfect Week!
                  </>
                )}
              </p>
            </div>

            {/* Only Next Evolution (no past pills or unlock dates) */}
            <div className="streak-next-evo-card">
              <div className="streak-next-evo-left">
                <span className="streak-next-evo-badge" style={{ borderColor: `${nextFlame.accent}44`, color: nextFlame.accent }}>
                  <Lock size={12} strokeWidth={2.3} />
                </span>
                <div className="streak-next-evo-text">
                  <span className="streak-next-evo-eyebrow">Next Evolution</span>
                  <strong>{`Mystery Form ${formatEvolutionLabel(nextFlame.stage)}`}</strong>
                </div>
              </div>
              <span className="streak-next-evo-q">?</span>
            </div>

            <div className="streak-simple-footer">
              <div className="streak-simple-foot-item">
                <ComicFreezeIcon size={18} />
                <span><strong>{freezesAvailable}/{maxFreezes}</strong> Freezes</span>
              </div>
              <div className="streak-simple-foot-item">
                <ComicCrownIcon size={18} />
                <span>Best: <strong>{longestStreak}</strong>d</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="calendar"
            className="streak-duo-pane streak-cal-pane"
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 14 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Calendar Header */}
            <div className="streak-simple-top">
              <button
                type="button"
                className="streak-cal-back-btn"
                onClick={() => setView('overview')}
              >
                <ChevronLeft size={16} strokeWidth={2.2} />
                <span>Streak</span>
              </button>
              <span className="streak-cal-heading">Streak Calendar</span>
              <button
                type="button"
                className="btn-icon streak-close-btn"
                aria-label="Close Streak"
                onClick={closeStreakModal}
              >
                <X size={18} strokeWidth={2} />
              </button>
            </div>

            {/* Compact Mini Hero Row (like screenshot 2 top) */}
            <div className="streak-cal-summary-row">
              <div className="streak-cal-summary-left">
                <span className="streak-cal-big" style={{ color: showDormant ? 'var(--text-primary)' : actualFlame.accent }}>
                  {currentStreak}
                </span>
                <span className="streak-cal-sub" style={{ color: showDormant ? 'var(--text-secondary)' : actualFlame.accent }}>
                  day streak!
                </span>
              </div>
              <EvolvingFlame
                stageConfig={actualFlame}
                dormant={isDormant}
                frozen={isFrozen}
                size={76}
              />
            </div>

            {streakData?.timingInsight && (
              <div className="streak-cal-insight">
                <Lightbulb size={16} strokeWidth={2.1} className="streak-cal-insight-icon" />
                <span>{streakData.timingInsight}</span>
              </div>
            )}

            {/* Full Monthly Calendar Card */}
            <div className="streak-cal-card">
              <div className="streak-cal-month-nav">
                <button type="button" className="btn-icon streak-cal-nav-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
                  <ChevronLeft size={17} strokeWidth={2.2} />
                </button>
                <strong>{monthLabel}</strong>
                <button type="button" className="btn-icon streak-cal-nav-btn" onClick={() => shiftMonth(1)} aria-label="Next month">
                  <ChevronRight size={17} strokeWidth={2.2} />
                </button>
              </div>

              <div className="streak-cal-weekdays">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((wd) => (
                  <span key={wd}>{wd}</span>
                ))}
              </div>

              <div className="streak-cal-rows">
                {calendarRows.map((row) => (
                  <div key={row.rowIdx} className="streak-cal-row">
                    {row.segments.map((seg) => {
                      if (seg.type === 'lit' || seg.type === 'frozen') {
                        const isIce = seg.type === 'frozen';
                        return (
                          <div
                            key={`${seg.type}-${seg.startCol}`}
                            className={`streak-cal-pill${isIce ? ' is-frozen' : ''}`}
                            style={{
                              gridColumn: `${seg.startCol + 1} / span ${seg.span}`,
                              ...(isIce
                                ? {}
                                : {
                                    background: `linear-gradient(90deg, ${actualFlame.accent}, #ff9f1c)`,
                                    boxShadow: `0 4px 14px ${actualFlame.accent}3a`,
                                  }),
                            }}
                          >
                            {seg.cells.map((cell, idx) => {
                              const showNumber = seg.span === 1 || idx === seg.cells.length - 1 || cell.isToday;
                              return (
                                <span
                                  key={cell.date}
                                  className={`streak-cal-pill-cell${cell.isToday ? ' is-today' : ''}`}
                                  title={cell.date}
                                >
                                  {showNumber ? cell.day : <span className="streak-cal-spark" />}
                                </span>
                              );
                            })}
                          </div>
                        );
                      }

                      const cell = seg.cell;
                      if (!cell) {
                        return <div key={`empty-${seg.startCol}`} style={{ gridColumn: `${seg.startCol + 1}` }} />;
                      }
                      return (
                        <div
                          key={cell.date}
                          className={`streak-cal-day${cell.isToday ? ' is-today' : ''}`}
                          style={{ gridColumn: `${seg.startCol + 1}` }}
                        >
                          <span>{cell.day}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="streak-simple-footer">
              <div className="streak-simple-foot-item">
                <ComicFreezeIcon size={18} />
                <span><strong>{freezesAvailable}/{maxFreezes}</strong> Streak Freezes</span>
              </div>
              <div className="streak-simple-foot-item">
                <ComicCrownIcon size={18} />
                <span>Longest: <strong>{longestStreak}</strong> days</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ModalDialog>
  );
}
