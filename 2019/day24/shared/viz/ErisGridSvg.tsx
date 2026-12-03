import { CENTER_CELL, GRID_SIZE, popcount25, type ErisLevelSlice, type ErisTraceFrame } from '../index';

function FlatCell({
  row,
  col,
  hasBug,
  isRepeated,
}: {
  readonly row: number;
  readonly col: number;
  readonly hasBug: boolean;
  readonly isRepeated: boolean;
}) {
  const idx = row * GRID_SIZE + col;
  const weight = 1 << idx;
  const x = 68 + col * 82;
  const y = 24 + row * 64;
  const fill = hasBug ? (isRepeated ? 'var(--ok)' : 'var(--accent)') : 'var(--surface)';
  const stroke = hasBug ? fill : 'var(--border)';
  const titleColor = hasBug ? 'var(--surface)' : 'var(--text)';
  const weightColor = hasBug ? 'var(--surface)' : 'var(--muted)';

  return (
    <g key={idx}>
      <rect x={x} y={y} width={74} height={56} rx={7} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <text x={x + 37} y={y + 25} textAnchor="middle" fill={titleColor} fontSize={18} fontWeight={700}>
        {hasBug ? '#' : '·'}
      </text>
      <text
        x={x + 37}
        y={y + 44}
        textAnchor="middle"
        fill={weightColor}
        fontSize={9}
        fontFamily="ui-monospace, monospace"
      >
        {weight}
      </text>
    </g>
  );
}

function MiniDepthSlice({
  slice,
  x,
  y,
}: {
  readonly slice: ErisLevelSlice;
  readonly x: number;
  readonly y: number;
}) {
  const cells = [];
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
    const r = Math.floor(i / GRID_SIZE);
    const c = i % GRID_SIZE;
    const isCenter = i === CENTER_CELL;
    const hasBug = !isCenter && (slice.mask & (1 << i)) !== 0;
    const fill = isCenter ? 'var(--gold)' : hasBug ? 'var(--accent)' : 'var(--bg)';
    cells.push(
      <rect
        key={i}
        x={x + 8 + c * 15}
        y={y + 24 + r * 15}
        width={13}
        height={13}
        rx={2}
        fill={fill}
        stroke="var(--border)"
        strokeWidth={0.7}
      />,
    );
  }
  const bugs = popcount25(slice.mask);
  const label = slice.depth < 0 ? `d=${slice.depth}` : `d=+${slice.depth}`;
  return (
    <g key={slice.depth}>
      <rect x={x} y={y} width={90} height={106} rx={7} fill="var(--surface)" stroke="var(--border)" />
      <text x={x + 45} y={y + 15} textAnchor="middle" fill="var(--text)" fontSize={10} fontWeight={700}>
        {label} ({bugs})
      </text>
      {cells}
    </g>
  );
}

function HeroDepthZero({ mask }: { readonly mask: number }) {
  const cells = [];
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
    const r = Math.floor(i / GRID_SIZE);
    const c = i % GRID_SIZE;
    const isCenter = i === CENTER_CELL;
    const hasBug = !isCenter && (mask & (1 << i)) !== 0;
    const cx = 22 + c * 42;
    const cy = 44 + r * 42;
    const fill = isCenter ? 'var(--gold)' : hasBug ? 'var(--accent)' : 'var(--surface)';
    const textFill = isCenter || hasBug ? 'var(--surface)' : 'var(--muted)';
    cells.push(
      <g key={i}>
        <rect x={cx} y={cy} width={38} height={38} rx={6} fill={fill} stroke="var(--border)" />
        <text x={cx + 19} y={cy + 24} textAnchor="middle" fill={textFill} fontSize={15} fontWeight={700}>
          {isCenter ? '?' : hasBug ? '#' : '·'}
        </text>
      </g>,
    );
  }
  return (
    <g>
      <text x={125} y={26} textAnchor="middle" fill="var(--text)" fontSize={12} fontWeight={700}>
        Depth 0 (Hero · {popcount25(mask)} bugs)
      </text>
      {cells}
    </g>
  );
}

function pickAdjacentSlices(levels: readonly ErisLevelSlice[]): readonly ErisLevelSlice[] {
  const byDepth = new Map<number, ErisLevelSlice>();
  for (const slice of levels) {
    byDepth.set(slice.depth, slice);
  }
  const wanted = [-3, -2, -1, 1, 2, 3];
  const out: ErisLevelSlice[] = [];
  for (const d of wanted) {
    out.push(byDepth.get(d) ?? { depth: d, mask: 0 });
  }
  return out;
}

function RecursiveView({ frame }: { readonly frame: ErisTraceFrame }) {
  const adjacent = pickAdjacentSlices(frame.levels);
  const minis = [];
  for (let i = 0; i < adjacent.length; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    minis.push(<MiniDepthSlice key={adjacent[i]!.depth} slice={adjacent[i]!} x={252 + col * 96} y={40 + row * 116} />);
  }
  return (
    <svg
      viewBox="0 0 550 286"
      role="img"
      aria-label="Recursive Eris depth 0 grid and adjacent outer/inner levels"
      style={{ width: '100%', maxHeight: '340px', display: 'block', background: 'var(--bg)', borderRadius: '6px', border: '1px solid var(--border)' }}
    >
      <HeroDepthZero mask={frame.focusMask} />
      <text x={392} y={26} textAnchor="middle" fill="var(--muted)" fontSize={11} fontWeight={600}>
        Adjacent Outer (d&lt;0) &amp; Inner (d&gt;0) Slices
      </text>
      {minis}
    </svg>
  );
}

/** Light-mode SVG renderer for flat (Part 1) and recursive (Part 2) Eris bug grids. */
export function ErisGridSvg({ frame }: { readonly frame: ErisTraceFrame }) {
  if (frame.mode === 'recursive') {
    return (
      <div style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.65rem', background: 'var(--surface)' }}>
        <RecursiveView frame={frame} />
      </div>
    );
  }

  const cells = [];
  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      const hasBug = (frame.focusMask & (1 << (r * GRID_SIZE + c))) !== 0;
      cells.push(<FlatCell key={r * GRID_SIZE + c} row={r} col={c} hasBug={hasBug} isRepeated={frame.isRepeated} />);
    }
  }

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.65rem', background: 'var(--surface)' }}>
      <svg
        viewBox="0 0 540 364"
        role="img"
        aria-label="5x5 Eris surface grid with per-cell biodiversity weights"
        style={{ width: '100%', maxHeight: '380px', display: 'block', background: 'var(--bg)', borderRadius: '6px', border: '1px solid var(--border)' }}
      >
        {cells}
      </svg>
    </div>
  );
}
