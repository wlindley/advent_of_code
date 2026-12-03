import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  PlanetOfDiscordSolver,
  popcount25,
  type ErisTraceFrame,
} from '../index';
import { ErisGridSvg } from './ErisGridSvg';

interface ErisVisualizerProps {
  readonly rawInput: string;
  readonly solver: PlanetOfDiscordSolver;
}

type VizOutcome =
  | { readonly ok: true; readonly frames: readonly ErisTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildOutcome(rawInput: string, solver: PlanetOfDiscordSolver): VizOutcome {
  try {
    const grid = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(grid, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryBadges({
  solver,
  frame,
}: {
  readonly solver: PlanetOfDiscordSolver;
  readonly frame: ErisTraceFrame;
}) {
  return (
    <div className="meta-row" style={{ margin: 0 }}>
      <span className="badge">{solver.policy.label}</span>
      <span className="badge">Minute {frame.minute}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Bugs: {frame.totalBugs}
      </span>
      {frame.mode === 'flat' ? (
        <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
          Biodiversity: {frame.biodiversity}
        </span>
      ) : (
        <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
          Depths: {frame.minDepth}..+{frame.maxDepth} (d=0: {popcount25(frame.focusMask)})
        </span>
      )}
      {frame.isRepeated ? (
        <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
          First Repeated Layout!
        </span>
      ) : null}
    </div>
  );
}

/** Interactive light-mode visualizer for AoC 2019 Day 24 Parts 1 and 2. */
export function ErisVisualizer({ rawInput, solver }: ErisVisualizerProps) {
  const outcome = useMemo(() => buildOutcome(rawInput, solver), [rawInput, solver]);
  const frames = outcome.ok ? outcome.frames : [];
  const playback = usePlayback(frames.length, `${solver.policy.id}:${rawInput}`, 220);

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
      <TelemetryBadges solver={solver} frame={frame} />
      <ErisGridSvg frame={frame} />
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
