import { useMemo } from 'react';
import { PlaybackControls, usePlayback, type VisualizerProps } from '../../../../shared/viz';
import type { HandshakeKeys, HandshakeTraceFrame } from '../../shared';
import { solver } from '../domain';
import { HandshakeDiagramSvg } from './HandshakeDiagramSvg';

interface TraceOutcome {
  readonly keys: HandshakeKeys | null;
  readonly frames: readonly HandshakeTraceFrame[];
  readonly error: string | null;
}

function buildOutcome(rawInput: string): TraceOutcome {
  try {
    const keys = solver.parse(rawInput);
    return { keys, frames: solver.trace(keys), error: null };
  } catch (err) {
    return { keys: null, frames: [], error: err instanceof Error ? err.message : String(err) };
  }
}

/** Interactive Baby-Step Giant-Step handshake visualizer for 2020 Day 25 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  const outcome = useMemo(() => buildOutcome(rawInput), [rawInput]);
  const pb = usePlayback(Math.max(1, outcome.frames.length), rawInput, 140);

  if (outcome.error !== null || outcome.keys === null || outcome.frames.length === 0) {
    return <p className="err-msg">{outcome.error ?? 'Unable to trace handshake.'}</p>;
  }

  const frame = outcome.frames[Math.min(pb.step, outcome.frames.length - 1)]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{`Phase: ${frame.phase}`}</span>
        <span className="badge">{`Card loop: ${frame.cardLoopSize ?? '—'}`}</span>
        <span className="badge">{`Door loop: ${frame.doorLoopSize ?? '—'}`}</span>
        <span className={`badge ${frame.encryptionKey !== null ? 'status-solved' : ''}`}>
          {`Key: ${frame.encryptionKey ?? '—'}`}
        </span>
      </div>
      <HandshakeDiagramSvg keys={outcome.keys} frame={frame} />
      <PlaybackControls
        step={pb.step}
        totalSteps={outcome.frames.length}
        isPlaying={pb.isPlaying}
        speedMs={pb.speedMs}
        onStepChange={pb.setStep}
        onTogglePlay={pb.togglePlay}
        onSpeedChange={pb.setSpeedMs}
      />
    </div>
  );
}
