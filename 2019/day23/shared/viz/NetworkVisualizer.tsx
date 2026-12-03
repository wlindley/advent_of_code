import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  CategorySixSolver,
  DEFAULT_MAX_TRACE_STEPS,
  type NetworkPacket,
  type NetworkTraceFrame,
} from '../index';
import { NetworkRingSvg } from './NetworkRingSvg';

interface NetworkVisualizerProps {
  readonly rawInput: string;
  readonly solver: CategorySixSolver;
}

type VizOutcome =
  | { readonly ok: true; readonly frames: readonly NetworkTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildOutcome(rawInput: string, solver: CategorySixSolver): VizOutcome {
  try {
    const program = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(program, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatPacket(packet: NetworkPacket): string {
  const dest = packet.to === 255 ? 'NAT' : `#${packet.to}`;
  return `#${packet.from} -> ${dest} (${String(packet.x)}, ${String(packet.y)})`;
}

function TelemetryBadges({
  solver,
  frame,
}: {
  readonly solver: CategorySixSolver;
  readonly frame: NetworkTraceFrame;
}) {
  const natLabel = frame.natPacket
    ? `(${String(frame.natPacket.x)}, ${String(frame.natPacket.y)})`
    : 'none';
  return (
    <div className="meta-row" style={{ margin: 0 }}>
      <span className="badge">{solver.policy.label}</span>
      <span className="badge">Round {frame.round}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
        Phase: {frame.phase}
      </span>
      <span className="badge">Packets: {frame.totalPacketsSent}</span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        NAT: {natLabel}
      </span>
      <span className="badge">Wakeups: {frame.natDeliveries}</span>
      {frame.deliveredY !== null ? (
        <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
          Delivered Y: {String(frame.deliveredY)}
        </span>
      ) : null}
    </div>
  );
}

function RoundPacketSummary({ frame }: { readonly frame: NetworkTraceFrame }) {
  const preview = frame.packetsSentThisRound.slice(0, 8);
  const lines = [];
  for (let i = 0; i < preview.length; i += 1) {
    lines.push(formatPacket(preview[i]!));
  }
  const extra = frame.packetsSentThisRound.length - preview.length;
  const text = lines.length > 0
    ? `${lines.join(' · ')}${extra > 0 ? ` (+${extra} more)` : ''}`
    : 'No packets routed in this snapshot (idle poll / boot)';

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.55rem 0.7rem', background: 'var(--surface)', fontSize: '0.8rem', color: 'var(--text)' }}>
      <strong>Round {frame.round} Traffic:</strong>{' '}
      <span style={{ color: 'var(--muted)', fontFamily: 'ui-monospace, monospace' }}>{text}</span>
    </div>
  );
}

/** Interactive light-mode SVG ring visualizer for AoC 2019 Day 23 Parts 1 and 2. */
export function NetworkVisualizer({ rawInput, solver }: NetworkVisualizerProps) {
  const outcome = useMemo(() => buildOutcome(rawInput, solver), [rawInput, solver]);
  const frames = outcome.ok ? outcome.frames : [];
  const playback = usePlayback(frames.length, `${solver.policy.id}:${rawInput}`, 240);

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
      <NetworkRingSvg frame={frame} />
      <RoundPacketSummary frame={frame} />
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
