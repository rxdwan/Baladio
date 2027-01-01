// src/components/TopBar.jsx
// Main header bar with Back button (playlist view), live search + dropdown, downloads badge, and theme toggle.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ChevronLeft, Download, Layers, ListPlus, Moon, Plus, Search, Settings, Sun } from 'lucide-react';
import { ComicFlameIcon, ComicFreezeIcon } from './ComicIcons.jsx';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { useSettingsStore } from '../stores/useSettingsStore.js';
import { addToQueue, loadAndPlaySong, markNotificationsSeen, showToast } from '../engine/playback.js';
import { toTitleCase, formatTime } from '../utils/format.js';
import { guardedNavigate } from './Sidebar.jsx';
import EmojiText from './AppleEmoji.jsx';

export default function TopBar() {
  const activeView = useLibraryStore((s) => s.activeView);
  const allSongs = useLibraryStore((s) => s.allSongs);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);
  const currentSong = usePlayerStore((s) => s.currentSong);
  const downloadJobs = useUIStore((s) => s.downloadJobs);
  const downloadFlashKey = useUIStore((s) => s.downloadFlashKey);
  const notifUnreadCount = useUIStore((s) => s.notifUnreadCount);
  const analyticsCache = useLibraryStore((s) => s.analyticsCache);
  const theme = useSettingsStore((s) => s.theme);
  const streakData = analyticsCache?.streakData || null;
  const streakCount = streakData?.currentStreak ?? analyticsCache?.streak ?? 0;
  const streakStatus = streakData?.status || (streakCount > 0 ? 'sparked' : 'cold');

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const containerRef = useRef(null);
  const resultsRef = useRef(null);
  const activeTransitionRef = useRef(null);

  const isLight = theme === 'light';

  const commitTheme = (next) => {
    useSettingsStore.getState().setSetting('theme', next);
    try { localStorage.setItem('lofi-theme', next); } catch {}
    document.documentElement.setAttribute('data-theme', next);
    document.body.classList.toggle('light-mode', next === 'light');
    if (window.electronAPI?.sendTheme) {
      window.electronAPI.sendTheme(next === 'light');
    }
  };

  // Apply theme class to body and persist to both stores/keys for backward compatibility
  useEffect(() => {
    const saved = (() => {
      try {
        return localStorage.getItem('lofi-theme') || useSettingsStore.getState().theme || 'dark';
      } catch {
        return 'dark';
      }
    })();
    if (saved !== theme) {
      useSettingsStore.getState().setSetting('theme', saved);
    }
    document.documentElement.setAttribute('data-theme', saved);
    document.body.classList.toggle('light-mode', saved === 'light');
    if (window.electronAPI?.sendTheme) {
      window.electronAPI.sendTheme(saved === 'light');
    }
  }, []);

  const toggleTheme = async (e) => {
    const currentIsLight = document.documentElement.getAttribute('data-theme') === 'light';
    const next = currentIsLight ? 'dark' : 'light';

    const btn = e?.currentTarget || document.getElementById('btn-theme-toggle');
    const rect = btn?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
    const y = rect ? rect.top + rect.height / 2 : 36;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (typeof document.startViewTransition !== 'function' || reducedMotion) {
      commitTheme(next);
      return;
    }

    if (activeTransitionRef.current) {
      try { activeTransitionRef.current.skipTransition(); } catch {}
      activeTransitionRef.current = null;
    }

    const root = document.documentElement;
    root.classList.add('theme-transitioning');

    let transition;
    try {
      transition = document.startViewTransition(() => {
        flushSync(() => {
          commitTheme(next);
        });
      });
      activeTransitionRef.current = transition;

      await transition.ready;

      const anim = root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 560,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
          pseudoElement: '::view-transition-new(root)',
        }
      );

      await Promise.all([anim.finished, transition.finished]);
    } catch (err) {
      // Only recover theme state if this transition wasn't superseded by a newer click
      if ((!transition || activeTransitionRef.current === transition) && err?.name !== 'AbortError') {
        commitTheme(next);
      }
    } finally {
      if (!transition || activeTransitionRef.current === transition) {
        root.classList.remove('theme-transitioning');
        activeTransitionRef.current = null;
      }
    }
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allSongs
      .filter((s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q))
      .slice(0, 15);
  }, [query, allSongs]);

  useEffect(() => {
    setSelectedIdx(-1);
  }, [query]);

  // Outside click closes dropdown
  useEffect(() => {
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  // Keep keyboard-selected item scrolled into view
  useEffect(() => {
    if (selectedIdx < 0 || !resultsRef.current) return;
    const item = resultsRef.current.querySelectorAll('.search-result-item')[selectedIdx];
    item?.scrollIntoView({ block: 'nearest' });
  }, [selectedIdx]);

  const selectSong = (song) => {
    loadAndPlaySong(song);
    setOpen(false);
    setSelectedIdx(-1);
  };

  const handleKeyDown = (e) => {
    if (!open || matches.length === 0) {
      if (e.key === 'Escape') {
        setOpen(false);
        e.target.blur();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1 < matches.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 >= 0 ? prev - 1 : matches.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = matches[selectedIdx >= 0 ? selectedIdx : 0];
      if (target) selectSong(target);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setSelectedIdx(-1);
      e.target.blur();
    }
  };

  const activeJobs = downloadJobs.filter(
    (j) => j.status === 'active' || j.status === 'queued' || j.status === 'encoding'
  ).length;

  return (
    <header className="top-bar">
      <div className="mobile-top-brand">
        <img src="/assets/logo.png" alt="Baladio" className="mobile-top-logo" />
        <span className="mobile-top-title">Baladio</span>
      </div>

      <button
        id="btn-back-home"
        className={`btn-glass btn-back-topbar${activeView === 'playlist' ? '' : ' hidden'}`}
        onClick={() => guardedNavigate(() => useLibraryStore.getState().setActiveView('library'))}
      >
        <ChevronLeft size={14} strokeWidth={2.5} />
        Back
      </button>

      <div className="search-container" ref={containerRef}>
        <Search className="search-icon" size={16} strokeWidth={2} />
        <input
          type="text"
          id="search-input"
          className="glass-input search-with-icon"
          placeholder="Search songs or artists..."
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setOpen(val.trim().length > 0);
          }}
          onFocus={() => {
            if (query.trim().length > 0) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />

        <AnimatePresence>
          {open && query.trim().length > 0 && (
            <motion.div
              ref={resultsRef}
              id="search-results"
              className="search-results glass-panel"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14 }}
            >
              {matches.length === 0 ? (
                <div style={{ padding: '12px 16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  No results found
                </div>
              ) : (
                matches.map((song, idx) => {
                  const isPlayingSong = currentSong?.id === song.id;
                  const isSelected = idx === selectedIdx;
                  return (
                    <div
                      key={song.id}
                      className={`search-result-item${isPlayingSong ? ' playing' : ''}${isSelected ? ' selected' : ''}`}
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={() => selectSong(song)}
                    >
                      <img src={getCoverUrl(song)} alt="" />
                      <div className="search-result-info">
                        <span className="search-result-title"><EmojiText text={toTitleCase(song.title)} /></span>
                        <span className="search-result-artist"><EmojiText text={toTitleCase(song.artist)} /></span>
                      </div>
                      <span className="search-song-duration">{formatTime(song.duration)}</span>
                      <div className="search-result-actions">
                        <button
                          type="button"
                          className="search-queue-btn"
                          title="Add to Queue"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToQueue(song);
                            showToast(`Added "${toTitleCase(song.title)}" to queue`, 'FromBottom', 'accent');
                          }}
                        >
                          <ListPlus size={14} strokeWidth={2.2} />
                        </button>
                        <button
                          type="button"
                          className="search-settings-btn"
                          title="Song Settings"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpen(false);
                            guardedNavigate(() => {
                              useLibraryStore.getState().setEditingSong(song, useLibraryStore.getState().activeView);
                              useLibraryStore.getState().setActiveView('settings');
                            });
                          }}
                        >
                          <Settings size={14} strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          className="search-add-btn"
                          title="Add to Playlist"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpen(false);
                            useUIStore.getState().openAddToPlaylistModal(song);
                          }}
                        >
                          <Plus size={14} strokeWidth={2.2} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="top-bar-actions">
        <button
          id="btn-mobile-manage"
          className="theme-toggle-btn mobile-only-action"
          title="Manage Lyrics & Cover Art"
          aria-label="Manage"
          onClick={() => useUIStore.getState().openManage('lyrics')}
        >
          <Layers size={18} strokeWidth={2} />
        </button>

        <button
          id="btn-mobile-notifications"
          className="theme-toggle-btn mobile-only-action notif-btn"
          title="Notifications"
          aria-label="Notifications"
          style={{ position: 'relative' }}
          onClick={() => guardedNavigate(() => {
            useLibraryStore.getState().setActiveView('notifications');
            markNotificationsSeen();
          })}
        >
          <Bell size={18} strokeWidth={2} />
          <span
            className={`notif-dot${notifUnreadCount > 0 ? '' : ' hidden'}`}
            id="mobile-notif-dot"
            style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, background: '#ef4444', borderRadius: '50%', border: '2px solid var(--bg-primary)' }}
          />
        </button>

        <motion.button
          type="button"
          id="btn-streak-hub"
          className={`streak-topbar-pill is-${streakStatus}`}
          title={
            streakData?.status === 'at_risk'
              ? `${streakCount}-day streak waiting today — click for details`
              : streakData?.status === 'frozen_at_risk'
                ? 'Saved by Streak Freeze yesterday — play a track today!'
                : `${streakCount}-day listening streak — open Streak Hub`
          }
          whileTap={{ scale: 0.94 }}
          onClick={() => useUIStore.getState().openStreakModal()}
        >
          {streakStatus === 'frozen_at_risk' ? (
            <ComicFreezeIcon size={20} />
          ) : (
            <ComicFlameIcon
              size={20}
              muted={streakStatus === 'cold' || streakCount === 0}
            />
          )}
          <span className="streak-topbar-num">{streakCount}</span>
          {streakStatus === 'at_risk' && <span className="streak-risk-dot" aria-hidden="true" />}
        </motion.button>

        <motion.button
          key={downloadFlashKey}
          id="btn-downloads"
          className="theme-toggle-btn downloads-btn"
          title="Downloads & Exports"
          initial={downloadFlashKey > 0 ? { scale: 1 } : false}
          animate={downloadFlashKey > 0 ? { scale: [1, 1.14, 0.96, 1] } : undefined}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => useUIStore.getState().openDownloadsModal()}
        >
          <Download size={18} strokeWidth={2} />
          <span id="downloads-badge" className={`downloads-badge${activeJobs > 0 ? '' : ' hidden'}`}>
            {activeJobs}
          </span>
          {activeJobs > 0 && (
            <motion.span
              id="downloads-indicator-dot"
              className="downloads-indicator-dot"
              style={{ animation: 'none' }}
              animate={{ scale: [0.9, 1.3, 0.9], opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </motion.button>

        <motion.button
          id="btn-theme-toggle"
          className="theme-toggle-btn"
          title="Switch theme"
          whileTap={{ scale: 0.9 }}
          onClick={toggleTheme}
        >
          <span id="theme-icon-sun" style={{ display: isLight ? 'inline-flex' : 'none' }}>
            <Sun size={18} strokeWidth={2} />
          </span>
          <span id="theme-icon-moon" style={{ display: isLight ? 'none' : 'inline-flex' }}>
            <Moon size={18} strokeWidth={2} />
          </span>
        </motion.button>

        <button
          id="btn-mobile-settings"
          className="theme-toggle-btn mobile-only-action"
          title="Settings"
          aria-label="Settings"
          onClick={() => guardedNavigate(() => useLibraryStore.getState().setActiveView('appSettings'))}
        >
          <Settings size={18} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
