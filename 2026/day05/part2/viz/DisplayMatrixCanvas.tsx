import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type RgbTuple,
} from '../../../../shared/viz';
import type { ReachableCatalog } from '../../shared';

const GRID_SIDE = 100;
const CELL_PX = 4;
const PADDING_PX = 8;
const CANVAS_PX = GRID_SIDE * CELL_PX + PADDING_PX * 2;

export interface DisplayMatrixCanvasProps {
  readonly catalog: ReachableCatalog;
  readonly visibleCount: number;
  readonly activeValue: bigint;
}

function rgbCss(rgb: RgbTuple): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function drawMatrix(
  canvas: HTMLCanvasElement,
  catalog: ReachableCatalog,
  visibleCount: number,
  activeValue: bigint,
): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_PX, CANVAS_PX);
  if (ctx === null) return;
  const theme = resolveCanvasTheme(canvas);
  const accentRgb = parseCssRgb(theme.accent, [9, 105, 218]);
  const goldRgb = parseCssRgb(theme.gold, [154, 103, 0]);
  const maxDepth = Math.max(1, catalog.maxDepth);

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);
  ctx.strokeStyle = theme.border;
  ctx.strokeRect(PADDING_PX - 0.5, PADDING_PX - 0.5, GRID_SIDE * CELL_PX + 1, GRID_SIDE * CELL_PX + 1);

  const values = catalog.values;
  const limit = Math.min(visibleCount, values.length);
  for (let i = 0; i < limit; i += 1) {
    const val = Number(values[i]!);
    const entry = catalog.entryOf(values[i]!)!;
    const t = entry.depth / maxDepth;
    ctx.fillStyle = rgbCss(mixRgb(accentRgb, goldRgb, t));
    const col = val % GRID_SIDE;
    const row = Math.floor(val / GRID_SIDE);
    ctx.fillRect(PADDING_PX + col * CELL_PX, PADDING_PX + row * CELL_PX, CELL_PX - 0.5, CELL_PX - 0.5);
  }

  const active = Number(activeValue);
  const aCol = active % GRID_SIDE;
  const aRow = Math.floor(active / GRID_SIDE);
  ctx.strokeStyle = theme.text;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(PADDING_PX + aCol * CELL_PX - 1, PADDING_PX + aRow * CELL_PX - 1, CELL_PX + 2, CELL_PX + 2);
}

/** HiDPI Canvas 2D 100x100 reachability heatmap across all 4-digit displays (0000..9999). */
export function DisplayMatrixCanvas({
  catalog,
  visibleCount,
  activeValue,
}: DisplayMatrixCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas !== null) {
      drawMatrix(canvas, catalog, visibleCount, activeValue);
    }
  }, [catalog, visibleCount, activeValue]);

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
        aria-label="100 by 100 heatmap of reachable 4-digit microwave displays"
      />
      <span className="eyebrow">
        4-Digit Display Space (0000–9999, row = 100s, col = 0–99) · Blue = Shallow · Gold = Deep
      </span>
    </div>
  );
}
