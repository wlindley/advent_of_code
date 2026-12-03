import { useEffect, useRef } from 'react';
import { prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz/canvasTokens';
import type { FirewallTraceFrame, LayerSnapshot } from '../index';

const CANVAS_W = 720;
const CANVAS_H = 300;
const PAD_X = 28;
const TOP_Y = 52;
const BOT_PAD = 28;

interface GridLayout { readonly startX: number; readonly colStep: number; readonly cellW: number; readonly cellH: number; }

function computeGridLayout(frame: FirewallTraceFrame): GridLayout {
  const depthCount = frame.maxDepth + 1;
  const maxRange = Math.max(1, ...frame.layers.map((l) => l.range));
  const colStep = (CANVAS_W - PAD_X * 2) / depthCount;
  const cellW = Math.max(3, Math.min(34, colStep * 0.78));
  const cellH = Math.max(4, Math.min(26, Math.floor((CANVAS_H - TOP_Y - BOT_PAD) / maxRange)));
  return { startX: (CANVAS_W - depthCount * colStep) / 2, colStep, cellW, cellH };
}

function columnCenterX(layout: GridLayout, depth: number): number {
  return layout.startX + (depth + 0.5) * layout.colStep;
}

function drawTopTrack(ctx: CanvasRenderingContext2D, frame: FirewallTraceFrame, layout: GridLayout, theme: CanvasTheme): void {
  const y = TOP_Y + layout.cellH / 2;
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(columnCenterX(layout, 0), y);
  ctx.lineTo(columnCenterX(layout, frame.maxDepth), y);
  ctx.stroke();
  ctx.restore();
}

function drawLayerColumn(
  ctx: CanvasRenderingContext2D, layer: LayerSnapshot, isPacketCol: boolean, layout: GridLayout, theme: CanvasTheme,
): void {
  const cx = columnCenterX(layout, layer.depth);
  const x = cx - layout.cellW / 2;
  for (let row = 0; row < layer.range; row += 1) {
    const y = TOP_Y + row * layout.cellH;
    const isScanner = row === layer.scannerPos;
    ctx.fillStyle = isScanner ? (layer.caughtHere ? theme.err : theme.accent) : theme.surface;
    ctx.strokeStyle = isPacketCol ? theme.gold : theme.border;
    ctx.lineWidth = isPacketCol ? 1.4 : 0.9;
    ctx.fillRect(x, y, layout.cellW, layout.cellH - 1);
    ctx.strokeRect(x, y, layout.cellW, layout.cellH - 1);
  }
  if (layout.colStep >= 22) {
    ctx.fillStyle = isPacketCol ? theme.gold : theme.muted;
    ctx.font = `${isPacketCol ? 700 : 500} 10px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(String(layer.depth), cx, TOP_Y - 8);
  }
}

function drawPacketMarker(ctx: CanvasRenderingContext2D, frame: FirewallTraceFrame, layout: GridLayout, theme: CanvasTheme): void {
  const cx = columnCenterX(layout, frame.packetDepth);
  const cy = TOP_Y + layout.cellH / 2;
  const caughtNow = frame.layers.some((l) => l.caughtHere);
  const clearedEnd = !caughtNow && frame.packetDepth === frame.maxDepth && frame.caughtSoFar.length === 0;
  ctx.fillStyle = caughtNow ? theme.err : clearedEnd ? theme.ok : theme.gold;
  ctx.strokeStyle = theme.surface;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(4, Math.min(8, layout.cellW * 0.34, layout.cellH * 0.38)), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawHeaderAndAxis(ctx: CanvasRenderingContext2D, frame: FirewallTraceFrame, layout: GridLayout, theme: CanvasTheme): void {
  ctx.fillStyle = theme.text;
  ctx.font = '600 11px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`t = ${frame.picosecond} ps (delay ${frame.delay})`, 14, 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = frame.caughtSoFar.length > 0 ? theme.err : theme.ok;
  ctx.fillText(`Depth ${frame.packetDepth}/${frame.maxDepth} · Caught: ${frame.caughtSoFar.length}`, CANVAS_W - 14, 20);
  if (layout.colStep < 22) {
    ctx.fillStyle = theme.muted;
    ctx.font = '500 10px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('0', columnCenterX(layout, 0), CANVAS_H - 8);
    ctx.fillText(String(frame.maxDepth), columnCenterX(layout, frame.maxDepth), CANVAS_H - 8);
  }
}

function renderFirewallCanvas(canvas: HTMLCanvasElement, frame: FirewallTraceFrame): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const layout = computeGridLayout(frame);
  drawTopTrack(ctx, frame, layout, theme);
  for (const layer of frame.layers) drawLayerColumn(ctx, layer, layer.depth === frame.packetDepth, layout, theme);
  drawPacketMarker(ctx, frame, layout, theme);
  drawHeaderAndAxis(ctx, frame, layout, theme);
}

/** HiDPI Canvas 2D packet-scanner firewall grid visualizer for AoC 2017 Day 13. */
export function FirewallCanvas({ frame }: { readonly frame: FirewallTraceFrame }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (canvasRef.current !== null) renderFirewallCanvas(canvasRef.current, frame);
  }, [frame]);
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Firewall scanners visualization: ${frame.summary}`}
      style={{
        width: '100%', maxWidth: `${CANVAS_W}px`, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        display: 'block', borderRadius: '8px', border: '1px solid var(--border)',
      }}
    />
  );
}
