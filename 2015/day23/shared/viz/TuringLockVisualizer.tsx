import { useMemo } from 'react';
import { formatCompactBigInt } from '../../../../shared/core';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  simulateProgramTrace,
  type ExecutionResult,
  type ExecutionTraceFrame,
  type Instruction,
  type RegisterInitPolicy,
} from '../index';
import { TuringLockCanvas } from './TuringLockCanvas';

export interface TuringLockVisualizerProps {
  readonly input: string;
  readonly policy: RegisterInitPolicy;
}

type TraceBundle =
  | {
      readonly ok: true;
      readonly program: readonly Instruction[];
      readonly result: ExecutionResult;
      readonly frames: readonly ExecutionTraceFrame[];
      readonly totalFrames: number;
      readonly aSeries: readonly number[];
    }
  | { readonly ok: false; readonly message: string };

function buildTrace(input: string, policy: RegisterInitPolicy): TraceBundle {
  try {
    return { ok: true, ...simulateProgramTrace(input, policy, DEFAULT_MAX_TRACE_STEPS) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function KpiTile({
  eyebrow,
  value,
  sub,
  color,
}: {
  readonly eyebrow: string;
  readonly value: string;
  readonly sub: string;
  readonly color: string;
}) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={{ color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function SummaryStrip({
  result,
  policy,
  frame,
  totalFrames,
}: {
  readonly result: ExecutionResult;
  readonly policy: RegisterInitPolicy;
  readonly frame: ExecutionTraceFrame;
  readonly totalFrames: number;
}) {
  const stepNote =
    totalFrames > DEFAULT_MAX_TRACE_STEPS ? `Sampled ${DEFAULT_MAX_TRACE_STEPS} / ${totalFrames}` : `PC → ${result.finalPc}`;
  return (
    <div className="metrics-grid">
      <KpiTile eyebrow="Final Register b" value={result.registers.b.toString()} sub={`Current b: ${frame.registers.b}`} color="var(--ok)" />
      <KpiTile eyebrow="Final Register a" value={formatCompactBigInt(result.registers.a)} sub={`Current a: ${formatCompactBigInt(frame.registers.a)}`} color="var(--accent)" />
      <KpiTile eyebrow="Peak Register a" value={formatCompactBigInt(result.peakA)} sub={policy.label} color="var(--gold)" />
      <KpiTile eyebrow="Steps Executed" value={String(result.stepsExecuted)} sub={stepNote} color="var(--text)" />
    </div>
  );
}

function formatJumpTarget(inst: Instruction, idx: number, programLength: number): string {
  if (inst.op !== 'jmp' && inst.op !== 'jie' && inst.op !== 'jio') return 'next';
  const target = idx + inst.offset;
  return target < 0 || target >= programLength ? `→ HALT (${target})` : `→ #${target}`;
}

function InstructionRow({
  inst,
  idx,
  programLength,
  frame,
}: {
  readonly inst: Instruction;
  readonly idx: number;
  readonly programLength: number;
  readonly frame: ExecutionTraceFrame;
}) {
  const isExec = frame.instruction !== null && frame.pc === idx;
  const isNext = !frame.halted && frame.nextPc === idx;
  const pcLabel = isExec ? `▶ ${idx}` : isNext ? `▷ ${idx}` : String(idx);
  const status = isExec ? (frame.jumped ? 'JUMPED' : 'STEP') : isNext ? 'NEXT' : '—';
  return (
    <tr style={isExec ? { background: 'rgba(9, 105, 218, 0.08)', fontWeight: 600 } : undefined}>
      <td>{pcLabel}</td>
      <td><code>{inst.raw}</code></td>
      <td>{formatJumpTarget(inst, idx, programLength)}</td>
      <td>{status}</td>
    </tr>
  );
}

function InstructionListing({ program, frame }: { readonly program: readonly Instruction[]; readonly frame: ExecutionTraceFrame }) {
  const focusPc = frame.instruction === null ? 0 : frame.pc;
  const start = Math.max(0, focusPc - 5);
  const rows = program.slice(start, Math.min(program.length, start + 11));
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr><th>PC</th><th>Instruction</th><th>Branch Target</th><th>Status</th></tr>
        </thead>
        <tbody>
          {rows.map((inst, offset) => (
            <InstructionRow key={start + offset} inst={inst} idx={start + offset} programLength={program.length} frame={frame} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Shared interactive Turing Lock VM visualizer for AoC 2015 Day 23. */
export function TuringLockVisualizer({ input, policy }: TuringLockVisualizerProps) {
  const sim = useMemo(() => buildTrace(input, policy), [input, policy]);
  const frames = sim.ok ? sim.frames : [];
  const playback = usePlayback(frames.length, input, 280);

  if (!sim.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {sim.message}</p>
      </div>
    );
  }
  const current = frames[playback.step]!;
  const status = current.instruction === null ? 'Initial state' : `PC ${current.pc}: ${current.instruction.raw}`;
  const haltText = current.halted ? `Halted (PC ${current.nextPc})` : `Next PC ${current.nextPc}`;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="muted">{status} · {haltText}</span>
      </div>
      <SummaryStrip result={sim.result} policy={policy} frame={current} totalFrames={sim.totalFrames} />
      <TuringLockCanvas frame={current} stepIndex={playback.step} aSeries={sim.aSeries} peakA={sim.result.peakA} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <InstructionListing program={sim.program} frame={current} />
    </div>
  );
}
