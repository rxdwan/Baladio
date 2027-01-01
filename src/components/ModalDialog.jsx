// src/components/ModalDialog.jsx
// Accessible Radix UI Dialog combined with Framer Motion AnimatePresence.
// Preserves all existing Baladio CSS backdrop & modal classes.

import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';

export default function ModalDialog({
  open,
  onClose,
  id,
  backdropClassName = 'modal-backdrop',
  contentClassName = 'glass-panel modal',
  backdropStyle,
  contentStyle,
  title = 'Dialog',
  onOpenAutoFocus,
  children,
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                id={id}
                className={backdropClassName}
                style={{ ...backdropStyle, animation: 'none' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <Dialog.Content
                  asChild
                  aria-describedby={undefined}
                  onOpenAutoFocus={onOpenAutoFocus}
                >
                  <motion.div
                    className={contentClassName}
                    style={{ ...contentStyle, animation: 'none' }}
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 8 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Dialog.Title style={{ display: 'none' }}>{title}</Dialog.Title>
                    {children}
                  </motion.div>
                </Dialog.Content>
              </motion.div>
            </Dialog.Overlay>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
