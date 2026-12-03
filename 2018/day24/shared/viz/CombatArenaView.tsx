import type { BoostProbeSummary, CombatTraceFrame, GroupSnapshot } from '../index';

const PROBE_COLORS: Record<BoostProbeSummary['outcome'], string> = {
  'immune-system': 'var(--ok)',
  stalemate: 'var(--gold)',
  infection: 'var(--err)',
};

function GroupRow({
  group,
  accent,
  targetLabel,
}: {
  readonly group: GroupSnapshot;
  readonly accent: string;
  readonly targetLabel: string | null;
}) {
  const pct = Math.max(0, Math.min(100, (group.units / group.initialUnits) * 100));
  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: 6,
        padding: '0.45rem 0.6rem',
        background: 'var(--surface)',
        opacity: group.units === 0 ? 0.48 : 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600 }}>
        <span>
          #{group.groupNumber} · {group.units}/{group.initialUnits} units
        </span>
        <span className="muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
          EP {group.effectivePower.toLocaleString()}
        </span>
      </div>
      <div style={{ height: 6, borderRadius: 999, background: 'var(--border)', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: accent, borderRadius: 999 }} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.73rem', color: 'var(--muted)' }}>
        <span>
          {group.attackDamage} {group.attackType}
        </span>
        <span>· init {group.initiative}</span>
        {targetLabel !== null && <span style={{ color: accent, fontWeight: 600 }}>→ {targetLabel}</span>}
      </div>
    </div>
  );
}

function ArmyColumn({
  title,
  totalUnits,
  groups,
  allGroups,
  accent,
}: {
  readonly title: string;
  readonly totalUnits: number;
  readonly groups: readonly GroupSnapshot[];
  readonly allGroups: readonly GroupSnapshot[];
  readonly accent: string;
}) {
  const byId = new Map(allGroups.map((g) => [g.id, g]));
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '0.7rem', background: 'var(--bg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <strong style={{ color: accent, fontSize: '0.92rem' }}>{title}</strong>
        <span className="badge" style={{ borderColor: accent, color: accent }}>
          {totalUnits.toLocaleString()} units
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {groups.map((g) => {
          const target = g.targetId === null ? null : byId.get(g.targetId);
          const targetLabel = target ? `${target.army === 'immune-system' ? 'Imm' : 'Inf'} #${target.groupNumber}` : null;
          return <GroupRow key={g.id} group={g} accent={accent} targetLabel={targetLabel} />;
        })}
      </div>
    </div>
  );
}

function BoostSweepStrip({ probes, winningBoost }: { readonly probes: readonly BoostProbeSummary[]; readonly winningBoost: number }) {
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '0.6rem 0.75rem', background: 'var(--bg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Boost Sweep Trajectory ({probes.length} sampled)</span>
        <span className="badge status-solved">Winning Boost +{winningBoost}</span>
      </div>
      <div style={{ display: 'flex', gap: 2, height: 14, alignItems: 'stretch' }} aria-label="Boost outcome strip">
        {probes.map((probe) => (
          <span
            key={probe.boost}
            title={`Boost +${probe.boost}: ${probe.outcome} (${probe.remainingUnits} units, ${probe.rounds} rounds)`}
            style={{ flex: 1, borderRadius: 2, background: PROBE_COLORS[probe.outcome] }}
          />
        ))}
      </div>
      <div className="chart-legend muted" style={{ marginTop: '0.35rem' }}>
        <span className="chart-legend-item">Loss (Infection)</span>
        <span className="chart-legend-item" style={{ color: 'var(--gold)' }}>Stalemate</span>
        <span className="chart-legend-item" style={{ color: 'var(--ok)' }}>Win (Immune System)</span>
      </div>
    </div>
  );
}

/** Light-mode battleground view rendering both armies, round attacks, and boost-sweep outcomes. */
export function CombatArenaView({ frame }: { readonly frame: CombatTraceFrame }) {
  const immuneGroups = frame.groups.filter((g) => g.army === 'immune-system');
  const infectionGroups = frame.groups.filter((g) => g.army === 'infection');
  return (
    <div className="stack">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
        <ArmyColumn
          title="Immune System"
          totalUnits={frame.immuneUnits}
          groups={immuneGroups}
          allGroups={frame.groups}
          accent="var(--accent)"
        />
        <ArmyColumn
          title="Infection"
          totalUnits={frame.infectionUnits}
          groups={infectionGroups}
          allGroups={frame.groups}
          accent="var(--err)"
        />
      </div>
      {frame.attacks.length > 0 && (
        <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '0.55rem 0.75rem', background: 'var(--surface)' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>Round {frame.round} Attacks</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text)' }}>
            {frame.attacks.map((entry) => (
              <span key={`${entry.attackerId}-${entry.defenderId}`} className="badge">
                {entry.attackerArmy === 'immune-system' ? 'Imm' : 'Inf'} #{entry.attackerGroupNumber} → #{entry.defenderGroupNumber} (-
                {entry.killed} units)
              </span>
            ))}
          </div>
        </div>
      )}
      {frame.boostProbes.length > 0 && <BoostSweepStrip probes={frame.boostProbes} winningBoost={frame.boost} />}
    </div>
  );
}
