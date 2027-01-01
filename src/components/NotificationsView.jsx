// src/components/NotificationsView.jsx
// Standardized OS-grade Notification Centre with category filter tabs, relative timestamps,
// actionable lyrics CTAs, single-item dismiss, and Canvas "turn to dust" Clear All animation.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  Music,
  SearchX,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { EmojiText } from './AppleEmoji.jsx';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { fetchNotifications } from '../engine/playback.js';

function formatRelativeTime(ms) {
  const ts = Number(ms);
  if (!ts || Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString();
}

function getNotifPresentation(n) {
  switch (n.type) {
    case 'lyrics_fuzzy_match':
      return {
        category: 'Lyrics Match',
        tone: 'accent',
        Icon: Sparkles,
        actionLabel: 'Review Matches',
        isActionable: true,
      };
    case 'lyrics_not_found':
      return {
        category: 'Lyrics Alert',
        tone: 'warn',
        Icon: SearchX,
        actionLabel: 'Find Manually',
        isActionable: true,
      };
    default:
      return {
        category: 'System',
        tone: 'neutral',
        Icon: Bell,
        actionLabel: null,
        isActionable: false,
      };
  }
}

export default function NotificationsView() {
  const notifications = useUIStore((s) => s.notifications);
  const previousView = useLibraryStore((s) => s.previousView);
  const setActiveView = useLibraryStore((s) => s.setActiveView);

  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'lyrics' | 'system'
  const [isTurningToDust, setIsTurningToDust] = useState(false);
  const listWrapRef = useRef(null);
  const dustCanvasRef = useRef(null);
  const dustRafRef = useRef(null);
  const clearTimerRef = useRef(null);

  useEffect(() => () => {
    if (dustRafRef.current) cancelAnimationFrame(dustRafRef.current);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
  }, []);

  const filteredNotifications = useMemo(() => {
    if (filterTab === 'lyrics') {
      return notifications.filter((n) => n.type === 'lyrics_fuzzy_match' || n.type === 'lyrics_not_found');
    }
    if (filterTab === 'system') {
      return notifications.filter((n) => n.type !== 'lyrics_fuzzy_match' && n.type !== 'lyrics_not_found');
    }
    return notifications;
  }, [notifications, filterTab]);

  const lyricsCount = useMemo(
    () => notifications.filter((n) => n.type === 'lyrics_fuzzy_match' || n.type === 'lyrics_not_found').length,
    [notifications]
  );
  const systemCount = notifications.length - lyricsCount;

  const spawnDustParticles = (cards) => {
    const wrap = listWrapRef.current;
    const canvas = dustCanvasRef.current;
    if (!wrap || !canvas || !cards.length) return;

    const wrapRect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const padX = 30;
    const padY = 50;
    const width = Math.max(1, wrapRect.width + padX * 2);
    const height = Math.max(1, wrapRect.height + padY * 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const accent = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-purple')
      .trim() || '#c084fc';
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const palette = isLight
      ? [accent, 'rgba(139, 92, 246, 0.9)', 'rgba(100, 116, 139, 0.8)', 'rgba(30, 41, 59, 0.7)']
      : [accent, '#e879f9', '#f1f5f9', 'rgba(203, 213, 225, 0.85)'];

    const particles = [];
    const now = performance.now();

    cards.forEach((card, cardIdx) => {
      const r = card.getBoundingClientRect();
      const relX = r.left - wrapRect.left + padX;
      const relY = r.top - wrapRect.top + padY;
      const cardDelay = cardIdx * 70;
      const sweepMs = 460;
      const count = 340;
      for (let i = 0; i < count; i++) {
        const fracX = Math.random();
        const px = relX + fracX * r.width;
        const py = relY + Math.random() * r.height;
        const startAt = now + cardDelay + fracX * sweepMs;
        particles.push({
          x: px,
          y: py,
          vx: 1.0 + Math.random() * 2.4,
          vy: -(0.7 + Math.random() * 2.3),
          size: 0.9 + Math.random() * 2.5,
          color: palette[Math.floor(Math.random() * palette.length)],
          startAt,
          life: 520 + Math.random() * 380,
          wobbleSeed: Math.random() * Math.PI * 2,
        });
      }
    });

    const tick = (ts) => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const p of particles) {
        if (ts < p.startAt) {
          alive++;
          continue;
        }
        const age = ts - p.startAt;
        if (age >= p.life) continue;
        alive++;
        const t = age / p.life;
        p.x += p.vx + Math.sin(age * 0.018 + p.wobbleSeed) * 0.7;
        p.y += p.vy - t * 0.45;
        const alpha = t < 0.12 ? t / 0.12 : Math.pow(1 - (t - 0.12) / 0.88, 1.3);
        ctx.globalAlpha = Math.max(0, alpha * 0.95);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (alive > 0) {
        dustRafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        dustRafRef.current = null;
      }
    };

    if (dustRafRef.current) cancelAnimationFrame(dustRafRef.current);
    dustRafRef.current = requestAnimationFrame(tick);
  };

  const handleClearAll = async () => {
    if (isTurningToDust || filteredNotifications.length === 0) return;

    const cards = Array.from(listWrapRef.current?.querySelectorAll('.notif-card') || []);
    setIsTurningToDust(true);
    spawnDustParticles(cards);

    const totalMs = Math.min(1300, 640 + cards.length * 70);
    clearTimerRef.current = setTimeout(async () => {
      try {
        if (filterTab === 'all') {
          await fetch('/api/notifications', { method: 'DELETE' });
          useUIStore.getState().setNotifications([]);
          useUIStore.getState().setNotifUnreadCount(0);
        } else {
          await Promise.all(
            filteredNotifications
              .filter((n) => n.id != null)
              .map((n) => fetch(`/api/notifications/${n.id}`, { method: 'DELETE' }))
          );
          const removedIds = new Set(filteredNotifications.map((n) => n.id));
          const remaining = useUIStore.getState().notifications.filter((n) => !removedIds.has(n.id));
          useUIStore.getState().setNotifications(remaining);
          useUIStore.getState().setNotifUnreadCount(remaining.filter((n) => !n.seen).length);
        }
      } catch {
        await fetchNotifications(false);
      } finally {
        setIsTurningToDust(false);
      }
    }, totalMs);
  };

  const handleDismissOne = async (e, n) => {
    e.stopPropagation();
    if (isTurningToDust || n.id == null) return;
    const ui = useUIStore.getState();
    const prev = ui.notifications;
    const next = prev.filter((item) => item.id !== n.id);
    ui.setNotifications(next);
    ui.setNotifUnreadCount(next.filter((item) => !item.seen).length);
    try {
      await fetch(`/api/notifications/${n.id}`, { method: 'DELETE' });
    } catch {
      fetchNotifications(false);
    }
  };

  const handleItemClick = (n) => {
    if (isTurningToDust) return;
    if (n.type === 'lyrics_fuzzy_match' && n.payload) {
      try {
        const payload = typeof n.payload === 'string' ? JSON.parse(n.payload) : n.payload;
        useUIStore.getState().openFuzzyModal({
          originalTitle: payload.originalTitle,
          songId: payload.songId,
          notificationId: n.id,
          candidates: payload.candidates || [],
        });
      } catch (e) {
        console.error('Invalid notification payload:', e);
      }
      return;
    }
    if (n.type === 'lyrics_not_found') {
      useUIStore.getState().openManage('lyrics');
    }
  };

  return (
    <div id="view-notifications" className="view active">
      <div className="notif-shell">
        {/* Header Bar */}
        <div className="notif-header">
          <div className="notif-header-left">
            <button
              id="btn-notif-back"
              className="btn-glass btn-small"
              onClick={() => setActiveView(previousView && previousView !== 'notifications' ? previousView : 'home')}
            >
              <ChevronLeft size={14} strokeWidth={2.2} />
              Back
            </button>
          </div>

          <div className="notif-header-center">
            <h2>Notifications</h2>
            {notifications.length > 0 && (
              <span className="notif-count-pill">{notifications.length}</span>
            )}
          </div>

          <div className="notif-header-right">
            <motion.button
              id="btn-clear-notifs"
              className="btn-glass btn-small"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={isTurningToDust || filteredNotifications.length === 0}
              onClick={handleClearAll}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Trash2 size={13} strokeWidth={2.1} />
              Clear{filterTab === 'all' ? ' All' : ''}
            </motion.button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <LayoutGroup id="notif-filter-tabs">
          <div className="notif-tabs-bar" role="tablist" aria-label="Notification categories">
            {[
              { id: 'all', label: 'All', count: notifications.length },
              { id: 'lyrics', label: 'Lyrics', count: lyricsCount, Icon: Music },
              { id: 'system', label: 'System', count: systemCount, Icon: Bell },
            ].map((t) => {
              const active = filterTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`notif-tab-btn${active ? ' active' : ''}`}
                  onClick={() => setFilterTab(t.id)}
                >
                  {active && (
                    <motion.span
                      layoutId="notif-tab-active-bg"
                      className="notif-tab-active-bg"
                      transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                    />
                  )}
                  <span className="notif-tab-label">
                    {t.label}
                    {t.count > 0 && <span className="notif-tab-count">{t.count}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Inbox Feed */}
        <div id="notif-list" ref={listWrapRef} className="notif-inbox-list">
          <canvas
            ref={dustCanvasRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -50,
              left: -30,
              pointerEvents: 'none',
              zIndex: 10,
            }}
          />

          {filteredNotifications.length === 0 && !isTurningToDust ? (
            <motion.div
              className="notif-empty-state"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
            >
              <div className="notif-empty-icon">
                <BellOff size={26} strokeWidth={1.8} />
              </div>
              <h3>You&apos;re all caught up</h3>
              <p>
                {filterTab === 'all'
                  ? 'Lyrics match prompts and playback alerts will arrive right here.'
                  : `No ${filterTab} notifications at the moment.`}
              </p>
            </motion.div>
          ) : (
            <AnimatePresence initial={false}>
              {filteredNotifications.map((n, idx) => {
                const meta = getNotifPresentation(n);
                const TypeIcon = meta.Icon;
                const relTime = formatRelativeTime(n.created_at);
                const exactTime = n.created_at ? new Date(n.created_at).toLocaleString() : '';

                return (
                  <motion.div
                    key={n.id || `${n.created_at}-${n.title}`}
                    layout
                    initial={{ opacity: 0, y: 10, scale: 0.985, clipPath: 'inset(0% 0% 0% 0%)', filter: 'blur(0px)' }}
                    animate={
                      isTurningToDust
                        ? {
                            opacity: 0,
                            x: 16,
                            y: -4,
                            filter: 'blur(4px)',
                            clipPath: 'inset(0% 0% 0% 100%)',
                          }
                        : {
                            opacity: 1,
                            x: 0,
                            y: 0,
                            scale: 1,
                            filter: 'blur(0px)',
                            clipPath: 'inset(0% 0% 0% 0%)',
                          }
                    }
                    exit={{ opacity: 0, x: 24, height: 0, marginBottom: 0, transition: { duration: 0.18 } }}
                    transition={
                      isTurningToDust
                        ? { duration: 0.48, delay: idx * 0.07, ease: [0.4, 0, 0.2, 1] }
                        : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
                    }
                    className={`notif-card tone-${meta.tone}${meta.isActionable ? ' is-actionable' : ''}`}
                    style={{ pointerEvents: isTurningToDust ? 'none' : undefined }}
                    onClick={() => handleItemClick(n)}
                  >
                    <div className={`notif-card-icon tone-${meta.tone}`}>
                      <TypeIcon size={18} strokeWidth={2.1} />
                    </div>

                    <div className="notif-card-body-wrap">
                      <div className="notif-card-meta-row">
                        <span className={`notif-card-category tone-${meta.tone}`}>{meta.category}</span>
                        <span className="notif-card-dot" aria-hidden="true">·</span>
                        <span className="notif-card-time" title={exactTime}>{relTime}</span>
                      </div>

                      <div className="notif-card-title"><EmojiText text={n.title} /></div>
                      <div className="notif-card-desc"><EmojiText text={n.body} /></div>

                      {meta.actionLabel && (
                        <div className="notif-card-cta-row">
                          <span className="notif-card-cta">
                            {meta.actionLabel}
                            <ChevronRight size={13} strokeWidth={2.4} />
                          </span>
                        </div>
                      )}
                    </div>

                    {n.id != null && (
                      <button
                        type="button"
                        className="notif-dismiss-btn"
                        title="Dismiss notification"
                        aria-label="Dismiss notification"
                        onClick={(e) => handleDismissOne(e, n)}
                      >
                        <X size={14} strokeWidth={2.2} />
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
