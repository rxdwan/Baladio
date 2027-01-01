// src/WidgetApp.jsx
// Desktop Floating Widget Electron host window powered by shared DesktopWidgetView.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import DesktopWidgetView, { computeDominantWidgetVars } from './components/DesktopWidgetView.jsx';

const INITIAL_PLAYBACK = {
  hasSong: false,
  songId: null,
  title: 'No song playing',
  artist: 'Baladio',
  duration: 0,
  currentTime: 0,
  isPlaying: false,
  loopMode: 0,
  coverUrl: '',
  primaryColor: '192, 132, 252',
  secondaryColor: '30, 20, 50',
};

const INITIAL_CONFIG = {
  enabled: true,
  trigger: 'both',
  kind: 'card',
  theme: 'standard',
  priority: 'top',
};

export default function WidgetApp() {
  const [playback, setPlayback] = useState(INITIAL_PLAYBACK);
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const isDraggingRef = useRef(false);
  const liveTimingRef = useRef({ currentTime: 0, duration: 0, isPlaying: false, syncedAt: performance.now() });

  const kind = config.kind || 'card';
  const theme = config.theme || 'standard';

  // Keep body kind-* class synced (used by /widgets/style.css pill clip-path)
  useEffect(() => {
    document.body.id = 'widget-body';
    document.body.classList.remove('kind-pill', 'kind-card', 'kind-mini');
    document.body.classList.add(`kind-${kind}`);
  }, [kind]);

  // Apply dominant artwork palette CSS variables on documentElement
  useEffect(() => {
    const vars = computeDominantWidgetVars(
      playback.primaryColor || '192, 132, 252',
      playback.secondaryColor || '30, 20, 50'
    );
    const rootStyle = document.documentElement.style;
    for (const [k, v] of Object.entries(vars)) {
      rootStyle.setProperty(k, v);
    }
  }, [playback.primaryColor, playback.secondaryColor]);

  // IPC state + config subscriptions
  useEffect(() => {
    const api = window.electronAPI;
    if (!api) return undefined;

    const unsubState = api.onWidgetState?.((state) => {
      if (!state) return;
      liveTimingRef.current = {
        currentTime: state.currentTime || 0,
        duration: state.duration || 0,
        isPlaying: Boolean(state.isPlaying),
        syncedAt: performance.now(),
      };
      setPlayback((prev) => ({ ...prev, ...state }));
    });
    const unsubConfig = api.onWidgetConfig?.((cfg) => {
      if (cfg) setConfig((prev) => ({ ...prev, ...cfg }));
    });

    api.getWidgetSettings?.()
      .then((cfg) => {
        if (cfg) setConfig((prev) => ({ ...prev, ...cfg }));
      })
      .catch(() => {});

    return () => {
      if (typeof unsubState === 'function') unsubState();
      if (typeof unsubConfig === 'function') unsubConfig();
    };
  }, []);

  // Left-click drag handle window movement using pointer capture (never cancels on edge/mouseleave)
  useEffect(() => {
    let activePointerId = null;
    let captureTarget = null;

    const onContextMenu = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const onPointerDown = (e) => {
      if (e.button !== 0) return;
      const handle = e.target.closest('.drag-handle');
      if (!handle) return;
      e.preventDefault();
      e.stopPropagation();
      isDraggingRef.current = true;
      activePointerId = e.pointerId;
      captureTarget = handle;
      try { handle.setPointerCapture(e.pointerId); } catch {}
      document.body.classList.add('is-dragging');
      window.electronAPI?.widgetDragStart?.({ screenX: e.screenX, screenY: e.screenY });
    };
    const onPointerMove = (e) => {
      if (!isDraggingRef.current) return;
      e.preventDefault();
      window.electronAPI?.widgetDragMove?.({ screenX: e.screenX, screenY: e.screenY });
    };
    const stopDrag = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      if (captureTarget && activePointerId !== null) {
        try { captureTarget.releasePointerCapture(activePointerId); } catch {}
      }
      activePointerId = null;
      captureTarget = null;
      document.body.classList.remove('is-dragging');
      window.electronAPI?.widgetDragEnd?.();
    };
    const onPointerUp = (e) => {
      if (e.button === 0 || activePointerId === e.pointerId) stopDrag();
    };

    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', stopDrag);
    window.addEventListener('blur', stopDrag);
    return () => {
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', stopDrag);
      window.removeEventListener('blur', stopDrag);
    };
  }, []);

  const handleDoubleClick = useCallback((e) => {
    if (e.target.closest('button, .wavy-seek-container, .drag-handle')) return;
    window.electronAPI?.widgetRestoreMain?.();
  }, []);

  const onSeek = useCallback((targetTime) => {
    liveTimingRef.current = {
      ...liveTimingRef.current,
      currentTime: targetTime,
      syncedAt: performance.now(),
    };
    setPlayback((prev) => ({ ...prev, currentTime: targetTime }));
    window.electronAPI?.widgetSeek?.(targetTime);
  }, []);

  const getWidgetLiveProgress = useCallback(() => {
    const t = liveTimingRef.current;
    if (!t.isPlaying) return { currentTime: t.currentTime, duration: t.duration, isPlaying: false };
    const elapsed = (performance.now() - t.syncedAt) / 1000;
    const est = Math.min(t.duration || Infinity, Math.max(0, t.currentTime + elapsed));
    return { currentTime: est, duration: t.duration, isPlaying: true };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div id="widget-root" className={`widget-root kind-${kind} theme-${theme}`}>
        <DesktopWidgetView
          kind={kind}
          theme={theme}
          playback={playback}
          getLiveProgress={getWidgetLiveProgress}
          onPrev={() => window.electronAPI?.widgetPrev?.()}
          onTogglePlay={() => window.electronAPI?.widgetTogglePlay?.()}
          onNext={() => window.electronAPI?.widgetNext?.()}
          onRandom={() => window.electronAPI?.widgetRandom?.()}
          onLoop={() => window.electronAPI?.widgetLoop?.()}
          onSeek={onSeek}
          onRestoreMain={() => window.electronAPI?.widgetRestoreMain?.()}
          onClose={() => window.electronAPI?.widgetClose?.()}
          onDoubleClick={handleDoubleClick}
        />
      </div>
    </MotionConfig>
  );
}
