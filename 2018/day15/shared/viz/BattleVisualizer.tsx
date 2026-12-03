import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  BeverageBanditsSolver,
  CaveMap,
  DEFAULT_MAX_TRACE_STEPS,
  type BattleSnapshot,
  type CombatTraceFrame,
  type PowerTrial,
} from '../index';
import { BattleCanvas } from './BattleCanvas';

export interface BattleVisualizerProps {
  readonly rawInput: string;
  readonly solver: BeverageBanditsSolver;
}

type TraceResult =
  | { readonly ok: true; readonly map: CaveMap; readonly frames: readonly CombatTraceFrame[] }
  | { readonly ok: false; readonly message: string };

const MAX_DISPLAYED_UNITS = 14;

function buildTraceResult(rawInput: string, solver: BeverageBanditsSolver): TraceResult {
  try {
    const map = solver.parse(rawInput);
    const frames = solver.trace(map, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, map, frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function BattleMetrics({ frame, policyLabel }: { readonly frame: CombatTraceFrame; readonly policyLabel: string }) {
  const { snapshot, targetOutcome } = frame;
  return (
    <div className="meta-row">
      <span className="badge">{policyLabel}</span>
      <span className="badge">Round {snapshot.round}</span>
      <span className="badge">Elf AP {snapshot.elfAttackPower}</span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        Elves {snapshot.elfCount}/{snapshot.initialElfCount}
      </span>
      <span className="badge" style={{ borderColor: 'var(--err)', color: 'var(--err)' }}>
        Goblins {snapshot.goblinCount}/{snapshot.initialGoblinCount}
      </span>
      <span className="badge">HP Sum {snapshot.remainingHp}</span>
      <span className={targetOutcome === null ? 'badge' : 'badge status-solved'}>
        {targetOutcome === null ? `Running ${snapshot.outcome}` : `Outcome ${targetOutcome}`}
      </span>
    </div>
  );
}

function UnitRosterStrip({ snapshot }: { readonly snapshot: BattleSnapshot }) {
  const shown = snapshot.units.slice(0, MAX_DISPLAYED_UNITS);
  const hiddenCount = snapshot.units.length - shown.length;
  return (
    <div className="meta-row" aria-label="Reading-order living units">
      <span className="muted" style={{ fontSize: '0.8rem' }}>{snapshot.lastEvent}:</span>
      {shown.map((u) => (
        <span
          key={u.id}
          className="badge"
          style={{
            borderColor: u.faction === 'E' ? 'var(--ok)' : 'var(--err)',
            color: u.faction === 'E' ? 'var(--ok)' : 'var(--err)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {u.faction}({u.hp})
        </span>
      ))}
      {hiddenCount > 0 && <span className="badge muted">+{hiddenCount} more</span>}
    </div>
  );
}

function TrialRibbon({ trials }: { readonly trials: readonly PowerTrial[] }) {
  if (trials.length === 0) return null;
  const shown = trials.slice(-10);
  return (
    <div className="meta-row" aria-label="Part 2 Elf attack power trials">
      <span className="muted" style={{ fontSize: '0.8rem' }}>AP Trials:</span>
      {trials.length > shown.length && <span className="badge muted">+{trials.length - shown.length} earlier</span>}
      {shown.map((t) => (
        <span
          key={t.attackPower}
          className={t.flawless ? 'badge status-solved' : 'badge status-blocked'}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          AP {t.attackPower}: {t.flawless ? `Win (${t.outcome})` : `${t.elfDeaths} Elf lost`}
        </span>
      ))}
    </div>
  );
}

function BattleLegend() {
  return (
    <div className="chart-legend muted" aria-label="Cavern legend">
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--border)' }} />
        Wall
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--ok)' }} />
        Elf
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '6px', borderTopColor: 'var(--err)' }} />
        Goblin
      </span>
      <span className="chart-legend-item">
        <span className="legend-swatch" style={{ borderTopWidth: '4px', borderTopColor: 'var(--gold)' }} />
        Mid/Low HP Bar
      </span>
    </div>
  );
}

/** Shared interactive cavern combat visualizer for AoC 2018 Day 15 Parts 1 & 2. */
export function BattleVisualizer({ rawInput, solver }: BattleVisualizerProps) {
  const trace = useMemo(() => buildTraceResult(rawInput, solver), [rawInput, solver]);
  const frames = trace.ok ? trace.frames : [];
  const playback = usePlayback(frames.length, rawInput, 140);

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
      <BattleMetrics frame={frame} policyLabel={solver.policyLabel} />
      <BattleCanvas map={trace.map} snapshot={frame.snapshot} />
      <BattleLegend />
      <UnitRosterStrip snapshot={frame.snapshot} />
      <TrialRibbon trials={frame.trials} />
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
