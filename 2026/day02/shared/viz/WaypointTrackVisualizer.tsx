import { useMemo, type ReactElement } from 'react';
import { formatCompactBigInt, type PuzzleSolver } from '../../../../shared/core';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  WAYPOINT_COLOR_META,
  type RobotTraceFrame,
  type WaypointColor,
  type WaypointProgram,
  type WaypointTrack,
} from '../index';

const SVG_W = 680;
const SVG_H = 220;
const WINDOW_SLOTS = 16;
const TAPE_SLOTS = 19;

export interface WaypointTrackVisualizerProps {
  readonly rawInput: string;
  readonly solver: PuzzleSolver<WaypointProgram, bigint, RobotTraceFrame>;
  readonly track: WaypointTrack;
  readonly resetScope: string;
  readonly ruleLabel: string;
  readonly transformProgram?: (program: WaypointProgram) => WaypointProgram;
}

function computeWindowStart(fromPos: bigint, toPos: bigint): bigint {
  const minPos = fromPos < toPos ? fromPos : toPos;
  const maxPos = fromPos > toPos ? fromPos : toPos;
  const span = maxPos - minPos;
  const rawStart =
    span <= 12n
      ? minPos - BigInt(Math.floor((WINDOW_SLOTS - 1 - Number(span)) / 2))
      : toPos - 8n;
  return toPos >= 0n && rawStart < 0n ? 0n : rawStart;
}

function renderSingleNode(pos: bigint, slotIndex: number, toPos: bigint, track: WaypointTrack): ReactElement {
  const x = 34 + slotIndex * 40.8;
  const isCycleStart = track.phaseAt(pos) === 0;
  const meta = WAYPOINT_COLOR_META[track.colorAt(pos)];
  const isCurrent = pos === toPos;
  return (
    <g key={pos.toString()}>
      {isCycleStart && (
        <>
          <line x1={x} y1={26} x2={x} y2={104} stroke="var(--border)" strokeDasharray="3 3" />
          <text x={x} y={20} textAnchor="middle" fontSize={9} fill="var(--muted)">
            C{formatCompactBigInt(pos / BigInt(track.period))}
          </text>
        </>
      )}
      <circle cx={x} cy={84} r={isCurrent ? 12.5 : 10.5} fill={meta.hex} stroke={isCurrent ? 'var(--text)' : 'var(--border)'} strokeWidth={isCurrent ? 2.5 : 1} />
      <text x={x} y={87.5} textAnchor="middle" fontSize={10} fontWeight={700} fill={meta.textHex}>{meta.code.toUpperCase()}</text>
      <text x={x} y={113} textAnchor="middle" fontSize={9} fill={isCurrent ? 'var(--text)' : 'var(--muted)'}>{formatCompactBigInt(pos)}</text>
    </g>
  );
}

function renderTrackNodes(windowStart: bigint, toPos: bigint, track: WaypointTrack): ReactElement[] {
  const nodes: ReactElement[] = [];
  for (let i = 0; i < WINDOW_SLOTS; i += 1) {
    nodes.push(renderSingleNode(windowStart + BigInt(i), i, toPos, track));
  }
  return nodes;
}

function renderHopArc(frame: RobotTraceFrame, windowStart: bigint): ReactElement | null {
  if (frame.stepDistance === 0) return null;
  const endOffset = Number(frame.toPosition - windowStart);
  if (endOffset < 0 || endOffset >= WINDOW_SLOTS) return null;
  const toX = 34 + endOffset * 40.8;
  const startOffset = Number(frame.fromPosition - windowStart);
  const clampedStart = startOffset < 0 ? 0 : startOffset >= WINDOW_SLOTS ? WINDOW_SLOTS - 1 : startOffset;
  const fromX = 34 + clampedStart * 40.8;
  const midX = (fromX + toX) / 2;
  const arcY = Math.max(24, 68 - Math.abs(toX - fromX) * 0.22);
  return (
    <g>
      <path d={`M ${fromX} 70 Q ${midX} ${arcY} ${toX} 70`} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
      <text x={midX} y={arcY + 10} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent)">+{frame.stepDistance}</text>
    </g>
  );
}

