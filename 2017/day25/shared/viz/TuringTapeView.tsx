import { TAPE_WINDOW_RADIUS, type StateBranch, type StateRule, type TuringTraceFrame } from '../index';

export interface TuringTapeViewProps {
  readonly frame: TuringTraceFrame;
  readonly states: readonly StateRule[];
  readonly isFinal: boolean;
}

const PANEL_STYLE = {
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '0.85rem',
  background: 'var(--surface)',
  minWidth: 0,
} as const;

function KpiCard({ label, value, tone }: { readonly label: string; readonly value: string; readonly tone: string }) {
  return (
    <div style={{ border: `1px solid ${tone}`, borderRadius: 6, padding: '0.4rem 0.6rem', background: 'var(--bg)' }}>
      <span className="eyebrow" style={{ fontSize: '0.68rem' }}>{label}</span>
      <code style={{ color: 'var(--text)', fontWeight: 700, fontSize: '0.96rem' }}>{value}</code>
    </div>
  );
}

function TapeCell({ bit, pos, isHead }: { readonly bit: 0 | 1; readonly pos: number; readonly isHead: boolean }) {
  const borderColor = isHead ? 'var(--gold)' : bit === 1 ? 'var(--accent)' : 'var(--border)';
  const background = isHead ? 'var(--surface)' : bit === 1 ? 'var(--bg)' : 'var(--surface)';
  return (
    <div
      title={`Slot ${pos}: ${bit}${isHead ? ' (head)' : ''}`}
      style={{
        border: `${isHead ? 2 : 1}px solid ${borderColor}`,
        borderRadius: 6,
        padding: '0.28rem 0.2rem',
        background,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minWidth: 32,
        boxShadow: isHead ? '0 0 0 1px var(--gold)' : undefined,
      }}
    >
      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: isHead ? 'var(--gold)' : 'var(--muted)' }}>
        {isHead ? 'HEAD' : pos}
      </span>
      <code style={{ fontSize: '0.92rem', fontWeight: 700, color: bit === 1 ? 'var(--accent)' : 'var(--text)' }}>
        {bit}
      </code>
    </div>
  );
}

function BranchLine({
  bit,
  branch,
  active,
}: {
  readonly bit: 0 | 1;
  readonly branch: StateBranch;
  readonly active: boolean;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '0.4rem',
        padding: '0.2rem 0.35rem',
        borderRadius: 4,
        border: `1px solid ${active ? 'var(--accent)' : 'transparent'}`,
        background: active ? 'var(--surface)' : 'transparent',
        fontSize: '0.76rem',
      }}
    >
      <code style={{ color: 'var(--muted)', fontWeight: 700 }}>if {bit}:</code>
      <code style={{ color: 'var(--text)', fontWeight: active ? 700 : 500 }}>
        write {branch.writeValue}, {branch.move === 1 ? 'R' : 'L'}, -&gt; {branch.nextState}
      </code>
    </div>
  );
}

function StateCard({
  rule,
  isCurrent,
  headBit,
}: {
  readonly rule: StateRule;
  readonly isCurrent: boolean;
  readonly headBit: 0 | 1;
}) {
  return (
    <div
      style={{
        border: `${isCurrent ? 2 : 1}px solid ${isCurrent ? 'var(--gold)' : 'var(--border)'}`,
        borderRadius: 8,
        padding: '0.45rem 0.55rem',
        background: isCurrent ? 'var(--bg)' : 'var(--surface)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem',
      }}
    >
      <div className="day-header" style={{ fontSize: '0.82rem' }}>
        <span style={{ color: 'var(--text)' }}>In state {rule.name}</span>
        {isCurrent && <span style={{ color: 'var(--gold)', fontSize: '0.7rem' }}>ACTIVE</span>}
      </div>
      <BranchLine bit={0} branch={rule.onZero} active={isCurrent && headBit === 0} />
      <BranchLine bit={1} branch={rule.onOne} active={isCurrent && headBit === 1} />
    </div>
  );
}

/** Displays the 25-slot sliding tape window, progress bar, checksum KPIs, and state rule cards. */
export function TuringTapeView({ frame, states, isFinal }: TuringTapeViewProps) {
  const pct = frame.checksumSteps <= 0 ? 100 : Math.min(100, Math.round((frame.executedSteps / frame.checksumSteps) * 100));
  const headBit = frame.windowBits[TAPE_WINDOW_RADIUS]!;
  const tone = isFinal ? 'var(--ok)' : 'var(--accent)';

  return (
    <div className="stack" style={{ gap: '0.75rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem' }}>
        <KpiCard label="Diagnostic Checksum" value={frame.onesCount.toLocaleString('en-US')} tone={tone} />
        <KpiCard label="Current State" value={`${frame.currentState} (read ${headBit})`} tone="var(--gold)" />
        <KpiCard label="Cursor Slot" value={frame.cursorPos.toLocaleString('en-US')} tone="var(--border)" />
        <KpiCard label="Step Progress" value={`${frame.executedSteps.toLocaleString('en-US')} (${pct}%)`} tone="var(--border)" />
      </div>

      <div style={PANEL_STYLE}>
        <div className="day-header" style={{ marginBottom: '0.45rem' }}>
          <span className="eyebrow">Sliding Tape Window (25 Slots Around Head)</span>
          <span className="badge nowrap" style={{ borderColor: tone, color: tone }}>
            Slots {frame.windowStartPos} .. {frame.windowStartPos + frame.windowBits.length - 1}
          </span>
        </div>
        <div
          style={{
            height: 6,
            borderRadius: 999,
            background: 'var(--border)',
            overflow: 'hidden',
            marginBottom: '0.65rem',
          }}
        >
          <div style={{ width: `${pct}%`, height: '100%', background: tone }} />
        </div>
        <div style={{ display: 'flex', gap: '0.28rem', overflowX: 'auto', paddingBottom: '0.2rem' }}>
          {frame.windowBits.map((bit, idx) => {
            const pos = frame.windowStartPos + idx;
            return <TapeCell key={pos} bit={bit} pos={pos} isHead={idx === TAPE_WINDOW_RADIUS} />;
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem' }}>
        {states.map((rule) => (
          <StateCard key={rule.name} rule={rule} isCurrent={rule.name === frame.currentState} headBit={headBit} />
        ))}
      </div>
    </div>
  );
}
