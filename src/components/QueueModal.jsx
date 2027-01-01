// src/components/QueueModal.jsx
// Play Queue modal built with Radix UI Dialog + Framer Motion AnimatePresence.

import React, { useEffect, useRef, useState } from 'react';
import { Check, ListPlus, Shuffle, X } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';
import { usePlayerStore } from '../stores/usePlayerStore.js';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { formatTime, toTitleCase } from '../utils/format.js';
import EmojiText from './AppleEmoji.jsx';

const ICON_QUEUE_ADD = <ListPlus size={13} strokeWidth={2.2} />;
const ICON_CHECK = <Check size={13} strokeWidth={2.5} />;

function ContextQueueItem({ song, actualIndex, coverUrl }) {
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return (
    <div
      className="queue-item"
      onClick={() => window.jumpToContextQueueIndex?.(actualIndex)}
    >
      <img
        src={coverUrl}
        alt=""
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = '/api/cover/default';
        }}
      />
      <div className="queue-item-info">
        <span className="queue-item-title"><EmojiText text={toTitleCase(song.title)} /></span>
        <span className="queue-item-artist"><EmojiText text={toTitleCase(song.artist)} /></span>
      </div>
      <div className="queue-item-actions">
        <button
          className={`queue-btn-add${added ? ' queue-added' : ''}`}
          title="Add to user queue"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: 4,
            display: 'flex',
            alignItems: 'center',
          }}
          onClick={(e) => {
            e.stopPropagation();
            window.addToQueue?.(song, null);
            setAdded(true);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setAdded(false), 1800);
          }}
        >
          {added ? ICON_CHECK : ICON_QUEUE_ADD}
        </button>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          {formatTime(song.duration)}
        </span>
      </div>
    </div>
  );
}

export default function QueueModal() {
  const open = useUIStore((s) => s.queueOpen);
  const closeQueueModal = useUIStore((s) => s.closeQueueModal);

  const currentSong = usePlayerStore((s) => s.currentSong);
  const currentQueue = usePlayerStore((s) => s.currentQueue);
  const currentQueueIndex = usePlayerStore((s) => s.currentQueueIndex);
  const userQueue = usePlayerStore((s) => s.userQueue);
  const currentPlayingContext = usePlayerStore((s) => s.currentPlayingContext);

  const coverBustMap = useLibraryStore((s) => s.coverBustMap);
  const defaultCoverVersion = useLibraryStore((s) => s.defaultCoverVersion);
  const getCoverUrl = useLibraryStore((s) => s.getCoverUrl);

  void coverBustMap;
  void defaultCoverVersion;

  const upcoming =
    currentQueue && currentQueueIndex >= 0
      ? currentQueue.slice(currentQueueIndex + 1, currentQueueIndex + 25)
      : [];

  return (
    <ModalDialog
      open={open}
      onClose={closeQueueModal}
      id="queue-overlay"
      backdropClassName="modal-backdrop"
      contentClassName="glass-panel modal modal-queue"
      title="Play Queue"
    >
      <div className="modal-queue-header">
        <div className="modal-queue-header-left">
          <h3>Play Queue</h3>
          <span id="queue-context-label" className="queue-context-label">
            <EmojiText text={currentPlayingContext ? `Playing from ${currentPlayingContext}` : 'Playing from Library'} />
          </span>
        </div>
        <div className="modal-queue-header-right">
          <button
            id="btn-shuffle-queue"
            className="btn-glass btn-small"
            title="Shuffle Queue Order"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            onClick={() => window.shuffleQueueOrder?.()}
          >
            <Shuffle size={13} strokeWidth={2.2} />
            Shuffle
          </button>
          {userQueue.length > 0 && (
            <button
              id="btn-clear-queue"
              className="btn-glass btn-small"
              title="Clear User Queue"
              onClick={() => window.clearUserQueue?.()}
            >
              Clear Queue
            </button>
          )}
          <button
            id="btn-close-queue"
            className="btn-icon"
            title="Close Queue"
            onClick={closeQueueModal}
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className="queue-content-scroll">
        {/* Now Playing */}
        <div className="queue-section">
          <div className="queue-section-title">Now Playing</div>
          <div id="queue-now-playing" className="queue-now-playing">
            {currentSong ? (
              <div className="queue-item active">
                <img
                  src={getCoverUrl(currentSong)}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/api/cover/default';
                  }}
                />
                <div className="queue-item-info">
                  <span className="queue-item-title"><EmojiText text={toTitleCase(currentSong.title)} /></span>
                  <span className="queue-item-artist"><EmojiText text={toTitleCase(currentSong.artist)} /></span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-purple)', fontWeight: 600, padding: '0 6px' }}>
                  Playing
                </div>
              </div>
            ) : (
              <div className="queue-empty-hint">No song currently playing</div>
            )}
          </div>
        </div>

        {/* Up Next (Explicit User Queue) */}
        <div className="queue-section">
          <div className="queue-section-title-row">
            <span className="queue-section-title">Next in Queue</span>
            <span id="queue-user-count" className="queue-count-badge">{userQueue.length}</span>
          </div>
          <div id="queue-user-list" className="queue-list">
            {userQueue.length === 0 ? (
              <div className="queue-empty-hint">
                Queue is empty. Click the queue button on any song to add it here.
              </div>
            ) : (
              userQueue.map((song, idx) => (
                <div
                  key={`${song.id}-${idx}`}
                  className="queue-item"
                  onClick={() => window.playFromUserQueue?.(idx)}
                >
                  <img
                    src={getCoverUrl(song)}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/api/cover/default';
                    }}
                  />
                  <div className="queue-item-info">
                    <span className="queue-item-title"><EmojiText text={toTitleCase(song.title)} /></span>
                    <span className="queue-item-artist"><EmojiText text={toTitleCase(song.artist)} /></span>
                  </div>
                  <div className="queue-item-actions">
                    <button
                      className="queue-btn-remove"
                      title="Remove from queue"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.removeFromUserQueue?.(idx);
                      }}
                    >
                      <X size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Next from Context */}
        <div className="queue-section">
          <div className="queue-section-title" id="queue-context-title">
            <EmojiText text={currentPlayingContext ? `Next from ${currentPlayingContext}` : 'Next Up'} />
          </div>
          <div id="queue-context-list" className="queue-list">
            {upcoming.length === 0 ? (
              <div className="queue-empty-hint">End of playlist</div>
            ) : (
              upcoming.map((song, i) => (
                <ContextQueueItem
                  key={`${song.id}-${currentQueueIndex + 1 + i}`}
                  song={song}
                  actualIndex={currentQueueIndex + 1 + i}
                  coverUrl={getCoverUrl(song)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
