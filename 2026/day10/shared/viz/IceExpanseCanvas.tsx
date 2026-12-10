import { useEffect, useRef } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz';
import type { ExpanseTraceStep, IceRegion } from '../index';

const CANVAS_W = 560;
const CANVAS_H = 340;
const PAD_PX = 10;

export interface IceExpanseCanvasProps {
  readonly region: IceRegion;
  readonly step: ExpanseTraceStep;
}

function paintGridCell(
  ctx: CanvasRenderingContext2D, ch: string, x: number, y: number, cs: number, theme: CanvasTheme,
): void {
  if (ch === '#') {
    ctx.fillStyle = theme.muted;
    ctx.fillRect(x, y, cs, cs);
  } else {
    ctx.fillStyle = theme.surface;
    ctx.fillRect(x, y, cs, cs);
    if (ch === 'S') {
      const inset = Math.max(1, cs * 0.16);
      ctx.fillStyle = 'rgba(191, 135, 0, 0.24)';
      ctx.fillRect(x + inset, y + inset, cs - inset * 2, cs - inset * 2);
      ctx.strokeStyle = theme.gold;
      ctx.lineWidth = Math.max(1, cs * 0.12);
      ctx.strokeRect(x + inset, y + inset, cs - inset * 2, cs - inset * 2);
    }
  }
  if (cs >= 8) {
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x, y, cs, cs);
  }
}

function drawGridCells(
  ctx: CanvasRenderingContext2D, region: IceRegion, cs: number, ox: number, oy: number, theme: CanvasTheme,
): void {
  for (let r = 0; r < region.height; r += 1) {
    for (let c = 0; c < region.width; c += 1) {
      paintGridCell(ctx, region.at(r, c), ox + c * cs, oy + r * cs, cs, theme);
    }
  }
}

function drawRobots(
  ctx: CanvasRenderingContext2D, region: IceRegion, positions: readonly number[],
  cs: number, ox: number, oy: number, theme: CanvasTheme,
): void {
  const shelterSet = new Set(region.shelters);
  const radius = Math.max(2, cs * 0.34);
  for (const pos of positions) {
    const cx = ox + region.colOf(pos) * cs + cs * 0.5;
    const cy = oy + region.rowOf(pos) * cs + cs * 0.5;
    ctx.fillStyle = shelterSet.has(pos) ? theme.ok : theme.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    if (cs >= 12) {
      ctx.strokeStyle = theme.surface;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}

function drawScene(canvas: HTMLCanvasElement, region: IceRegion, step: ExpanseTraceStep): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const cs = Math.min((CANVAS_W - PAD_PX * 2) / Math.max(region.width, 1), (CANVAS_H - PAD_PX * 2) / Math.max(region.height, 1));
  const ox = (CANVAS_W - region.width * cs) * 0.5;
  const oy = (CANVAS_H - region.height * cs) * 0.5;
  drawGridCells(ctx, region, cs, ox, oy, theme);
  drawRobots(ctx, region, step.positions, cs, ox, oy, theme);
}

/** HiDPI Canvas 2D renderer displaying crystalline obstacles, shelters, and moving robots. */
export function IceExpanseCanvas({ region, step }: IceExpanseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) drawScene(canvas, region, step);
  }, [region, step]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{ width: `${CANVAS_W}px`, maxWidth: '100%', height: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}
        aria-label="Icy Expanse robot routing canvas"
      />
      <span className="eyebrow">
        Region {region.index + 1} ({region.width}×{region.height}) · Slate = # · Gold = Shelter (S) · Blue = Robot · Green = Sheltered
      </span>
    </div>
  );
}
