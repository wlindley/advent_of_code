import type { DisplayTraceFrame, ScreenInstruction } from '../index';

interface TargetRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

const CELL_STEP = 14;
const PIXEL_SIZE = 10;
const PAD = 8;

const PANEL_STYLE = {
  background: 'var(--surface-2, var(--bg))',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0.85rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.6rem',
} as const;

function resolveTargetRect(op: ScreenInstruction | null, width: number, height: number): TargetRect | null {
  if (op === null) return null;
  if (op.kind === 'rect') return { x: 0, y: 0, w: Math.min(op.width, width), h: Math.min(op.height, height) };
  if (op.kind === 'rotate-row') return { x: 0, y: op.row, w: width, h: 1 };
  return { x: op.column, y: 0, w: 1, h: height };
}

function buildCellDividers(width: number): readonly number[] {
  if (width < 5 || width % 5 !== 0) return [];
  const lines: number[] = [];
  for (let col = 5; col < width; col += 5) lines.push(col);
  return lines;
}

function renderPixelRow(rowText: string, y: number, target: TargetRect | null) {
  const cells = [];
  for (let x = 0; x < rowText.length; x += 1) {
    const lit = rowText[x] === '#';
    const active =
      target !== null &&
      x >= target.x &&
      x < target.x + target.w &&
      y >= target.y &&
      y < target.y + target.h;
    cells.push(
      <rect
        key={`${x}-${y}`}
        x={PAD + x * CELL_STEP + 2}
        y={PAD + y * CELL_STEP + 2}
        width={PIXEL_SIZE}
        height={PIXEL_SIZE}
        rx={2}
        fill={lit ? (active ? 'var(--ok)' : 'var(--accent)') : 'var(--bg)'}
        stroke={active ? 'var(--gold)' : lit ? 'var(--accent)' : 'var(--border)'}
        strokeWidth={active ? 1.2 : 0.7}
      />,
    );
  }
  return cells;
}

/** Crisp light-mode SVG pixel matrix with 5-column glyph cell separators and active operation highlights. */
export function LcdScreenView({ frame }: { readonly frame: DisplayTraceFrame }) {
  const height = frame.rows.length;
  const width = height > 0 ? frame.rows[0]!.length : 0;
  const svgW = PAD * 2 + width * CELL_STEP;
  const svgH = PAD * 2 + height * CELL_STEP;
  const target = resolveTargetRect(frame.instruction, width, height);
  const dividers = buildCellDividers(width);

  return (
    <div style={PANEL_STYLE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span className="eyebrow">
          LCD Matrix ({width} × {height})
        </span>
        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted, var(--muted))' }}>
          <span>● Lit: <strong style={{ color: 'var(--accent)' }}>accent</strong></span>
          <span>● Active target: <strong style={{ color: 'var(--ok)' }}>green</strong> / <strong style={{ color: 'var(--gold)' }}>outline</strong></span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        width="100%"
        role="img"
        aria-label={`LCD screen ${width} by ${height} with ${frame.litCount} lit pixels`}
        style={{
          display: 'block',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '6px',
        }}
      >
        {target !== null && (
          <rect
            x={PAD + target.x * CELL_STEP}
            y={PAD + target.y * CELL_STEP}
            width={target.w * CELL_STEP}
            height={target.h * CELL_STEP}
            rx={3}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={1.5}
            strokeDasharray="3 2"
          />
        )}
        {frame.rows.map((rowText, y) => renderPixelRow(rowText, y, target))}
        {dividers.map((col) => {
          const lineX = PAD + col * CELL_STEP;
          return (
            <line
              key={col}
              x1={lineX}
              y1={PAD - 2}
              x2={lineX}
              y2={svgH - PAD + 2}
              stroke="var(--border)"
              strokeWidth={1.2}
              strokeDasharray="3 3"
            />
          );
        })}
      </svg>
    </div>
  );
}
