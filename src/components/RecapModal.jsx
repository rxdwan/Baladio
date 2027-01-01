// src/components/RecapModal.jsx
// Widescreen 16:9 Horizontal Editorial Deck for "Baladio 2026 Year Recap"
// Features Apple Music Replay / Desktop Scrollytelling inspired cross-fade + zoom-fade transitions,
// dedicated cards per recorded month (quiet months skipped and disclosed), chapter dock, and 1920x1080 PNG/ZIP export.

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Compass,
  Film,
  Headphones,
  Heart,
  Moon,
  Navigation,
  Repeat,
  Sliders,
  Sparkles,
  Sun,
  Sunrise,
  Terminal,
  Train,
  Zap,
} from 'lucide-react';
import { EmojiText } from './AppleEmoji.jsx';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { showToast } from '../engine/playback.js';
import {
  applyRedactions,
  buildRecapSlides,
  createSampleRecapPlays,
  generateRecap,
  getAvailableRecapYears,
} from '../recap/recapEngine.js';
import {
  buildDiscordMarkdownSummary,
  exportAllSlidesZip,
  exportSingleSlidePng,
} from '../recap/recapExporter.js';

function RecapBadgeIcon({ iconKey }) {
  const props = { size: 13, strokeWidth: 2.2 };
  switch (iconKey) {
    case 'heart': return <Heart {...props} />;
    case 'repeat': return <Repeat {...props} />;
    case 'zap': return <Zap {...props} />;
    case 'compass': return <Compass {...props} />;
    case 'moon': return <Moon {...props} />;
    case 'coffee': return <Coffee {...props} />;
    case 'film': return <Film {...props} />;
    case 'headphones': return <Headphones {...props} />;
    case 'building': return <Building2 {...props} />;
    case 'navigation': return <Navigation {...props} />;
    case 'sun': return <Sun {...props} />;
    case 'terminal': return <Terminal {...props} />;
    case 'train': return <Train {...props} />;
    case 'sunrise': return <Sunrise {...props} />;
    case 'sliders': return <Sliders {...props} />;
    case 'sparkles':
    default: return <Sparkles {...props} />;
  }
}

const EDITORIAL_EASE = [0.16, 1, 0.3, 1];

const EDITORIAL_VARIANTS = {
  enter: (dir) => ({
    opacity: 0,
    scale: 1.025,
    x: dir >= 0 ? 22 : -22,
  }),
  center: {
    opacity: 1,
    scale: 1,
    x: 0,
  },
  exit: (dir) => ({
    opacity: 0,
    scale: 0.975,
    x: dir >= 0 ? -18 : 18,
  }),
};

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    const start = performance.now();
    const dur = 700;
    let raf = 0;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{display.toLocaleString()}</span>;
}

