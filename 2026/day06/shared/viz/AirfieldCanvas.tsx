import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { GridCoord, UnfoldedLightGrid } from '../index';

const CANVAS_PX = 420;
const PADDING_PX = 20;

export interface AirfieldCanvasProps {
  readonly grid: UnfoldedLightGrid;
  readonly placedCount: number;
  readonly activeCoord: GridCoord;
  readonly highlights: readonly GridCoord[];
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function drawWires(
  ctx: CanvasRenderingContext2D,
  side: number,
  placedCount: number,
  step: number,
  origin: number,
  theme: CanvasTheme,
): void {
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = Math.max(1, step * 0.08);
  ctx.beginPath();
  for (let idx = 0; idx < placedCount; idx += 1) {
    const r = Math.floor(idx / side);
    const c = idx % side;
    const x = origin + c * step;
    const y = origin + r * step;
    if (c > 0) {
      ctx.moveTo(x - step, y);
      ctx.lineTo(x, y);
    }
    if (r > 0) {
      ctx.moveTo(x, y - step);
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}

function drawAirfield(
  canvas: HTMLCanvasElement,
  grid: UnfoldedLightGrid,
  placedCount: number,
  activeCoord: GridCoord,
  highlights: readonly GridCoord[],
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_PX, CANVAS_PX);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const okRgb = parseCssRgb(theme.ok, [26, 127, 55]);
  const side = grid.side;
  const span = CANVAS_PX - PADDING_PX * 2;
  const step = span / Math.max(1, side - 1);
  const radius = Math.max(2.2, Math.min(14, step * 0.34));

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);

  const highlightSet = new Set(highlights.map((h) => h.row * side + h.col));
  drawWires(ctx, side, placedCount, step, PADDING_PX, theme);

  for (let idx = 0; idx < grid.size; idx += 1) {
    const r = Math.floor(idx / side);
    const c = idx % side;
    const x = PADDING_PX + c * step;
    const y = PADDING_PX + r * step;
    const placed = idx < placedCount;
    const highlighted = placed && highlightSet.has(idx);
    const isActive = r === activeCoord.row && c === activeCoord.col;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (!placed) {
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1;
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = highlighted
      ? theme.gold
      : rgbCss(mixRgb(accentRgb, okRgb, idx / Math.max(1, grid.size - 1)));
    ctx.fill();

    if (isActive) {
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (side <= 9) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${Math.max(9, Math.round(radius * 0.95))}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(grid.at(r, c), x, y);
    }
  }
}

/** HiDPI Canvas 2D renderer showing the airfield light grid unfolding row by row. */
export function AirfieldCanvas({
  grid,
  placedCount,
  activeCoord,
  highlights,
}: AirfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) {
      drawAirfield(canvas, grid, placedCount, activeCoord, highlights);
    }
  }, [grid, placedCount, activeCoord, highlights]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: `${CANVAS_PX}px`,
          maxWidth: '100%',
          height: 'auto',
          borderRadius: '8px',
          border: '1px solid var(--border)',
        }}
        aria-label="Unfolded airfield light grid canvas"
      />
      <span className="eyebrow">
        Unfolded {grid.side}×{grid.side} Grid · Blue→Green = Placement Order · Gold = Policy Target
      </span>
    </div>
  );
}
