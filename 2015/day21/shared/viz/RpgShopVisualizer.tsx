import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  findOptimalLoadout,
  parseBossStats,
  simulateBattleTrace,
  type CombatTurnStep,
  type FighterStats,
  type LoadoutEvaluation,
  type LoadoutObjectivePolicy,
} from '../index';
import { LoadoutScatterCanvas } from './LoadoutScatterCanvas';

export interface RpgShopVisualizerProps {
  readonly rawInput: string;
  readonly policy: LoadoutObjectivePolicy;
  readonly playerHp: number;
}

type SimulationBundle =
  | {
      readonly ok: true;
      readonly boss: FighterStats;
      readonly optimal: LoadoutEvaluation;
      readonly allLoadouts: readonly LoadoutEvaluation[];
      readonly steps: readonly CombatTurnStep[];
    }
  | { readonly ok: false; readonly message: string };

function buildSimulation(rawInput: string, policy: LoadoutObjectivePolicy, playerHp: number): SimulationBundle {
  try {
    const boss = parseBossStats(rawInput);
    const { optimal, allLoadouts } = findOptimalLoadout(boss, playerHp, policy);
    const steps = simulateBattleTrace(boss, playerHp, policy, DEFAULT_MAX_TRACE_STEPS);
    return { ok: true, boss, optimal, allLoadouts, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function formatLoadoutGear(loadout: LoadoutEvaluation): string {
  const parts = [loadout.weapon.name];
  if (loadout.armorItem !== null) parts.push(loadout.armorItem.name);
  for (const ring of loadout.rings) parts.push(ring.name);
  return parts.join(' + ');
}

function HpBar({ label, current, max, color }: { readonly label: string; readonly current: number; readonly max: number; readonly color: string }) {
  const pct = Math.max(0, Math.min(100, (current / Math.max(1, max)) * 100));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
        <span>{label}</span>
        <strong>{current} / {max} HP</strong>
      </div>
      <div style={{ height: '8px', borderRadius: '999px', background: 'var(--border)', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, transition: 'width 0.15s ease' }} />
      </div>
    </div>
  );
}

function BattleSummary({
  current,
  boss,
  playerHp,
}: {
  readonly current: CombatTurnStep;
  readonly boss: FighterStats;
  readonly playerHp: number;
}) {
  const opt = current.optimalLoadout;
  const actionText =
    current.actor === 'start'
      ? 'Battle start'
      : `Turn ${current.turn}: ${current.actor === 'player' ? 'Player' : 'Boss'} hits for ${current.damageDealt}`;

  return (
    <div className="metrics-grid">
      <div className="metric-tile">
        <span className="eyebrow">Optimal Gold Cost</span>
        <strong style={{ color: opt.playerWins ? 'var(--ok)' : 'var(--gold)' }}>{opt.cost} gold</strong>
        <span className="metric-sub">{opt.playerWins ? 'Victory' : 'Defeat'} · {opt.damage} DMG / {opt.armor} ARM</span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Equipped Loadout</span>
        <strong style={{ fontSize: '0.88rem' }}>{formatLoadoutGear(opt)}</strong>
        <span className="metric-sub">{current.matchingLoadouts} / {current.totalLoadouts} loadouts match</span>
      </div>
      <div className="metric-tile">
        <span className="eyebrow">Active Turn</span>
        <strong style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>{actionText}</strong>
        <span className="metric-sub">Boss: {boss.hp} HP · {boss.damage} DMG · {boss.armor} ARM</span>
      </div>
      <div className="metric-tile" style={{ gap: '0.45rem' }}>
        <HpBar label="Player" current={current.playerHp} max={playerHp} color="var(--ok)" />
        <HpBar label="Boss" current={current.bossHp} max={boss.hp} color="var(--err)" />
      </div>
    </div>
  );
}

function CombatLogTable({ steps, activeIndex }: { readonly steps: readonly CombatTurnStep[]; readonly activeIndex: number }) {
  const start = Math.max(0, activeIndex - 5);
  const visible = steps.slice(start, activeIndex + 1).reverse();
  return (
    <div className="table-scroll">
      <table className="quality-table">
        <thead>
          <tr>
            <th>Turn</th>
            <th>Actor</th>
            <th>Damage</th>
            <th>Player HP</th>
            <th>Boss HP</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={row.stepIndex}>
              <td>{row.turn}</td>
              <td>{row.actor === 'start' ? 'Start' : row.actor === 'player' ? 'Player' : 'Boss'}</td>
              <td>{row.damageDealt}</td>
              <td>{row.playerHp}</td>
              <td>{row.bossHp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Shared interactive RPG shop and turn-by-turn combat visualizer for AoC 2015 Day 21. */
export function RpgShopVisualizer({ rawInput, policy, playerHp }: RpgShopVisualizerProps) {
  const sim = useMemo(() => buildSimulation(rawInput, policy, playerHp), [rawInput, policy, playerHp]);
  const steps = sim.ok ? sim.steps : [];
  const playback = usePlayback(steps.length, rawInput, 260);

  if (!sim.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {sim.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="muted">Evaluated {current.totalLoadouts} shop combinations</span>
      </div>
      <BattleSummary current={current} boss={sim.boss} playerHp={playerHp} />
      <LoadoutScatterCanvas loadouts={sim.allLoadouts} optimal={sim.optimal} />
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <CombatLogTable steps={steps} activeIndex={playback.step} />
    </div>
  );
}
