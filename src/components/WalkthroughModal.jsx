// src/components/WalkthroughModal.jsx
// First-visit "New to Baladio?" prompt (runs once) + Real Live UI Spotlight Visual Walkthrough.
// Navigates actual views, spotlights real DOM controls with an adaptive scrim, and handles
// 0-song libraries, offline states, narrow viewports, and missing elements gracefully.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Disc3,
  Download,
  Flame,
  FolderOpen,
  Layers,
  Library,
  Search,
  Settings,
  Sliders,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';

const SEEN_KEY = 'baladio-walkthrough-seen';

export function markWalkthroughSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {}
}

export function hasSeenWalkthrough() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return true;
  }
}

const TOUR_STEPS = [
  {
    id: 'sidebar',
    view: 'home',
    Icon: Compass,
    accent: '#a855f7',
    tag: 'Navigation',
    title: 'Find your way around',
    selectors: ['.sidebar nav', '.mobile-top-brand', '.top-bar'],
    pad: 10,
    radius: 16,
    description:
      'Switch between Home, Explore, Discover, Your Library, and Collections from here.',
  },
  {
    id: 'search',
    view: 'home',
    Icon: Search,
    accent: '#c084fc',
    tag: 'Search',
    title: 'Instant track search',
    selectors: ['#search-input', '.top-bar'],
    pad: 8,
    radius: 999,
    description:
      'Search songs and artists across your library anytime.',
  },
  {
    id: 'home',
    view: 'home',
    Icon: Sparkles,
    accent: '#38bdf8',
    tag: 'Home',
    title: 'Your listening overview',
    selectors: ['#home-stats-row', '.home-hero', '#view-home'],
    pad: 10,
    radius: 18,
    description:
      'See your top song, top artist, listening time, and recently played tracks in one place.',
    emptyHint: 'Your library is empty right now — add or download music to see stats here.',
  },
  {
    id: 'streak',
    view: 'home',
    Icon: Flame,
    accent: '#ff8a00',
    tag: 'Streak',
    title: 'Daily listening flame',
    selectors: ['#btn-streak-hub', '.top-bar-actions'],
    pad: 8,
    radius: 999,
    description:
      'Check your daily streak, weekly timeline, and monthly listening calendar.',
  },
  {
    id: 'explore',
    view: 'explore',
    Icon: FolderOpen,
    accent: '#ec4899',
    tag: 'Explore',
    title: 'Your songs on disk',
    selectors: ['#view-explore .section-header-row', '#view-explore'],
    pad: 10,
    radius: 16,
    description:
      'Browse all local tracks, edit metadata and cover art, or queue songs from here.',
    emptyHint: 'Drop audio files into your Songs folder and click Refresh when ready.',
  },
  {
    id: 'discover',
    view: 'discover',
    Icon: Download,
    accent: '#22d3ee',
    tag: 'Discover',
    title: 'Find & download new music',
    selectors: ['.discovery-search-box', '#view-discover'],
    pad: 10,
    radius: 16,
    description:
      'Get taste-based track picks or search for songs to save straight into your library.',
    offlineHint: 'You are offline right now — Discover becomes available once connected.',
  },
  {
    id: 'library',
    view: 'library',
    Icon: Library,
    accent: '#818cf8',
    tag: 'Your Library',
    title: 'Playlists & Collection Decks',
    selectors: ['#btn-new-playlist', '#btn-mobile-new-playlist', '#view-library'],
    pad: 10,
    radius: 16,
    description:
      'Create custom playlists, add tracks, and arrange their order.',
  },
  {
    id: 'collections',
    view: 'recaps',
    Icon: Disc3,
    accent: '#f472b6',
    tag: 'Collections',
    title: 'Recaps, Flames & Extras',
    selectors: ['.collections-tabs', '[data-view="recaps"]', '#view-recaps'],
    pad: 10,
    radius: 999,
    description:
      'Open Year Recaps, view discovered Flame forms, or replay this walkthrough anytime.',
  },
  {
    id: 'playerAndSettings',
    view: 'appSettings',
    Icon: Sliders,
    accent: '#fbbf24',
    tag: 'Player & Settings',
    title: 'Audio FX, Fullscreen & Widgets',
    selectors: ['#player-bar', '#settings-nav', '#view-app-settings'],
    pad: 10,
    radius: 16,
    description:
      'Shape playback with Speed, Reverb, 8D Audio, Stems, and Fullscreen lyrics from the Player Bar, and customize widgets in Settings.',
    emptyHint: 'Load any track to bring up the bottom Player Bar.',
  },
];

function isElementVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 8 && rect.height > 8;
}

function findFirstVisibleTarget(selectors) {
  for (const sel of selectors || []) {
    try {
      const el = document.querySelector(sel);
      if (isElementVisible(el)) return { el, selector: sel };
    } catch {}
  }
  return { el: null, selector: null };
}

function computePopoverRect(targetRect, cardWidth, cardHeight) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 16;

  if (!targetRect) {
    return {
      left: Math.max(margin, (vw - cardWidth) / 2),
      top: Math.max(margin, (vh - cardHeight) / 2),
    };
  }

  const spaceBelow = vh - (targetRect.top + targetRect.height);
  const spaceAbove = targetRect.top;
  const spaceRight = vw - (targetRect.left + targetRect.width);
  const spaceLeft = targetRect.left;

  let top;
  let left;

  if (spaceBelow >= cardHeight + margin * 1.5) {
    top = targetRect.top + targetRect.height + 16;
    left = targetRect.left + targetRect.width / 2 - cardWidth / 2;
  } else if (spaceAbove >= cardHeight + margin * 1.5) {
    top = targetRect.top - cardHeight - 16;
    left = targetRect.left + targetRect.width / 2 - cardWidth / 2;
  } else if (spaceRight >= cardWidth + margin * 1.5) {
    left = targetRect.left + targetRect.width + 16;
    top = targetRect.top + targetRect.height / 2 - cardHeight / 2;
  } else if (spaceLeft >= cardWidth + margin * 1.5) {
    left = targetRect.left - cardWidth - 16;
    top = targetRect.top + targetRect.height / 2 - cardHeight / 2;
  } else {
    left = (vw - cardWidth) / 2;
    top = vh - cardHeight - margin;
  }

  return {
    left: Math.round(Math.max(margin, Math.min(vw - cardWidth - margin, left))),
    top: Math.round(Math.max(margin, Math.min(vh - cardHeight - margin, top))),
  };
}

