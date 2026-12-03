import { useMemo } from 'react';
import { PlaybackControls, usePlayback, type VisualizerProps } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, solver, type CryostasisTraceFrame } from '../../shared';
import { ShipMapSvg } from './ShipMapSvg';

type VizOutcome =
  | { readonly ok: true; readonly frames: readonly CryostasisTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceOutcome(rawInput: string): VizOutcome {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({ frame }: { readonly frame: CryostasisTraceFrame }) {
  return (
    <div className="meta-row" style={{ margin: 0 }}>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Phase: {frame.phase}
      </span>
      <span className="badge">Room: {frame.currentRoom}</span>
      <span className="badge">Cmd: {frame.command}</span>
      <span className="badge">Rooms: {frame.rooms.length}</span>
      {frame.weightFeedback !== null ? (
        <span
          className="badge"
          style={{
            borderColor: frame.weightFeedback === 'exact' ? 'var(--ok)' : 'var(--gold)',
            color: frame.weightFeedback === 'exact' ? 'var(--ok)' : 'var(--gold)',
          }}
        >
          Sensor: {frame.weightFeedback}
        </span>
      ) : null}
      {frame.password !== null ? (
        <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
          Airlock: {frame.password}
        </span>
      ) : null}
    </div>
  );
}

function InventoryPanel({ frame }: { readonly frame: CryostasisTraceFrame }) {
  const heldText = frame.inventory.length > 0 ? frame.inventory.join(', ') : 'none';
  const hazardText = frame.hazards.length > 0 ? frame.hazards.join(', ') : 'none';
  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: '8px',
        padding: '0.55rem 0.7rem',
        background: 'var(--surface)',
        fontSize: '0.82rem',
        color: 'var(--text)',
        display: 'grid',
        gap: '0.25rem',
      }}
    >
      <div>
        <strong>Held Inventory ({frame.inventory.length}):</strong>{' '}
        <span style={{ color: 'var(--ok)' }}>{heldText}</span>
      </div>
      <div>
        <strong>Skipped Hazards ({frame.hazards.length}):</strong>{' '}
        <span style={{ color: 'var(--err)' }}>{hazardText}</span>
      </div>
    </div>
  );
}

/** Interactive starship exploration and weight-search visualizer for 2019 Day 25 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  const outcome = useMemo(() => buildTraceOutcome(rawInput), [rawInput]);
  const frames = outcome.ok ? outcome.frames : [];
  const playback = usePlayback(frames.length, rawInput, 260);

  if (!outcome.ok) {
    return (
      <div className="stack">
        <p className="error-text" style={{ color: 'var(--err)' }}>
          Unable to visualize input: {outcome.message}
        </p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <TelemetryBadges frame={frame} />
      <ShipMapSvg frame={frame} />
      <InventoryPanel frame={frame} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
