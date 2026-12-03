import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import { DISK_GRID_SIZE, type DiskTraceFrame } from '../index';

const CELL_PX = 3;
const GRID_PX = DISK_GRID_SIZE * CELL_PX;
const PAD_X = 16;
const TOP_Y = 32;
const BOT_PAD = 14;
const CANVAS_W = GRID_PX + PAD_X * 2;
const CANVAS_H = TOP_Y + GRID_PX + BOT_PAD;

function rgbCss([r, g, b]: RgbTuple): string {
  return `rgb(${r}, ${g}, ${b})`;
}

function buildRegionPalette(theme: CanvasTheme): readonly string[] {
  const accent = parseCssRgb(theme.accent, [9, 105, 218]);
  const ok = parseCssRgb(theme.ok, [26, 127, 55]);
  const gold = parseCssRgb(theme.gold, [154, 103, 0]);
  const err = parseCssRgb(theme.err, [207, 34, 46]);
  const text = parseCssRgb(theme.text, [31, 35, 40]);
  return [
    rgbCss(accent),
    rgbCss(ok),
    rgbCss(gold),
    rgbCss(err),
    rgbCss(mixRgb(accent, ok, 0.5)),
    rgbCss(mixRgb(accent, err, 0.45)),
    rgbCss(mixRgb(ok, gold, 0.5)),
    rgbCss(mixRgb(gold, err, 0.5)),
    rgbCss(mixRgb(accent, text, 0.35)),
    rgbCss(mixRgb(ok, text, 0.35)),
    rgbCss(mixRgb(err, text, 0.3)),
    rgbCss(mixRgb(gold, text, 0.25)),
  ];
}

function cellFillStyle(
  frame: DiskTraceFrame,
  idx: number,
  theme: CanvasTheme,
  palette: readonly string[],
): string {
  if (frame.bits[idx] !== 1) return theme.surface;
  if (frame.mode === 'used-squares') return theme.accent;
  const regionId = frame.regionIds[idx]!;
  return regionId >= 0 ? palette[(regionId * 5) % palette.length]! : theme.accent;
}

function drawDiskCells(
  ctx: CanvasRenderingContext2D,
  frame: DiskTraceFrame,
  theme: CanvasTheme,
): void {
  const palette = buildRegionPalette(theme);
  const bgRgb = parseCssRgb(theme.bg, [246, 248, 250]);
  const borderRgb = parseCssRgb(theme.border, [208, 215, 222]);
  const unrevealed = rgbCss(mixRgb(bgRgb, borderRgb, 0.35));

  ctx.fillStyle = unrevealed;
  ctx.fillRect(PAD_X, TOP_Y, GRID_PX, GRID_PX);

  for (let r = 0; r < frame.rowsRevealed; r += 1) {
    const y = TOP_Y + r * CELL_PX;
    ctx.fillStyle = theme.surface;
    ctx.fillRect(PAD_X, y, GRID_PX, CELL_PX);
    for (let c = 0; c < DISK_GRID_SIZE; c += 1) {
      const idx = r * DISK_GRID_SIZE + c;
      if (frame.bits[idx] !== 1) continue;
      ctx.fillStyle = cellFillStyle(frame, idx, theme, palette);
      ctx.fillRect(PAD_X + c * CELL_PX, y, CELL_PX, CELL_PX);
    }
  }
}

function drawOverlayAndHeader(
  ctx: CanvasRenderingContext2D,
  frame: DiskTraceFrame,
  theme: CanvasTheme,
): void {
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(PAD_X - 0.5, TOP_Y - 0.5, GRID_PX + 1, GRID_PX + 1);

  if (frame.rowsRevealed < DISK_GRID_SIZE) {
    const sweepY = TOP_Y + frame.rowsRevealed * CELL_PX;
    ctx.fillStyle = theme.gold;
    ctx.fillRect(PAD_X, sweepY - 1, GRID_PX, 2);
  }

  ctx.fillStyle = theme.text;
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`Rows ${frame.rowsRevealed}/${DISK_GRID_SIZE}`, PAD_X, 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = frame.rowsRevealed === DISK_GRID_SIZE ? theme.ok : theme.accent;
  const metricText =
    frame.mode === 'used-squares'
      ? `Used: ${frame.usedSoFar}`
      : `Regions: ${frame.regionsRevealed}`;
  ctx.fillText(metricText, CANVAS_W - PAD_X, 20);
}

function renderDiskCanvas(canvas: HTMLCanvasElement, frame: DiskTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawDiskCells(ctx, frame, theme);
  drawOverlayAndHeader(ctx, frame, theme);
}

/** HiDPI Canvas 2D 128x128 disk occupancy and connected-region visualizer. */
export function DiskGridCanvas({ frame }: { readonly frame: DiskTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderDiskCanvas(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Disk defragmentation grid: ${frame.summary}`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_W}px`,
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block',
        borderRadius: '8px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
