import React from 'react';
import * as Slider from '@radix-ui/react-slider';
import { motion } from 'framer-motion';
import { SlidersHorizontal, RotateCcw, Orbit, Sparkles, AudioWaveform } from 'lucide-react';

function FxSliderControl({
  id,
  valueId,
  label,
  title,
  min,
  max,
  step,
  value,
  defaultValue,
  formatValue,
  bipolar = false,
  onChange,
  onResetSingle,
}) {
  const isModified = Math.abs(value - defaultValue) > 1e-4;
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const bipolarLeft = Math.min(50, pct);
  const bipolarWidth = Math.abs(pct - 50);

  return (
    <div className="fx-control">
      <div className="fx-control-head">
        <label
          htmlFor={id}
          title={title ? `${title} (Double-click to reset)` : 'Double-click to reset'}
          onDoubleClick={onResetSingle}
        >
          {label}
        </label>
        <span
          id={valueId}
          className={`cfg-val fx-val-pill${isModified ? ' is-modified' : ''}`}
          title="Double-click to reset"
          onDoubleClick={onResetSingle}
        >
          {formatValue(value)}
        </span>
      </div>

      <Slider.Root
        id={id}
        className="fx-slider-root"
        min={min}
        max={max}
        step={step}
        value={[value]}
        aria-label={label}
        onValueChange={([next]) => onChange(next)}
      >
        <Slider.Track className="fx-slider-track">
          {bipolar ? (
            <>
              <span className="fx-slider-center-tick" aria-hidden="true" />
              <span
                className="fx-slider-bipolar-fill"
                style={{ left: `${bipolarLeft}%`, width: `${bipolarWidth}%` }}
                aria-hidden="true"
              />
              <Slider.Range className="fx-slider-range fx-slider-range--hidden" />
            </>
          ) : (
            <Slider.Range className="fx-slider-range" />
          )}
        </Slider.Track>
        <Slider.Thumb className="fx-slider-thumb" />
      </Slider.Root>
    </div>
  );
}

