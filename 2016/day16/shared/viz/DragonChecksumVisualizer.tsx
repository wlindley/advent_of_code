import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  DragonChecksumSolver,
  type DragonTraceFrame,
} from '../index';
import { ChecksumBlockView } from './ChecksumBlockView';

export interface DragonChecksumVisualizerProps {
  readonly rawInput: string;
  readonly solver: DragonChecksumSolver;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly DragonTraceFrame[]; readonly checksum: string }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: DragonChecksumSolver): TraceResult {
  try {
    const seed = solver.parse(rawInput);
    const checksum = solver.solve(seed);
    const frames = solver.trace(seed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames, checksum };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function DragonMetrics({ diskLength, frame }: { readonly diskLength: number; readonly frame: DragonTraceFrame }) {
  const isComplete = frame.blockIndex + 1 === frame.totalBlocks;
  return (
    <div className="meta-row">
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Disk = {diskLength.toLocaleString()} bits
      </span>
      <span className="badge">
        Block size = 2^{frame.reductionRounds} ({frame.blockSize.toLocaleString()})
      </span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        {frame.totalBlocks} checksum bits
      </span>
      <span className={isComplete ? 'badge status-solved' : 'badge'}>
        {isComplete ? `Checksum ${frame.checksumSoFar}` : `Block ${frame.blockIndex + 1} / ${frame.totalBlocks}`}
      </span>
    </div>
  );
}

/** Shared interactive dragon-checksum visualizer for AoC 2016 Day 16. */
export function DragonChecksumVisualizer({ rawInput, solver }: DragonChecksumVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 260);

  if (!trace.ok || frames.length === 0) {
    const message = trace.ok ? 'No trace frames produced' : trace.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;

  return (
    <div className="stack">
      <DragonMetrics diskLength={solver.diskLength} frame={frame} />
      <ChecksumBlockView frame={frame} fullChecksum={trace.checksum} />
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
