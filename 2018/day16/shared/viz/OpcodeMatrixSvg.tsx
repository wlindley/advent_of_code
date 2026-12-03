import { OPCODE_NAMES } from '../../../shared/wristDevice';
import { OPCODE_COUNT, type ClassificationTraceFrame } from '../types';

export interface OpcodeMatrixSvgProps {
  readonly frame: ClassificationTraceFrame;
}

const LEFT_PAD = 42;
const TOP_PAD = 44;
const RIGHT_PAD = 64;
const BOTTOM_PAD = 12;
const CELL_W = 24;
const CELL_H = 19;
const SVG_W = LEFT_PAD + OPCODE_COUNT * CELL_W + RIGHT_PAD;
const SVG_H = TOP_PAD + OPCODE_COUNT * CELL_H + BOTTOM_PAD;

interface CellStyle {
  readonly fill: string;
  readonly fillOpacity: number;
  readonly stroke: string;
  readonly strokeWidth: number;
}

function getCellStyle(frame: ClassificationTraceFrame, row: number, col: number): CellStyle {
  const op = OPCODE_NAMES[col]!;
  const isResolved = frame.resolvedMap[row] === op;
  const isActiveRow = frame.activeCode === row;
  if (isResolved) {
    const color = isActiveRow ? 'var(--gold)' : 'var(--ok)';
    return { fill: color, fillOpacity: 0.9, stroke: color, strokeWidth: 1.2 };
  }
  const isCandidate = (frame.candidateMasks[row]! & (1 << col)) !== 0;
  const isActiveMatch = isActiveRow && (frame.activeMatchedMask & (1 << col)) !== 0;
  if (isCandidate) {
    return {
      fill: 'var(--accent)',
      fillOpacity: isActiveMatch ? 0.55 : 0.2,
      stroke: isActiveMatch ? 'var(--gold)' : 'var(--accent)',
      strokeWidth: isActiveMatch ? 1.5 : 0.75,
    };
  }
  return {
    fill: isActiveMatch ? 'var(--err)' : 'var(--bg)',
    fillOpacity: isActiveMatch ? 0.22 : 1,
    stroke: 'var(--border)',
    strokeWidth: 0.6,
  };
}

function MatrixRow({ frame, row }: { readonly frame: ClassificationTraceFrame; readonly row: number }) {
  const y = TOP_PAD + row * CELL_H;
  const isActive = frame.activeCode === row;
  const resolvedOp = frame.resolvedMap[row];
  return (
    <g>
      <text
        x={LEFT_PAD - 8}
        y={y + CELL_H * 0.7}
        textAnchor="end"
        className="chart-axis-text"
        style={{ fill: isActive ? 'var(--accent)' : 'var(--muted)', fontWeight: isActive ? 700 : 400 }}
      >
        {String(row).padStart(2, '0')}
      </text>
      {OPCODE_NAMES.map((op, col) => {
        const x = LEFT_PAD + col * CELL_W;
        const style = getCellStyle(frame, row, col);
        return (
          <rect
            key={op}
            x={x + 1.5}
            y={y + 1.5}
            width={CELL_W - 3}
            height={CELL_H - 3}
            rx={3}
            fill={style.fill}
            fillOpacity={style.fillOpacity}
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
          />
        );
      })}
      <text
        x={LEFT_PAD + OPCODE_COUNT * CELL_W + 8}
        y={y + CELL_H * 0.7}
        className="chart-axis-text"
        style={{ fill: resolvedOp ? 'var(--ok)' : 'var(--muted)', fontWeight: resolvedOp ? 700 : 400 }}
      >
        {resolvedOp ?? '...'}
      </text>
    </g>
  );
}

/** Light-mode SVG matrix visualizing 16x16 opcode candidates, sample matches, and deduced assignments. */
export function OpcodeMatrixSvg({ frame }: OpcodeMatrixSvgProps) {
  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      role="img"
      aria-label="16 by 16 opcode classification and deduction matrix"
    >
      {OPCODE_NAMES.map((op, col) => {
        const cx = LEFT_PAD + col * CELL_W + CELL_W / 2;
        return (
          <text
            key={op}
            x={cx}
            y={TOP_PAD - 8}
            textAnchor="start"
            transform={`rotate(-45 ${cx} ${TOP_PAD - 8})`}
            className="chart-axis-text"
          >
            {op}
          </text>
        );
      })}
      {frame.candidateMasks.map((_, row) => (
        <MatrixRow key={row} frame={frame} row={row} />
      ))}
    </svg>
  );
}
