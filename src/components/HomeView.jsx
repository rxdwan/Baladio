// src/components/HomeView.jsx
// Home view: Flagship Framer Motion Hero Banner (interactive cursor spotlight, drifting gradient blobs,
// rising musical glyphs), spring analytics cards, empty state, and Recently Played strip.
import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Disc,
  Disc3,
  Flame,
  Folder,
  Globe,
  Mic,
  Moon,
  Music,
  Play,
  Sun,
  Sunset,
} from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { loadAnalyticsCache, playSongFromList, showToast } from '../engine/playback.js';
import { isHeroRecapWindow } from '../recap/recapEngine.js';
import { toTitleCase } from '../utils/format.js';
import EmojiText from './AppleEmoji.jsx';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 5) return { text: 'Late night session', Icon: Moon };
  if (h < 12) return { text: 'Good morning', Icon: Sun };
  if (h < 17) return { text: 'Good afternoon', Icon: Music };
  if (h < 21) return { text: 'Good evening', Icon: Sunset };
  return { text: 'Good night', Icon: Moon };
}

const FLOATIES = [
  { char: '\u266A', left: '7%', size: '1.35rem', dur: 11.5, delay: 0.0, drift: 14, rot: 28 },
  { char: '\u2726', left: '16%', size: '0.95rem', dur: 14.0, delay: -4.2, drift: -12, rot: -32 },
  { char: '\u266B', left: '27%', size: '1.15rem', dur: 10.5, delay: -2.6, drift: 16, rot: 22 },
  { char: '\u2726', left: '39%', size: '0.85rem', dur: 13.0, delay: -7.1, drift: -10, rot: 40 },
  { char: '\u266C', left: '51%', size: '1.30rem', dur: 12.0, delay: -1.3, drift: 14, rot: -26 },
  { char: '\u2669', left: '63%', size: '1.05rem', dur: 15.0, delay: -8.5, drift: -15, rot: 34 },
  { char: '\u2726', left: '74%', size: '0.90rem', dur: 11.0, delay: -5.4, drift: 12, rot: -24 },
  { char: '\u266A', left: '84%', size: '1.20rem', dur: 13.5, delay: -3.2, drift: -14, rot: 30 },
  { char: '\u266B', left: '92%', size: '1.00rem', dur: 12.5, delay: -9.8, drift: 10, rot: -20 },
];

