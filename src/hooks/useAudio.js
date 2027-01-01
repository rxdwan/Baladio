/**
 * src/hooks/useAudio.js
 *
 * React hook that exposes the audio engine singleton.
 * Returns stable refs — NEVER causes re-renders.
 * Components call engine functions directly; they don't store
 * audio nodes or playback position in React state.
 */
import { useRef, useEffect } from 'react';
import * as Audio from '../engine/audio.js';

export function useAudio() {
  // Keep a stable ref to the engine module so components can call functions
  // without closures going stale. This ref never changes identity.
  const engineRef = useRef(Audio);

  // Register the audio element as soon as the hook mounts in the player
  useEffect(() => {
    const el = document.getElementById('audio-element');
    if (el) Audio.setAudioElement(el);

    // Tab visibility: hand off to engine handler
    const onVisibility = () => Audio.handleVisibilityChange();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return engineRef.current;
}
