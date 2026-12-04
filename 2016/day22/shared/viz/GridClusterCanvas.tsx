import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz/canvasTokens';
import type { GridClusterFrame } from '../index';

const CANVAS_WIDTH = 560;
const MAX_CANVAS_HEIGHT = 420;
const PADDING = 14;

interface ClusterPalette {
  readonly bg: string;
  readonly surface: string;
  readonly border: string;
  readonly text: string;
  readonly accent: string;
  readonly gold: string;
  readonly ok: string;
  readonly wall: string;
  readonly surfaceRgb: RgbTuple;
  readonly accentRgb: RgbTuple;
}

interface GridLayout {
  readonly width: number;
  readonly height: number;
  readonly cellSize: number;
  readonly ox: number;
  readonly oy: number;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): ClusterPalette {
  const theme = resolveCanvasTheme(canvas);
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const textRgb = parseCssRgb(theme.text, [31, 35, 40]);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  return {
    bg: theme.bg, surface: theme.surface, border: theme.border, text: theme.text,
    accent: theme.accent, gold: theme.gold, ok: theme.ok,
    wall: rgbCss(mixRgb(surfaceRgb, textRgb, 0.78)), surfaceRgb, accentRgb,
  };
}

function computeLayout(frame: GridClusterFrame): GridLayout {
  const cols = frame.cluster.width;
  const rows = frame.cluster.height;
  const availW = CANVAS_WIDTH - 2 * PADDING;
  const availH = MAX_CANVAS_HEIGHT - 2 * PADDING;
  const cellSize = Math.min(availW / cols, availH / rows);
  const height = Math.max(160, Math.round(rows * cellSize + 2 * PADDING));
  const ox = (CANVAS_WIDTH - cols * cellSize) / 2;
  const oy = (height - rows * cellSize) / 2;
  return { width: CANVAS_WIDTH, height, cellSize, ox, oy };
}

function drawNodes(ctx: CanvasRenderingContext2D, frame: GridClusterFrame, lay: GridLayout, pal: ClusterPalette): void {
  const walls = new Set(frame.wallIndices);
  const targets = new Set(frame.viableTargetsForSource);
  const inset = lay.cellSize >= 6 ? 1 : 0.3;
  const side = Math.max(1, lay.cellSize - 2 * inset);
  for (let i = 0; i < frame.cluster.nodeCount; i += 1) {
    const node = frame.cluster.nodeAtIndex(i);
    const px = lay.ox + node.x * lay.cellSize + inset;
    const py = lay.oy + node.y * lay.cellSize + inset;
    if (walls.has(i)) {
      ctx.fillStyle = pal.wall;
    } else if (i === frame.goalIndex) {
      ctx.fillStyle = frame.goalIndex === frame.targetIndex ? pal.ok : pal.gold;
    } else if (i === frame.emptyIndex) {
      ctx.fillStyle = pal.surface;
    } else {
      const t = 0.08 + 0.45 * (node.usePct / 100);
      ctx.fillStyle = rgbCss(mixRgb(pal.surfaceRgb, pal.accentRgb, t));
    }
    ctx.fillRect(px, py, side, side);
    if (targets.has(i) || i === frame.activeSourceIndex) {
      ctx.strokeStyle = i === frame.activeSourceIndex ? pal.accent : pal.ok;
      ctx.lineWidth = Math.max(1.5, lay.cellSize * 0.12);
      ctx.strokeRect(px + 0.5, py + 0.5, Math.max(1, side - 1), Math.max(1, side - 1));
    }
  }
}

function drawTrail(
  ctx: CanvasRenderingContext2D, trail: readonly number[], frame: GridClusterFrame,
  lay: GridLayout, color: string, widthRatio: number,
): void {
  if (trail.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, lay.cellSize * widthRatio);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < trail.length; i += 1) {
    const node = frame.cluster.nodeAtIndex(trail[i]!);
    const cx = lay.ox + (node.x + 0.5) * lay.cellSize;
    const cy = lay.oy + (node.y + 0.5) * lay.cellSize;
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.restore();
}

function drawMarker(
  ctx: CanvasRenderingContext2D, index: number, frame: GridClusterFrame,
  lay: GridLayout, stroke: string, label: string, textColor: string,
): void {
  const node = frame.cluster.nodeAtIndex(index);
  const px = lay.ox + node.x * lay.cellSize;
  const py = lay.oy + node.y * lay.cellSize;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.6, lay.cellSize * 0.12);
  ctx.strokeRect(px + 1, py + 1, Math.max(1, lay.cellSize - 2), Math.max(1, lay.cellSize - 2));
  if (label.length > 0 && lay.cellSize >= 13) {
    ctx.fillStyle = textColor;
    ctx.font = `700 ${Math.round(lay.cellSize * 0.45)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + lay.cellSize / 2, py + lay.cellSize / 2 + 0.5);
  }
}

function renderCluster(canvas: HTMLCanvasElement, frame: GridClusterFrame): void {
  const lay = computeLayout(frame);
  const ctx = prepareHiDpiCanvas(canvas, lay.width, lay.height);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, lay.width, lay.height);
  drawNodes(ctx, frame, lay, pal);
  drawTrail(ctx, frame.emptyTrail, frame, lay, pal.accent, 0.16);
  drawTrail(ctx, frame.goalTrail, frame, lay, pal.gold, 0.24);
  const targetLabel = frame.targetIndex !== frame.emptyIndex && frame.targetIndex !== frame.goalIndex ? 'T' : '';
  drawMarker(ctx, frame.targetIndex, frame, lay, pal.ok, targetLabel, pal.ok);
  if (frame.emptyIndex !== null) {
    drawMarker(ctx, frame.emptyIndex, frame, lay, pal.accent, '_', pal.accent);
  }
  drawMarker(ctx, frame.goalIndex, frame, lay, pal.text, 'G', pal.surface);
}

/** HiDPI Canvas 2D grid renderer showing node utilization, walls, viable targets, and goal/empty trails. */
export function GridClusterCanvas({ frame }: { readonly frame: GridClusterFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lay = computeLayout(frame);
  useEffect(() => {
    if (canvasRef.current !== null) renderCluster(canvasRef.current, frame);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Storage cluster ${frame.cluster.width}x${frame.cluster.height}, step ${frame.stepIndex + 1} of ${frame.totalSteps}`}
      style={{
        width: '100%', maxWidth: `${lay.width}px`, aspectRatio: `${lay.width} / ${lay.height}`, height: 'auto',
        display: 'block', margin: '0 auto', borderRadius: '6px', border: '1px solid var(--border)',
      }}
    />
  );
}
