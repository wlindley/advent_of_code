import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ParticleSwarmSolver,
  type Particle,
  type SwarmTraceFrame,
} from '../index';
import { SwarmCanvas } from './SwarmCanvas';

export interface SwarmVisualizerProps {
  readonly rawInput: string;
  readonly solver: ParticleSwarmSolver;
}

type TraceState =
  | { readonly ok: true; readonly particles: readonly Particle[]; readonly frames: readonly SwarmTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceState(rawInput: string, solver: ParticleSwarmSolver): TraceState {
  try {
    const particles = solver.parse(rawInput);
    const frames = solver.trace(particles, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, particles, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

/** Shared interactive particle-swarm playback visualizer for AoC 2017 Day 20. */
export function SwarmVisualizer({ rawInput, solver }: SwarmVisualizerProps) {
  const traceState = useMemo(() => buildTraceState(rawInput, solver), [rawInput, solver]);
  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, rawInput, 160);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const isFinal = playback.step === frames.length - 1;
  const kpiLabel =
    frame.mode === 'closest'
      ? `Closest: #${frame.focusParticleId}`
      : `Alive: ${frame.aliveCount} / ${traceState.particles.length}`;

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge nowrap">Particles: {traceState.particles.length}</span>
        <span className="badge nowrap">Tick: {frame.tick}</span>
        <span className={isFinal ? 'badge status-solved' : 'badge'}>{kpiLabel}</span>
      </div>
      <SwarmCanvas frame={frame} />
      <p className="muted">{frame.summary}</p>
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