export default function EffectConfigPopover({
  panelRef,
  fx,
  defaults,
  reverbMode,
  is8DActive,
  is8DSplitActive,
  reverbActive,
  isDeepActive,
  onUpdateFx,
  onSelectReverbMode,
  onResetFx,
  onToggle8D,
  onToggleSplit8D,
  onToggleReverb,
  onToggleDeep,
}) {
  const anyModified =
    Math.abs(fx.speed - defaults.speed) > 1e-4 ||
    Math.abs(fx.sideSpeed - defaults.sideSpeed) > 1e-4 ||
    Math.abs(fx.wet - defaults.wet) > 1e-4 ||
    Math.abs(fx.dry - defaults.dry) > 1e-4 ||
    Math.abs(fx.dur - defaults.dur) > 1e-4 ||
    Math.abs(fx.damp - defaults.damp) > 1e-4 ||
    Math.abs(fx.bass - defaults.bass) > 1e-4 ||
    Math.abs(fx.treble - defaults.treble) > 1e-4;

  return (
    <motion.div
      ref={panelRef}
      id="effect-config-panel"
      className="effect-config-panel glass-panel"
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="fx-panel-header">
        <div className="fx-panel-title-wrap">
          <span className="fx-panel-icon" aria-hidden="true">
            <SlidersHorizontal size={14} strokeWidth={2.2} />
          </span>
          <h4 className="effect-config-title">Audio Effects</h4>
        </div>

        <button
          id="btn-effect-reset"
          type="button"
          className="fx-reset-btn"
          disabled={!anyModified}
          onClick={onResetFx}
          title="Reset all parameters to default"
        >
          <RotateCcw size={12} strokeWidth={2.2} />
          <span>Reset</span>
        </button>
      </div>

      <div className="fx-sections">
        {/* Spatial 8D */}
        <section className="fx-section">
          <div className="fx-section-head">
            <div className="fx-section-label">
              <Orbit size={13} strokeWidth={2.1} />
              <span>Spatial 8D</span>
            </div>
            <div className="fx-section-actions">
              <button
                type="button"
                className={`fx-chip${is8DActive ? ' is-on' : ''}`}
                onClick={onToggle8D}
              >
                {is8DActive ? 'On' : 'Off'}
              </button>
              {is8DActive && (
                <button
                  type="button"
                  className={`fx-chip${is8DSplitActive ? ' is-on' : ''}`}
                  onClick={onToggleSplit8D}
                  title="Split vocals & beat into independent orbits"
                >
                  Split
                </button>
              )}
            </div>
          </div>

          <div className="fx-grid-2col">
            <FxSliderControl
              id="cfg-8d-speed"
              valueId="cfg-8d-speed-val"
              label="Orbit Speed"
              min={0.1}
              max={2}
              step={0.05}
              value={fx.speed}
              defaultValue={defaults.speed}
              formatValue={(v) => `${v.toFixed(2)}×`}
              onChange={(v) => onUpdateFx('speed', '8dSpeed', v)}
              onResetSingle={() => onUpdateFx('speed', '8dSpeed', defaults.speed)}
            />
            <FxSliderControl
              id="cfg-8d-side-speed"
              valueId="cfg-8d-side-speed-val"
              label="Layer Drift"
              title="Side stem orbit speed when Split 8D is active"
              min={-2}
              max={2}
              step={0.05}
              value={fx.sideSpeed}
              defaultValue={defaults.sideSpeed}
              bipolar
              formatValue={(v) => `${v > 0 ? '+' : ''}${v.toFixed(2)}×`}
              onChange={(v) => onUpdateFx('sideSpeed', '8dSideSpeed', v)}
              onResetSingle={() => onUpdateFx('sideSpeed', '8dSideSpeed', defaults.sideSpeed)}
            />
          </div>
        </section>

        {/* Reverb */}
        <section className="fx-section">
          <div className="fx-section-head">
            <div className="fx-section-label">
              <Sparkles size={13} strokeWidth={2.1} />
              <span>Reverb</span>
              <button
                type="button"
                className={`fx-chip${reverbActive ? ' is-on' : ''}`}
                onClick={onToggleReverb}
              >
                {reverbActive ? 'On' : 'Off'}
              </button>
            </div>

            <div id="reverb-mode-toggle" className="fx-segmented">
              {['plate', 'room'].map((mode) => {
                const active = reverbMode === mode;
                return (
                  <button
                    key={mode}
                    id={`btn-reverb-${mode}`}
                    type="button"
                    className={`fx-seg-btn${active ? ' is-active' : ''}`}
                    onClick={(e) => onSelectReverbMode(mode, e)}
                  >
                    {active && (
                      <motion.span
                        layoutId="fx-reverb-pill"
                        className="fx-seg-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="fx-seg-text">
                      {mode === 'plate' ? 'Plate' : 'Room'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="fx-grid-2col">
            <FxSliderControl
              id="cfg-reverb-wet"
              valueId="cfg-reverb-wet-val"
              label="Echo Level"
              title="Reverb wet mix"
              min={0}
              max={1}
              step={0.01}
              value={fx.wet}
              defaultValue={defaults.wet}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onUpdateFx('wet', 'reverbWet', v)}
              onResetSingle={() => onUpdateFx('wet', 'reverbWet', defaults.wet)}
            />
            <FxSliderControl
              id="cfg-reverb-dry"
              valueId="cfg-reverb-dry-val"
              label="Original"
              title="Reverb dry mix"
              min={0}
              max={1}
              step={0.01}
              value={fx.dry}
              defaultValue={defaults.dry}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onUpdateFx('dry', 'reverbDry', v)}
              onResetSingle={() => onUpdateFx('dry', 'reverbDry', defaults.dry)}
            />
            <FxSliderControl
              id="cfg-reverb-dur"
              valueId="cfg-reverb-dur-val"
              label="Decay Tail"
              title="Reverb tail duration"
              min={0.5}
              max={6}
              step={0.1}
              value={fx.dur}
              defaultValue={defaults.dur}
              formatValue={(v) => `${v.toFixed(1)}s`}
              onChange={(v) => onUpdateFx('dur', 'reverbDuration', v)}
              onResetSingle={() => onUpdateFx('dur', 'reverbDuration', defaults.dur)}
            />
            <FxSliderControl
              id="cfg-reverb-damp"
              valueId="cfg-reverb-damp-val"
              label="Warmth"
              title="High-frequency acoustic damping"
              min={0}
              max={1}
              step={0.05}
              value={fx.damp}
              defaultValue={defaults.damp}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => onUpdateFx('damp', 'reverbDamping', v)}
              onResetSingle={() => onUpdateFx('damp', 'reverbDamping', defaults.damp)}
            />
          </div>
        </section>

        {/* Tone & EQ */}
        <section className="fx-section">
          <div className="fx-section-head">
            <div className="fx-section-label">
              <AudioWaveform size={13} strokeWidth={2.1} />
              <span>Tone &amp; EQ</span>
            </div>
            <button
              type="button"
              className={`fx-chip${isDeepActive ? ' is-on' : ''}`}
              onClick={onToggleDeep}
              title="Disable pitch preservation when changing speed"
            >
              Deep {isDeepActive ? 'On' : 'Off'}
            </button>
          </div>

          <div className="fx-grid-2col">
            <FxSliderControl
              id="cfg-bass"
              valueId="cfg-bass-val"
              label="Bass"
              min={-12}
              max={12}
              step={0.5}
              value={fx.bass}
              defaultValue={defaults.bass}
              bipolar
              formatValue={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} dB`}
              onChange={(v) => onUpdateFx('bass', 'bass', v)}
              onResetSingle={() => onUpdateFx('bass', 'bass', defaults.bass)}
            />
            <FxSliderControl
              id="cfg-treble"
              valueId="cfg-treble-val"
              label="Treble"
              min={-12}
              max={12}
              step={0.5}
              value={fx.treble}
              defaultValue={defaults.treble}
              bipolar
              formatValue={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} dB`}
              onChange={(v) => onUpdateFx('treble', 'treble', v)}
              onResetSingle={() => onUpdateFx('treble', 'treble', defaults.treble)}
            />
          </div>
        </section>
      </div>
    </motion.div>
  );
}