export default function HomeView() {
  const allSongs = useLibraryStore((s) => s.allSongs);
  const playlists = useLibraryStore((s) => s.playlists);
  const historyCache = useLibraryStore((s) => s.historyCache);
  const analyticsCache = useLibraryStore((s) => s.analyticsCache);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);

  useEffect(() => {
    if (allSongs.length > 0 && analyticsCache === null) {
      loadAnalyticsCache();
    }
  }, [allSongs.length, analyticsCache]);

  const greeting = getGreeting();

  const recentSongs = useMemo(() => {
    const seen = new Set();
    const list = Array.isArray(historyCache) ? historyCache : [];
    const byId = new Map(allSongs.map((s) => [s.id, s]));
    const out = [];
    for (const h of list) {
      if (seen.has(h.id)) continue;
      seen.add(h.id);
      const match = byId.get(h.id);
      if (match) out.push(match);
      if (out.length >= 12) break;
    }
    return out;
  }, [historyCache, allSongs]);

  const stats = useMemo(() => {
    const s = analyticsCache || {};
    const none = !s.totalPlays || s.totalPlays === 0;
    const topSong = s.topSongId ? allSongs.find((song) => song.id === s.topSongId) : null;
    const topPl = s.topPlaylistId ? playlists.find((p) => p.id === s.topPlaylistId) : null;

    return [
      {
        accent: 'pink',
        color: '#f97316',
        label: 'Top Song',
        value: none ? '-' : toTitleCase(topSong?.title || '-'),
        sub: none ? 'Play some songs first' : `${s.topSongPlays} play${s.topSongPlays !== 1 ? 's' : ''}`,
        icon: <Flame size={20} strokeWidth={2} />,
      },
      {
        accent: 'purple',
        color: '#a78bfa',
        label: 'Top Artist',
        value: none ? '-' : toTitleCase(s.topArtist || '-'),
        sub: none ? 'No history yet' : `${s.topArtistPlays} play${s.topArtistPlays !== 1 ? 's' : ''}`,
        icon: <Mic size={20} strokeWidth={2} />,
      },
      {
        accent: 'blue',
        color: '#60a5fa',
        label: 'Hottest Playlist',
        value: none ? '-' : toTitleCase(topPl?.name || 'None yet'),
        sub: none ? 'Add songs to playlists' : topPl ? 'Most played playlist' : 'Play songs in a playlist',
        icon: <Disc size={20} strokeWidth={2} />,
      },
      {
        accent: 'pink',
        color: '#34d399',
        label: 'Played Today',
        value: `${s.todayCount ?? 0}`,
        sub: (s.todayCount ?? 0) === 0 ? 'Nothing yet today' : `song${s.todayCount !== 1 ? 's' : ''} so far`,
        icon: <Music size={20} strokeWidth={2} />,
      },
      {
        accent: 'purple',
        color: '#4ade80',
        label: 'Artists Explored',
        value: `${s.uniqueArtists ?? 0}`,
        sub: 'unique artists played',
        icon: <Globe size={20} strokeWidth={2} />,
      },
      {
        accent: 'blue',
        color: '#fbbf24',
        label: 'Day Streak',
        value: `${s.streak ?? 0}`,
        sub: (() => {
          const sd = s.streakData;
          if (!sd) return (s.streak ?? 0) === 0 ? 'No streak yet' : (s.streak ?? 0) === 1 ? 'day in a row' : 'days in a row';
          if (sd.status === 'blazing' || sd.status === 'sparked') return 'Flame lit today';
          if (sd.status === 'frozen_at_risk') return 'Freeze saved yesterday';
          if (sd.status === 'at_risk') return 'Play 1 track today';
          return 'Start a streak today';
        })(),
        valueColor: '#fbbf24',
        icon: <Flame size={20} strokeWidth={2} fill={(s.streak ?? 0) > 0 && s.streakData?.status !== 'at_risk' ? 'currentColor' : 'none'} />,
      },
    ];
  }, [analyticsCache, allSongs, playlists]);

  const handleRecentClick = (song) => {
    const artistSongs = song.artist && song.artist.trim()
      ? allSongs.filter((s) => s.artist && s.artist.toLowerCase() === song.artist.toLowerCase())
      : [];
    if (artistSongs.length > 1) {
      const idx = artistSongs.findIndex((s) => s.id === song.id || s.filename === song.filename);
      playSongFromList(artistSongs, idx >= 0 ? idx : 0, `Artist: ${toTitleCase(song.artist)}`);
    } else {
      const idx = allSongs.findIndex((s) => s.id === song.id || s.filename === song.filename);
      playSongFromList(allSongs, idx >= 0 ? idx : 0, 'Library');
    }
  };

  return (
    <div id="view-home" className="view active">
      <motion.div
        className="home-hero"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Ambient Aurora Blobs (purely independent gentle drift, no mouse tracking) */}
        <motion.div
          className="hero-blob hero-blob-1"
          style={{ animation: 'none' }}
          animate={{ x: [0, 34, -22, 0], y: [0, -24, 16, 0], scale: [1, 1.09, 0.95, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />

        <motion.div
          className="hero-blob hero-blob-2"
          style={{ animation: 'none' }}
          animate={{ x: [0, -26, 18, 0], y: [0, 20, -14, 0], scale: [1, 0.96, 1.07, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />

        <motion.div
          className="hero-blob hero-blob-3"
          style={{ animation: 'none' }}
          animate={{ x: [0, -18, 26, 0], y: [0, -26, 12, 0], scale: [1, 1.06, 0.96, 1] }}
          transition={{ duration: 21, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Continuous Rising Musical Glyphs (Framer Motion) */}
        <div className="hero-floaties" aria-hidden="true" style={{ overflow: 'hidden' }}>
          {FLOATIES.map((f, idx) => (
            <motion.span
              key={idx}
              className="floaty hero"
              style={{
                left: f.left,
                bottom: '-24px',
                fontSize: f.size,
                animation: 'none',
                opacity: 0,
              }}
              animate={{
                y: [0, -230],
                x: [0, f.drift, -f.drift * 0.55, f.drift * 0.3],
                rotate: [0, f.rot * 0.5, f.rot],
                opacity: [0, 0.22, 0.19, 0],
              }}
              transition={{
                duration: f.dur,
                delay: f.delay,
                repeat: Infinity,
                ease: 'linear',
                times: [0, 0.14, 0.8, 1],
              }}
            >
              {f.char}
            </motion.span>
          ))}
        </div>

        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="hero-eyebrow" id="hero-greeting" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <greeting.Icon size={14} strokeWidth={2.2} />
            {greeting.text}
          </p>
          <h1 className="hero-title">
            What are we vibing to<span className="hero-title-accent"> today?</span>
          </h1>
          {(() => {
            const now = new Date();
            if (!isHeroRecapWindow(now)) return null;
            const recapYear = now.getFullYear();
            return (
              <button
                type="button"
                id="btn-open-year-recap"
                className="recap-hero-cta"
                onClick={() => useUIStore.getState().openRecap(recapYear)}
              >
                <Disc3 size={15} strokeWidth={2.2} />
                {recapYear} Year Recap
              </button>
            );
          })()}
        </motion.div>
      </motion.div>

      <div className="home-stats-row" id="home-stats-row">
        {allSongs.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '60px 20px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            background: 'rgba(0,0,0,0.2)',
            borderRadius: 16,
            border: '1px dashed rgba(255,255,255,0.1)',
            marginTop: 20,
          }}>
            <Music size={48} strokeWidth={1.5} style={{ marginBottom: 16, opacity: 0.5 }} />
            <h3 style={{ color: 'var(--text-primary)', marginBottom: 8, fontWeight: 600, fontSize: '1.1rem' }}>
              Your library is empty
            </h3>
            <p style={{ maxWidth: 440, lineHeight: 1.5, fontSize: '0.9rem', marginBottom: 18 }}>
              Download music via the <strong>Discover</strong> page, or drop your audio files into your songs folder.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn-glass"
                id="btn-empty-open-folder"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 999, cursor: 'pointer', fontSize: '0.88rem' }}
                onClick={() => {
                  if (window.electronAPI?.openSongsFolder) window.electronAPI.openSongsFolder();
                  else showToast('Place audio files in your Baladio music folder and refresh', 'FromBottom', 'accent');
                }}
              >
                <Folder size={15} strokeWidth={2} />
                Open Songs Folder
              </button>
              <button
                type="button"
                className="btn-primary"
                id="btn-empty-discovery"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 999, cursor: 'pointer', fontSize: '0.88rem' }}
                onClick={() => useLibraryStore.getState().setActiveView('discover')}
              >
                <Compass size={15} strokeWidth={2} />
                Discover Music
              </button>
            </div>
          </div>
        ) : (
          stats.map((c, idx) => (
            <motion.div
              key={c.label}
              className={`home-stat-card home-stat-${c.accent}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="stat-icon" style={{ color: c.color }}>{c.icon}</span>
              <span className="stat-label">{c.label}</span>
              <span className="stat-value" style={c.valueColor ? { color: c.valueColor } : undefined}>
                <EmojiText text={c.value} />
              </span>
              <span className="stat-sub">{c.sub}</span>
            </motion.div>
          ))
        )}
      </div>

      {allSongs.length > 0 && recentSongs.length > 0 && (
        <section className="home-section" id="home-recent-section">
          <h3 className="home-section-title">Recently Played</h3>
          <div className="home-recent-row" id="home-recent-row">
            {recentSongs.map((song, i) => (
              <motion.div
                key={song.id}
                className="recent-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.24), ease: [0.16, 1, 0.3, 1] }}
                onClick={() => handleRecentClick(song)}
              >
                <div className="recent-card-img">
                  <img
                    src={getCoverUrl(song)}
                    alt=""
                    loading="lazy"
                    onError={(e) => { e.currentTarget.src = '/api/cover/default'; }}
                  />
                  <div className="recent-play-overlay">
                    <Play size={20} fill="currentColor" strokeWidth={0} />
                  </div>
                </div>
                <span className="recent-card-title"><EmojiText text={toTitleCase(song.title)} /></span>
                <span className="recent-card-artist"><EmojiText text={toTitleCase(song.artist)} /></span>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
