import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import { DIR_E, DIR_S, type FacilityMap, type FacilityTraceFrame } from '../index';

const CANVAS_SIZE = 460;
const PADDING = 12;

interface FacilityPalette {
  readonly bg: string;
  readonly wall: string;
  readonly unvisited: string;
  readonly origin: string;
  readonly gold: string;
  readonly surfaceRgb: RgbTuple;
  readonly accentRgb: RgbTuple;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function buildPalette(canvas: HTMLCanvasElement): FacilityPalette {
  const theme = resolveCanvasTheme(canvas);
  const surfaceRgb = parseCssRgb(theme.surface, [255, 255, 255]);
  const textRgb = parseCssRgb(theme.text, [31, 35, 40]);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  return {
    bg: theme.bg,
    wall: rgbCss(mixRgb(surfaceRgb, textRgb, 0.68)),
    unvisited: theme.surface,
    origin: theme.ok,
    gold: theme.gold,
    surfaceRgb,
    accentRgb,
  };
}

function pickRoomColor(dist: number, frame: FacilityTraceFrame, pal: FacilityPalette): string {
  if (dist > frame.waveDist) return pal.unvisited;
  const isTarget =
    frame.mode === 'furthest-room'
      ? dist === frame.maxDistance && frame.maxDistance > 0
      : dist >= frame.threshold;
  if (isTarget) return pal.gold;
  const ratio = frame.maxDistance > 0 ? dist / frame.maxDistance : 0;
  return rgbCss(mixRgb(pal.surfaceRgb, pal.accentRgb, 0.16 + 0.72 * ratio));
}

function drawRoomCell(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  cellSize: number,
  mask: number,
  color: string,
): void {
  ctx.fillStyle = color;
  if (cellSize < 4) {
    ctx.fillRect(px, py, Math.max(1, cellSize + 0.3), Math.max(1, cellSize + 0.3));
    return;
  }
  const inset = Math.max(0.7, cellSize * 0.15);
  const inner = Math.max(1, cellSize - 2 * inset);
  ctx.fillRect(px + inset, py + inset, inner, inner);
  if ((mask & DIR_E) !== 0) {
    ctx.fillRect(px + inset + inner, py + inset, 2 * inset + 0.3, inner);
  }
  if ((mask & DIR_S) !== 0) {
    ctx.fillRect(px + inset, py + inset + inner, inner, 2 * inset + 0.3);
  }
}

function drawOriginMarker(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  cellSize: number,
  map: FacilityMap,
  color: string,
): void {
  const cx = ox + (map.originX + 0.5) * cellSize;
  const cy = oy + (map.originY + 0.5) * cellSize;
  const radius = Math.max(2.5, Math.min(6, cellSize * 0.28));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function renderFacilityMap(
  canvas: HTMLCanvasElement,
  map: FacilityMap,
  frame: FacilityTraceFrame,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const pal = buildPalette(canvas);
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  const avail = CANVAS_SIZE - 2 * PADDING;
  const cellSize = Math.min(avail / map.width, avail / map.height);
  const ox = PADDING + (avail - map.width * cellSize) / 2;
  const oy = PADDING + (avail - map.height * cellSize) / 2;

  ctx.fillStyle = cellSize >= 4 ? pal.wall : pal.bg;
  ctx.fillRect(ox, oy, map.width * cellSize, map.height * cellSize);

  const doors = map.extractDoorsCopy();
  const distances = map.extractDistancesCopy();
  for (let y = 0; y < map.height; y += 1) {
    const py = oy + y * cellSize;
    const row = y * map.width;
    for (let x = 0; x < map.width; x += 1) {
      const dist = distances[row + x]!;
      if (dist < 0) continue;
      drawRoomCell(ctx, ox + x * cellSize, py, cellSize, doors[row + x]!, pickRoomColor(dist, frame, pal));
    }
  }
  drawOriginMarker(ctx, ox, oy, cellSize, map, pal.origin);
}

/** HiDPI Canvas 2D renderer showing facility doors, BFS distance wave, and highlighted targets. */
export function FacilityCanvas({
  map,
  frame,
}: {
  readonly map: FacilityMap;
  readonly frame: FacilityTraceFrame;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current !== null) renderFacilityMap(canvasRef.current, map, frame);
  }, [map, frame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Facility map ${map.width} by ${map.height} at wave distance ${frame.waveDist}`}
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
