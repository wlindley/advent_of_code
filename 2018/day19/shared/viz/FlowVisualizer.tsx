import { useMemo } from 'react';
import type { IpProgram } from '../../../shared/wristDevice';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import { DEFAULT_MAX_TRACE_STEPS, FlowSolver, type FlowTraceFrame } from '../index';
import { FlowCpuSvg } from './FlowCpuSvg';

export interface FlowVisualizerProps {
  readonly rawInput: string;
  readonly solver: FlowSolver;
}

type TraceResult =
  | { readonly ok: true; readonly program: IpProgram; readonly frames: readonly FlowTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildTrace(rawInput: string, solver: FlowSolver): TraceResult {
  try {
    const program = solver.parse(rawInput);
    const frames = solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, program, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TelemetryStrip({ frame, policyLabel }: { readonly frame: FlowTraceFrame; readonly policyLabel: string }) {
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">Step {frame.stepIndex}</span>
      <span className="badge">IP {frame.halted ? `${frame.ip} (Halted)` : frame.ip}</span>
      {frame.fastForwardedTarget !== null && (
        <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
          Kernel Fast-Forward N={frame.fastForwardedTarget.toLocaleString()}
        </span>
      )}
      <span className={frame.halted ? 'badge status-solved' : 'badge'}>
        {frame.halted ? `Answer R0 = ${(frame.regs[0] ?? 0).toLocaleString()}` : `R0 = ${(frame.regs[0] ?? 0).toLocaleString()}`}
      </span>
    </div>
  );
}

function DivisorPanel({ target, divisors }: { readonly target: number; readonly divisors: readonly number[] }) {
  const total = divisors.reduce((acc, d) => acc + d, 0);
  const visible = divisors.length <= 24 ? divisors : [...divisors.slice(0, 20), ...divisors.slice(-2)];
  return (
    <div className="chart-card" aria-label="Divisor-sum kernel breakdown">
      <div className="meta-row">
        <span className="eyebrow">Divisor-Sum Kernel Breakdown</span>
        <span className="badge">N = {target.toLocaleString()}</span>
        <span className="badge">{divisors.length} divisors</span>
        <span className="badge status-solved">Sum = {total.toLocaleString()}</span>
      </div>
      <div className="meta-row">
        {visible.map((d, idx) => (
          <span key={`${d}-${idx}`} className="badge">
            {divisors.length > 24 && idx === 20 ? `... ${d.toLocaleString()}` : d.toLocaleString()}
          </span>
        ))}
      </div>
    </div>
  );
}

function CpuLegend() {
  return (
    <div className="chart-legend muted" aria-label="CPU visualizer legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--gold)' }} />
        IP Register / Kernel Fast-Forward
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--accent)' }} />
        Executed Instruction (»)
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        Next IP (→) / Halted R0 Answer
      </span>
    </div>
  );
}

/** Shared interactive 6-register CPU & divisor-kernel visualizer for AoC 2018 Day 19. */
export function FlowVisualizer({ rawInput, solver }: FlowVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <TelemetryStrip frame={frame} policyLabel={solver.policyLabel} />
      <FlowCpuSvg program={trace.program} frame={frame} />
      {frame.fastForwardedTarget !== null && (
        <DivisorPanel target={frame.fastForwardedTarget} divisors={frame.divisors} />
      )}
      <CpuLegend />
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