export default function WalkthroughModal() {
  const promptOpen = useUIStore((s) => s.walkthroughPromptOpen);
  const closePrompt = useUIStore((s) => s.closeWalkthroughPrompt);
  const openWalkthrough = useUIStore((s) => s.openWalkthrough);
  const walkthroughOpen = useUIStore((s) => s.walkthroughOpen);
  const closeWalkthrough = useUIStore((s) => s.closeWalkthrough);
  const appLoading = useUIStore((s) => s.appLoading);

  const allSongsCount = useLibraryStore((s) => s.allSongs.length);
  const hasCurrentSong = usePlayerStore((s) => Boolean(s.currentSong && s.playerVisible));

  const [stepIdx, setStepIdx] = useState(0);
  const [targetBox, setTargetBox] = useState(null);
  const [matchedSel, setMatchedSel] = useState(null);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [cardDims, setCardDims] = useState({ width: 370, height: 240 });

  const cardRef = useRef(null);
  const returnViewRef = useRef('home');
  const activeElRef = useRef(null);

  // Track online status cleanly for offline edge case banner
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Trigger "New to Baladio?" prompt exactly once after initial loading finishes
  useEffect(() => {
    if (appLoading) return undefined;
    if (hasSeenWalkthrough()) return undefined;
    const timer = setTimeout(() => {
      if (!hasSeenWalkthrough()) {
        useUIStore.getState().openWalkthroughPrompt();
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [appLoading]);

  // Reset & isolate overlay state when walkthrough launches
  useEffect(() => {
    if (!walkthroughOpen) return;
    const lib = useLibraryStore.getState();
    const ui = useUIStore.getState();
    returnViewRef.current = lib.activeView || 'home';
    ui.closeDownloadsModal();
    ui.closeStreakModal();
    ui.closeQueueModal();
    ui.closeDiscovery();
    ui.closeRecap();
    ui.setFullscreenOpen(false);
    setStepIdx(0);
  }, [walkthroughOpen]);

  const currentStep = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];

  const measureTarget = useCallback(() => {
    if (!walkthroughOpen || !currentStep) return;
    const { el, selector } = findFirstVisibleTarget(currentStep.selectors);
    activeElRef.current = el;
    setMatchedSel(selector);
    if (!el) {
      setTargetBox(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = currentStep.pad ?? 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.max(4, r.left - pad);
    const top = Math.max(4, r.top - pad);
    const width = Math.min(vw - left - 4, r.width + pad * 2);
    const height = Math.min(vh - top - 4, r.height + pad * 2);
    setTargetBox({
      left,
      top,
      width: Math.max(24, width),
      height: Math.max(24, height),
      radius: currentStep.radius ?? 14,
    });
  }, [walkthroughOpen, currentStep]);

  // Navigate to step's real view and lock spotlight onto its element
  useEffect(() => {
    if (!walkthroughOpen || !currentStep) return undefined;

    const lib = useLibraryStore.getState();
    if (currentStep.view && lib.activeView !== currentStep.view) {
      if (lib.activeView === 'settings' && lib.songSettingsDirty) {
        lib.setSongSettingsDirty(false);
      }
      lib.setActiveView(currentStep.view);
    }

    let cancelled = false;
    let attempts = 0;

    const locate = () => {
      if (cancelled) return;
      const { el } = findFirstVisibleTarget(currentStep.selectors);
      if (el) {
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        } catch {}
        measureTarget();
      } else if (attempts < 12) {
        attempts += 1;
        setTimeout(locate, 60);
      } else {
        setTargetBox(null);
        setMatchedSel(null);
      }
    };

    const initTimer = setTimeout(locate, 140);
    const settleTimer = setTimeout(() => {
      if (!cancelled) measureTarget();
    }, 360);

    const onViewportChange = () => measureTarget();
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);

    return () => {
      cancelled = true;
      clearTimeout(initTimer);
      clearTimeout(settleTimer);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [walkthroughOpen, stepIdx, currentStep, measureTarget]);

  // Track floating card dimensions so clamping stays pixel-accurate
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el || !walkthroughOpen) return undefined;
    const updateSize = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setCardDims({ width: r.width, height: r.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [walkthroughOpen, stepIdx, matchedSel, allSongsCount, isOnline]);

  const finishWalkthrough = useCallback(() => {
    markWalkthroughSeen();
    closeWalkthrough();
    const restore = returnViewRef.current;
    if (restore && restore !== 'settings' && restore !== 'playlist') {
      useLibraryStore.getState().setActiveView(restore);
    } else {
      useLibraryStore.getState().setActiveView('home');
    }
  }, [closeWalkthrough]);

  // Keyboard navigation during spotlight walkthrough
  useEffect(() => {
    if (!walkthroughOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finishWalkthrough();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIdx((i) => (i < TOUR_STEPS.length - 1 ? i + 1 : i));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIdx((i) => (i > 0 ? i - 1 : i));
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [walkthroughOpen, finishWalkthrough]);

  const handleSkipPrompt = () => {
    markWalkthroughSeen();
    closePrompt();
  };

  const handleStartFromPrompt = () => {
    markWalkthroughSeen();
    openWalkthrough();
  };

  const popoverPos = computePopoverRect(targetBox, cardDims.width, cardDims.height);
  const StepIcon = currentStep.Icon || Sparkles;

  const showEmptyNote =
    (currentStep.emptyHint && allSongsCount === 0) ||
    (currentStep.id === 'playerAndSettings' && !hasCurrentSong && matchedSel !== '#player-bar');
  const showOfflineNote = Boolean(currentStep.offlineHint && !isOnline);

  return (
    <>
      {/* 1. First-visit "New to Baladio?" Confirmation */}
      <ModalDialog
        open={promptOpen}
        onClose={handleSkipPrompt}
        id="modal-walkthrough-prompt"
        contentClassName="glass-panel modal wt-prompt-modal"
        title="Welcome to Baladio"
      >
        <div className="wt-prompt-icon">
          <Disc3 size={28} strokeWidth={2} />
        </div>
        <h2>New to Baladio?</h2>
        <p>
          Want a quick visual tour showing where everything is? You can replay it anytime under <strong>Collections → Miscellaneous</strong>.
        </p>
        <div className="wt-prompt-actions">
          <button type="button" className="btn-glass" onClick={handleSkipPrompt}>
            No, skip
          </button>
          <button type="button" className="btn-primary" onClick={handleStartFromPrompt}>
            <Sparkles size={15} strokeWidth={2.2} />
            Yes, show me around
          </button>
        </div>
      </ModalDialog>

      {/* 2. Live UI Spotlight Walkthrough */}
      <AnimatePresence>
        {walkthroughOpen && (
          <motion.div
            id="wt-spotlight-root"
            className="wt-spotlight-root"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* 4-quadrant dim scrim around target OR full dim fallback */}
            {targetBox ? (
              <>
                <div className="wt-scrim-block" style={{ top: 0, left: 0, right: 0, height: targetBox.top }} onClick={finishWalkthrough} />
                <div
                  className="wt-scrim-block"
                  style={{ top: targetBox.top + targetBox.height, left: 0, right: 0, bottom: 0 }}
                  onClick={finishWalkthrough}
                />
                <div
                  className="wt-scrim-block"
                  style={{ top: targetBox.top, left: 0, width: targetBox.left, height: targetBox.height }}
                  onClick={finishWalkthrough}
                />
                <div
                  className="wt-scrim-block"
                  style={{
                    top: targetBox.top,
                    left: targetBox.left + targetBox.width,
                    right: 0,
                    height: targetBox.height,
                  }}
                  onClick={finishWalkthrough}
                />
                <motion.div
                  className="wt-spotlight-ring"
                  animate={{
                    left: targetBox.left,
                    top: targetBox.top,
                    width: targetBox.width,
                    height: targetBox.height,
                    borderRadius: targetBox.radius,
                    borderColor: currentStep.accent,
                    boxShadow: `0 0 0 2px ${currentStep.accent}33, 0 0 28px ${currentStep.accent}55`,
                  }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                />
              </>
            ) : (
              <div className="wt-scrim-block" style={{ inset: 0 }} onClick={finishWalkthrough} />
            )}

            {/* Floating Coach-Mark Card */}
            <motion.div
              ref={cardRef}
              key={currentStep.id}
              className="glass-panel wt-coach-card"
              initial={{ opacity: 0, scale: 0.96, left: popoverPos.left, top: popoverPos.top }}
              animate={{ opacity: 1, scale: 1, left: popoverPos.left, top: popoverPos.top }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="wt-coach-header">
                <span
                  className="wt-tour-badge"
                  style={{
                    color: currentStep.accent,
                    borderColor: `${currentStep.accent}44`,
                    background: `${currentStep.accent}1c`,
                  }}
                >
                  <StepIcon size={12} strokeWidth={2.3} />
                  <span>{stepIdx + 1} / {TOUR_STEPS.length} · {currentStep.tag}</span>
                </span>
                <button
                  type="button"
                  className="btn-icon"
                  aria-label="Close walkthrough"
                  title="End Tour (Esc)"
                  onClick={finishWalkthrough}
                >
                  <X size={16} strokeWidth={2.2} />
                </button>
              </div>

              <h3 className="wt-coach-title">{currentStep.title}</h3>
              <p className="wt-coach-desc">{currentStep.description}</p>

              {showEmptyNote && (
                <div className="wt-edge-note">
                  <Layers size={14} strokeWidth={2.1} />
                  <span>{currentStep.emptyHint}</span>
                </div>
              )}

              {showOfflineNote && (
                <div className="wt-edge-note is-offline">
                  <WifiOff size={14} strokeWidth={2.1} />
                  <span>{currentStep.offlineHint}</span>
                </div>
              )}

              <div className="wt-tour-footer">
                <div className="wt-tour-dots">
                  {TOUR_STEPS.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`wt-tour-dot${idx === stepIdx ? ' is-active' : ''}`}
                      style={idx === stepIdx ? { background: currentStep.accent } : undefined}
                      aria-label={`Step ${idx + 1}`}
                      onClick={() => setStepIdx(idx)}
                    />
                  ))}
                </div>

                <div className="wt-tour-nav">
                  {stepIdx > 0 && (
                    <button
                      type="button"
                      className="btn-glass btn-small"
                      onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    >
                      <ArrowLeft size={14} strokeWidth={2.2} />
                      Back
                    </button>
                  )}
                  {stepIdx < TOUR_STEPS.length - 1 ? (
                    <button
                      type="button"
                      className="btn-primary btn-small"
                      onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                    >
                      Next
                      <ArrowRight size={14} strokeWidth={2.2} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary btn-small"
                      onClick={finishWalkthrough}
                    >
                      Done
                      <Sparkles size={14} strokeWidth={2.2} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
