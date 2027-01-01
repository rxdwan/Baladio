// src/App.jsx
// Root Baladio React Application
import React, { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './queryClient.js';
import { useLibraryStore } from './stores/useLibraryStore.js';
import { usePlayerStore } from './stores/usePlayerStore.js';
import { useUIStore } from './stores/useUIStore.js';
import * as Audio from './engine/audio.js';
import {
  initApp,
  playNext,
  playPrev,
  playRandomSong,
  registerGlobalBridges,
  togglePlay,
} from './engine/playback.js';

import Titlebar from './components/Titlebar.jsx';
import Sidebar from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import HomeView from './components/HomeView.jsx';
import ExploreView from './components/ExploreView.jsx';
import DiscoverView from './components/DiscoverView.jsx';
import LibraryView from './components/LibraryView.jsx';
import RecapsView from './components/RecapsView.jsx';
import PlaylistView from './components/PlaylistView.jsx';
import SongSettingsView from './components/SongSettingsView.jsx';
import NotificationsView from './components/NotificationsView.jsx';
import AppSettingsView from './components/AppSettingsView.jsx';
import PlayerBar from './components/PlayerBar.jsx';

import ToastContainer from './components/ToastContainer.jsx';
import FullscreenPlayer from './components/FullscreenPlayer.jsx';
import QueueModal from './components/QueueModal.jsx';
import DownloadsModal from './components/DownloadsModal.jsx';
import ChangelogModal from './components/ChangelogModal.jsx';
import PlaylistModals from './components/PlaylistModals.jsx';
import ImageCropperModal from './components/ImageCropperModal.jsx';
import FuzzyLyricsModal from './components/FuzzyLyricsModal.jsx';
import ManageModal from './components/ManageModal.jsx';
import RecapModal from './components/RecapModal.jsx';
import StreakModal from './components/StreakModal.jsx';
import WalkthroughModal from './components/WalkthroughModal.jsx';
import {
  DeveloperModal,
  DownloadFlashOverlay,
  LoadingScreen,
  ServerOfflineOverlay,
  ServerRestartModal,
  UpdateInstallingModal,
} from './components/SystemModals.jsx';

// Register synchronous bridges before first render
registerGlobalBridges();

window.toggleFullscreen = () => {
  const player = usePlayerStore.getState();
  const ui = useUIStore.getState();
  if (!player.currentSong) return;
  const isModalOpen =
    Boolean(document.querySelector('[role="dialog"]')) ||
    ui.discoveryOpen ||
    ui.developerModalOpen ||
    ui.serverOfflineState.open ||
    ui.serverRestartState.open ||
    ui.updateInstallingOpen;
  if (isModalOpen) return;
  ui.setFullscreenOpen(!ui.fullscreenOpen);
};

window.__baladio = {
  ...(window.__baladio || {}),
  openQueueModal: () => useUIStore.getState().openQueueModal(),
  closeQueueModal: () => useUIStore.getState().closeQueueModal(),
  toggleQueueModal: () => useUIStore.getState().toggleQueueModal(),
  isQueueModalOpen: () => useUIStore.getState().queueOpen,
  openDownloadsModal: () => useUIStore.getState().openDownloadsModal(),
  openChangelogModal: (mode = 'changelog') => useUIStore.getState().openChangelogModal(mode),
  openFullscreen: () => useUIStore.getState().setFullscreenOpen(true),
  closeFullscreen: () => useUIStore.getState().setFullscreenOpen(false),
  toggleFullscreen: () => window.toggleFullscreen(),
  isFullscreenOpen: () => useUIStore.getState().fullscreenOpen,
  openDiscovery: (section = 'download') => useUIStore.getState().openDiscovery(section),
  closeDiscovery: () => useUIStore.getState().closeDiscovery(),
  isDiscoveryOpen: () => useUIStore.getState().discoveryOpen,
  openManage: (section = 'lyrics') => useUIStore.getState().openManage(section),
  closeManage: () => useUIStore.getState().closeManage(),
  showToast: (msg, pos, color, dur) => useUIStore.getState().addToast(msg, pos, color, dur),
};

export default function App() {
  const activeView = useLibraryStore((s) => s.activeView);
  const currentSong = usePlayerStore((s) => s.currentSong);
  const playerVisible = usePlayerStore((s) => s.playerVisible);

  // Boot library, playlists, history, notifications & restore state
  useEffect(() => {
    initApp();
  }, []);

  // Responsive device class sync (resize + orientationchange)
  useEffect(() => {
    const html = document.documentElement;
    const isElectron = Boolean(window.electronAPI?.isElectron);

    const updateDeviceClasses = () => {
      const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
      const narrowViewport = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
      const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const hasTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || coarsePointer;
      const isMobile = (!isElectron && (uaMobile || narrowViewport)) || (isElectron && narrowViewport);

      html.classList.toggle('is-mobile', isMobile);
      html.classList.toggle('is-desktop', !isMobile);
      html.classList.toggle('is-touch', hasTouch);
    };

    updateDeviceClasses();
    window.addEventListener('resize', updateDeviceClasses);
    window.addEventListener('orientationchange', updateDeviceClasses);
    return () => {
      window.removeEventListener('resize', updateDeviceClasses);
      window.removeEventListener('orientationchange', updateDeviceClasses);
    };
  }, []);

  // Electron external link interception
  useEffect(() => {
    if (!window.electronAPI?.isElectron || !window.electronAPI?.openExternal) return;
    const onClick = (e) => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
        if (!href.startsWith('http://localhost')) {
          e.preventDefault();
          window.electronAPI.openExternal(href);
        }
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Keyboard shortcuts + reload protection
  useEffect(() => {
    const onKeyDown = (e) => {
      // Prevent accidental Electron browser reload (Ctrl+R / Cmd+R / F5)
      const isR = e.key && e.key.toLowerCase() === 'r';
      if (((e.ctrlKey || e.metaKey) && isR) || e.key === 'F5') {
        e.preventDefault();
        return;
      }

      const tag = e.target?.tagName;
      const type = (e.target?.type || '').toLowerCase();
      const isTextEntry =
        tag === 'TEXTAREA' ||
        (tag === 'INPUT' && ['text', 'search', 'password', 'email', 'number', 'url'].includes(type)) ||
        e.target?.isContentEditable;
      if (isTextEntry) return;

      const ui = useUIStore.getState();

      if (e.key === '/' || (e.code === 'Slash' && !e.shiftKey)) {
        const blocked =
          Boolean(document.querySelector('[role="dialog"]')) ||
          ui.fullscreenOpen ||
          ui.queueOpen ||
          ui.discoveryOpen ||
          ui.recapOpen;
        if (!blocked) {
          e.preventDefault();
          const searchInput = document.getElementById('search-input');
          if (searchInput) {
            searchInput.focus();
            searchInput.select();
          }
          return;
        }
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        if (e.shiftKey) playNext();
        else {
          e.preventDefault();
          const el = Audio.getAudioElement();
          if (el) el.currentTime = Math.min(el.duration || 0, el.currentTime + 5);
        }
      } else if (e.code === 'ArrowLeft') {
        if (e.shiftKey) playPrev();
        else {
          e.preventDefault();
          const el = Audio.getAudioElement();
          if (el) el.currentTime = Math.max(0, el.currentTime - 5);
        }
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        const player = usePlayerStore.getState();
        let v = player.volume + 0.05;
        if (v > 2) v = 2;
        if (Math.abs(v - 1.0) < 0.05) v = 1.0;
        player.setVolume(v);
        Audio.applyVolume(v);
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        const player = usePlayerStore.getState();
        let v = player.volume - 0.05;
        if (v < 0) v = 0;
        if (Math.abs(v - 1.0) < 0.05) v = 1.0;
        player.setVolume(v);
        Audio.applyVolume(v);
      } else if (e.code === 'KeyM') {
        document.getElementById('btn-mute')?.click();
      } else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        playRandomSong();
      } else if (e.code === 'KeyF') {
        window.toggleFullscreen?.();
      } else if (e.code === 'KeyL') {
        if (ui.fullscreenOpen) {
          window.toggleFullscreenLyrics?.();
        }
      } else if (e.code === 'KeyQ') {
        ui.toggleQueueModal();
      } else if (e.code === 'KeyC' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (ui.developerModalOpen) {
          ui.closeDeveloperModal();
        } else if (!document.querySelector('[role="dialog"]') && !ui.recapOpen && !ui.discoveryOpen) {
          ui.openDeveloperModal();
        }
      } else if (e.key === 'Escape') {
        if (ui.discoveryOpen) ui.closeDiscovery();
        else if (ui.queueOpen) ui.closeQueueModal();
        else if (ui.developerModalOpen) ui.closeDeveloperModal();
        else if (ui.fullscreenOpen) ui.setFullscreenOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const renderActiveView = () => {
    switch (activeView) {
      case 'home': return <HomeView />;
      case 'explore': return <ExploreView />;
      case 'discover': return <DiscoverView />;
      case 'library': return <LibraryView />;
      case 'recaps': return <RecapsView />;
      case 'playlist': return <PlaylistView />;
      case 'settings': return <SongSettingsView />;
      case 'notifications': return <NotificationsView />;
      case 'appSettings': return <AppSettingsView />;
      default: return <HomeView />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <LoadingScreen />
        <Titlebar />

        <div id="app" className={`app-container${playerVisible && currentSong ? ' has-player' : ''}`}>
          <Sidebar />
          <main className="main-content">
            <TopBar />
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {renderActiveView()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        <PlayerBar />

        <ToastContainer />
        <FullscreenPlayer />
        <QueueModal />
        <DownloadsModal />
        <ChangelogModal />
        <PlaylistModals />
        <ImageCropperModal />
        <FuzzyLyricsModal />
        <ManageModal />
        <RecapModal />
        <StreakModal />
        <WalkthroughModal />

        <DownloadFlashOverlay />
        <DeveloperModal />
        <ServerOfflineOverlay />
        <ServerRestartModal />
        <UpdateInstallingModal />
      </QueryClientProvider>
    </MotionConfig>
  );
}
