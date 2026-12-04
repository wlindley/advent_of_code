import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  FirewallSolver,
  formatIpv4Dotted,
  MAX_IPV4,
  type FirewallFrame,
} from '../index';
import { FirewallRangeCanvas } from './FirewallRangeCanvas';

export interface FirewallVisualizerProps {
  readonly rawInput: string;
  readonly solver: FirewallSolver;
  readonly title: string;
  readonly subtitle: string;
}

type TraceResult =
  | { readonly ok: true; readonly frames: readonly FirewallFrame[] }
  | { readonly ok: false; readonly message: string };

const MAX_LISTED_GAPS = 10;

function buildTrace(rawInput: string, solver: FirewallSolver): TraceResult {
  try {
    const parsed = solver.parse(rawInput);
    const frames = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatIpLabel(ip: bigint): string {
  return ip <= MAX_IPV4 ? `${ip} (${formatIpv4Dotted(ip)})` : `${ip}`;
}

function FirewallMetrics({ frame }: { readonly frame: FirewallFrame }) {
  const lowestText = frame.lowestAllowed === null ? 'None (All Blocked)' : formatIpLabel(frame.lowestAllowed);
  return (
    <div className="meta-row">
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Rules Processed: {frame.processedRules} / {frame.totalRules}
      </span>
      <span className="badge">Merged Bands: {frame.mergedCount}</span>
      <span
        className={frame.lowestAllowed !== null ? 'badge status-solved' : 'badge status-blocked'}
        style={frame.lowestAllowed !== null ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
      >
        Lowest Allowed: {lowestText}
      </span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Total Allowed: {frame.allowedCount.toLocaleString()}
      </span>
    </div>
  );
}

function AllowedGapList({ frame }: { readonly frame: FirewallFrame }) {
  const visibleGaps = frame.allowedGaps.slice(0, MAX_LISTED_GAPS);
  if (visibleGaps.length === 0) {
    return <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }}>No allowed IP gaps remain.</p>;
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
      {visibleGaps.map((gap) => (
        <span
          key={`${gap.start}-${gap.end}`}
          className="badge"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--ok)',
            color: 'var(--text)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          }}
        >
          {gap.start === gap.end
            ? formatIpLabel(gap.start)
            : `${gap.start}..${gap.end} (${gap.length} IPs)`}
        </span>
      ))}
    </div>
  );
}

/** Shared interactive sweep-line firewall visualizer for AoC 2016 Day 20. */
export function FirewallVisualizer({ rawInput, solver, title, subtitle }: FirewallVisualizerProps) {
  const trace = useMemo(() => buildTrace(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 220);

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
        <strong style={{ color: 'var(--text)' }}>{title}</strong>
        <span className="muted" style={{ fontSize: '0.82rem' }}>{subtitle}</span>
      </div>
      <FirewallMetrics frame={frame} />
      <FirewallRangeCanvas frame={frame} maxIp={solver.maxIp} />
      <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>{frame.note}</p>
      <AllowedGapList frame={frame} />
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
