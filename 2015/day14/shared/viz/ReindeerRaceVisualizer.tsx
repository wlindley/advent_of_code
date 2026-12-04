import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS, parseReindeerRoster, simulateRace,
  type RaceScoringPolicy, type RaceTraceStep, type ReindeerStanding,
} from '../index';
import { RaceTrackCanvas } from './RaceTrackCanvas';

export interface ReindeerRaceVisualizerProps {
  readonly rawInput: string;
  readonly policy: RaceScoringPolicy;
  readonly durationSeconds: number;
}

type VisualizationState =
  | {
      readonly ok: true;
      readonly steps: readonly RaceTraceStep[];
      readonly maxDistanceKm: number;
    }
  | { readonly ok: false; readonly message: string };

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: '8px',
  background: 'var(--surface)',
  padding: '0.6rem 0.75rem',
} as const;

function buildVisualizationState(rawInput: string, durationSeconds: number): VisualizationState {
  try {
    const roster = parseReindeerRoster(rawInput);
    const steps = simulateRace(roster, durationSeconds, DEFAULT_MAX_TRACE_STEPS);
    const maxDistanceKm = steps[steps.length - 1]!.leaderDistanceKm;
    return { ok: true, steps, maxDistanceKm };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function sortStandings(standings: readonly ReindeerStanding[], policy: RaceScoringPolicy): readonly ReindeerStanding[] {
  return [...standings].sort(
    (a, b) => policy.scoreOf(b) - policy.scoreOf(a) || b.distanceKm - a.distanceKm || a.name.localeCompare(b.name),
  );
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

function RaceMetrics({
  step,
  policy,
}: {
  readonly step: RaceTraceStep;
  readonly policy: RaceScoringPolicy;
}) {
  const winningScore = policy.winningMetric(step);
  const leaders = step.standings.filter((s) => policy.scoreOf(s) === winningScore).map((s) => s.name);
  const flyingCount = step.standings.filter((s) => s.isFlying).length;
  return (
    <div className="metrics-grid">
      <MetricTile eyebrow="Race Clock" value={`${step.second} / ${step.totalSeconds} s`} sub="Simulated second" />
      <MetricTile eyebrow="Leading Distance" value={`${step.leaderDistanceKm} km`} sub="Part 1 metric" color="var(--accent)" />
      <MetricTile eyebrow="Leading Points" value={`${step.leaderPoints} pts`} sub="Part 2 metric" color="var(--gold)" />
      <MetricTile eyebrow={`Active ${policy.label}`} value={leaders.join(', ')} sub={`${winningScore} ${policy.unit}`} color="var(--ok)" />
      <MetricTile eyebrow="Flying Now" value={`${flyingCount} / ${step.standings.length}`} sub="In flight phase" />
    </div>
  );
}

function StandingsTable({
  standings,
  policy,
  winningScore,
}: {
  readonly standings: readonly ReindeerStanding[];
  readonly policy: RaceScoringPolicy;
  readonly winningScore: number;
}) {
  return (
    <div style={PANEL_STYLE}>
      <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>
        Reindeer Standings ({policy.label})
      </span>
      <div className="table-scroll">
        <table className="quality-table" style={{ fontFamily: MONO_FONT }}>
          <thead>
            <tr><th>Rank</th><th>Reindeer</th><th>State</th><th>Distance</th><th>Lead Points</th></tr>
          </thead>
          <tbody>
            {standings.map((row, idx) => {
              const isLeader = winningScore > 0 && policy.scoreOf(row) === winningScore;
              return (
                <tr key={row.name} style={{ fontWeight: isLeader ? 700 : 400, color: isLeader ? 'var(--gold)' : 'var(--text)' }}>
                  <td>#{idx + 1}</td>
                  <td>{row.name}{isLeader ? ' ★' : ''}</td>
                  <td style={{ color: row.isFlying ? 'var(--ok)' : 'var(--warn)' }}>{row.isFlying ? 'Flying' : 'Resting'}</td>
                  <td>{row.distanceKm} km</td>
                  <td>{row.leadPoints} pts</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Shared interactive reindeer race visualizer for AoC 2015 Day 14. */
export function ReindeerRaceVisualizer({
  rawInput,
  policy,
  durationSeconds,
}: ReindeerRaceVisualizerProps) {
  const state = useMemo(
    () => buildVisualizationState(rawInput, durationSeconds),
    [rawInput, durationSeconds],
  );
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 45);
  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to parse reindeer roster: {state.message}</p>
      </div>
    );
  }
  const activeStep = steps[playback.step]!;
  const sortedStandings = sortStandings(activeStep.standings, policy);
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="badge">{activeStep.standings.length} reindeer</span>
        <span className="badge">{durationSeconds}s race</span>
      </div>
      <RaceMetrics step={activeStep} policy={policy} />
      <RaceTrackCanvas step={activeStep} maxDistanceKm={state.maxDistanceKm} policy={policy} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <StandingsTable
        standings={sortedStandings}
        policy={policy}
        winningScore={policy.winningMetric(activeStep)}
      />
    </div>
  );
}