export default function RecapModal() {
  const open = useUIStore((s) => s.recapOpen);
  const requestedYear = useUIStore((s) => s.recapYear);
  const closeRecap = useUIStore((s) => s.closeRecap);
  const allSongs = useLibraryStore((s) => s.allSongs);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);

  const [rawPlays, setRawPlays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('year'); // 'year' | 'last365'
  const [selectedYear, setSelectedYear] = useState(() => requestedYear || 2026);
  const [useSampleData, setUseSampleData] = useState(false);

  const [slideIdx, setSlideIdx] = useState(0);
  const [navDir, setNavDir] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [privacyMenuOpen, setPrivacyMenuOpen] = useState(false);

  // Privacy redaction options
  const [hideArtists, setHideArtists] = useState(false);
  const [hideTitles, setHideTitles] = useState(false);
  const [blurCovers, setBlurCovers] = useState(false);
  const [redactedInput, setRedactedInput] = useState('');

  const availableYears = useMemo(() => {
    const yrs = getAvailableRecapYears(rawPlays, new Date());
    if (requestedYear && !yrs.includes(requestedYear)) {
      return [requestedYear, ...yrs].sort((a, b) => b - a);
    }
    return yrs.length > 0 ? yrs : [2026];
  }, [rawPlays, requestedYear]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setSlideIdx(0);
    setNavDir(1);
    setPrivacyMenuOpen(false);
    setMode('year');
    if (requestedYear) setSelectedYear(requestedYear);

    fetch('/api/recap')
      .then((r) => (r.ok ? r.json() : { plays: [] }))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.plays) ? data.plays : [];
        setRawPlays(list);
        if (!requestedYear) {
          const yrs = getAvailableRecapYears(list, new Date());
          if (yrs.length > 0) setSelectedYear(yrs[0]);
        }
      })
      .catch(() => {
        if (active) setRawPlays([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, requestedYear]);

  const effectiveYear = availableYears.includes(selectedYear) ? selectedYear : (availableYears[0] || 2026);

  const effectivePlays = useMemo(() => {
    if (useSampleData) return createSampleRecapPlays(effectiveYear);
    return rawPlays;
  }, [useSampleData, rawPlays, effectiveYear]);

  const baseRecap = useMemo(
    () =>
      generateRecap({
        plays: effectivePlays,
        librarySongs: allSongs,
        year: effectiveYear,
        mode,
      }),
    [effectivePlays, allSongs, effectiveYear, mode]
  );

  const recap = useMemo(() => {
    const terms = redactedInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return applyRedactions(baseRecap, {
      hideArtists,
      hideTitles,
      blurCovers,
      redactedTerms: terms,
    });
  }, [baseRecap, hideArtists, hideTitles, blurCovers, redactedInput]);

  const slides = useMemo(() => buildRecapSlides(recap), [recap]);
  const safeSlideIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIdx];

  useEffect(() => {
    if (slideIdx !== safeSlideIdx) setSlideIdx(safeSlideIdx);
  }, [slideIdx, safeSlideIdx]);

  const goToSlide = (nextIdx) => {
    const clamped = Math.min(Math.max(0, nextIdx), slides.length - 1);
    if (clamped === safeSlideIdx) return;
    setNavDir(clamped > safeSlideIdx ? 1 : -1);
    setSlideIdx(clamped);
  };

  // Keyboard navigation (ArrowLeft / ArrowRight / Space)
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(safeSlideIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(safeSlideIdx - 1);
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, safeSlideIdx, slides.length]);

  const activeCoverUrl = useMemo(() => {
    if (useSampleData || !recap || !currentSlide) return null;
    if (currentSlide.kind === 'first-spin' && recap.introTrack?.songId) {
      return getCoverUrl({ id: recap.introTrack.songId });
    }
    if ((currentSlide.kind === 'top-tracks' || currentSlide.kind === 'poster') && recap.topTracks?.[0]?.songId) {
      return getCoverUrl({ id: recap.topTracks[0].songId });
    }
    if (currentSlide.kind === 'month' && currentSlide.month?.topTrackId) {
      return getCoverUrl({ id: currentSlide.month.topTrackId });
    }
    return null;
  }, [currentSlide, recap, useSampleData, getCoverUrl]);

  const resolveCoverForExport = (song) => {
    if (!song?.id || String(song.id).startsWith('sample-')) return null;
    return getCoverUrl(song);
  };

  const handleExportCurrent = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportSingleSlidePng(safeSlideIdx, recap, { getCoverUrl: resolveCoverForExport });
      showToast(`Exported "${currentSlide?.title || 'Card'}" (1920×1080 PNG)`, 'FromBottom', 'green');
    } catch {
      showToast('Failed to export slide image', 'FromBottom', 'red');
    } finally {
      setExporting(false);
    }
  };

  const handleExportAll = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportAllSlidesZip(recap, { getCoverUrl: resolveCoverForExport });
      showToast(`Exported all ${slides.length} cards as ZIP`, 'FromBottom', 'green');
    } catch {
      showToast('Failed to export ZIP archive', 'FromBottom', 'red');
    } finally {
      setExporting(false);
    }
  };

  const handleCopySummary = async () => {
    const md = buildDiscordMarkdownSummary(recap);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(md);
        showToast('Copied Discord summary to clipboard', 'FromBottom', 'green');
        return;
      }
    } catch {}

    // Fallback for Electron / unfocused / non-HTTPS contexts
    try {
      const ta = document.createElement('textarea');
      ta.value = md;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        showToast('Copied Discord summary to clipboard', 'FromBottom', 'green');
      } else {
        showToast('Could not copy to clipboard', 'FromBottom', 'red');
      }
    } catch {
      showToast('Could not copy to clipboard', 'FromBottom', 'red');
    }
  };

  const renderSlide = () => {
    if (!currentSlide) return null;

    switch (currentSlide.kind) {
      case 'opening':
        return (
          <div className="recap-spread recap-spread-opening">
            <div className="recap-spread-visual">
              <div className="recap-vinyl-stage">
                <motion.div
                  className="recap-vinyl-ring outer"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                />
                <motion.div
                  className="recap-vinyl-ring inner"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                />
                <img src="/assets/logo.png" alt="Baladio" className="recap-vinyl-core" />
              </div>
            </div>

            <div className="recap-spread-editorial">
              <motion.span
                className="recap-kicker"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06, duration: 0.35, ease: EDITORIAL_EASE }}
              >
                ZERO-SERVER LOCAL ARCHIVE
              </motion.span>
              <motion.h2
                className="recap-hero-heading"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.4, ease: EDITORIAL_EASE }}
              >
                Your {recap.yearLabel}
                <span>Year Recap</span>
              </motion.h2>
              <motion.p
                className="recap-lead"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.4, ease: EDITORIAL_EASE }}
              >
                {recap.isEmpty
                  ? recap.totals.copy
                  : `${recap.totals.totalPlays} qualified plays across ${recap.totals.uniqueTracks} tracks and ${recap.recordedMonths.length} active months — rendered strictly on your machine.`}
              </motion.p>
              <div className="recap-cta-row">
                <button
                  type="button"
                  className="btn-primary recap-inline-cta"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
                  onClick={() => goToSlide(1)}
                >
                  Begin Recap <ArrowRight size={15} strokeWidth={2.2} />
                </button>
                {recap.isEmpty && !useSampleData && (
                  <button
                    type="button"
                    className="btn-glass recap-inline-cta"
                    onClick={() => setUseSampleData(true)}
                  >
                    Preview with Sample Data
                  </button>
                )}
              </div>
            </div>
          </div>
        );

      case 'first-spin':
        return (
          <div className="recap-spread recap-spread-split">
            <div className="recap-spread-left center-media">
              <div className={`recap-cover-frame large${blurCovers ? ' blurred' : ''}`}>
                <img
                  src={activeCoverUrl || '/assets/default_song_cover.jpg'}
                  alt=""
                  onError={(e) => { e.currentTarget.src = '/assets/default_song_cover.jpg'; }}
                />
              </div>
            </div>
            <div className="recap-spread-right">
              <span className="recap-kicker">WHERE IT ALL BEGAN</span>
              <h2 className="recap-slide-title">Your Opening Needle Drop</h2>
              {recap.introTrack ? (
                <>
                  <div className="recap-intro-meta left-aligned">
                    <h3><EmojiText text={recap.introTrack.title} /></h3>
                    <p><EmojiText text={recap.introTrack.artist} /> · {recap.introTrack.dateStr}</p>
                  </div>
                  <div className="recap-glass-box">
                    <p><EmojiText text={recap.introTrack.copy} /></p>
                  </div>
                </>
              ) : (
                <div className="recap-glass-box">
                  <p>{recap.totals.copy}</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'totals':
        return (
          <div className="recap-spread recap-spread-split">
            <div className="recap-spread-left">
              <span className="recap-kicker">TIME SPENT LISTENING</span>
              <div className="recap-giant-num">
                <AnimatedNumber value={recap.totals.totalMinutes} />
                <span className="recap-giant-unit">minutes logged offline</span>
              </div>
              <div className="recap-glass-box recap-highlight-box">
                <p>{recap.totals.timeCapsule}</p>
              </div>
              <p className="recap-caption">{recap.totals.copy}</p>
            </div>

            <div className="recap-spread-right">
              <div className="recap-stat-grid desktop-bento">
                <div className="recap-stat-cell">
                  <span>Qualified Plays</span>
                  <strong><AnimatedNumber value={recap.totals.totalPlays} /></strong>
                </div>
                <div className="recap-stat-cell">
                  <span>Unique Tracks</span>
                  <strong><AnimatedNumber value={recap.totals.uniqueTracks} /></strong>
                </div>
                <div className="recap-stat-cell">
                  <span>Unique Artists</span>
                  <strong><AnimatedNumber value={recap.totals.uniqueArtists} /></strong>
                </div>
                <div className="recap-stat-cell">
                  <span>Completion Rate</span>
                  <strong><AnimatedNumber value={recap.totals.completionRate} />%</strong>
                </div>
              </div>
            </div>
          </div>
        );

      case 'top-tracks':
        return (
          <div className="recap-spread recap-spread-split">
            <div className="recap-spread-left">
              <span className="recap-kicker">ON CONSTANT ROTATION</span>
              <h2 className="recap-slide-title">Your Top 5 Tracks</h2>
              {recap.topTracks[0] && (
                <div className="recap-spotlight-card">
                  <div className={`recap-spotlight-cover${blurCovers ? ' blurred' : ''}`}>
                    <img
                      src={activeCoverUrl || '/assets/default_song_cover.jpg'}
                      alt=""
                      onError={(e) => { e.currentTarget.src = '/assets/default_song_cover.jpg'; }}
                    />
                  </div>
                  <div className="recap-spotlight-info">
                    <span className="recap-mini-kicker">#1 ANTHEM</span>
                    <strong><EmojiText text={recap.topTracks[0].title} /></strong>
                    <span><EmojiText text={recap.topTracks[0].artist} /></span>
                  </div>
                </div>
              )}
              {recap.topTrackCopy && <p className="recap-caption"><EmojiText text={recap.topTrackCopy} /></p>}
            </div>

            <div className="recap-spread-right">
              <div className="recap-ranked-list">
                {recap.topTracks.length === 0 ? (
                  <div className="recap-glass-box"><p>No ranked tracks yet.</p></div>
                ) : (
                  recap.topTracks.map((t) => (
                    <div key={`${t.rank}-${t.songId}`} className={`recap-ranked-row${t.rank === 1 ? ' is-top' : ''}`}>
                      <span className="recap-rank-num">#{t.rank}</span>
                      <div className="recap-rank-info">
                        <strong><EmojiText text={t.title} /></strong>
                        <span><EmojiText text={t.artist} /></span>
                      </div>
                      <div className="recap-rank-right">
                        <strong>{t.plays} plays</strong>
                        <span>{t.completionRate}% done</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        );

      case 'top-artists':
        return (
          <div className="recap-spread recap-spread-split">
            <div className="recap-spread-left">
              <span className="recap-kicker">VOICES OF {recap.yearLabel.toUpperCase()}</span>
              <h2 className="recap-slide-title">Your Top 5 Artists</h2>
              {recap.topArtists[0] && (
                <div className="recap-glass-box recap-highlight-box">
                  <span className="recap-mini-kicker">#1 ARTIST · {recap.topArtists[0].badge}</span>
                  <strong style={{ fontSize: '1.65rem', lineHeight: 1.1 }}><EmojiText text={recap.topArtists[0].artist} /></strong>
                  <span>{recap.topArtists[0].share}% share · {recap.topArtists[0].plays} qualified plays</span>
                </div>
              )}
              <p className="recap-caption"><EmojiText text={recap.topArtistCopy} /></p>
            </div>

            <div className="recap-spread-right">
              <div className="recap-ranked-list">
                {recap.topArtists.length === 0 ? (
                  <div className="recap-glass-box"><p>Play tracks with tagged artists to rank them here.</p></div>
                ) : (
                  recap.topArtists.map((a) => (
                    <div key={`${a.rank}-${a.artist}`} className={`recap-ranked-row${a.rank === 1 ? ' is-top' : ''}`}>
                      <span className="recap-rank-num">#{a.rank}</span>
                      <div className="recap-rank-info">
                        <strong><EmojiText text={a.artist} /></strong>
                        <span className="recap-mini-badge">{a.badge}</span>
                      </div>
                      <div className="recap-rank-right">
                        <strong>{a.share}%</strong>
                        <span>{a.plays} plays</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        );

      case 'month': {
        const m = currentSlide.month;
        return (
          <div className="recap-spread recap-spread-split">
            <div className="recap-spread-left">
              <div className="recap-month-kicker-row">
                <span className="recap-kicker" style={{ color: m.accent }}>
                  LISTENING ARC · CHAPTER {currentSlide.chapterNumber} OF {currentSlide.totalChapters}
                </span>
                {m.plotTwist && <span className="recap-twist-pill">Plot Twist</span>}
              </div>
              <h2 className="recap-month-hero-title">{m.name}</h2>
              <div className="recap-month-hero-nick" style={{ color: m.accent }}><EmojiText text={m.nickname} /></div>

              <div className="recap-glass-box" style={{ borderLeft: `3px solid ${m.accent}` }}>
                <p><EmojiText text={m.story} /></p>
              </div>

              {currentSlide.skippedMonths?.length > 0 && (
                <div className="recap-skipped-notice">
                  Skipped {currentSlide.skippedMonths.length} quiet month{currentSlide.skippedMonths.length === 1 ? '' : 's'} with no recorded plays: {currentSlide.skippedMonths.join(', ')}.
                </div>
              )}
            </div>

            <div className="recap-spread-right">
              <div className="recap-month-bento">
                <div className="recap-stat-cell">
                  <span>Minutes Listened</span>
                  <strong>{m.minutes.toLocaleString()} min</strong>
                </div>
                <div className="recap-stat-cell">
                  <span>Qualified Plays</span>
                  <strong>{m.plays}</strong>
                </div>
                <div className="recap-stat-cell wide">
                  <span>Month Top Track</span>
                  <strong className="ellipsis"><EmojiText text={m.topTrack || '—'} /></strong>
                </div>
                <div className="recap-stat-cell wide">
                  <span>Month Top Artist</span>
                  <strong className="ellipsis">
                    <EmojiText text={m.topArtist || '—'} />{m.artistShare ? ` (${m.artistShare}%)` : ''}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'month-empty':
        return (
          <div className="recap-spread recap-spread-opening">
            <div className="recap-spread-editorial" style={{ maxWidth: 680 }}>
              <span className="recap-kicker">LISTENING ARC</span>
              <h2 className="recap-slide-title">No Recorded Months Yet</h2>
              <div className="recap-glass-box">
                <p>
                  All 12 months were skipped because no qualified plays are logged for {recap.yearLabel}. Spin music in Baladio or enable Sample Preview to explore monthly chapters.
                </p>
              </div>
            </div>
          </div>
        );

      case 'status':
        return (
          <div className="recap-spread recap-spread-centered">
            <span className="recap-kicker">YOUR RELATIONSHIP WITH SOUND</span>
            <div className="recap-status-card wide">
              <span className="recap-status-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <RecapBadgeIcon iconKey={recap.soundStatus.badgeIcon} />
                {recap.soundStatus.badge}
              </span>
              <h2 className="recap-status-title"><EmojiText text={recap.soundStatus.title} /></h2>
              <p className="recap-status-sub"><EmojiText text={recap.soundStatus.subtitle} /></p>
              <div className="recap-status-proof">
                <p><EmojiText text={recap.soundStatus.reason} /></p>
              </div>
            </div>
          </div>
        );

      case 'age': {
        const la = recap.listeningAge || {};
        return (
          <div className="recap-spread recap-spread-split">
            <div className="recap-spread-left">
              <span className="recap-kicker">SONIC TIMELINE · LISTENING AGE</span>
              <div className="recap-age-hero">
                {la.age !== null && la.age !== undefined ? (
                  <AnimatedNumber value={la.age} />
                ) : (
                  <span>—</span>
                )}
                <span className="recap-age-unit">years old at heart</span>
              </div>
              <div className="recap-age-badge-row">
                <span className="recap-status-badge">{la.eraLabel || 'Timeless Ear'}</span>
                {la.badge && <span className="recap-age-pill">{la.badge}</span>}
              </div>
              <div className="recap-glass-box recap-highlight-box">
                <p><EmojiText text={la.copy || 'Listen to tracks across your library to reveal your Listening Age.'} /></p>
              </div>
            </div>

            <div className="recap-spread-right">
              <div className="recap-stat-grid desktop-bento">
                <div className="recap-stat-cell">
                  <span>Era Anchor</span>
                  <strong>{la.avgReleaseYear || 'Behavioral'}</strong>
                </div>
                <div className="recap-stat-cell">
                  <span>Peak Decade</span>
                  <strong>{la.dominantDecade || (recap.dopamine.clockSplit.nightPct >= 50 ? 'After Dark' : 'Daytime Mix')}</strong>
                </div>
                <div className="recap-stat-cell">
                  <span>Finish Patience</span>
                  <strong>{recap.totals.completionRate}%</strong>
                </div>
                <div className="recap-stat-cell">
                  <span>Replay Depth</span>
                  <strong>{recap.totals.repeatRatio}x</strong>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'place': {
        const hist = recap.dopamine.clockSplit.histogram;
        const maxVal = Math.max(1, ...hist);
        return (
          <div className="recap-spread recap-spread-split">
            <div className="recap-spread-left">
              <span className="recap-kicker">VIBE-MATCHED PLACE (NO GPS)</span>
              <div className="recap-place-card">
                <span className="recap-status-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <RecapBadgeIcon iconKey={recap.listeningPlace.badgeIcon} />
                  {recap.listeningPlace.badge}
                </span>
                <h2 className="recap-place-name"><EmojiText text={recap.listeningPlace.name} /></h2>
                <p className="recap-place-desc">{recap.listeningPlace.description}</p>
              </div>
            </div>

            <div className="recap-spread-right">
              <div className="recap-clock-card desktop-clock">
                <div className="recap-clock-header">
                  <span>Daily Listening Rhythm</span>
                  <strong>{recap.dopamine.clockSplit.dominantLabel}</strong>
                </div>
                <div className="recap-clock-bars large" aria-hidden="true">
                  {hist.map((v, hr) => (
                    <div key={hr} className="recap-clock-col" title={`${v} plays`}>
                      <div
                        className={`recap-clock-bar${hr >= 21 || hr < 5 ? ' night' : ''}`}
                        style={{ height: `${Math.max(8, Math.round((v / maxVal) * 100))}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="recap-clock-ticks">
                  <span>Midnight</span>
                  <span>Morning</span>
                  <span>Afternoon</span>
                  <span>Evening</span>
                </div>
                <p className="recap-clock-copy">{recap.dopamine.clockSplit.copy}</p>
              </div>
            </div>
          </div>
        );
      }

      case 'deep-cuts':
        return (
          <div className="recap-spread recap-spread-stack">
            <div>
              <span className="recap-kicker">DOPAMINE DEEP CUTS</span>
              <h2 className="recap-slide-title">Streaks &amp; Obsessions</h2>
            </div>
            <div className="recap-dopamine-grid">
              <div className="recap-glass-box">
                <span className="recap-mini-kicker">DEEPEST RABBIT HOLE</span>
                <strong className="recap-dopamine-headline">
                  {recap.dopamine.rabbitHole
                    ? `${recap.dopamine.rabbitHole.minutes} min on ${recap.dopamine.rabbitHole.dateStr}`
                    : 'No marathon day yet'}
                </strong>
                <p><EmojiText text={recap.dopamine.rabbitHole?.copy || 'Listen for a longer session to unlock your marathon day.'} /></p>
              </div>
              <div className="recap-glass-box">
                <span className="recap-mini-kicker">LONGEST STREAK</span>
                <strong className="recap-dopamine-headline">{recap.dopamine.longestStreak.days} Consecutive Days</strong>
                <p><EmojiText text={recap.dopamine.longestStreak.copy} /></p>
              </div>
              <div className="recap-glass-box">
                <span className="recap-mini-kicker">ONE-HIT OBSESSION (24H)</span>
                <strong className="recap-dopamine-headline">
                  {recap.dopamine.oneHitObsession
                    ? `${recap.dopamine.oneHitObsession.count} Plays in 24 Hours`
                    : 'No 24h loop frenzy yet'}
                </strong>
                <p><EmojiText text={recap.dopamine.oneHitObsession?.copy || 'Replay a track multiple times in 24 hours to earn this badge.'} /></p>
              </div>
            </div>
          </div>
        );

      case 'poster':
      default:
        return (
          <div className="recap-spread recap-spread-poster">
            <div className="recap-poster-banner">
              <div className="recap-poster-top">
                <div className={`recap-poster-cover${blurCovers ? ' blurred' : ''}`}>
                  <img
                    src={activeCoverUrl || '/assets/logo.png'}
                    alt="Baladio"
                    onError={(e) => { e.currentTarget.src = '/assets/logo.png'; }}
                  />
                </div>
                <div className="recap-poster-meta">
                  <span className="recap-kicker">{recap.yearLabel} SOUND IDENTITY</span>
                  <h3><EmojiText text={recap.soundStatus.title} /></h3>
                  <p className="recap-poster-mins">{recap.totals.totalMinutes.toLocaleString()} minutes</p>
                  <span className="recap-poster-sub">
                    {recap.totals.totalPlays} plays · {recap.listeningAge?.age ? `Age ${recap.listeningAge.age} · ` : ''}{recap.dopamine.longestStreak.days}d streak · {recap.recordedMonths.length} active months
                  </span>
                </div>
              </div>

              <div className="recap-glass-box recap-poster-place">
                <span className="recap-mini-kicker">LISTENING PLACE</span>
                <strong><EmojiText text={recap.listeningPlace.name} /></strong>
                <span className="recap-poster-url">rxdwan.github.io/baladio-product-page</span>
              </div>
            </div>

            <div className="recap-poster-cols">
              <div className="recap-glass-box">
                <span className="recap-mini-kicker">TOP ARTISTS</span>
                {recap.topArtists.length ? recap.topArtists.slice(0, 5).map((a) => (
                  <div key={a.rank} className="recap-poster-li">{a.rank}. <EmojiText text={a.artist} /> ({a.share}%)</div>
                )) : <div className="recap-poster-li">—</div>}
              </div>
              <div className="recap-glass-box">
                <span className="recap-mini-kicker">TOP TRACKS</span>
                {recap.topTracks.length ? recap.topTracks.slice(0, 5).map((t) => (
                  <div key={t.rank} className="recap-poster-li">{t.rank}. <EmojiText text={t.title} /> — {t.plays} plays</div>
                )) : <div className="recap-poster-li">—</div>}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={closeRecap}
      id="recap-overlay"
      backdropClassName="recap-overlay"
      contentClassName="recap-dialog-shell wide"
      title={`Baladio ${recap.yearLabel} Year Recap`}
    >
      <div className="recap-workspace wide">
        {/* Top Controls Toolbar */}
        <div className="recap-controls-bar wide" style={{ justifyContent: 'flex-end' }}>
          <div className="recap-controls-group" style={{ position: 'relative' }}>
            <button
              type="button"
              className={`recap-pill-btn${privacyMenuOpen || hideArtists || hideTitles || blurCovers || redactedInput ? ' active' : ''}`}
              onClick={() => setPrivacyMenuOpen((v) => !v)}
            >
              Privacy Filter
            </button>
            <button
              type="button"
              className="recap-pill-btn"
              onClick={() => goToSlide(0)}
            >
              Restart
            </button>
            <button
              type="button"
              className="recap-pill-btn close"
              onClick={closeRecap}
            >
              Close
            </button>

            {privacyMenuOpen && (
              <div className="recap-privacy-popover glass-panel">
                <h4>Privacy Redaction</h4>
                <label className="recap-check-row">
                  <input type="checkbox" checked={hideArtists} onChange={(e) => setHideArtists(e.target.checked)} />
                  <span>Hide artist names</span>
                </label>
                <label className="recap-check-row">
                  <input type="checkbox" checked={hideTitles} onChange={(e) => setHideTitles(e.target.checked)} />
                  <span>Hide track &amp; album titles</span>
                </label>
                <label className="recap-check-row">
                  <input type="checkbox" checked={blurCovers} onChange={(e) => setBlurCovers(e.target.checked)} />
                  <span>Blur album artwork</span>
                </label>
                <label className="recap-term-label">
                  <span>Mask specific words (comma-separated)</span>
                  <input
                    type="text"
                    className="glass-input"
                    placeholder="e.g. artist, track"
                    value={redactedInput}
                    onChange={(e) => setRedactedInput(e.target.value)}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Horizontal 16:9 Widescreen Editorial Stage */}
        <div className="recap-stage-row wide">
          <button
            type="button"
            className="recap-nav-arrow"
            aria-label="Previous chapter"
            disabled={safeSlideIdx === 0}
            onClick={() => goToSlide(safeSlideIdx - 1)}
          >
            <ChevronLeft size={20} strokeWidth={2.4} />
          </button>

          <div className="recap-deck-card wide">
            {activeCoverUrl && !blurCovers && (
              <div
                className="recap-deck-bg-cover"
                style={{ backgroundImage: `url(${activeCoverUrl})` }}
                aria-hidden="true"
              />
            )}
            <div className="recap-deck-scrim" aria-hidden="true" />

            {/* Editorial Header */}
            <div className="recap-card-header">
              <div className="recap-card-brand">
                <img src="/assets/logo.png" alt="" />
                <span>BALADIO</span>
              </div>
              <span className="recap-card-year">
                {recap.yearLabel} YEAR RECAP · {safeSlideIdx + 1} / {slides.length}
              </span>
            </div>

            {/* Editorial Cross-Fade / Zoom-Fade Stage */}
            <div className="recap-slide-viewport">
              {loading ? (
                <div className="recap-spread recap-spread-centered">
                  <p className="recap-lead">Aggregating your local archive…</p>
                </div>
              ) : (
                <AnimatePresence mode="wait" custom={navDir}>
                  <motion.div
                    key={`${currentSlide?.id || safeSlideIdx}-${mode}-${useSampleData}`}
                    custom={navDir}
                    variants={EDITORIAL_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                    className="recap-slide-anim"
                  >
                    {renderSlide()}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            <div className="recap-card-footer">
              <span>Zero-Server Local Recap</span>
              <span><EmojiText text={currentSlide?.title} /></span>
            </div>
          </div>

          <button
            type="button"
            className="recap-nav-arrow"
            aria-label="Next chapter"
            disabled={safeSlideIdx === slides.length - 1}
            onClick={() => goToSlide(safeSlideIdx + 1)}
          >
            <ChevronRight size={20} strokeWidth={2.4} />
          </button>
        </div>

        {/* Interactive Chapter Navigation Dock */}
        <LayoutGroup id="recap-chapter-dock">
          <div className="recap-chapter-dock" role="tablist" aria-label="Recap Chapters">
            {slides.map((s, idx) => {
              const active = idx === safeSlideIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  title={s.title}
                  className={`recap-chapter-pill${active ? ' active' : ''}`}
                  onClick={() => goToSlide(idx)}
                >
                  {active && (
                    <motion.span
                      layoutId="recap-chapter-active-bg"
                      className="recap-chapter-pill-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Export Footer Actions */}
        <div className="recap-export-bar">
          <button
            type="button"
            className="btn-glass btn-small"
            disabled={exporting || loading}
            onClick={handleExportCurrent}
          >
            Export Card (1920×1080 PNG)
          </button>
          <button
            type="button"
            className="btn-glass btn-small"
            disabled={exporting || loading}
            onClick={handleExportAll}
          >
            Export All Cards (.zip)
          </button>
          <button
            type="button"
            className="btn-primary btn-small"
            disabled={loading}
            onClick={handleCopySummary}
          >
            Copy Discord Summary
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
