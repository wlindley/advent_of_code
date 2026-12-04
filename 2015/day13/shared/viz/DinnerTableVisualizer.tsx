import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  buildSeatingTrace,
  SeatingGraph,
  solveOptimalSeating,
  type SeatingPair,
  type SeatingPolicy,
  type SeatingSolution,
  type SeatingTraceStep,
} from '../index';
import { DinnerTableCanvas } from './DinnerTableCanvas';

export interface DinnerTableVisualizerProps {
  readonly rawInput: string;
  readonly policy: SeatingPolicy;
}

type VisualizationState =
  | {
      readonly ok: true;
      readonly solution: SeatingSolution;
      readonly steps: readonly SeatingTraceStep[];
    }
  | { readonly ok: false; readonly message: string };

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  padding: '0.6rem 0.75rem',
} as const;

function formatSigned(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

function buildVisualizationState(rawInput: string, policy: SeatingPolicy): VisualizationState {
  try {
    const graph = SeatingGraph.parse(rawInput);
    const solution = solveOptimalSeating(graph, policy);
    const steps = buildSeatingTrace(solution, 500);
    return { ok: true, solution, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({
  eyebrow,
  value,
  sub,
  color,
}: {
  readonly eyebrow: string;
  readonly value: string | number;
  readonly sub: string;
  readonly color?: string;
}) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={color === undefined ? undefined : { color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function SeatingMetrics({ solution, step }: { readonly solution: SeatingSolution; readonly step: SeatingTraceStep }) {
  const pair = step.activePair;
  const pairDesc = pair === null ? `Start at ${solution.seatNames[0]!}` : `${pair.left} <-> ${pair.right}`;
  const pairDelta = pair === null ? '—' : formatSigned(pair.mutualDelta);
  const pairColor = pair === null ? 'var(--muted)' : pair.mutualDelta >= 0 ? 'var(--ok)' : 'var(--err)';
  return (
    <div className="metrics-grid">
      <MetricTile eyebrow="Optimal Happiness" value={solution.totalHappiness} sub={solution.label} color="var(--ok)" />
      <MetricTile eyebrow="Cumulative Happiness" value={step.cumulativeHappiness} sub={step.closesTable ? 'Cycle closed' : 'In progress'} color="var(--accent)" />
      <MetricTile eyebrow="Seated Guests" value={`${step.placedCount} / ${step.totalGuests}`} sub={pairDesc} />
      <MetricTile eyebrow="Active Pair Mutual Δ" value={pairDelta} sub={pairDesc} color={pairColor} />
      <MetricTile eyebrow="DP States Evaluated" value={solution.dpStatesEvaluated} sub="Held-Karp cycle DP" color="var(--gold)" />
    </div>
  );
}

function SeatingPairRow({
  pair,
  index,
  isActive,
  isPlaced,
}: {
  readonly pair: SeatingPair;
  readonly index: number;
  readonly isActive: boolean;
  readonly isPlaced: boolean;
}) {
  const rowColor = isActive ? 'var(--gold)' : isPlaced ? 'var(--text)' : 'var(--muted)';
  const mutualColor = pair.mutualDelta > 0 ? 'var(--ok)' : pair.mutualDelta < 0 ? 'var(--err)' : 'var(--muted)';
  return (
    <tr style={{ color: rowColor, fontWeight: isActive ? 700 : 400 }}>
      <td>#{index + 1}</td>
      <td>{pair.left} ↔ {pair.right}</td>
      <td>{formatSigned(pair.leftDelta)}</td>
      <td>{formatSigned(pair.rightDelta)}</td>
      <td style={{ color: isPlaced ? mutualColor : 'var(--muted)' }}>{formatSigned(pair.mutualDelta)}</td>
    </tr>
  );
}

function SeatingPairsTable({
  pairs,
  step,
}: {
  readonly pairs: readonly SeatingPair[];
  readonly step: SeatingTraceStep;
}) {
  const placedPairs = step.closesTable ? pairs.length : step.placedCount - 1;
  const activeIdx = step.activePair === null ? -1 : step.closesTable ? pairs.length - 1 : step.placedCount - 2;
  return (
    <div style={PANEL_STYLE}>
      <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>Adjacent Seating Pairs</span>
      <div className="table-scroll">
        <table className="quality-table" style={{ fontFamily: MONO_FONT }}>
          <thead>
            <tr><th>#</th><th>Pair</th><th>Left → Right</th><th>Right → Left</th><th>Mutual Δ</th></tr>
          </thead>
          <tbody>
            {pairs.map((pair, index) => (
              <SeatingPairRow
                key={`${pair.leftIndex}-${pair.rightIndex}`}
                pair={pair}
                index={index}
                isActive={index === activeIdx}
                isPlaced={index < placedPairs}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Shared interactive round-table seating visualizer for AoC 2015 Day 13. */
export function DinnerTableVisualizer({ rawInput, policy }: DinnerTableVisualizerProps) {
  const state = useMemo(() => buildVisualizationState(rawInput, policy), [rawInput, policy]);
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 450);
  if (!state.ok) {
    return <div className="stack"><p className="error-text">Unable to parse seating rules: {state.message}</p></div>;
  }
  const activeStep = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="badge">{state.solution.seatNames.length} seats around table</span>
      </div>
      <SeatingMetrics solution={state.solution} step={activeStep} />
      <DinnerTableCanvas solution={state.solution} step={activeStep} />
      <SeatingPairsTable pairs={state.solution.pairs} step={activeStep} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
