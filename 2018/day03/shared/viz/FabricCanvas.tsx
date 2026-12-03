import { useEffect, useRef } from 'react';
import {
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { FabricClaim, FabricTraceFrame } from '../types';

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 440;
const PADDING = 14;

interface Palette extends CanvasTheme {
  readonly bgRgb: RgbTuple;
  readonly accentRgb: RgbTuple;
  readonly errRgb: RgbTuple;
}

function resolvePalette(canvas: HTMLCanvasElement): Palette {
  const theme = resolveCanvasTheme(canvas);
  return {
    ...theme,
    bgRgb: parseCssRgb(theme.bg, [246, 248, 250]),
    accentRgb: parseCssRgb(theme.accent, [9, 105, 218]),
    errRgb: parseCssRgb(theme.err, [207, 34, 46]),
  };
}

function buildCoverageBuffer(frame: FabricTraceFrame, p: Palette): HTMLCanvasElement | null {
  const { width, height } = frame.coverage;
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const offCtx = off.getContext('2d');
  if (offCtx === null) return null;
  const img = offCtx.createImageData(width, height);
  const counts = frame.coverage.copyCounts();
  for (let i = 0; i < counts.length; i += 1) {
    const count = counts[i]!;
    const rgb = count === 0 ? p.bgRgb : count === 1 ? p.accentRgb : p.errRgb;
    const k = i * 4;
    img.data[k] = rgb[0];
    img.data[k + 1] = rgb[1];
    img.data[k + 2] = rgb[2];
    img.data[k + 3] = 255;
  }
  offCtx.putImageData(img, 0, 0);
  return off;
}

function strokeClaimOutline(
  ctx: CanvasRenderingContext2D,
  claim: FabricClaim,
  ox: number,
  oy: number,
  cell: number,
  color: string,
  lineWidth: number,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(ox + claim.left * cell, oy + claim.top * cell, claim.width * cell, claim.height * cell);
}

function renderFabric(canvas: HTMLCanvasElement, frame: FabricTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (ctx === null) return;
  const p = resolvePalette(canvas);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const { width, height } = frame.coverage;
  const cell = Math.min((CANVAS_WIDTH - 2 * PADDING) / width, (CANVAS_HEIGHT - 2 * PADDING) / height);
  const gridW = width * cell;
  const gridH = height * cell;
  const ox = (CANVAS_WIDTH - gridW) / 2;
  const oy = (CANVAS_HEIGHT - gridH) / 2;
  const buffer = buildCoverageBuffer(frame, p);
  if (buffer !== null) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, ox, oy, gridW, gridH);
    ctx.restore();
  }
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(ox, oy, gridW, gridH);
  if (frame.latestClaim !== null) strokeClaimOutline(ctx, frame.latestClaim, ox, oy, cell, p.ok, 2);
  if (frame.intactClaim !== null) strokeClaimOutline(ctx, frame.intactClaim, ox, oy, cell, p.gold, 2.5);
}

/** HiDPI Canvas 2D renderer for fabric claim coverage, overlaps, and active claim outlines. */
export function FabricCanvas({ frame }: { readonly frame: FabricTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderFabric(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Fabric sheet ${frame.coverage.width} by ${frame.coverage.height}, ${frame.overlapInches} overlapping square inches`}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_WIDTH}px`,
        aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
        height: 'auto',
        display: 'block',
        margin: '0 auto',
        borderRadius: '6px',
        border: '1px solid var(--border)',
      }}
    />
  );
}
