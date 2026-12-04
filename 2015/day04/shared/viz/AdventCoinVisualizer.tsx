import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { AdventCoinSolver, DEFAULT_MAX_TRACE_STEPS, type MiningFrame } from '../index';
import { MinerDigestView } from './MinerDigestView';

export interface AdventCoinVisualizerProps {
  readonly rawInput: string;
  readonly solver: AdventCoinSolver;
}

type TraceState =
  | { readonly ok: true; readonly secretKey: string; readonly frames: readonly MiningFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: AdventCoinSolver): TraceState {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, secretKey: parsed.secretKey, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive MD5 prefix-mining visualizer for AoC 2015 Day 4. */
export function AdventCoinVisualizer({ rawInput, solver }: AdventCoinVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 260);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const prefix = '0'.repeat(solver.targetZeros);

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Target: {prefix}…</span>
        <span className="badge">Milestones: {frames.length}</span>
        <span className="badge" style={{ color: frame.found ? 'var(--ok)' : 'var(--gold)' }}>
          {frame.found ? `Solved at #${frame.nonce.toLocaleString()}` : 'Scanning Milestones'}
        </span>
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Nonce</span>
          <strong>{frame.nonce.toLocaleString()}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Target Prefix</span>
          <strong>{solver.targetZeros} zeros</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Best Zeros Found</span>
          <strong style={{ color: frame.bestZerosSoFar >= solver.targetZeros ? 'var(--ok)' : 'var(--gold)' }}>
            {frame.bestZerosSoFar} / {solver.targetZeros}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Status</span>
          <strong style={{ color: frame.found ? 'var(--ok)' : 'var(--accent)' }}>
            {frame.found ? 'Matched' : 'Mining…'}
          </strong>
        </div>
      </div>

      <MinerDigestView
        secretKey={traceState.secretKey}
        frame={frame}
        frames={frames}
        currentStep={playback.step}
      />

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
