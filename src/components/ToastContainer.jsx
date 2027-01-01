// src/components/ToastContainer.jsx
// Framer Motion AnimatePresence toast stacks (left, right, bottom).

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUIStore } from '../stores/useUIStore.js';
import EmojiText from './AppleEmoji.jsx';

const MOTION_VARIANTS = {
  FromBottom: {
    initial: { opacity: 0, y: 20, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 12, scale: 0.96 },
  },
  FromRight: {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 40 },
  },
  FromLeft: {
    initial: { opacity: 0, x: -40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  },
};

function ToastItem({ toast }) {
  const [copied, setCopied] = useState(false);
  const pos = toast.position || 'FromBottom';
  const variant = MOTION_VARIANTS[pos] || MOTION_VARIANTS.FromBottom;
  const isError = toast.colorType === 'red';
  const isLoading = toast.colorType === 'loading' || toast.colorType === 'spinner';

  const handleClick = () => {
    if (!isError) return;
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(toast.message).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }).catch(() => {});
    }
  };

  return (
    <motion.div
      layout
      className={`toast toast-${pos.toLowerCase()} toast-visible`}
      style={{
        transition: 'none',
        cursor: isError ? 'pointer' : undefined,
      }}
      title={isError ? 'Click to copy error message' : undefined}
      onClick={handleClick}
      initial={variant.initial}
      animate={variant.animate}
      exit={variant.exit}
      transition={{ duration: 0.22, ease: [0.34, 1.4, 0.64, 1] }}
    >
      {isLoading ? (
        <motion.div
          className="toast-spinner"
          style={{ animation: 'none' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 0.75, repeat: Infinity, ease: 'linear' }}
        />
      ) : toast.colorType && toast.colorType !== 'none' ? (
        <div className={`toast-circle circle-${toast.colorType}`} />
      ) : null}
      <span className="toast-msg">{copied ? 'Copied to clipboard!' : <EmojiText text={toast.message} />}</span>
    </motion.div>
  );
}

export default function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts);

  const left = toasts.filter((t) => t.position === 'FromLeft');
  const right = toasts.filter((t) => t.position === 'FromRight');
  const bottom = toasts.filter((t) => t.position !== 'FromLeft' && t.position !== 'FromRight');

  return (
    <>
      <div id="toast-container-left" className="toast-container-left" aria-live="polite">
        <AnimatePresence initial={false}>
          {left.map((t) => <ToastItem key={t.id} toast={t} />)}
        </AnimatePresence>
      </div>
      <div id="toast-container-right" className="toast-container-right" aria-live="polite">
        <AnimatePresence initial={false}>
          {right.map((t) => <ToastItem key={t.id} toast={t} />)}
        </AnimatePresence>
      </div>
      <div id="toast-container-bottom" className="toast-container-bottom" aria-live="polite">
        <AnimatePresence initial={false}>
          {bottom.map((t) => <ToastItem key={t.id} toast={t} />)}
        </AnimatePresence>
      </div>
    </>
  );
}
