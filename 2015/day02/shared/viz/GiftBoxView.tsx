import type { GiftBox, GiftOrderFrame, GiftOrderMode } from '../types';

export interface GiftBoxViewProps {
  readonly frame: GiftOrderFrame;
  readonly mode: GiftOrderMode;
  readonly unit: string;
}

interface Pt {
  readonly x: number;
  readonly y: number;
}

interface BoxGeometry {
  readonly b: Pt;
  readonly r: Pt;
  readonly l: Pt;
  readonly t: Pt;
  readonly tr: Pt;
  readonly tl: Pt;
  readonly tb: Pt;
}

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

function mid(a: Pt, b: Pt): Pt {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function pts(list: readonly Pt[]): string {
  return list.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function computeBoxGeometry(box: GiftBox): BoxGeometry {
  const rawW = (box.l + box.w) * COS30;
  const rawH = (box.l + box.w) * SIN30 + box.h;
  const scale = Math.min(250 / rawW, 145 / rawH);
  const sl = Math.max(12, box.l * scale);
  const sw = Math.max(12, box.w * scale);
  const sh = Math.max(12, box.h * scale);
  const fit = Math.min(1, 250 / ((sl + sw) * COS30), 145 / ((sl + sw) * SIN30 + sh));
  const dl = sl * fit;
  const dw = sw * fit;
  const dh = sh * fit;
  const bx = 210 - ((dl - dw) * COS30) / 2;
  const by = 118 + ((dl + dw) * SIN30 + dh) / 2;
  const b = { x: bx, y: by };
  const r = { x: bx + dl * COS30, y: by - dl * SIN30 };
  const l = { x: bx - dw * COS30, y: by - dw * SIN30 };
  const t = { x: b.x, y: b.y - dh };
  const tr = { x: r.x, y: r.y - dh };
  const tl = { x: l.x, y: l.y - dh };
  const tb = { x: tr.x - dw * COS30, y: tr.y - dw * SIN30 };
  return { b, r, l, t, tr, tl, tb };
}

function smallestFaceKey(box: GiftBox): 'top' | 'left' | 'right' {
  const minArea = box.smallestSideArea;
  if (box.l * box.w === minArea) return 'top';
  if (box.w * box.h === minArea) return 'left';
  return 'right';
}

function ribbonOverlay(box: GiftBox, g: BoxGeometry): { segs: readonly [Pt, Pt][]; bow: Pt } {
  const maxDim = Math.max(box.l, box.w, box.h);
  if (box.h === maxDim) {
    return { segs: [[mid(g.b, g.t), mid(g.l, g.tl)], [mid(g.b, g.t), mid(g.r, g.tr)]], bow: mid(g.b, g.t) };
  }
  if (box.w === maxDim) {
    const topA = mid(g.t, g.tl);
    const topB = mid(g.tr, g.tb);
    return { segs: [[topA, topB], [topA, mid(g.b, g.l)]], bow: mid(topA, topB) };
  }
  const topA = mid(g.t, g.tr);
  const topB = mid(g.tl, g.tb);
  return { segs: [[topA, topB], [topA, mid(g.b, g.r)]], bow: mid(topA, topB) };
}

function faceFill(face: 'top' | 'left' | 'right', smallest: 'top' | 'left' | 'right', mode: GiftOrderMode): string {
  if (mode === 'paper' && face === smallest) return 'var(--gold)';
  if (face === 'top') return 'var(--surface)';
  return face === 'left' ? 'var(--bg)' : 'var(--border)';
}

/** Proportional isometric 3D SVG gift box view highlighting slack face or ribbon wrap. */
export function GiftBoxView({ frame, mode, unit }: GiftBoxViewProps) {
  const { box } = frame;
  const g = computeBoxGeometry(box);
  const smallest = smallestFaceKey(box);
  const ribbon = ribbonOverlay(box, g);
  const formulaLabel = mode === 'paper' ? 'Surface + Slack' : 'Min Perimeter + Volume';

  return (
    <figure className="chart-card" style={{ margin: 0 }}>
      <svg
        className="chart-svg"
        viewBox="0 0 420 236"
        role="img"
        aria-label={`Isometric gift box ${box.l} by ${box.w} by ${box.h}`}
      >
        <polygon
          points={pts([g.t, g.tr, g.tb, g.tl])}
          fill={faceFill('top', smallest, mode)}
          fillOpacity={mode === 'paper' && smallest === 'top' ? 0.25 : 1}
          stroke={mode === 'paper' && smallest === 'top' ? 'var(--gold)' : 'var(--text)'}
          strokeWidth={mode === 'paper' && smallest === 'top' ? 2.5 : 1.5}
        />
        <polygon
          points={pts([g.b, g.l, g.tl, g.t])}
          fill={faceFill('left', smallest, mode)}
          fillOpacity={mode === 'paper' && smallest === 'left' ? 0.25 : 0.9}
          stroke={mode === 'paper' && smallest === 'left' ? 'var(--gold)' : 'var(--text)'}
          strokeWidth={mode === 'paper' && smallest === 'left' ? 2.5 : 1.5}
        />
        <polygon
          points={pts([g.b, g.r, g.tr, g.t])}
          fill={faceFill('right', smallest, mode)}
          fillOpacity={mode === 'paper' && smallest === 'right' ? 0.25 : 0.45}
          stroke={mode === 'paper' && smallest === 'right' ? 'var(--gold)' : 'var(--text)'}
          strokeWidth={mode === 'paper' && smallest === 'right' ? 2.5 : 1.5}
        />

        {mode === 'ribbon' && (
          <g stroke="var(--accent)" strokeWidth={5} strokeLinecap="round" fill="none">
            {ribbon.segs.map(([a, b], idx) => (
              <line key={idx} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            ))}
            <ellipse cx={ribbon.bow.x - 8} cy={ribbon.bow.y - 5} rx={7} ry={4} strokeWidth={2.5} fill="var(--surface)" />
            <ellipse cx={ribbon.bow.x + 8} cy={ribbon.bow.y - 5} rx={7} ry={4} strokeWidth={2.5} fill="var(--surface)" />
            <circle cx={ribbon.bow.x} cy={ribbon.bow.y} r={4} fill="var(--accent)" stroke="none" />
          </g>
        )}

        <text className="chart-axis-text" x={mid(g.b, g.r).x + 8} y={mid(g.b, g.r).y + 14}>
          l={box.l}
        </text>
        <text className="chart-axis-text" x={mid(g.b, g.l).x - 28} y={mid(g.b, g.l).y + 14}>
          w={box.w}
        </text>
        <text className="chart-axis-text" x={mid(g.r, g.tr).x + 8} y={mid(g.r, g.tr).y + 4}>
          h={box.h}
        </text>
      </svg>

      <figcaption className="chart-legend" style={{ justifyContent: 'space-between' }}>
        <span className="muted">{formulaLabel}</span>
        <strong>
          {frame.baseAmount.toLocaleString()} + {frame.extraAmount.toLocaleString()} ={' '}
          <span style={{ color: 'var(--ok)' }}>
            {frame.boxTotal.toLocaleString()} {unit}
          </span>
        </strong>
      </figcaption>
    </figure>
  );
}
