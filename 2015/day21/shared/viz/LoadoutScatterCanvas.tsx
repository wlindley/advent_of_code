import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz/canvasTokens';
import type { LoadoutEvaluation } from '../types';

const WIDTH = 560;
const HEIGHT = 240;
const PAD = { left: 56, right: 20, top: 22, bottom: 32 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

interface ScatterBounds {
  readonly minPower: number;
  readonly maxPower: number;
  readonly maxCost: number;
}

function computeBounds(loadouts: readonly LoadoutEvaluation[]): ScatterBounds {
  let minPower = Infinity;
  let maxPower = 0;
  let maxCost = 1;
  for (const item of loadouts) {
    const power = item.damage + item.armor;
    if (power < minPower) minPower = power;
    if (power > maxPower) maxPower = power;
    if (item.cost > maxCost) maxCost = item.cost;
  }
  if (!Number.isFinite(minPower)) minPower = 0;
  return { minPower, maxPower: Math.max(minPower + 1, maxPower), maxCost };
}

const mapX = (power: number, b: ScatterBounds): number =>
  PAD.left + ((power - b.minPower) / (b.maxPower - b.minPower)) * PLOT_W;
const mapY = (cost: number, b: ScatterBounds): number =>
  PAD.top + PLOT_H - (cost / b.maxCost) * PLOT_H;

function drawAxesAndGrid(ctx: CanvasRenderingContext2D, bounds: ScatterBounds, theme: CanvasTheme): void {
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(PAD.left, PAD.top, PLOT_W, PLOT_H);

  ctx.fillStyle = theme.muted;
  ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${bounds.maxCost}g`, PAD.left - 6, PAD.top + 4);
  ctx.fillText(`${Math.round(bounds.maxCost / 2)}g`, PAD.left - 6, PAD.top + PLOT_H / 2);
  ctx.fillText('0g', PAD.left - 6, PAD.top + PLOT_H);

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(`Power ${bounds.minPower}`, PAD.left, PAD.top + PLOT_H + 8);
  ctx.textAlign = 'right';
  ctx.fillText(`Power ${bounds.maxPower} (DMG + ARM)`, PAD.left + PLOT_W, PAD.top + PLOT_H + 8);
}

function drawLoadoutPoints(
  ctx: CanvasRenderingContext2D,
  loadouts: readonly LoadoutEvaluation[],
  bounds: ScatterBounds,
  theme: CanvasTheme,
): void {
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const winRgb = mixRgb(surfaceRgb, parseCssRgb(theme.ok, [26, 127, 55]), 0.72);
  const lossRgb = mixRgb(surfaceRgb, parseCssRgb(theme.err, [207, 34, 46]), 0.55);
  const winFill = `rgb(${winRgb[0]}, ${winRgb[1]}, ${winRgb[2]})`;
  const lossFill = `rgb(${lossRgb[0]}, ${lossRgb[1]}, ${lossRgb[2]})`;

  for (const passWin of [false, true]) {
    ctx.fillStyle = passWin ? winFill : lossFill;
    for (const item of loadouts) {
      if (item.playerWins !== passWin) continue;
      ctx.beginPath();
      ctx.arc(mapX(item.damage + item.armor, bounds), mapY(item.cost, bounds), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawOptimalMarker(
  ctx: CanvasRenderingContext2D,
  optimal: LoadoutEvaluation,
  bounds: ScatterBounds,
  theme: CanvasTheme,
): void {
  const cx = mapX(optimal.damage + optimal.armor, bounds);
  const cy = mapY(optimal.cost, bounds);

  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = theme.gold;
  ctx.fill();

  const label = `${optimal.cost}g (${optimal.damage}D/${optimal.armor}A)`;
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = theme.text;
  const nearRight = cx > PAD.left + PLOT_W * 0.65;
  ctx.textAlign = nearRight ? 'right' : 'left';
  ctx.textBaseline = cy < PAD.top + 22 ? 'top' : 'bottom';
  ctx.fillText(label, nearRight ? cx - 11 : cx + 11, cy < PAD.top + 22 ? cy + 8 : cy - 8);
}

function renderScatter(
  canvas: HTMLCanvasElement,
  loadouts: readonly LoadoutEvaluation[],
  optimal: LoadoutEvaluation,
): void {
  const ctx = prepareHiDpiCanvas(canvas, WIDTH, HEIGHT);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const bounds = computeBounds(loadouts);

  ctx.fillStyle = theme.surface;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawAxesAndGrid(ctx, bounds, theme);
  drawLoadoutPoints(ctx, loadouts, bounds, theme);
  drawOptimalMarker(ctx, optimal, bounds, theme);
}

export interface LoadoutScatterCanvasProps {
  readonly loadouts: readonly LoadoutEvaluation[];
  readonly optimal: LoadoutEvaluation;
}

const CANVAS_STYLE = {
  width: '100%',
  maxWidth: `${WIDTH}px`,
  aspectRatio: `${WIDTH} / ${HEIGHT}`,
  display: 'block',
  borderRadius: '8px',
  border: '1px solid var(--border)',
} as const;

/** HiDPI Canvas 2D scatter plot of all 660 shop loadouts (cost vs combined DMG+ARM). */
export function LoadoutScatterCanvas({ loadouts, optimal }: LoadoutScatterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderScatter(canvasRef.current, loadouts, optimal);
  }, [loadouts, optimal]);

  return (
    <div className="stack" style={{ gap: '0.4rem' }}>
      <canvas
        ref={canvasRef}
        style={CANVAS_STYLE}
        aria-label={`Scatter plot of ${loadouts.length} shop loadouts; optimal ${optimal.cost} gold`}
      />
      <div className="chart-legend" aria-hidden="true">
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderColor: 'var(--ok)' }} />
          Victory loadouts
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderColor: 'var(--err)' }} />
          Defeat loadouts
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch" style={{ borderColor: 'var(--gold)' }} />
          Optimal ({optimal.cost}g)
        </span>
      </div>
    </div>
  );
}
