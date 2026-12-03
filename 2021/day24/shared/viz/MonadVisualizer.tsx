import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  type AluMonadSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type MonadTraceFrame,
} from '../index';
import { MonadDiagramSvg } from './MonadDiagramSvg';

export interface MonadVisualizerProps {
  readonly rawInput: string;
  readonly solver: AluMonadSolver;
}

type TraceModel =
  | { readonly ok: true; readonly frames: readonly MonadTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTraceModel(rawInput: string, solver: AluMonadSolver): TraceModel {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatCaption(frame: MonadTraceFrame): string {
  if (frame.block === null || frame.digit === null || frame.activeConstraint === null) {
    return `Initial ALU state before reading 14 MONAD digits (target model: ${frame.solution.modelNumber}).`;
  }
  const { block, digit, activeConstraint } = frame;
  const role = block.kind === 'push' ? 'PUSH' : 'POP';
  const rel = `D${activeConstraint.popIndex} = D${activeConstraint.pushIndex} + (${activeConstraint.delta})`;
  return `Block D${block.index} (${role}): input w=${digit}, constraint [${rel}], z=${frame.state.z.toLocaleString()}.`;
}

function TelemetryBadges({ frame }: { readonly frame: MonadTraceFrame }) {
  const statusColor = frame.isValidFinal ? 'var(--ok)' : 'var(--gold)';
  return (
    <div className="meta-row" aria-label="MONAD ALU telemetry">
      <span className="badge">
        Block {frame.digitsProcessed} / {frame.totalBlocks}
      </span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Model {frame.solution.modelNumber}
      </span>
      <span className="badge">
        w={frame.state.w} x={frame.state.x} y={frame.state.y} z={frame.state.z.toLocaleString()}
      </span>
      <span className="badge" style={{ borderColor: statusColor, color: statusColor }}>
        {frame.isValidFinal ? 'z = 0 (VALID)' : `Stack depth ${frame.base26Stack.length}`}
      </span>
    </div>
  );
}

function MonadDiagramCard({
  frame,
  policyLabel,
}: {
  readonly frame: MonadTraceFrame;
  readonly policyLabel: string;
}) {
  return (
    <figure className="chart-card">
      <div className="meta-row" style={{ margin: 0, justifyContent: 'space-between' }}>
        <strong>MONAD Base-26 Stack &amp; Digit Constraints ({policyLabel})</strong>
        <span className="chart-sub muted">
          {frame.solution.structure.constraints.length} LIFO pairs
        </span>
      </div>
      <MonadDiagramSvg frame={frame} />
      <figcaption className="chart-sub muted">{formatCaption(frame)}</figcaption>
    </figure>
  );
}

/** Interactive block-by-block MONAD ALU visualizer shared across Part 1 and Part 2. */
export function MonadVisualizer({ rawInput, solver }: MonadVisualizerProps) {
  const model = useMemo(() => buildTraceModel(rawInput, solver), [rawInput, solver]);
  const frames = model.ok ? model.frames : [];
  const playback = usePlayback(frames.length, `${solver.policy.id}:${rawInput}`, 450);
  const activeFrame = frames[playback.step] ?? null;

  if (!model.ok || activeFrame === null) {
    const detail = model.ok ? 'No trace frames available' : model.message;
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize MONAD program: {detail}</p>
      </div>
    );
  }

  return (
    <div className="stack">
      <TelemetryBadges frame={activeFrame} />
      <PlaybackControls
        step={playback.step} totalSteps={frames.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      <MonadDiagramCard frame={activeFrame} policyLabel={solver.policy.label} />
    </div>
  );
}
