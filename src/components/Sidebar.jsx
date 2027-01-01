// src/components/Sidebar.jsx
// Full React Sidebar — rendered directly inside #app.app-container so flex height stretches 100%
// Features Framer Motion spring layoutId bounding pill & accent bar for bouncy active transitions.
import React from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { Bell, BookOpen, Compass, Disc3, Home, Layers, Plus, Search, Settings } from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { useUIStore } from '../stores/useUIStore.js';
import { markNotificationsSeen } from '../engine/playback.js';

export function guardedNavigate(action) {
  const lib = useLibraryStore.getState();
  if (lib.activeView === 'settings' && lib.songSettingsDirty) {
    useUIStore.getState().openUnsavedModal(() => {
      lib.setSongSettingsDirty(false);
      action();
    });
    return;
  }
  action();
}

const GLASS_SPRING = { type: 'spring', stiffness: 420, damping: 26, mass: 0.78 };

export default function Sidebar() {
  const activeView = useLibraryStore((s) => s.activeView);
  const notifUnreadCount = useUIStore((s) => s.notifUnreadCount);
  const mobileSidebarOpen = useUIStore((s) => s.mobileSidebarOpen);
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);

  const navTo = (view) => (e) => {
    e.preventDefault();
    guardedNavigate(() => {
      useLibraryStore.getState().setActiveView(view);
      setMobileSidebarOpen(false);
    });
  };

  const navItem = (view, label, IconComponent) => {
    const isActive = activeView === view || (view === 'library' && activeView === 'playlist');
    return (
      <motion.a
        key={view}
        href="#"
        className={`nav-link${isActive ? ' active' : ''}`}
        data-view={view}
        onClick={navTo(view)}
        whileHover={{ x: isActive ? 0 : 3 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.14 }}
      >
        {isActive && (
          <motion.span
            layoutId="sidebar-active-pill"
            aria-hidden="true"
            transition={GLASS_SPRING}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 12,
              background: 'var(--sidebar-active)',
              border: '1px solid var(--glass-border)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />
        )}
        <motion.span
          animate={{ scale: isActive ? 1.04 : 1, opacity: isActive ? 1 : 0.72 }}
          transition={GLASS_SPRING}
          style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center' }}
        >
          <IconComponent size={18} strokeWidth={2} />
        </motion.span>
        <span style={{ position: 'relative', zIndex: 1 }}>{label}</span>
      </motion.a>
    );
  };

  return (
    <aside className={`sidebar glass-panel-no-border${mobileSidebarOpen ? ' open' : ''}`}>
      <div className="logo">
        <img src="/assets/logo.png" alt="Logo" className="logo-img" />
        <h1>Baladio</h1>
      </div>

      <LayoutGroup id="sidebar-nav">
        <nav>
          {navItem('home', 'Home', Home)}
          {navItem('explore', 'Explore', Search)}
          {navItem('discover', 'Discover', Compass)}
          {navItem('library', 'Your Library', BookOpen)}
          {navItem('recaps', 'Collections', Disc3)}
        </nav>
      </LayoutGroup>

      <div className="sidebar-playlists-header">
        <motion.button
          id="btn-new-playlist"
          className="btn-new-playlist-pill"
          title="New Playlist"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => useUIStore.getState().openCreatePlaylistModal()}
        >
          <Plus size={13} strokeWidth={2.5} />
          New Playlist
        </motion.button>
      </div>

      <div id="sidebar-playlists" className="sidebar-playlists" />

      <div className="sidebar-bottom" style={{ marginTop: 'auto', padding: 16, display: 'flex', gap: 8, justifyContent: 'center' }}>
        <motion.button
          id="btn-notifications"
          className={`theme-toggle-btn notif-btn${activeView === 'notifications' ? ' active' : ''}`}
          title="Notification Centre"
          style={{ position: 'relative', justifyContent: 'center', width: 44 }}
          whileHover={{ scale: 1.06, y: -1 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => guardedNavigate(() => {
            useLibraryStore.getState().setActiveView('notifications');
            markNotificationsSeen();
            setMobileSidebarOpen(false);
          })}
        >
          <Bell size={20} strokeWidth={2} />
          <span
            className={`notif-dot${notifUnreadCount > 0 ? '' : ' hidden'}`}
            id="notif-dot"
            style={{ position: 'absolute', top: 0, right: 0, width: 8, height: 8, background: '#ef4444', borderRadius: '50%', border: '2px solid var(--sidebar-bg)' }}
          />
        </motion.button>

        <motion.button
          id="btn-manage"
          className="theme-toggle-btn"
          title="Manage Lyrics & Cover Art"
          style={{ justifyContent: 'center', width: 44 }}
          whileHover={{ scale: 1.06, y: -1 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            useUIStore.getState().openManage('lyrics');
            setMobileSidebarOpen(false);
          }}
        >
          <Layers size={20} strokeWidth={2} />
        </motion.button>

        <motion.button
          id="btn-app-settings"
          className={`theme-toggle-btn${activeView === 'appSettings' ? ' active' : ''}`}
          title="Settings"
          style={{ justifyContent: 'center', width: 44 }}
          whileHover={{ scale: 1.06, y: -1 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => guardedNavigate(() => {
            useLibraryStore.getState().setActiveView('appSettings');
            setMobileSidebarOpen(false);
          })}
        >
          <Settings size={20} strokeWidth={2} />
        </motion.button>
      </div>
    </aside>
  );
}
