// src/components/ImageCropperModal.jsx
// Interactive 1:1 square image cropper using Radix UI Dialog + Framer Motion.
// Ensures nested dialog stacking works cleanly inside CreatePlaylistModal / PlaylistCoverModal.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { useUIStore } from '../stores/useUIStore.js';

const CROP_FRAME_SIZE = 260;
const CROP_EXPORT_SIZE = 600;

export default function ImageCropperModal() {
  const { open, image, title } = useUIStore((s) => s.cropperModal);
  const closeCropperModal = useUIStore((s) => s.closeCropperModal);
  const addToast = useUIStore((s) => s.addToast);

  const [zoom, setZoom] = useState(1.0);
  const [dragging, setDragging] = useState(false);

  const canvasRef = useRef(null);
  const stateRef = useRef({
    zoom: 1.0,
    minScale: 1.0,
    scale: 1.0,
    panX: 0,
    panY: 0,
    rotation: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
  });

  const clampPan = useCallback(() => {
    if (!image) return;
    const st = stateRef.current;
    const isRotated = st.rotation % 180 !== 0;
    const w = isRotated ? image.naturalHeight : image.naturalWidth;
    const h = isRotated ? image.naturalWidth : image.naturalHeight;
    const renderedW = w * st.scale;
    const renderedH = h * st.scale;
    const maxPanX = Math.max(0, (renderedW - CROP_FRAME_SIZE) / 2);
    const maxPanY = Math.max(0, (renderedH - CROP_FRAME_SIZE) / 2);
    st.panX = Math.max(-maxPanX, Math.min(maxPanX, st.panX));
    st.panY = Math.max(-maxPanY, Math.min(maxPanY, st.panY));
  }, [image]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const ctx = canvas.getContext('2d');
    const st = stateRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2 + st.panX, canvas.height / 2 + st.panY);
    ctx.rotate((st.rotation * Math.PI) / 180);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const nw = image.naturalWidth;
    const nh = image.naturalHeight;
    ctx.drawImage(image, (-nw * st.scale) / 2, (-nh * st.scale) / 2, nw * st.scale, nh * st.scale);
    ctx.restore();
  }, [image]);

  const initCropState = useCallback(() => {
    if (!image) return;
    const st = stateRef.current;
    const isRotated = st.rotation % 180 !== 0;
    const w = isRotated ? image.naturalHeight : image.naturalWidth;
    const h = isRotated ? image.naturalWidth : image.naturalHeight;
    st.minScale = Math.max(CROP_FRAME_SIZE / w, CROP_FRAME_SIZE / h);
    st.scale = st.minScale * st.zoom;
    clampPan();
  }, [image, clampPan]);

  const applyZoom = useCallback((val) => {
    const clamped = Math.max(1.0, Math.min(3.0, val));
    const st = stateRef.current;
    st.zoom = clamped;
    st.scale = st.minScale * clamped;
    setZoom(clamped);
    clampPan();
    drawCanvas();
  }, [clampPan, drawCanvas]);

  useEffect(() => {
    if (!open || !image) return;
    stateRef.current = {
      zoom: 1.0,
      minScale: 1.0,
      scale: 1.0,
      panX: 0,
      panY: 0,
      rotation: 0,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
    };
    setZoom(1.0);
    setDragging(false);
    initCropState();
    // Draw on next frame once Portal canvas is mounted
    const id = requestAnimationFrame(() => drawCanvas());
    return () => cancelAnimationFrame(id);
  }, [open, image, initCropState, drawCanvas]);

  useEffect(() => {
    if (!open) return;
    const onMouseMove = (e) => {
      const st = stateRef.current;
      if (!st.isDragging) return;
      st.panX = e.clientX - st.dragStartX;
      st.panY = e.clientY - st.dragStartY;
      clampPan();
      drawCanvas();
    };
    const onMouseUp = () => {
      if (stateRef.current.isDragging) {
        stateRef.current.isDragging = false;
        setDragging(false);
      }
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [open, clampPan, drawCanvas]);

  const handleConfirm = () => {
    if (!image) return;
    const st = stateRef.current;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CROP_EXPORT_SIZE;
    exportCanvas.height = CROP_EXPORT_SIZE;
    const expCtx = exportCanvas.getContext('2d');
    expCtx.imageSmoothingEnabled = true;
    expCtx.imageSmoothingQuality = 'high';
    expCtx.fillStyle = '#0a0a0a';
    expCtx.fillRect(0, 0, CROP_EXPORT_SIZE, CROP_EXPORT_SIZE);

    const ratio = CROP_EXPORT_SIZE / CROP_FRAME_SIZE;
    expCtx.save();
    expCtx.translate(
      CROP_EXPORT_SIZE / 2 + st.panX * ratio,
      CROP_EXPORT_SIZE / 2 + st.panY * ratio
    );
    expCtx.rotate((st.rotation * Math.PI) / 180);
    const nw = image.naturalWidth;
    const nh = image.naturalHeight;
    const s = st.scale * ratio;
    expCtx.drawImage(image, (-nw * s) / 2, (-nh * s) / 2, nw * s, nh * s);
    expCtx.restore();

    exportCanvas.toBlob(
      (blob) => {
        if (!blob) {
          addToast('Image processing failed', 'FromBottom', 'red');
          closeCropperModal(null);
          return;
        }
        const file = new File([blob], 'cover.jpg', { type: 'image/jpeg', lastModified: Date.now() });
        const dataUrl = URL.createObjectURL(blob);
        closeCropperModal({ file, blob, dataUrl });
      },
      'image/jpeg',
      0.92
    );
  };

  return (
    <ModalDialog
      open={open}
      onClose={() => closeCropperModal(null)}
      id="image-cropper-modal"
      backdropClassName="modal-backdrop"
      backdropStyle={{ zIndex: 3500 }}
      contentClassName="glass-panel modal cropper-modal"
      title={title}
    >
      <div className="cropper-header">
        <h3 id="cropper-modal-title" style={{ margin: '0 0 6px 0' }}>{title}</h3>
        <p className="cropper-subtitle" style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          Position your artwork in the square below. The image is normalized to 600x600.
        </p>
      </div>

      <div className="cropper-stage-wrap">
        <div
          className={`cropper-stage${dragging ? ' dragging' : ''}`}
          id="cropper-stage"
          onMouseDown={(e) => {
            const st = stateRef.current;
            st.isDragging = true;
            st.dragStartX = e.clientX - st.panX;
            st.dragStartY = e.clientY - st.panY;
            setDragging(true);
          }}
          onTouchStart={(e) => {
            if (e.touches.length === 1) {
              const st = stateRef.current;
              st.isDragging = true;
              st.dragStartX = e.touches[0].clientX - st.panX;
              st.dragStartY = e.touches[0].clientY - st.panY;
            }
          }}
          onTouchMove={(e) => {
            const st = stateRef.current;
            if (st.isDragging && e.touches.length === 1) {
              st.panX = e.touches[0].clientX - st.dragStartX;
              st.panY = e.touches[0].clientY - st.dragStartY;
              clampPan();
              drawCanvas();
            }
          }}
          onTouchEnd={() => { stateRef.current.isDragging = false; }}
          onWheel={(e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.08 : -0.08;
            applyZoom(stateRef.current.zoom + delta);
          }}
        >
          <canvas ref={canvasRef} id="cropper-canvas" width={320} height={320} />
          <div className="cropper-frame-overlay" />
          <div className="cropper-guide-grid">
            <div className="cropper-grid-line ch1" />
            <div className="cropper-grid-line ch2" />
            <div className="cropper-grid-line cv1" />
            <div className="cropper-grid-line cv2" />
          </div>
        </div>
        <div className="cropper-hint">Drag to reposition • Scroll or use slider to zoom</div>
      </div>

      <div className="cropper-controls">
        <button
          type="button"
          className="btn-glass btn-icon-only"
          id="cropper-zoom-out"
          title="Zoom Out"
          style={{ width: 32, height: 32, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => applyZoom(stateRef.current.zoom - 0.15)}
        >
          <ZoomOut size={15} strokeWidth={2} />
        </button>
        <input
          type="range"
          id="cropper-zoom-slider"
          min="1"
          max="3"
          step="0.01"
          value={zoom}
          onChange={(e) => applyZoom(parseFloat(e.target.value))}
          style={{ flex: 1 }}
          title="Zoom"
        />
        <button
          type="button"
          className="btn-glass btn-icon-only"
          id="cropper-zoom-in"
          title="Zoom In"
          style={{ width: 32, height: 32, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => applyZoom(stateRef.current.zoom + 0.15)}
        >
          <ZoomIn size={15} strokeWidth={2} />
        </button>
        <button
          type="button"
          className="btn-glass"
          id="cropper-rotate-btn"
          title="Rotate 90° clockwise"
          style={{ gap: 5, fontSize: '0.8rem', padding: '6px 10px', display: 'inline-flex', alignItems: 'center' }}
          onClick={() => {
            stateRef.current.rotation = (stateRef.current.rotation + 90) % 360;
            initCropState();
            drawCanvas();
          }}
        >
          <RotateCw size={14} strokeWidth={2} />
          Rotate
        </button>
        <button
          type="button"
          className="btn-glass"
          id="cropper-reset-btn"
          title="Reset Framing"
          style={{ fontSize: '0.8rem', padding: '6px 10px' }}
          onClick={() => {
            stateRef.current.zoom = 1.0;
            stateRef.current.rotation = 0;
            stateRef.current.panX = 0;
            stateRef.current.panY = 0;
            setZoom(1.0);
            initCropState();
            drawCanvas();
          }}
        >
          Reset
        </button>
      </div>

      <div className="modal-buttons" style={{ marginTop: 4, justifyContent: 'flex-end', gap: 10 }}>
        <button type="button" className="btn-glass" id="cropper-cancel-btn" onClick={() => closeCropperModal(null)}>
          Cancel
        </button>
        <button type="button" className="btn-glass active-glow" id="cropper-confirm-btn" style={{ minWidth: 120 }} onClick={handleConfirm}>
          Apply &amp; Process
        </button>
      </div>
    </ModalDialog>
  );
}
