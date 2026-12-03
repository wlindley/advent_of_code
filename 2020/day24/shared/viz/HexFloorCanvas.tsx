import { useEffect, useRef } from 'react';
import type { HexBounds, HexCoord, HexFloorSnapshot, LobbyTraceFrame, TileVisualState } from '../index';

const SQRT3 = Math.sqrt(3);
const HEX_ANGLES = [0, 1, 2, 3, 4, 5].map((k) => (Math.PI / 180) * (60 * k - 30));

interface Palette {
  readonly bg: string; readonly surface: string; readonly border: string; readonly text: string;
  readonly ok: string; readonly err: string; readonly gold: string; readonly accent: string;
}

interface HexGeom {
  readonly radius: number; readonly width: number; readonly height: number;
  readonly originX: number; readonly originY: number;
}

function readToken(styles: CSSStyleDeclaration, token: string, fallback: string): string {
  const val = styles.getPropertyValue(token).trim();
  return val.length > 0 ? val : fallback;
}

function resolvePalette(canvas: HTMLCanvasElement): Palette {
  const s = getComputedStyle(canvas);
  return {
    bg: readToken(s, '--bg', '#f6f8fa'), surface: readToken(s, '--surface', '#ffffff'),
    border: readToken(s, '--border', '#d0d7de'), text: readToken(s, '--text', '#1f2328'),
    ok: readToken(s, '--ok', '#1a7f37'), err: readToken(s, '--err', '#cf222e'),
    gold: readToken(s, '--gold', '#9a6700'), accent: readToken(s, '--accent', '#0969da'),
  };
}

function computeGeom(bounds: HexBounds): HexGeom {
  const minUx = SQRT3 * (bounds.minQ + bounds.minR / 2);
  const maxUx = SQRT3 * (bounds.maxQ + bounds.maxR / 2);
  const minUy = 1.5 * bounds.minR;
  const maxUy = 1.5 * bounds.maxR;
  const spanX = maxUx - minUx + SQRT3;
  const spanY = maxUy - minUy + 2;
  const pad = 16;
  const radius = Math.max(2.2, Math.min(24, Math.min((720 - 2 * pad) / spanX, (420 - 2 * pad) / spanY)));
  const width = Math.max(320, Math.ceil(spanX * radius + 2 * pad));
  const height = Math.max(180, Math.ceil(spanY * radius + 2 * pad));
  const originX = width / 2 - ((minUx + maxUx) / 2) * radius;
  const originY = height / 2 - ((minUy + maxUy) / 2) * radius;
  return { radius, width, height, originX, originY };
}

function traceHexPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = HEX_ANGLES[i]!;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawTile(
  ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, state: TileVisualState, palette: Palette,
): void {
  if (state === 0 && r < 4) return;
  traceHexPath(ctx, cx, cy, Math.max(1.2, r - (r >= 6 ? 1 : 0.35)));
  if (state === 1 || state === 2) {
    ctx.fillStyle = state === 1 ? palette.text : palette.ok;
    ctx.fill();
    return;
  }
  if (state === 3) {
    ctx.fillStyle = r < 4 ? palette.err : palette.surface;
    ctx.fill();
    if (r >= 4) { ctx.strokeStyle = palette.err; ctx.lineWidth = Math.max(1.4, r * 0.16); ctx.stroke(); }
    return;
  }
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

function drawRing(ctx: CanvasRenderingContext2D, geom: HexGeom, coord: HexCoord, color: string): void {
  const cx = geom.originX + geom.radius * SQRT3 * (coord.q + coord.r / 2);
  const cy = geom.originY + geom.radius * 1.5 * coord.r;
  traceHexPath(ctx, cx, cy, Math.max(2.5, geom.radius - 0.5));
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.8, geom.radius * 0.16);
  ctx.stroke();
}

function renderFloor(canvas: HTMLCanvasElement, snapshot: HexFloorSnapshot, focusTile: HexCoord | null): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palette = resolvePalette(canvas);
  const geom = computeGeom(snapshot.bounds);
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.round(geom.width * dpr);
  canvas.height = Math.round(geom.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, geom.width, geom.height);

  const { minQ, maxQ, minR, maxR } = snapshot.bounds;
  for (let r = minR; r <= maxR; r += 1) {
    const cy = geom.originY + geom.radius * 1.5 * r;
    for (let q = minQ; q <= maxQ; q += 1) {
      const cx = geom.originX + geom.radius * SQRT3 * (q + r / 2);
      drawTile(ctx, cx, cy, geom.radius, snapshot.stateAt(q, r), palette);
    }
  }
  drawRing(ctx, geom, { q: 0, r: 0 }, palette.gold);
  if (focusTile !== null) drawRing(ctx, geom, focusTile, palette.accent);
}

/** HiDPI Canvas 2D pointy-top hexagonal floor mosaic for Day 24 Lobby Layout. */
export function HexFloorCanvas({ frame }: { readonly frame: LobbyTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { snapshot, focusTile } = frame;
  const geom = computeGeom(snapshot.bounds);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) renderFloor(canvas, snapshot, focusTile);
  }, [snapshot, focusTile]);

  const title = frame.phase === 'flip'
    ? `Flip ${frame.step} / ${frame.totalSteps}`
    : `Day ${frame.step} / ${frame.totalSteps}`;

  return (
    <div className="chart-card">
      <div className="quality-header">
        <strong>{title}</strong>
        <span className="chart-sub muted">{`${snapshot.width}×${snapshot.height} axial grid · ${frame.blackCount} black`}</span>
      </div>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Hexagonal lobby floor showing ${frame.blackCount} black tiles`}
        style={{ width: '100%', maxWidth: `${geom.width}px`, height: 'auto', display: 'block', borderRadius: '6px', margin: '0 auto', border: '1px solid var(--border)' }}
      />
      <div className="chart-legend">
        <span className="chart-legend-item"><span className="legend-swatch" style={{ borderColor: 'var(--text)' }} />Black</span>
        <span className="chart-legend-item"><span className="legend-swatch" style={{ borderColor: 'var(--ok)' }} />Flipped / Born Black</span>
        <span className="chart-legend-item"><span className="legend-swatch" style={{ borderColor: 'var(--err)' }} />Flipped / Dying White</span>
        <span className="chart-legend-item"><span className="legend-swatch" style={{ borderColor: 'var(--gold)' }} />Origin (0, 0)</span>
        <span className="chart-legend-item"><span className="legend-swatch" style={{ borderColor: 'var(--accent)' }} />Focus Tile</span>
      </div>
    </div>
  );
}
