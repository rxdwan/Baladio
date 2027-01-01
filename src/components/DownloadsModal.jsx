// src/components/DownloadsModal.jsx
// Downloads & Exports Centre modal using Radix UI Dialog + Framer Motion.

import React, { useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { Download, Music, Pause, Play, RotateCcw, Star, X } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import EmojiText from './AppleEmoji.jsx';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

function formatRelativeTime(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

const ICON_EXPORT = <Star size={18} strokeWidth={2} />;
const ICON_NOTE = <Music size={18} strokeWidth={2} />;
const ICON_DOWNLOAD = <Download size={20} strokeWidth={2} />;

export default function DownloadsModal() {
  const open = useUIStore((s) => s.downloadsOpen);
  const closeDownloadsModal = useUIStore((s) => s.closeDownloadsModal);
  const downloadJobs = useUIStore((s) => s.downloadJobs);
  const downloadHistory = useUIStore((s) => s.downloadHistory);
  const serverExports = useUIStore((s) => s.serverExports);

  const [tab, setTab] = useState('all');

  const activeCount = downloadJobs.length;

  const activeList = downloadJobs.filter((j) => {
    if (tab === 'downloads' && j.type !== 'download') return false;
    if (tab === 'exports' && j.type !== 'export') return false;
    return true;
  });

  const completedList = (() => {
    const list = downloadHistory.filter((h) => {
      if (tab === 'active') return false;
      if (tab === 'downloads' && h.type !== 'download') return false;
      if (tab === 'exports' && h.type !== 'export') return false;
      return true;
    });

    if (tab === 'all' || tab === 'exports') {
      serverExports.forEach((sf) => {
        if (!list.some((h) => h.filename === sf.filename)) {
          list.push({
            id: `srv_exp_${sf.filename}`,
            type: 'export',
            title: sf.filename.replace(/\.mp3$/i, ''),
            filename: sf.filename,
            size: sf.size,
            completedAt: sf.modifiedAt || null,
            status: 'completed',
            url: sf.url || `/api/exports/file/${encodeURIComponent(sf.filename)}`,
            isServerExport: true,
          });
        }
      });
    }

    return [...list].sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
  })();

  const totalVisible = activeList.length + completedList.length;

  return (
    <ModalDialog
      open={open}
      onClose={closeDownloadsModal}
      id="downloads-overlay"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal modal-downloads"
      title="Downloads & Exports"
    >
      <div className="modal-downloads-header">
        <div className="modal-downloads-header-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Download size={22} strokeWidth={2} style={{ color: 'var(--accent-purple)' }} />
            <h3 style={{ margin: 0 }}>Downloads &amp; Exports</h3>
          </div>
          <span id="downloads-context-label" className="downloads-context-label">
            Manage downloaded tracks, live progress &amp; audio exports
          </span>
        </div>
        <div className="modal-downloads-header-right">
          <button
            id="btn-clear-downloads-history"
            className="btn-glass btn-small"
            title="Clear Finished History"
            disabled={completedList.length === 0}
            onClick={() => window.DownloadManager?.clearHistory()}
          >
            Clear History
          </button>
          <button
            id="btn-close-downloads"
            className="btn-icon"
            title="Close Downloads"
            onClick={closeDownloadsModal}
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <LayoutGroup id="downloads-tabs">
        <div className="downloads-nav-tabs">
          {[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active', count: activeCount },
            { id: 'downloads', label: 'Music Downloads' },
            { id: 'exports', label: 'Audio Exports' },
          ].map((item) => {
            const isActive = tab === item.id;
            return (
              <motion.button
                key={item.id}
                className={`downloads-tab${isActive ? ' active' : ''}`}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTab(item.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="downloads-tab-pill"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 450, damping: 24, mass: 0.72 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 999,
                      background: 'var(--accent-purple, #8b5cf6)',
                      boxShadow: '0 2px 12px rgba(139, 92, 246, 0.45)',
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    id="downloads-tab-active-count"
                    className={`downloads-tab-count${item.count > 0 ? '' : ' hidden'}`}
                    style={{ position: 'relative', zIndex: 1 }}
                  >
                    {item.count}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </LayoutGroup>

      <div className="downloads-content-scroll" id="downloads-content-scroll">
        {totalVisible === 0 ? (
          <div id="downloads-empty-state" className="downloads-empty-state">
            <Download size={48} strokeWidth={1.5} style={{ opacity: 0.35, marginBottom: 12 }} />
            <p style={{ margin: 0, fontWeight: 600, fontSize: '0.95rem' }}>
              No downloads or exports yet
            </p>
            <p style={{ margin: '4px 0 16px', fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: 320, textAlign: 'center' }}>
              Songs downloaded from YouTube or exported with audio effects will appear here.
            </p>
            <button
              id="btn-empty-goto-discovery"
              className="btn-glass btn-small"
              style={{ borderRadius: 999 }}
              onClick={() => {
                closeDownloadsModal();
                useLibraryStore.getState().setActiveView('discover');
              }}
            >
              Browse &amp; Download Music
            </button>
          </div>
        ) : (
          <>
            {activeList.length > 0 && (
              <div id="downloads-live-section" className="downloads-section">
                <div className="downloads-section-title-row">
                  <span className="downloads-section-title">In Progress</span>
                  <span className="downloads-live-pulse-dot" />
                </div>
                <div id="downloads-live-list" className="downloads-live-list">
                  {activeList.map((job) => {
                    const isExport = job.type === 'export';
                    const isPaused = job.status === 'paused';
                    return (
                      <div key={job.id} className={`download-item-card${isPaused ? ' is-paused' : ''}`} data-job-id={job.id}>
                        <div className="download-item-top">
                          <div className="download-item-main">
                            <div className={`download-item-icon-box${isExport ? ' export-icon' : ''}`}>
                              {isExport ? ICON_EXPORT : ICON_DOWNLOAD}
                            </div>
                            <div className="download-item-info">
                              <div className="download-item-title" title={job.title}>
                                <EmojiText text={job.title} />
                              </div>
                              <div className="download-item-meta">
                                <span className={`download-status-badge ${isPaused ? 'paused' : 'active'}`}>
                                  {isPaused ? 'Paused' : 'In Progress'}
                                </span>
                                <span>•</span>
                                <span>{isExport ? 'Audio Export' : 'Music Download'}</span>
                              </div>
                            </div>
                          </div>
                          <div className="download-item-actions">
                            <button
                              type="button"
                              className="download-action-btn"
                              title={isPaused ? 'Resume' : 'Pause'}
                              aria-label={isPaused ? 'Resume' : 'Pause'}
                              onClick={() =>
                                isPaused
                                  ? window.DownloadManager?.resumeJob(job.id)
                                  : window.DownloadManager?.pauseJob(job.id)
                              }
                            >
                              {isPaused ? (
                                <Play size={14} fill="currentColor" strokeWidth={0} />
                              ) : (
                                <Pause size={14} fill="currentColor" strokeWidth={0} />
                              )}
                            </button>
                            <button
                              type="button"
                              className="download-action-btn btn-delete"
                              title="Cancel"
                              aria-label="Cancel"
                              onClick={() => window.DownloadManager?.cancelJob(job.id)}
                            >
                              <X size={14} strokeWidth={2.5} />
                            </button>
                          </div>
                        </div>
                        <div className="download-progress-container">
                          <div className="download-progress-track">
                            <div
                              className={`download-progress-bar${isPaused ? ' is-paused' : ''}`}
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                          <div className="download-progress-text-row">
                            <span>{job.details || (isPaused ? 'Paused' : 'Processing...')}</span>
                            <span className="download-progress-metrics">
                              {!isPaused && job.speed && <span className="download-speed-pill">{job.speed}</span>}
                              <span className="download-progress-pct">{job.progress}%</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {completedList.length > 0 && tab !== 'active' && (
              <div id="downloads-history-section" className="downloads-section">
                <div className="downloads-section-title-row">
                  <span className="downloads-section-title">Completed</span>
                  <span id="downloads-history-count" className="downloads-count-badge">
                    {completedList.length}
                  </span>
                </div>
                <div id="downloads-history-list" className="downloads-history-list">
                  {completedList.map((item) => {
                    const isExport = item.type === 'export';
                    const isErr = item.status === 'error';
                    const timeStr = formatRelativeTime(item.completedAt);
                    const sizeStr = item.size ? formatBytes(item.size) : '';
                    const metaParts = [
                      isExport ? 'Audio Export' : 'Music Download',
                      sizeStr,
                      timeStr,
                    ].filter(Boolean).join(' • ');
                    const downloadUrl =
                      item.url || (item.filename ? `/api/exports/file/${encodeURIComponent(item.filename)}` : null);

                    return (
                      <div key={item.id} className="download-item-card" data-hist-id={item.id}>
                        <div className="download-item-top">
                          <div className="download-item-main">
                            <div className={`download-item-icon-box${isExport ? ' export-icon' : ''}`}>
                              {isExport ? ICON_EXPORT : ICON_NOTE}
                            </div>
                            <div className="download-item-info">
                              <div className="download-item-title" title={item.title}>
                                <EmojiText text={item.title} />
                              </div>
                              <div className="download-item-meta">
                                <span className={`download-status-badge ${isErr ? 'error' : 'completed'}`}>
                                  {isErr ? 'Failed' : 'Completed'}
                                </span>
                                <span>•</span>
                                <span>{isErr ? (item.error || 'Failed') : metaParts}</span>
                              </div>
                            </div>
                          </div>
                          <div className="download-item-actions">
                            {isErr && !isExport && (
                              <button
                                type="button"
                                className="download-action-btn btn-retry-download"
                                title="Try Again"
                                onClick={() => window.DownloadManager?.retryJob(item)}
                              >
                                <RotateCcw size={13} strokeWidth={2.3} />
                                <span>Try Again</span>
                              </button>
                            )}
                            {!isErr && (
                              <button
                                className="download-action-btn btn-play-download"
                                title="Play Now"
                                onClick={() => window.DownloadManager?.playTrack(item)}
                              >
                                <Play size={15} fill="currentColor" strokeWidth={0} />
                              </button>
                            )}
                            {downloadUrl && (
                              <a
                                href={downloadUrl}
                                download={item.filename}
                                className="download-action-btn"
                                title="Download File"
                              >
                                <Download size={15} strokeWidth={2} />
                              </a>
                            )}
                            <button
                              className="download-action-btn btn-delete btn-delete-download"
                              title="Remove from list"
                              onClick={() => window.DownloadManager?.removeEntry(item)}
                            >
                              <X size={14} strokeWidth={2.5} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </ModalDialog>
  );
}
