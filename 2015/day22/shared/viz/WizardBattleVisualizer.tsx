import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  SPELL_BY_ID,
  simulateWizardTrace,
  type BattleTraceFrame,
  type DifficultyPolicy,
  type OptimalBattleResult,
  type PlayerConfig,
} from '../index';
import { WizardBattleCanvas } from './WizardBattleCanvas';

export interface WizardBattleVisualizerProps {
  readonly input: string;
  readonly policy: DifficultyPolicy;
  readonly playerConfig: PlayerConfig;
}

type TraceBundle =
  | {
      readonly ok: true;
      readonly result: OptimalBattleResult;
      readonly frames: readonly BattleTraceFrame[];
    }
  | { readonly ok: false; readonly message: string };

function buildTrace(input: string, policy: DifficultyPolicy, playerConfig: PlayerConfig): TraceBundle {
  try {
    const sim = simulateWizardTrace(input, policy, playerConfig, DEFAULT_MAX_TRACE_STEPS);
    return { ok: true, result: sim.result, frames: sim.frames };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function SummaryStrip({
  result,
  policy,
  frame,
  playerConfig,
}: {
  readonly result: OptimalBattleResult;
  readonly policy: DifficultyPolicy;
  readonly frame: BattleTraceFrame;
  readonly playerConfig: PlayerConfig;
}) {
  return (
    <div className="metrics-grid">
      <div className="metric-tile">
        <span className="eyebrow">Minimum Mana Spent</span>
        <strong style={{ color: 'var(--ok)' }}>{result.minManaSpent} mana</strong>
        <span className="metric-sub">Spent so far: {frame.manaSpent} mana</span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Optimal Spell Sequence</span>
        <strong style={{ color: 'var(--accent)' }}>{result.spellSequence.length} spells cast</strong>
        <span className="metric-sub">
          {result.spellSequence.map((id) => SPELL_BY_ID[id].name).join(' → ')}
        </span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Dijkstra Search</span>
        <strong>{result.statesExplored} states</strong>
        <span className="metric-sub">
          Start: {playerConfig.hitPoints} HP, {playerConfig.mana} mana
        </span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Difficulty Policy</span>
        <strong style={{ color: policy.mode === 'hard' ? 'var(--gold)' : 'var(--text)' }}>
          {policy.label}
        </strong>
        <span className="metric-sub">
          Boss: {result.boss.hitPoints} HP · {result.boss.damage} DMG
        </span>
      </div>
    </div>
  );
}

function EventLogStrip({ frames, activeIndex }: { readonly frames: readonly BattleTraceFrame[]; readonly activeIndex: number }) {
  const start = Math.max(0, activeIndex - 5);
  const visible = frames.slice(start, activeIndex + 1).reverse();
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr>
            <th>Turn</th>
            <th>Phase</th>
            <th>Cast</th>
            <th>Player / Mana</th>
            <th>Boss HP</th>
            <th>Events</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={row.step}>
              <td>{row.turn}</td>
              <td>{row.phase}</td>
              <td>{row.spellCast !== null ? SPELL_BY_ID[row.spellCast].name : '—'}</td>
              <td>
                {Math.max(0, row.state.playerHp)} HP · {row.state.mana} mana
              </td>
              <td>{Math.max(0, row.state.bossHp)}</td>
              <td>{row.events.join(' ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Shared interactive turn-by-turn Wizard Simulator visualizer for AoC 2015 Day 22. */
export function WizardBattleVisualizer({ input, policy, playerConfig }: WizardBattleVisualizerProps) {
  const sim = useMemo(() => buildTrace(input, policy, playerConfig), [input, policy, playerConfig]);
  const frames = sim.ok ? sim.frames : [];
  const playback = usePlayback(frames.length, input, 420);

  if (!sim.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {sim.message}</p>
      </div>
    );
  }

  const current = frames[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="muted">
          Turn {current.turn} · {current.phase} · Armor {current.armor}
        </span>
      </div>
      <SummaryStrip result={sim.result} policy={policy} frame={current} playerConfig={playerConfig} />
      <WizardBattleCanvas frame={current} boss={sim.result.boss} playerConfig={playerConfig} />
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <EventLogStrip frames={frames} activeIndex={playback.step} />
    </div>
  );
}
