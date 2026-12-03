import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MarbleManiaSolver,
  type MarbleTraceFrame,
} from '../index';
import { MarbleRingSvg } from './MarbleRingSvg';

export interface MarbleVisualizerProps {
  readonly rawInput: string;
  readonly solver: MarbleManiaSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly MarbleTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: MarbleManiaSolver): TraceResult {
  try {
    const spec = solver.parse(rawInput);
    const frames = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  frame,
  isFinal,
  policyLabel,
}: {
  readonly frame: MarbleTraceFrame;
  readonly isFinal: boolean;
  readonly policyLabel: string;
}) {
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">
        Marble: {frame.marble.toLocaleString()}/{frame.totalMarbles.toLocaleString()}
      </span>
      <span className="badge">Circle: {frame.circleSize.toLocaleString()}</span>
      <span className="badge">
        {frame.activePlayer === 0 ? 'Turn: Init' : `Elf #${frame.activePlayer}`}
      </span>
      {frame.removedMarble !== null && (
        <span className="badge gold">
          +{frame.scoredThisTurn.toLocaleString()} (rem #{frame.removedMarble.toLocaleString()})
        </span>
      )}
      <span className={isFinal ? 'badge status-solved' : 'badge'}>
        High Score: {frame.highScore.toLocaleString()}
      </span>
    </div>
  );
}

function MarbleLegend() {
  return (
    <div className="chart-legend muted" aria-label="Marble circle legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--accent)' }} />
        Current Marble
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--gold)' }} />
        Multiple of 23
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '8px', borderTopColor: 'var(--ok)' }} />
        Leading Elf
      </span>
    </div>
  );
}

/** Shared interactive Marble Mania visualizer for AoC 2018 Day 9 Parts 1 & 2. */
export function MarbleVisualizer({ rawInput, solver }: MarbleVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 180);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  return (
    <div className="stack">
      <TelemetryBadges frame={frame} isFinal={isFinal} policyLabel={solver.policyLabel} />
      <MarbleRingSvg frame={frame} policyLabel={solver.policyLabel} />
      <MarbleLegend />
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
