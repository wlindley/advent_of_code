import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
} from '../../../../shared/viz';
import { ACRE_LUMBER, ACRE_TREES, type LumberArea } from '../types';

const CANVAS_SIZE = 460;
const PADDING = 12;

interface LumberPalette {
  readonly bg: string;
  readonly border: string;
  readonly openFill: string;
  readonly treeFill: string;
  readonly lumberFill: string;
}

function rgbCss(rgb: readonly [number, number, number]): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): LumberPalette {
  const theme = resolveCanvasTheme(canvas);
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const okRgb = parseCssRgb(theme.ok, [26, 127, 55]);
  const goldRgb = parseCssRgb(theme.gold, [154, 103, 0]);
  return {
    bg: theme.bg,
    border: theme.border,
    openFill: theme.surface,
    treeFill: rgbCss(mixRgb(surfaceRgb, okRgb, 0.82)),
    lumberFill: rgbCss(mixRgb(surfaceRgb, goldRgb, 0.88)),
  };
}

function drawGridLines(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  cellSize: number,
  area: LumberArea,
  borderColor: string,
): void {
  if (cellSize < 7) return;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let x = 0; x <= area.width; x += 1) {
    const px = ox + x * cellSize;
    ctx.moveTo(px, oy);
    ctx.lineTo(px, oy + area.height * cellSize);
  }
  for (let y = 0; y <= area.height; y += 1) {
    const py = oy + y * cellSize;
    ctx.moveTo(ox, py);
    ctx.lineTo(ox + area.width * cellSize, py);
  }
  ctx.stroke();
}

function renderLumberArea(canvas: HTMLCanvasElement, area: LumberArea): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  const avail = CANVAS_SIZE - 2 * PADDING;
  const cellSize = Math.min(avail / area.width, avail / area.height);
  const ox = PADDING + (avail - area.width * cellSize) / 2;
  const oy = PADDING + (avail - area.height * cellSize) / 2;
  const cells = area.extractCellsCopy();

  ctx.fillStyle = pal.openFill;
  ctx.fillRect(ox, oy, area.width * cellSize, area.height * cellSize);
  for (let y = 0; y < area.height; y += 1) {
    const py = oy + y * cellSize;
    const rowOffset = y * area.width;
    for (let x = 0; x < area.width; x += 1) {
      const cell = cells[rowOffset + x]!;
      if (cell === 0) continue;
      ctx.fillStyle = cell === ACRE_TREES ? pal.treeFill : cell === ACRE_LUMBER ? pal.lumberFill : pal.openFill;
      ctx.fillRect(ox + x * cellSize, py, Math.max(1, cellSize + 0.25), Math.max(1, cellSize + 0.25));
    }
  }
  drawGridLines(ctx, ox, oy, cellSize, area, pal.border);
}

/** HiDPI Canvas 2D renderer for the North Pole lumber grid. */
export function LumberCanvas({ area }: { readonly area: LumberArea }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current !== null) renderLumberArea(canvasRef.current, area);
  }, [area]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Lumber collection area ${area.width} by ${area.height}`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_SIZE}px`,
        aspectRatio: '1 / 1',
        height: 'auto',
        display: 'block',
        margin: '0 auto',
        borderRadius: '6px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
