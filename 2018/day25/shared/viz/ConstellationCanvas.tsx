import { useEffect, useRef } from 'react';
import {
  mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme, type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { ConstellationTraceFrame, MergeEdge, Point4D } from '../index';

const CANVAS_W = 680;
const CANVAS_H = 344;
const PAD = 14;
const PANEL = 316;
const GAP = 20;

interface PlaneSpec {
  readonly label: string;
  readonly getH: (p: Point4D) => number;
  readonly getV: (p: Point4D) => number;
}

const PLANES: readonly PlaneSpec[] = [
  { label: 'XY', getH: (p) => p.x, getV: (p) => p.y },
  { label: 'ZT', getH: (p) => p.z, getV: (p) => p.t },
];

interface Bounds {
  readonly minH: number;
  readonly minV: number;
  readonly span: number;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(theme: CanvasTheme): readonly string[] {
  const accent = parseCssRgb(theme.accent, [9, 105, 218]);
  const ok = parseCssRgb(theme.ok, [26, 127, 55]);
  const gold = parseCssRgb(theme.gold, [154, 103, 0]);
  const err = parseCssRgb(theme.err, [207, 34, 46]);
  return [
    theme.accent, theme.ok, theme.gold, theme.err,
    rgbCss(mixRgb(accent, ok, 0.5)), rgbCss(mixRgb(accent, err, 0.5)),
    rgbCss(mixRgb(ok, gold, 0.5)), rgbCss(mixRgb(gold, err, 0.5)),
  ];
}

function computePlaneBounds(points: readonly Point4D[], plane: PlaneSpec): Bounds {
  let minH = Infinity, maxH = -Infinity, minV = Infinity, maxV = -Infinity;
  for (const p of points) {
    const h = plane.getH(p);
    const v = plane.getV(p);
    if (h < minH) minH = h;
    if (h > maxH) maxH = h;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  const rawSpan = Math.max(4, maxH - minH, maxV - minV);
  const pad = rawSpan * 0.12;
  return { minH: (minH + maxH - rawSpan) / 2 - pad, minV: (minV + maxV - rawSpan) / 2 - pad, span: rawSpan + pad * 2 };
}

function toPx(val: number, min: number, span: number, origin: number): number {
  return origin + ((val - min) / span) * PANEL;
}

function drawEdge(
  ctx: CanvasRenderingContext2D, edge: MergeEdge, points: readonly Point4D[],
  plane: PlaneSpec, b: Bounds, ox: number, oy: number, color: string, lineWidth: number,
): void {
  const a = points[edge.from]!;
  const c = points[edge.to]!;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(toPx(plane.getH(a), b.minH, b.span, ox), toPx(plane.getV(a), b.minV, b.span, oy));
  ctx.lineTo(toPx(plane.getH(c), b.minH, b.span, ox), toPx(plane.getV(c), b.minV, b.span, oy));
  ctx.stroke();
}

function drawDots(
  ctx: CanvasRenderingContext2D, frame: ConstellationTraceFrame, plane: PlaneSpec,
  b: Bounds, ox: number, oy: number, palette: readonly string[],
): void {
  const dotR = frame.points.length > 150 ? 2.3 : 4;
  for (const p of frame.points) {
    ctx.fillStyle = palette[frame.componentIds[p.index]! % palette.length]!;
    ctx.beginPath();
    ctx.arc(toPx(plane.getH(p), b.minH, b.span, ox), toPx(plane.getV(p), b.minV, b.span, oy), dotR, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlane(
  ctx: CanvasRenderingContext2D, frame: ConstellationTraceFrame, plane: PlaneSpec,
  idx: number, palette: readonly string[], theme: CanvasTheme,
): void {
  const ox = PAD + idx * (PANEL + GAP);
  const oy = PAD;
  const b = computePlaneBounds(frame.points, plane);
  ctx.fillStyle = theme.surface; ctx.fillRect(ox, oy, PANEL, PANEL);
  ctx.strokeStyle = theme.border; ctx.lineWidth = 1; ctx.strokeRect(ox, oy, PANEL, PANEL);
  for (const edge of frame.edges) {
    drawEdge(ctx, edge, frame.points, plane, b, ox, oy, palette[frame.componentIds[edge.from]! % palette.length]!, 1.3);
  }
  if (frame.lastMergedEdge !== null) drawEdge(ctx, frame.lastMergedEdge, frame.points, plane, b, ox, oy, theme.text, 2.5);
  drawDots(ctx, frame, plane, b, ox, oy, palette);
  ctx.fillStyle = theme.text; ctx.font = 'bold 12px ui-monospace, Menlo, monospace';
  ctx.fillText(plane.label, ox + 8, oy + 18);
}

function renderCanvas(canvas: HTMLCanvasElement, frame: ConstellationTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const palette = buildPalette(theme);
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let i = 0; i < PLANES.length; i += 1) drawPlane(ctx, frame, PLANES[i]!, i, palette, theme);
}

/** HiDPI dual-plane orthographic Canvas 2D projection (`XY` and `ZT`) for 4D constellations. */
export function ConstellationCanvas({ frame }: { readonly frame: ConstellationTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Dual-plane 4D projection of ${frame.points.length} stars: ${frame.summary}`}
      style={{ width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`, display: 'block', borderRadius: '8px' }}
    />
  );
}
