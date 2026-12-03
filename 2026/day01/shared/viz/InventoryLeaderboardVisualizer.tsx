import { useMemo } from 'react';
import { formatCompactBigInt, type PuzzleSolver } from '../../../../shared/core';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TOP_COMMON_COUNT,
  type ContainerInventory,
  type IdFrequency,
  type InventoryScanFrame,
} from '../index';

const SVG_WIDTH = 640;
const SVG_HEIGHT = 300;
const ROW_TOP = 26;
const ROW_HEIGHT = 26;
const BAR_LEFT = 148;
const MAX_BAR_WIDTH = 392;

export interface InventoryLeaderboardProps {
  readonly rawInput: string;
  readonly solver: PuzzleSolver<ContainerInventory, bigint, InventoryScanFrame>;
  readonly resetScope: string;
  readonly heading: string;
}

function renderBarRow(
  entry: IdFrequency,
  rank: number,
  maxCount: number,
  currentId: bigint | null,
) {
  const y = ROW_TOP + rank * ROW_HEIGHT;
  const isTopThree = rank < TOP_COMMON_COUNT;
  const isActive = currentId !== null && entry.id === currentId;
  const barWidth = Math.max(8, (entry.count / maxCount) * MAX_BAR_WIDTH);
  const barFill = isActive ? 'var(--accent)' : isTopThree ? 'var(--ok)' : 'var(--muted)';
  const label = `#${rank + 1} · ${formatCompactBigInt(entry.id)}`;

  return (
    <g key={entry.id.toString()}>
      {isActive && (
        <rect x={8} y={y + 1} width={SVG_WIDTH - 16} height={ROW_HEIGHT - 2} rx={4} fill="var(--accent)" fillOpacity={0.09} stroke="var(--accent)" strokeWidth={1} />
      )}
      <text x={16} y={y + 16} fontSize={12} fontWeight={isTopThree || isActive ? 700 : 500} fill={isActive ? 'var(--accent)' : 'var(--text)'}>
        {label}
      </text>
      <rect x={BAR_LEFT} y={y + 5} width={barWidth} height={ROW_HEIGHT - 10} rx={4} fill={barFill} fillOpacity={isTopThree || isActive ? 0.85 : 0.45} />
      <text x={BAR_LEFT + barWidth + 8} y={y + 16} fontSize={12} fontWeight={600} fill="var(--text)">
        {entry.count}{isActive ? ' (+1)' : ''}
      </text>
    </g>
  );
}

function renderEquationStrip(frame: InventoryScanFrame) {
  if (frame.topProduct === null) {
    return (
      <div className="meta-row">
        <span className="muted">
          Collecting {TOP_COMMON_COUNT} distinct IDs ({frame.distinctCount} seen so far)
        </span>
      </div>
    );
  }
  const top = frame.leaderboard.slice(0, TOP_COMMON_COUNT);
  const factors = top.map((entry) => formatCompactBigInt(entry.id)).join(' × ');
  const fullEquation = `${top.map((entry) => entry.id.toString()).join(' × ')} = ${frame.topProduct.toString()}`;

  return (
    <div className="meta-row" title={fullEquation}>
      <span className="badge status-solved">
        {factors} = {formatCompactBigInt(frame.topProduct)}
      </span>
      <span className="muted">Exact: {frame.topProduct.toString()}</span>
    </div>
  );
}

function renderChart(frame: InventoryScanFrame, heading: string) {
  let maxCount = 1;
  for (const entry of frame.leaderboard) {
    if (entry.count > maxCount) maxCount = entry.count;
  }
  const cutoffY = ROW_TOP + TOP_COMMON_COUNT * ROW_HEIGHT;

  return (
    <svg
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      role="img"
      aria-label={`Container frequency leaderboard at step ${frame.step} of ${frame.totalCrates}`}
      style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8 }}
    >
      <rect x={8} y={ROW_TOP - 2} width={SVG_WIDTH - 16} height={TOP_COMMON_COUNT * ROW_HEIGHT + 2} rx={6} fill="var(--gold)" fillOpacity={0.08} />
      <line x1={8} y1={cutoffY + 1} x2={SVG_WIDTH - 8} y2={cutoffY + 1} stroke="var(--gold)" strokeWidth={1.25} strokeDasharray="4 4" />
      <text x={16} y={16} fontSize={11} fontWeight={700} fill="var(--gold)">
        {heading}
      </text>
      {frame.leaderboard.length === 0 ? (
        <text x={SVG_WIDTH / 2} y={SVG_HEIGHT / 2} textAnchor="middle" fontSize={13} fill="var(--muted)">
          Press Play or Next to scan container IDs
        </text>
      ) : (
        frame.leaderboard.map((entry, rank) => renderBarRow(entry, rank, maxCount, frame.currentId))
      )}
    </svg>
  );
}

/** Shared step-by-step frequency bar chart visualizer for 2026 Day 1 Parts 1 and 2. */
export function InventoryLeaderboardVisualizer({
  rawInput,
  solver,
  resetScope,
  heading,
}: InventoryLeaderboardProps) {
  const traceState = useMemo(() => {
    try {
      const inventory = solver.parse(rawInput);
      const frames = solver.trace!(inventory, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
      return { ok: true as const, frames };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
    }
  }, [rawInput, solver]);

  const frames = traceState.ok ? traceState.frames : [];
  const playback = usePlayback(frames.length, `${resetScope}:${rawInput}`, 140);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">Crate: {frame.step} / {frame.totalCrates}</span>
        <span className="badge">
          Active ID: {frame.currentId === null ? '—' : `${formatCompactBigInt(frame.currentId)} (×${frame.currentIdCount})`}
        </span>
        <span className="badge">Distinct IDs: {frame.distinctCount}</span>
      </div>
      {renderChart(frame, heading)}
      {renderEquationStrip(frame)}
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
