// src/components/SystemModals.jsx
// Developer Sandbox modal, Server Offline overlay, Server Restart modal,
// Update Installing modal, CursorBlob, and LoadingScreen.
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Download, Play, Power, RefreshCw, Terminal, X } from 'lucide-react';
import { useUIStore } from '../stores/useUIStore.js';
import {
  clearClientLogs,
  devLog,
  DownloadManager,
  fetchNotifications,
  getClientLogs,
  initApp,
  showToast,
} from '../engine/playback.js';

const EQUALIZER_BARS = [
  { h: 18, delay: 0.0 },
  { h: 28, delay: 0.12 },
  { h: 36, delay: 0.24 },
  { h: 28, delay: 0.12 },
  { h: 18, delay: 0.0 },
];

export function LoadingScreen() {
  const appLoading = useUIStore((s) => s.appLoading);

  return (
    <AnimatePresence>
      {appLoading && (
        <motion.div
          id="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <motion.div
            className="loading-logo"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <img src="/assets/logo.png" alt="Baladio" className="loading-logo-img" />
            <span className="loading-app-name">Baladio</span>
          </motion.div>

          <div className="loading-bars">
            {EQUALIZER_BARS.map((bar, idx) => (
              <motion.div
                key={idx}
                className="loading-bar"
                style={{ height: bar.h }}
                animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.5, 1, 0.5] }}
                transition={{
                  duration: 1.0,
                  delay: bar.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>

          <motion.p
            className="loading-label"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            Loading your library…
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DownloadFlashOverlay() {
  const flashKey = useUIStore((s) => s.downloadFlashKey);
  const [activeKey, setActiveKey] = useState(0);

  useEffect(() => {
    if (!flashKey) return;
    setActiveKey(flashKey);
    const t = setTimeout(() => setActiveKey(0), 1150);
    return () => clearTimeout(t);
  }, [flashKey]);

  return (
    <AnimatePresence>
      {activeKey > 0 && (
        <motion.div
          key={activeKey}
          className="download-flash-overlay"
          style={{ pointerEvents: 'none' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <motion.div
            className="download-flash-circle"
            style={{ animation: 'none' }}
            initial={{ scale: 0.55, opacity: 0 }}
            animate={{ scale: [0.55, 1.08, 0.96, 1.02], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.1, times: [0, 0.25, 0.65, 1], ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="download-flash-ring"
              style={{ animation: 'none' }}
              initial={{ scale: 0.85, opacity: 0.75 }}
              animate={{ scale: 1.72, opacity: 0 }}
              transition={{ duration: 1.05, ease: [0.2, 0, 0, 1] }}
            />
            <motion.div
              className="download-flash-icon"
              style={{ animation: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              initial={{ y: -4, scale: 0.85, opacity: 0.4 }}
              animate={{ y: [-4, 2, 0], scale: [0.85, 1.05, 1], opacity: [0.4, 1, 1] }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Download size={34} strokeWidth={2.2} />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DeveloperModal() {
  const open = useUIStore((s) => s.developerModalOpen);
  const close = useUIStore((s) => s.closeDeveloperModal);

  const [lines, setLines] = useState([]);
  const [hasNewBelow, setHasNewBelow] = useState(false);
  const termRef = useRef(null);
  const sseRef = useRef(null);

  useEffect(() => {
    if (!open) {
      if (sseRef.current) {
        sseRef.current.close();
        sseRef.current = null;
      }
      return;
    }

    const clientEntries = getClientLogs().map((e, i) => ({
      id: `c-${i}-${e.ts}`,
      color: e.type === 'error' ? '#ff5555' : e.type === 'warn' ? '#fbbf24' : '#60a5fa',
      text: `[${e.ts}][client] ${e.message}`,
    }));
    setLines([
      { id: 'sys-init', color: 'inherit', text: '[System] Connecting to log stream...' },
      ...clientEntries,
    ]);

    const es = new EventSource('/api/dev/logs');
    sseRef.current = es;

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        const color = data.type === 'error' ? '#ff5555' : data.type === 'warn' ? '#fbbf24' : '#00ff66';
        setLines((prev) => [
          ...prev.slice(-600),
          { id: `${Date.now()}-${Math.random()}`, color, text: `[${data.timestamp}] ${data.message}` },
        ]);
      } catch {}
    };

    es.onerror = () => {
      setLines((prev) => [
        ...prev.slice(-600),
        { id: `err-${Date.now()}`, color: '#ff5555', text: '[System] Lost connection to log stream. Retrying...' },
      ]);
    };

    return () => {
      es.close();
      sseRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    const term = termRef.current;
    if (!term) return;
    const isAtBottom = term.scrollHeight - term.scrollTop - term.clientHeight < 60;
    if (isAtBottom) {
      term.scrollTop = term.scrollHeight;
      setHasNewBelow(false);
    } else if (lines.length > 2) {
      setHasNewBelow(true);
    }
  }, [lines]);

  const scrollToBottom = () => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
    setHasNewBelow(false);
  };

  const clearTerminal = async () => {
    clearClientLogs();
    setLines([{ id: 'sys-clear', color: 'inherit', text: '[System] Terminal cleared.' }]);
    setHasNewBelow(false);
    try { await fetch('/api/dev/logs', { method: 'DELETE' }); } catch {}
  };

  const testToast = (type) => {
    const map = {
      success: ['Success Toast', 'FromBottom', 'green'],
      error: ['Error Toast', 'FromBottom', 'red'],
      warn: ['Warning Toast', 'FromBottom', 'yellow'],
      info: ['Info Toast', 'FromBottom', 'none'],
      accent: ['Accent Toast', 'FromBottom', 'accent'],
    };
    const [msg, pos, color] = map[type] || map.info;
    showToast(msg, pos, color, 3500);
  };

  const forceNotifs = async () => {
    try {
      await fetch('/api/notifications/test', { method: 'POST' });
      devLog('Test notification inserted into DB');
    } catch (e) {
      devLog('Failed to insert test notification: ' + e.message, 'error');
    }
    await fetchNotifications(true);
    showToast('Test notification injected', 'FromBottom', 'accent', 2500);
  };

  const saveLog = async () => {
    const out = [`# Baladio Dev Log - ${new Date().toISOString()}`, '', '--- Server Console Logs ---'];
    try {
      const res = await fetch('/api/dev/logs/history');
      if (res.ok) {
        const serverLogs = await res.json();
        if (serverLogs.length) {
          serverLogs.forEach((e) => out.push(`[${e.timestamp}][server][${e.type}] ${e.message}`));
        } else {
          out.push('(no server logs)');
        }
      }
    } catch {
      out.push(termRef.current?.innerText || '(server unreachable)');
    }

    out.push('', '--- Client Console Logs ---');
    const cLogs = getClientLogs();
    if (cLogs.length) cLogs.forEach((e) => out.push(`[${e.ts}][client][${e.type}] ${e.message}`));
    else out.push('(no client logs)');

    out.push('', '--- Download History ---');
    if (DownloadManager.history?.length) {
      DownloadManager.history.forEach((h) => {
        const ts = h.completedAt ? new Date(h.completedAt).toISOString() : '?';
        out.push(`[${ts}] [${h.status}] ${h.title} (${h.filename || ''})`);
      });
    } else {
      out.push('(no download history)');
    }

    const blob = new Blob([out.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `baladio-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.log`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    devLog('Full log saved to file');
    showToast('Log saved', 'FromBottom', 'green', 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="developer-modal"
          className="modal-backdrop"
          style={{ zIndex: 2000 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <motion.div
            className="dev-modal-inner"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
          >
            <div className="dev-modal-header">
              <div className="dev-modal-header-left">
                <div className="dev-modal-dot-group">
                  <span className="dev-dot dev-dot-red" onClick={close} />
                  <span className="dev-dot dev-dot-yellow" />
                  <span className="dev-dot dev-dot-green" />
                </div>
                <span className="dev-modal-title">Developer Sandbox</span>
                <span className="dev-modal-tag">Internal</span>
              </div>
              <button className="changelog-close-btn" onClick={close} aria-label="Close">
                <X size={14} strokeWidth={2.5} />
              </button>
            </div>

            <div className="dev-modal-toolbar">
              <span className="dev-toolbar-label">Sandbox Actions</span>
              <div className="dev-toolbar-btns">
                <div className="dev-action-group">
                  <span className="dev-action-group-label">Test Toast Notifications</span>
                  <div className="dev-action-group-btns">
                    <button className="dev-action-btn success" onClick={() => testToast('success')}>Success</button>
                    <button className="dev-action-btn error" onClick={() => testToast('error')}>Error</button>
                    <button className="dev-action-btn warn" onClick={() => testToast('warn')}>Warning</button>
                    <button className="dev-action-btn info" onClick={() => testToast('info')}>Info</button>
                    <button className="dev-action-btn accent" onClick={() => testToast('accent')}>Accent</button>
                  </div>
                </div>
                <div className="dev-action-group">
                  <span className="dev-action-group-label">Other</span>
                  <div className="dev-action-group-btns">
                    <button className="dev-action-btn info" onClick={forceNotifs}>Force Notifications</button>
                    <button className="dev-action-btn success" onClick={saveLog}>Save Log</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="dev-terminal-wrap">
              <div className="dev-terminal-header">
                <span className="dev-terminal-label">
                  <Terminal size={11} strokeWidth={2.5} />
                  Live Logs
                </span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span
                    id="dev-scroll-indicator"
                    className={`dev-scroll-indicator${hasNewBelow ? ' visible' : ''}`}
                    title="Scroll to bottom"
                    onClick={scrollToBottom}
                  >
                    New logs
                  </span>
                  <button className="dev-clear-btn" onClick={clearTerminal}>Clear</button>
                </div>
              </div>
              <div
                id="dev-terminal"
                ref={termRef}
                className="dev-terminal-body"
                onScroll={() => {
                  const t = termRef.current;
                  if (!t) return;
                  const atBottom = t.scrollHeight - t.scrollTop - t.clientHeight < 60;
                  if (atBottom) setHasNewBelow(false);
                }}
              >
                {lines.map((l) => (
                  <div key={l.id} style={{ color: l.color }}>{l.text}</div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ServerOfflineOverlay() {
  const state = useUIStore((s) => s.serverOfflineState);
  const setServerOfflineState = useUIStore((s) => s.setServerOfflineState);

  const handleStart = async () => {
    if (!window.electronAPI?.startServer) return;
    setServerOfflineState({
      stopped: false,
      showActions: false,
      showSpinner: true,
      title: 'Starting Server…',
      desc: 'Starting background worker, mounting database and audio streams…',
    });
    try {
      await window.electronAPI.startServer();
      await new Promise((r) => setTimeout(r, 500));
      setServerOfflineState({ open: false });
      showToast('Server started successfully!', 'FromBottom', 'green');
      initApp();
    } catch (err) {
      setServerOfflineState({
        showActions: true,
        showSpinner: false,
        title: 'Startup Failed',
        desc: 'Could not start server: ' + (err.message || 'Unknown error'),
      });
    }
  };

  const handleQuit = () => {
    if (window.electronAPI?.quit) window.electronAPI.quit();
    else window.close();
  };

  return (
    <AnimatePresence>
      {state.open && (
        <motion.div
          id="server-offline-overlay"
          className="server-offline-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="server-offline-backdrop" />
          <motion.div
            className="server-offline-card"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="server-power-glow-wrap">
              <motion.div
                className={`server-power-ring${state.stopped ? ' stopped' : ''}`}
                id="server-power-ring"
                animate={{ scale: [1, 1.08, 1], opacity: [0.8, 0.35, 0.8] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className={`server-power-icon${state.stopped ? ' stopped' : ''}`} id="server-power-icon">
                <Power size={34} strokeWidth={2} />
              </div>
            </div>

            <h2 id="server-offline-title" className="server-offline-title">{state.title}</h2>
            <p id="server-offline-desc" className="server-offline-desc">{state.desc}</p>

            {state.showSpinner && (
              <div id="server-offline-spinner" className="server-offline-spinner">
                <div className="loading-bars mini">
                  {[0, 0.1, 0.2, 0.3, 0.4].map((delay, idx) => (
                    <motion.div
                      key={idx}
                      className="loading-bar"
                      animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.2, delay, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  ))}
                </div>
              </div>
            )}

            {state.showActions && (
              <div id="server-offline-actions" className="server-offline-actions">
                <button id="btn-overlay-start-server" className="btn-glass active-glow" onClick={handleStart}>
                  <Play size={15} fill="currentColor" strokeWidth={2} />
                  Start Server
                </button>
                <button id="btn-overlay-quit-app" className="btn-glass btn-danger" onClick={handleQuit}>
                  <X size={15} strokeWidth={2} />
                  Quit Baladio
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ServerRestartModal() {
  const { open, logs } = useUIStore((s) => s.serverRestartState);
  const boxRef = useRef(null);

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [logs]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="server-restart-modal"
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="server-restart-modal-inner"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="server-restart-header">
              <div className="server-restart-title-wrap">
                <div className="restart-spinner-icon">
                  <motion.span
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                  >
                    <RefreshCw size={18} strokeWidth={2.2} />
                  </motion.span>
                </div>
                <div>
                  <div className="server-restart-title">Restarting Local Server</div>
                  <div className="server-restart-sub">Cycling backend worker and reconnecting database…</div>
                </div>
              </div>
            </div>
            <div className="server-restart-body">
              <div className="server-restart-log-box" id="server-restart-log-box" ref={boxRef}>
                {logs.map((entry, idx) => (
                  <div key={idx} className={`server-log-line ${entry.type || 'info'}`}>
                    {entry.time ? `[${entry.time}] ` : ''}{entry.msg}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function UpdateInstallingModal() {
  const open = useUIStore((s) => s.updateInstallingOpen);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="update-installing-modal"
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="update-installing-modal-inner"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="update-installing-icon-wrap">
              <motion.div
                className="update-installing-ring"
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              />
              <img src="/assets/logo.png" alt="Baladio" className="update-installing-logo" />
            </div>
            <h3 className="update-installing-title">Installing Update</h3>
            <p className="update-installing-sub" id="update-installing-sub">
              Applying the latest update files. Baladio will close and relaunch momentarily…
            </p>
            <div className="update-installing-steps">
              <div className="update-step done">
                <Check size={14} color="#34d399" strokeWidth={2.5} />
                Download verified and cached
              </div>
              <div className="update-step active">
                <motion.div
                  className="update-step-spinner"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.0, repeat: Infinity, ease: 'linear' }}
                />
                Preparing update and recycling process…
              </div>
              <div className="update-step pending">
                <span className="step-dot" />
                Launching updated version
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
