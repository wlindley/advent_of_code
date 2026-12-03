import type { CSSProperties } from 'react';
import type { ReallocationTraceFrame } from '../index';

export interface MemoryBanksViewProps {
  readonly frame: ReallocationTraceFrame;
}

const CHART_W = 640;
const CHART_H = 216;
const PAD_X = 24;
const BASE_Y = 182;
const PLOT_H = 148;
const PLOT_W = CHART_W - PAD_X * 2;

const STRIP_STYLE: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.55rem 0.75rem',
  borderRadius: '6px',
  border: '1px solid var(--border)',
  background: 'var(--surface)',
  fontSize: '0.84rem',
};

function didReceiveBlocks(index: number, n: number, sourceBank: number | null, blocks: number): boolean {
  if (sourceBank === null || blocks === 0) return false;
  if (blocks >= n) return true;
  return (index - sourceBank - 1 + n) % n < blocks;
}

function barFill(index: number, frame: ReallocationTraceFrame): string {
  if (frame.isRepeat) return 'var(--ok)';
  if (index === frame.sourceBank) return 'var(--gold)';
  if (didReceiveBlocks(index, frame.banks.length, frame.sourceBank, frame.redistributedBlocks)) {
    return 'var(--accent)';
  }
  return 'color-mix(in srgb, var(--text) 24%, var(--surface))';
}

function LegendDot({ color, label }: { readonly color: string; readonly label: string }) {
  return (
    <span className="chart-legend-item">
      <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: color }} />
      <span>{label}</span>
    </span>
  );
}

/** Light-mode SVG bar chart of memory bank block counts and rho-cycle repeat status. */
export function MemoryBanksView({ frame }: MemoryBanksViewProps) {
  const n = frame.banks.length;
  const maxVal = Math.max(1, ...frame.banks);
  const slotW = PLOT_W / n;
  const barW = Math.max(6, Math.min(48, slotW * 0.68));
  const indexStep = n <= 24 ? 1 : Math.ceil(n / 16);
  const valueFont = n > 20 ? 9 : 11;

  return (
    <div className="stack">
      <div className="chart-legend">
        <LegendDot color="var(--gold)" label="Source bank" />
        <LegendDot color="var(--accent)" label="Received blocks" />
        <LegendDot color="var(--ok)" label="Repeated state" />
      </div>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${CHART_W} ${CHART_H}`}
        role="img"
        aria-label={`Memory banks at cycle ${frame.cycle}: ${frame.banks.join(', ')}`}
      >
        <line x1={PAD_X} y1={BASE_Y} x2={CHART_W - PAD_X} y2={BASE_Y} stroke="var(--border)" strokeWidth={1.5} />
        {frame.banks.map((val, idx) => {
          const barH = val === 0 ? 3 : Math.max(5, (val / maxVal) * PLOT_H);
          const x = PAD_X + idx * slotW + (slotW - barW) / 2;
          const y = BASE_Y - barH;
          const cx = x + barW / 2;
          return (
            <g key={idx}>
              <rect x={x} y={y} width={barW} height={barH} rx={3} fill={barFill(idx, frame)} />
              {(n <= 24 || val === maxVal || idx === frame.sourceBank) && (
                <text x={cx} y={y - 6} textAnchor="middle" fill="var(--text)" fontSize={valueFont} fontWeight={600}>
                  {val}
                </text>
              )}
              {idx % indexStep === 0 && (
                <text x={cx} y={BASE_Y + 17} textAnchor="middle" className="chart-axis-text">
                  {idx}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div
        style={
          frame.isRepeat
            ? { ...STRIP_STYLE, borderColor: 'var(--ok)', background: 'color-mix(in srgb, var(--ok) 8%, var(--surface))' }
            : STRIP_STYLE
        }
      >
        {frame.isRepeat && frame.firstSeenCycle !== null && frame.loopLength !== null ? (
          <>
            <strong style={{ color: 'var(--ok)' }}>
              Rho-cycle detected: firstSeenCycle = {frame.firstSeenCycle}, loopLength = {frame.loopLength}
            </strong>
            <span className="muted nowrap">
              Tail {frame.firstSeenCycle} + Loop {frame.loopLength} = {frame.cycle} cycles
            </span>
          </>
        ) : (
          <span className="muted">
            {frame.sourceBank === null
              ? 'Initial bank configuration (cycle 0).'
              : `Moved ${frame.redistributedBlocks.toLocaleString()} blocks from bank #${frame.sourceBank}.`}
          </span>
        )}
      </div>
    </div>
  );
}
