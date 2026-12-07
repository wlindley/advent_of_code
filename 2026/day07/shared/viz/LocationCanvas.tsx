import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { LocationPlotData, PlottedLocation } from '../index';

const CANVAS_WIDTH = 520;
const CANVAS_HEIGHT = 360;
const PAD_PX = 28;
const COORD_SCALE = 1_000_000n;

export interface LocationCanvasProps {
  readonly plot: LocationPlotData;
  readonly resolvedCount: number;
  readonly activeName: string;
}

interface Bounds {
  readonly minX: bigint;
  readonly spanX: bigint;
  readonly minY: bigint;
  readonly spanY: bigint;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function computeBounds(nodes: readonly PlottedLocation[]): Bounds {
  let minX = nodes[0]?.x ?? 0n;
  let maxX = minX;
  let minY = nodes[0]?.y ?? 0n;
  let maxY = minY;
  for (let i = 1; i < nodes.length; i += 1) {
    const n = nodes[i]!;
    if (n.x < minX) minX = n.x;
    if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.y > maxY) maxY = n.y;
  }
  return { minX, spanX: maxX - minX, minY, spanY: maxY - minY };
}

function projectNode(node: PlottedLocation, bounds: Bounds): readonly [number, number] {
  const nx = bounds.spanX > 0n ? Number(((node.x - bounds.minX) * COORD_SCALE) / bounds.spanX) / 1_000_000 : 0.5;
  const ny = bounds.spanY > 0n ? Number(((node.y - bounds.minY) * COORD_SCALE) / bounds.spanY) / 1_000_000 : 0.5;
  return [
    PAD_PX + nx * (CANVAS_WIDTH - PAD_PX * 2),
    CANVAS_HEIGHT - PAD_PX - ny * (CANVAS_HEIGHT - PAD_PX * 2),
  ];
}

interface DrawEnv {
  readonly ctx: CanvasRenderingContext2D;
  readonly theme: CanvasTheme;
  readonly accentRgb: RgbTuple;
  readonly okRgb: RgbTuple;
  readonly total: number;
}

function drawEdgePass(
  ctx: CanvasRenderingContext2D,
  plot: LocationPlotData,
  positions: ReadonlyMap<string, readonly [number, number]>,
  resolvedCount: number,
  drawResolved: boolean,
): void {
  ctx.beginPath();
  for (const edge of plot.edges) {
    if ((edge.toOrderIndex < resolvedCount) !== drawResolved) continue;
    const from = positions.get(edge.fromName);
    const to = positions.get(edge.toName);
    if (!from || !to) continue;
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(to[0], to[1]);
  }
  ctx.stroke();
}

function drawNodeLabel(ctx: CanvasRenderingContext2D, name: string, xy: readonly [number, number], radius: number, text: string): void {
  ctx.fillStyle = text;
  ctx.font = '600 11px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(name, xy[0], xy[1] - radius - 3);
}

function drawSingleNode(
  env: DrawEnv,
  node: PlottedLocation,
  xy: readonly [number, number],
  resolved: boolean,
  isTarget: boolean,
  isActive: boolean,
): void {
  const { ctx, theme } = env;
  const radius = env.total <= 20 ? 6 : 3.2;
  ctx.beginPath();
  ctx.arc(xy[0], xy[1], isTarget && resolved ? radius + 2.5 : radius, 0, Math.PI * 2);
  if (!resolved) {
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    return;
  }
  ctx.fillStyle = isTarget ? theme.gold : rgbCss(mixRgb(env.accentRgb, env.okRgb, node.orderIndex / Math.max(1, env.total - 1)));
  ctx.fill();
  if (isActive) {
    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (env.total <= 16 || isTarget || isActive) drawNodeLabel(ctx, node.name, xy, radius, theme.text);
}

function drawNodes(
  ctx: CanvasRenderingContext2D,
  plot: LocationPlotData,
  positions: ReadonlyMap<string, readonly [number, number]>,
  resolvedCount: number,
  activeName: string,
  theme: CanvasTheme,
): void {
  const env: DrawEnv = {
    ctx, theme, total: plot.nodes.length,
    accentRgb: parseCssRgb(theme.accent, [9, 105, 218]),
    okRgb: parseCssRgb(theme.ok, [26, 127, 55]),
  };
  const targets = new Set(plot.targetNames);
  for (const node of plot.nodes) {
    drawSingleNode(env, node, positions.get(node.name)!, node.orderIndex < resolvedCount, targets.has(node.name), node.name === activeName);
  }
}

function drawScene(canvas: HTMLCanvasElement, plot: LocationPlotData, resolvedCount: number, activeName: string): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (plot.nodes.length === 0) return;
  const bounds = computeBounds(plot.nodes);
  const positions = new Map<string, readonly [number, number]>();
  for (const node of plot.nodes) positions.set(node.name, projectNode(node, bounds));
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  drawEdgePass(ctx, plot, positions, resolvedCount, false);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.5;
  drawEdgePass(ctx, plot, positions, resolvedCount, true);
  drawNodes(ctx, plot, positions, resolvedCount, activeName, theme);
}

/** HiDPI Canvas 2D renderer plotting resolved 2D coordinates and DAG dependency edges. */
export function LocationCanvas({ plot, resolvedCount, activeName }: LocationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) drawScene(canvas, plot, resolvedCount, activeName);
  }, [plot, resolvedCount, activeName]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{ width: `${CANVAS_WIDTH}px`, maxWidth: '100%', height: 'auto', borderRadius: '8px', border: '1px solid var(--border)' }}
        aria-label="Location coordinate dependency canvas"
      />
      <span className="eyebrow">2D Location Map ({plot.nodes.length} Locations) · Blue→Green = Resolution Order · Gold = Target</span>
    </div>
  );
}