function renderTapeSlots(instructions: readonly WaypointColor[], activeIndex: number): ReactElement[] {
  const slots: ReactElement[] = [];
  const start = Math.max(0, (activeIndex < 0 ? 0 : activeIndex) - 9);
  for (let k = 0; k < TAPE_SLOTS && start + k < instructions.length; k += 1) {
    const idx = start + k;
    const meta = WAYPOINT_COLOR_META[instructions[idx]!];
    const x = 24 + k * 33.4;
    const isActive = idx === activeIndex;
    const stroke = isActive ? 'var(--accent)' : idx < activeIndex ? 'var(--ok)' : 'var(--border)';
    slots.push(
      <g key={idx}>
        <rect x={x} y={156} width={28} height={28} rx={5} fill={meta.hex} fillOpacity={isActive ? 1 : idx < activeIndex ? 0.72 : 0.35} stroke={stroke} strokeWidth={isActive ? 2.5 : 1.2} />
        <text x={x + 14} y={174} textAnchor="middle" fontSize={11} fontWeight={700} fill={meta.textHex}>{meta.code.toUpperCase()}</text>
        <text x={x + 14} y={198} textAnchor="middle" fontSize={9} fill={isActive ? 'var(--text)' : 'var(--muted)'}>{idx + 1}</text>
      </g>,
    );
  }
  return slots;
}

/** Shared interactive waypoint track and program tape visualizer for Day 2. */
export function WaypointTrackVisualizer({ rawInput, solver, track, resetScope, ruleLabel, transformProgram }: WaypointTrackVisualizerProps) {
  const traceState = useMemo(() => {
    try {
      const parsed = solver.parse(rawInput);
      const displayed = transformProgram ? transformProgram(parsed) : parsed;
      return { ok: true as const, frames: solver.trace!(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS }), instructions: displayed.instructions };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
    }
  }, [rawInput, solver, transformProgram]);

  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, `${resetScope}:${rawInput}`, 180);
  if (!traceState.ok) {
    return <div className="stack"><p className="error-text">Unable to visualize input: {traceState.message}</p></div>;
  }

  const frame = frames[playback.step]!;
  const windowStart = computeWindowStart(frame.fromPosition, frame.toPosition);
  const robotX = 34 + Number(frame.toPosition - windowStart) * 40.8;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Step: {frame.step} / {frame.totalSteps}</span>
        <span className="badge">Pos: {formatCompactBigInt(frame.toPosition)} ({WAYPOINT_COLOR_META[frame.currentColor].name})</span>
        <span className="badge status-solved">Distance: {frame.totalDistance.toString()}</span>
        <span className="muted">{ruleLabel}</span>
      </div>
      <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} role="img" aria-label={`Waypoint track at step ${frame.step} of ${frame.totalSteps}`} style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8 }}>
        <line x1={22} y1={84} x2={SVG_W - 22} y2={84} stroke="var(--border)" strokeWidth={2} />
        {renderTrackNodes(windowStart, frame.toPosition, track)}
        {renderHopArc(frame, windowStart)}
        <polygon points={`${robotX},67 ${robotX - 6},56 ${robotX + 6},56`} fill="var(--gold)" stroke="var(--text)" strokeWidth={1} />
        <line x1={18} y1={130} x2={SVG_W - 18} y2={130} stroke="var(--border)" />
        <text x={24} y={146} fontSize={10} fontWeight={700} fill="var(--muted)">PROGRAM TAPE ({frame.totalSteps} INSTRUCTIONS)</text>
        {renderTapeSlots(traceState.instructions, frame.step - 1)}
      </svg>
      <PlaybackControls step={playback.step} totalSteps={frames.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs} onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs} />
    </div>
  );
}
