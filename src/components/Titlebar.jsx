// src/components/Titlebar.jsx
// Custom thin frameless title bar (Electron only) — IDs preserved for electron-preload.js
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Square, X } from 'lucide-react';
import { useLibraryStore } from '../stores/useLibraryStore.js';
import EmojiText from './AppleEmoji.jsx';

export default function Titlebar() {
  const titlebarPage = useLibraryStore((s) => s.titlebarPage);

  const minimize = () => window.electronAPI?.minimize?.();
  const maximize = () => window.electronAPI?.maximize?.();
  const close = () => {
    if (window.electronAPI?.close) window.electronAPI.close();
    else if (window.electronAPI?.quit) window.electronAPI.quit();
  };

  return (
    <header id="custom-titlebar" className="custom-titlebar">
      <div className="custom-titlebar-drag" id="custom-titlebar-drag">
        <div className="custom-titlebar-brand">
          <img src="/assets/logo.png" alt="Baladio" className="custom-titlebar-logo" />
          <span className="custom-titlebar-brand-name">Baladio</span>
        </div>
      </div>
      <div className="custom-titlebar-center" id="custom-titlebar-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={titlebarPage || 'Home'}
            className="custom-titlebar-page-text"
            id="custom-titlebar-page-text"
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.14 }}
          >
            <EmojiText text={titlebarPage || 'Home'} />
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="custom-titlebar-controls">
        <button id="win-btn-minimize" className="custom-titlebar-btn" title="Minimize" onClick={minimize}>
          <Minus size={11} strokeWidth={2} />
        </button>
        <button id="win-btn-maximize" className="custom-titlebar-btn" title="Maximize" onClick={maximize}>
          <span id="win-icon-max" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <Square size={10} strokeWidth={2} />
          </span>
        </button>
        <button id="win-btn-close" className="custom-titlebar-btn custom-titlebar-btn-close" title="Close" onClick={close}>
          <X size={12} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
