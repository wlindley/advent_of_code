import { formatCompactBigInt } from '../../../../shared/core';
import type { GardenTraceFrame, PotGeneration } from '../index';

interface PotBounds {
  readonly minPot: bigint;
  readonly maxPot: bigint;
}

const SVG_WIDTH = 720;
const LEFT_PAD = 74;
const RIGHT_PAD = 18;
const TOP_PAD = 24;
const ROW_STEP = 16;
const CELL_H = 12;

function computePotBounds(rows: readonly PotGeneration[]): PotBounds {
  let minPot = 0n;
  let maxPot = 0n;
  let initialized = false;
  for (const row of rows) {
    if (row.isEmpty) continue;
    const rowMin = row.origin;
    const rowMax = row.origin + BigInt(row.width - 1);
    minPot = initialized && minPot <= rowMin ? minPot : rowMin;
    maxPot = initialized && maxPot >= rowMax ? maxPot : rowMax;
    initialized = true;
  }
  return initialized ? { minPot: minPot - 1n, maxPot: maxPot + 1n } : { minPot: -4n, maxPot: 4n };
}

function formatGenLabel(gen: bigint): string {
  return gen < 10_000n ? `g${gen}` : `g${formatCompactBigInt(gen)}`;
}

function visiblePlantXs(
  row: PotGeneration,
  displayOrigin: bigint,
  bounds: PotBounds,
  cellW: number,
  plotW: number,
): readonly number[] {
  const xs: number[] = [];
  for (let i = 0; i < row.pattern.length; i += 1) {
    if (row.pattern.charCodeAt(i) !== 35) continue;
    const pot = displayOrigin + BigInt(i);
    if (pot < bounds.minPot || pot > bounds.maxPot) continue;
    const x = LEFT_PAD + Number(pot - bounds.minPot) * cellW;
    if (x + cellW >= LEFT_PAD && x <= LEFT_PAD + plotW) xs.push(x);
  }
  return xs;
}

function renderRowCells(
  row: PotGeneration,
  rowIndex: number,
  isCurrent: boolean,
  isJumpedRow: boolean,
  bounds: PotBounds,
  cellW: number,
  plotW: number,
) {
  const y = TOP_PAD + rowIndex * ROW_STEP;
  const fill = isCurrent ? 'var(--accent)' : 'var(--ok)';
  const rectW = Math.max(2, cellW - 1);
  const xs = visiblePlantXs(row, isJumpedRow ? bounds.minPot + 1n : row.origin, bounds, cellW, plotW);
  return (
    <g key={`${row.generation}-${rowIndex}`}>
      <text x={LEFT_PAD - 8} y={y + 10} textAnchor="end" className="chart-axis-text">
        {formatGenLabel(row.generation)}
      </text>
      {xs.map((x, idx) => (
        <rect key={idx} x={x + 0.5} y={y} width={rectW} height={CELL_H} rx={2} fill={fill} opacity={isCurrent ? 1 : 0.72} />
      ))}
    </g>
  );
}

function CycleBanner({ frame }: { readonly frame: GardenTraceFrame }) {
  if (frame.cycle === null) return null;
  const { period, shiftPerCycle, detectedAtGeneration } = frame.cycle;
  const sign = shiftPerCycle >= 0n ? '+' : '';
  const summary = frame.jumpedToTarget
    ? `Cycle jumped from gen ${detectedAtGeneration} to ${formatCompactBigInt(frame.state.generation)}`
    : `Cycle detected at gen ${detectedAtGeneration}`;
  return (
    <div className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)', background: 'var(--surface)' }}>
      {summary} · Period {period.toString()} · Shift {sign}
      {shiftPerCycle.toString()}/cycle
    </div>
  );
}

function ZeroGuideLine({ bounds, cellW, svgHeight }: { readonly bounds: PotBounds; readonly cellW: number; readonly svgHeight: number }) {
  if (0n < bounds.minPot || 0n > bounds.maxPot) return null;
  const zeroX = LEFT_PAD + Number(0n - bounds.minPot) * cellW + cellW * 0.5;
  return (
    <g>
      <line x1={zeroX} y1={12} x2={zeroX} y2={svgHeight - 8} className="chart-ref-line" />
      <text x={zeroX + 4} y={14} className="chart-ref-text">
        pot 0
      </text>
    </g>
  );
}

/** Space-time SVG diagram showing recent pot generations, pot-0 axis, and cycle jumps. */
export function GardenSpaceTimeSvg({ frame }: { readonly frame: GardenTraceFrame }) {
  const rows = frame.history;
  const preJumpRows = frame.jumpedToTarget && rows.length > 1 ? rows.slice(0, rows.length - 1) : rows;
  const bounds = computePotBounds(preJumpRows);
  const span = Math.max(1, Number(bounds.maxPot - bounds.minPot + 1n));
  const plotW = SVG_WIDTH - LEFT_PAD - RIGHT_PAD;
  const cellW = Math.min(18, plotW / span);
  const svgHeight = Math.max(110, TOP_PAD + rows.length * ROW_STEP + 18);
  return (
    <div className="stack" style={{ gap: '0.45rem' }}>
      <CycleBanner frame={frame} />
      <svg viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`} className="chart-svg" role="img" aria-label={`Plant generations space-time grid at generation ${frame.state.generation}`}>
        <ZeroGuideLine bounds={bounds} cellW={cellW} svgHeight={svgHeight} />
        {rows.map((row, idx) =>
          renderRowCells(row, idx, idx === rows.length - 1, frame.jumpedToTarget && idx === rows.length - 1, bounds, cellW, plotW),
        )}
        {rows.every((row) => row.isEmpty) && (
          <text x={SVG_WIDTH / 2} y={svgHeight / 2} textAnchor="middle" className="chart-axis-text">
            No living plants in tunnel
          </text>
        )}
      </svg>
    </div>
  );
}
