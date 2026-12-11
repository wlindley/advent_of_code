import { useEffect, useRef } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz';
import type { WarehouseTraceStep } from '../index';

const CANVAS_W = 560;
const CANVAS_H = 280;
const PAD_PX = 22;

export interface WarehouseCanvasProps {
  readonly steps: readonly WarehouseTraceStep[];
  readonly activeIndex: number;
}

function signedLog10(value: bigint): number {
  const num = Number(value);
  return Math.sign(num) * Math.log10(1 + Math.abs(num));
}

function computeRange(values: readonly number[]): { readonly min: number; readonly max: number } {
  let min = 0, max = 0;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (max - min < 1) { min -= 0.5; max += 0.5; }
  return { min, max };
}

function mapCoords(
  idx: number, total: number, value: number, range: { readonly min: number; readonly max: number },
): readonly [number, number] {
  const xSpan = CANVAS_W - PAD_PX * 2;
  const ySpan = CANVAS_H - PAD_PX * 2;
  const x = total <= 1 ? CANVAS_W * 0.5 : PAD_PX + (idx / (total - 1)) * xSpan;
  const y = PAD_PX + ((range.max - value) / (range.max - range.min)) * ySpan;
  return [x, y];
}

function drawZeroBaseline(
  ctx: CanvasRenderingContext2D, range: { readonly min: number; readonly max: number }, theme: CanvasTheme,
): void {
  const [, zy] = mapCoords(0, 2, 0, range);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(PAD_PX, zy);
  ctx.lineTo(CANVAS_W - PAD_PX, zy);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawTrajectory(
  ctx: CanvasRenderingContext2D, pts: readonly (readonly [number, number])[],
  steps: readonly WarehouseTraceStep[], activeIndex: number, theme: CanvasTheme,
): void {
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 1) {
    const [x, y] = pts[i]!;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  for (let i = 0; i < pts.length; i += 1) {
    const [x, y] = pts[i]!;
    const isActive = i === activeIndex;
    ctx.beginPath();
    ctx.arc(x, y, isActive ? 5.5 : 3.2, 0, Math.PI * 2);
    ctx.fillStyle = isActive ? theme.gold : steps[i]!.applied ? theme.accent : theme.surface;
    ctx.fill();
    ctx.strokeStyle = isActive ? theme.text : steps[i]!.applied ? theme.accent : theme.muted;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

function drawScene(
  canvas: HTMLCanvasElement, steps: readonly WarehouseTraceStep[], activeIndex: number,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const vals = steps.map((s) => signedLog10(s.after));
  const range = computeRange(vals);
  const pts = vals.map((v, i) => mapCoords(i, vals.length, v, range));
  drawZeroBaseline(ctx, range, theme);
  drawTrajectory(ctx, pts, steps, activeIndex, theme);
}

/** HiDPI Canvas 2D signed-log10 trajectory chart of warehouse accumulator values. */
export function WarehouseCanvas({ steps, activeIndex }: WarehouseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) drawScene(canvas, steps, activeIndex);
  }, [steps, activeIndex]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{ width: `${CANVAS_W}px`, maxWidth: '100%', height: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}
        aria-label="Warehouse accumulator signed log10 trajectory canvas"
      />
      <span className="eyebrow">
        Signed log10(1 + |acc|) · Blue = Applied · Hollow = Guard Skipped · Gold = Current Step
      </span>
    </div>
  );
}
