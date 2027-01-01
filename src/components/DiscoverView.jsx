// src/components/DiscoverView.jsx
// Full-page Discover view (Sidebar -> Discover): instant live YouTube search,
// personalized local taste recommendations, skeleton loaders, streaming downloads, and infinite scroll.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Compass,
  Download,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { EmojiText } from './AppleEmoji.jsx';
import { useUIStore } from '../stores/useUIStore.js';

const YT_PAGE_SIZE = 12;
const REC_PAGE_SIZE = 18;

function formatSecs(secs) {
  if (!secs) return '';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

async function fetchWithTimeout(url, options = {}) {
  const { timeout = 10000, ...rest } = options;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { ...rest, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function SkeletonPulseBlock({ className, delay = 0 }) {
  return (
    <motion.div
      className={`yt-skeleton-block ${className}`}
      animate={{ opacity: [0.45, 0.9, 0.45] }}
      transition={{
        duration: 1.35,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    />
  );
}

function YouTubeSkeletonCard({ index = 0 }) {
  const delay = (index % 5) * 0.09;
  return (
    <div className="yt-result yt-result-skeleton" aria-hidden="true">
      <SkeletonPulseBlock className="yt-skeleton-thumb" delay={delay} />
      <div className="yt-info">
        <SkeletonPulseBlock className="yt-skeleton-title" delay={delay + 0.05} />
        <SkeletonPulseBlock className="yt-skeleton-meta" delay={delay + 0.1} />
      </div>
      <div className="yt-actions">
        <SkeletonPulseBlock className="yt-skeleton-btn-sm" delay={delay + 0.08} />
        <SkeletonPulseBlock className="yt-skeleton-btn-lg" delay={delay + 0.12} />
      </div>
    </div>
  );
}

function YouTubeResultCard({ item, onDownloaded }) {
  const addToast = useUIStore((s) => s.addToast);
  const activeJob = useUIStore((s) =>
    s.downloadJobs.find((j) => j.type === 'download' && j.retryPayload?.videoId === item.id)
  );
  const [dlState, setDlState] = useState('idle'); // 'idle' | 'done' | 'retry'
  const [progress, setProgress] = useState(0);

  const liveStatus = activeJob?.status; // 'active' | 'paused' | undefined
  const liveProgress = activeJob ? activeJob.progress : progress;
  const isWorking = liveStatus === 'active' || liveStatus === 'paused';

  const circumference = 62.83; // 2 * Math.PI * 10
  const dashOffset = circumference - (Math.min(100, Math.max(0, liveProgress)) / 100) * circumference;

  const handleDownload = (e) => {
    if (!navigator.onLine) {
      addToast('You are offline', 'FromBottom', 'red');
      return;
    }
    const btn = e.currentTarget;
    window.animateDownloadToBadge?.(btn);
    setDlState('idle');
    setProgress(0);

    window.DownloadManager?.startYouTubeDownload({
      videoId: item.id,
      title: item.title,
      onProgress: (pct) => setProgress(pct),
      onComplete: () => {
        setDlState('done');
        onDownloaded?.();
      },
      onFail: () => {
        setDlState('retry');
      },
    });
  };

  return (
    <motion.div
      className="yt-result"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
    >
      <img
        className="yt-thumb"
        src={item.thumbnail}
        alt=""
        loading="lazy"
        onError={(e) => { e.currentTarget.style.background = 'var(--btn-bg)'; }}
      />
      <div className="yt-info">
        <div className="yt-title" title={item.title}><EmojiText text={item.title} /></div>
        <div className="yt-meta">
          <EmojiText text={item.channel} />
          {item.duration ? ` · ${formatSecs(item.duration)}` : ''}
          {item.reason ? <> · <EmojiText text={item.reason} /></> : ''}
        </div>
      </div>
      <div className="yt-actions">
        <button
          className="btn-yt-open"
          title="Open on YouTube"
          onClick={() => window.open(`https://www.youtube.com/watch?v=${item.id}`, '_blank')}
        >
          <ExternalLink size={12} strokeWidth={2.5} />
          Open
        </button>

        {isWorking ? (
          <div className="yt-dl-control-group">
            <span className="yt-dl-ring-wrap" title={`${liveProgress}%`}>
              <svg className="progress-ring" width="20" height="20" viewBox="0 0 24 24" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="12" cy="12" r="10" fill="transparent" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                <motion.circle
                  className="progress-ring-fill"
                  cx="12"
                  cy="12"
                  r="10"
                  fill="transparent"
                  stroke={liveStatus === 'paused' ? '#f59e0b' : 'var(--accent-purple)'}
                  strokeWidth="2"
                  strokeDasharray={circumference}
                  strokeLinecap="round"
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 0.18, ease: 'linear' }}
                />
              </svg>
              <span className="yt-dl-pct">{liveProgress}%</span>
            </span>
            <button
              type="button"
              className="btn-yt-icon"
              title={liveStatus === 'paused' ? 'Resume Download' : 'Pause Download'}
              aria-label={liveStatus === 'paused' ? 'Resume Download' : 'Pause Download'}
              onClick={() =>
                liveStatus === 'paused'
                  ? window.DownloadManager?.resumeJob(activeJob.id)
                  : window.DownloadManager?.pauseJob(activeJob.id)
              }
            >
              {liveStatus === 'paused' ? (
                <Play size={12} fill="currentColor" strokeWidth={0} />
              ) : (
                <Pause size={12} fill="currentColor" strokeWidth={0} />
              )}
            </button>
            <button
              type="button"
              className="btn-yt-icon is-cancel"
              title="Cancel Download"
              aria-label="Cancel Download"
              onClick={() => {
                window.DownloadManager?.cancelJob(activeJob.id);
                setDlState('idle');
                setProgress(0);
              }}
            >
              <X size={13} strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <button
            className={`btn-yt-download${dlState === 'done' ? ' done' : ''}`}
            disabled={dlState === 'done'}
            onClick={handleDownload}
          >
            {dlState === 'done' ? (
              <>
                <Check size={14} strokeWidth={2.5} />
                Done
              </>
            ) : dlState === 'retry' ? (
              <>
                <X size={13} strokeWidth={2.5} />
                Retry
              </>
            ) : (
              <>
                <Download size={13} strokeWidth={2.5} />
                Download
              </>
            )}
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function DiscoverView() {
  const addToast = useUIStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const [inputVal, setInputVal] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [refreshNonce, setRefreshNonce] = useState(0);

  const resultsContainerRef = useRef(null);
  const loadMoreSentinelRef = useRef(null);

  // Instant debounced live search (no Enter required)
  useEffect(() => {
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setActiveQuery('');
      return undefined;
    }
    if (trimmed.length < 2) return undefined;
    const timer = setTimeout(() => {
      setActiveQuery(trimmed);
      if (resultsContainerRef.current) resultsContainerRef.current.scrollTop = 0;
    }, 420);
    return () => clearTimeout(timer);
  }, [inputVal]);

  const isSearchingMode = activeQuery.length >= 2;
  const isTypingPending = inputVal.trim().length >= 2 && inputVal.trim() !== activeQuery;

  // Paginated infinite recommendations query (shows 18 immediately, loads more on scroll)
  const {
    data: recsData,
    isLoading: recsLoading,
    isFetching: recsFetching,
    isFetchingNextPage: recsFetchingMore,
    hasNextPage: hasMoreRecs,
    fetchNextPage: fetchNextRecPage,
    error: recsError,
  } = useInfiniteQuery({
    queryKey: ['discovery-recommendations', refreshNonce],
    enabled: !isSearchingMode && navigator.onLine,
    initialPageParam: 0,
    queryFn: async ({ pageParam = 0 }) => {
      const shouldRefresh = refreshNonce > 0 && pageParam === 0 ? 1 : 0;
      const res = await fetchWithTimeout(
        `/api/discovery/recommendations?offset=${pageParam}&limit=${REC_PAGE_SIZE}&refresh=${shouldRefresh}`,
        { timeout: 22000 }
      );
      if (!res.ok) throw new Error('Failed to load recommendations');
      return res.json();
    },
    getNextPageParam: (lastPage) => (lastPage?.hasMore ? lastPage.nextOffset : undefined),
    staleTime: 300_000,
  });

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: ['discovery-yt-search', activeQuery],
    enabled: isSearchingMode,
    initialPageParam: 0,
    queryFn: async ({ pageParam = 0 }) => {
      if (!navigator.onLine) {
        throw new Error('No internet connection');
      }
      const res = await fetchWithTimeout(
        `/api/discovery/search?q=${encodeURIComponent(activeQuery)}&offset=${pageParam}&limit=${YT_PAGE_SIZE}`,
        { timeout: 20000 }
      );
      if (!res.ok) throw new Error('Search failed');
      const payload = await res.json();
      if (Array.isArray(payload)) {
        return {
          items: payload,
          nextOffset: pageParam + payload.length,
          hasMore: payload.length >= YT_PAGE_SIZE,
        };
      }
      return payload;
    },
    getNextPageParam: (lastPage) => (lastPage?.hasMore ? lastPage.nextOffset : undefined),
    staleTime: 120_000,
  });

  const searchItems = useMemo(() => {
    const pages = data?.pages || [];
    const seen = new Set();
    const out = [];
    for (const page of pages) {
      for (const item of page?.items || []) {
        if (!item?.id || seen.has(item.id)) continue;
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }, [data]);

  const recItems = useMemo(() => {
    const pages = recsData?.pages || [];
    const seen = new Set();
    const out = [];
    for (const page of pages) {
      for (const item of page?.items || []) {
        if (!item?.id || seen.has(item.id)) continue;
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }, [recsData]);

  const tasteSummary = recsData?.pages?.[0]?.tasteSummary || null;

  useEffect(() => {
    if (!error) return;
    let msg = 'Search failed';
    if (error.message === 'No internet connection') msg = 'You are offline';
    else if (error.name === 'AbortError' || error.message?.includes('timeout')) msg = 'Server timeout. Please try again.';
    else if (error.message === 'Failed to fetch') msg = 'Server unreachable. Please check connection.';
    addToast(msg, 'FromBottom', 'red');
  }, [error, addToast]);

  // Infinite scroll observer on bottom sentinel
  useEffect(() => {
    const root = resultsContainerRef.current;
    const target = loadMoreSentinelRef.current;
    if (!root || !target) return;

    if (isSearchingMode) {
      if (!hasNextPage || isLoading || isFetchingNextPage || isFetchNextPageError) return;
    } else if (!hasMoreRecs || recsLoading || recsFetchingMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        if (isSearchingMode && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        } else if (!isSearchingMode && hasMoreRecs && !recsFetchingMore) {
          fetchNextRecPage();
        }
      },
      { root, rootMargin: '160px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [
    isSearchingMode,
    hasNextPage,
    isLoading,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    searchItems.length,
    hasMoreRecs,
    recsLoading,
    recsFetchingMore,
    fetchNextRecPage,
    recItems.length,
  ]);

  const handleResultsScroll = () => {
    const el = resultsContainerRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight < el.scrollHeight - 140) return;
    if (isSearchingMode) {
      if (hasNextPage && !isLoading && !isFetchingNextPage && !isFetchNextPageError) {
        fetchNextPage();
      }
    } else if (hasMoreRecs && !recsLoading && !recsFetchingMore) {
      fetchNextRecPage();
    }
  };

  const handleSearchKey = (e) => {
    if (e.key === 'Enter') {
      const q = inputVal.trim();
      if (q) {
        setActiveQuery(q);
        if (resultsContainerRef.current) resultsContainerRef.current.scrollTop = 0;
      }
    }
  };

  const handleDownloaded = () => {
    queryClient.invalidateQueries({ queryKey: ['library-covers'] });
    queryClient.invalidateQueries({ queryKey: ['discovery-recommendations'] });
    window.refreshLibraryFromApp?.();
  };

  const showInitialSkeleton =
    isTypingPending ||
    (isSearchingMode ? isLoading : (recsLoading || (recsFetching && recItems.length === 0)));

  const fallbackChips = tasteSummary?.chips?.length
    ? tasteSummary.chips
    : (tasteSummary?.seedArtists || []).map((name) => ({ label: name, kind: 'artist' }));

  return (
    <div id="view-discover" className="view active discover-page">
      <div className="discover-page-header">
        <div className="discover-page-title-row">
          <div className="discover-page-title-wrap">
            <Compass size={22} strokeWidth={2} className="discover-page-icon" />
            <div>
              <h2>Discover</h2>
              <p className="discover-page-sub">
                Find new music tailored to your taste or search YouTube to add tracks offline.
              </p>
            </div>
          </div>
        </div>

        <div className="discover-page-search-wrap glass-panel">
          <Search size={16} strokeWidth={2} className="discover-search-icon" />
          <input
            id="disc-yt-input"
            className="glass-input"
            type="text"
            placeholder="Search tracks, artists, or vibes on YouTube…"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleSearchKey}
          />
          {inputVal && (
            <button
              type="button"
              className="disc-search-clear"
              aria-label="Clear search"
              onClick={() => {
                setInputVal('');
                setActiveQuery('');
              }}
            >
              <X size={14} strokeWidth={2.2} />
            </button>
          )}
        </div>

        {!isSearchingMode && !isTypingPending && (
          <div className="yt-taste-bar discover-taste-bar">
            <div className="yt-taste-left">
              <div className="yt-taste-heading">
                <Sparkles size={15} strokeWidth={2.2} className="yt-taste-icon" />
                <span className="yt-taste-label">
                  {tasteSummary?.label || 'Suggested for your taste'}
                </span>
              </div>
              <div className="yt-taste-chips-row">
                {fallbackChips.map((chip) => (
                  <button
                    key={`${chip.kind}-${chip.label}`}
                    type="button"
                    className={`yt-taste-chip${chip.kind === 'related' ? ' related' : chip.kind === 'genre' ? ' genre' : ''}`}
                    title={`Search "${chip.label}"`}
                    onClick={() => setInputVal(chip.label)}
                  >
                    <EmojiText text={chip.label} />
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="disc-cover-btn yt-taste-refresh-btn"
              disabled={recsFetching}
              title="Refresh taste suggestions"
              onClick={() => setRefreshNonce((n) => n + 1)}
            >
              <RefreshCw size={13} strokeWidth={2.2} />
              Refresh
            </button>
          </div>
        )}
      </div>

      <div
        id="disc-yt-results"
        className="disc-results discover-page-results"
        ref={resultsContainerRef}
        onScroll={handleResultsScroll}
      >
        {showInitialSkeleton && (
          <div className="yt-skeleton-list" aria-label="Loading tracks">
            {Array.from({ length: 8 }).map((_, idx) => (
              <YouTubeSkeletonCard key={`init-sk-${idx}`} index={idx} />
            ))}
          </div>
        )}

        {isSearchingMode && !showInitialSkeleton && error && searchItems.length === 0 && (
          <p className="disc-empty-hint">
            {error.message === 'No internet connection'
              ? 'No internet connection'
              : error.name === 'AbortError' || error.message?.includes('timeout')
                ? 'Server timeout. Please try again.'
                : error.message === 'Failed to fetch'
                  ? 'Server unreachable. Please check connection.'
                  : 'Search failed'}
          </p>
        )}

        {isSearchingMode && !showInitialSkeleton && !error && searchItems.length === 0 && (
          <p className="disc-empty-hint">No results found for &ldquo;<EmojiText text={activeQuery} />&rdquo;</p>
        )}

        {!isSearchingMode && !showInitialSkeleton && !navigator.onLine && (
          <p className="disc-empty-hint">Connect to the internet to load personalized song suggestions.</p>
        )}

        {!isSearchingMode && !showInitialSkeleton && navigator.onLine && recsError && recItems.length === 0 && (
          <p className="disc-empty-hint">Could not load taste suggestions right now. Type above to search directly.</p>
        )}

        {!isSearchingMode && !showInitialSkeleton && navigator.onLine && !recsError && recItems.length === 0 && (
          <p className="disc-empty-hint">No suggestions yet. Type any song or artist above to search.</p>
        )}

        {isSearchingMode &&
          !showInitialSkeleton &&
          searchItems.map((item) => (
            <YouTubeResultCard key={item.id} item={item} onDownloaded={handleDownloaded} />
          ))}

        {!isSearchingMode &&
          !showInitialSkeleton &&
          recItems.map((item) => (
            <YouTubeResultCard key={`rec-${item.id}`} item={item} onDownloaded={handleDownloaded} />
          ))}

        {((isSearchingMode && isFetchingNextPage) || (!isSearchingMode && recsFetchingMore)) && (
          <div className="yt-skeleton-list" aria-label="Loading more results">
            {Array.from({ length: 4 }).map((_, idx) => (
              <YouTubeSkeletonCard key={`more-sk-${idx}`} index={idx} />
            ))}
          </div>
        )}

        {isSearchingMode && isFetchNextPageError && searchItems.length > 0 && (
          <div className="yt-load-more-status">
            <button
              type="button"
              className="btn-glass btn-small"
              onClick={() => fetchNextPage()}
            >
              Retry loading more
            </button>
          </div>
        )}

        {((isSearchingMode && !isLoading && hasNextPage) || (!isSearchingMode && !recsLoading && hasMoreRecs)) && (
          <div ref={loadMoreSentinelRef} className="yt-scroll-sentinel" aria-hidden="true" />
        )}

        {((isSearchingMode && !isLoading && !hasNextPage && searchItems.length > 0) ||
          (!isSearchingMode && !recsLoading && !hasMoreRecs && recItems.length > 0)) && (
          <p className="yt-end-hint">End of results</p>
        )}
      </div>
    </div>
  );
}
