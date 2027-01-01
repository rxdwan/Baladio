// src/components/ExploreView.jsx
// Explore songs view wrapping virtualized ExploreSongs grid with count badge and live-synced Framer Motion refresh spinner.
import React, { useRef, useState } from 'react';
import { animate, motion, useAnimationFrame, useMotionValue } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import { refreshLibrary, showToast } from '../engine/playback.js';
import ExploreSongs from './ExploreSongs.jsx';

export default function ExploreView() {
  const allSongs = useLibraryStore((s) => s.allSongs);
  const [refreshing, setRefreshing] = useState(false);
  const busyRef = useRef(false);
  const spinningRef = useRef(false);
  const rotate = useMotionValue(0);
  const settleControlsRef = useRef(null);

  // Spin continuously at steady velocity for the entire duration of the refresh call
  useAnimationFrame((_, delta) => {
    if (!spinningRef.current) return;
    const dt = Math.min(delta, 50) / 1000;
    rotate.set(rotate.get() + dt * 520);
  });

  const handleRefresh = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    settleControlsRef.current?.stop();
    spinningRef.current = true;
    setRefreshing(true);

    try {
      await refreshLibrary();
      showToast('Library refreshed', 'FromBottom', 'green', 1800);
    } catch {
      showToast('Failed to refresh library', 'FromBottom', 'red');
    } finally {
      spinningRef.current = false;
      const current = rotate.get();
      // Land cleanly on the next 360° boundary right after refresh finishes
      const nextStop = Math.ceil((current + 60) / 360) * 360;
      const remDeg = nextStop - current;
      const settleDur = Math.max(0.28, Math.min(0.65, remDeg / 480));
      settleControlsRef.current = animate(rotate, nextStop, {
        duration: settleDur,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          rotate.set(nextStop % 360);
        },
      });
      busyRef.current = false;
      setRefreshing(false);
    }
  };

  return (
    <div id="view-explore" className="view active">
      <section className="songs-section">
        <div className="section-header-row">
          <h2>
            All Songs{' '}
            <span id="explore-count" className="explore-count-badge">
              {allSongs.length ? `${allSongs.length} songs` : ''}
            </span>
          </h2>
          <motion.button
            id="btn-refresh-explore"
            className="btn-icon"
            title="Refresh Library"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleRefresh}
            disabled={refreshing}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.span style={{ rotate, display: 'inline-flex', alignItems: 'center' }}>
              <RefreshCw size={18} strokeWidth={2} />
            </motion.span>
          </motion.button>
        </div>
        <ExploreSongs />
      </section>
    </div>
  );
}
