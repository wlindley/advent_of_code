import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import { INITIAL_UNIT_HP, type BattleSnapshot, type CaveMap, type UnitSnapshot } from '../model';

const CANVAS_SIZE = 560;
const PADDING = 12;

interface CaveLayout {
  readonly ox: number;
  readonly oy: number;
  readonly cell: number;
}

interface BattlePalette extends CanvasTheme {
  readonly wallFill: string;
}

function buildPalette(canvas: HTMLCanvasElement): BattlePalette {
  const theme = resolveCanvasTheme(canvas);
  const borderRgb = parseCssRgb(theme.border, [208, 215, 222]);
  const textRgb = parseCssRgb(theme.text, [31, 35, 40]);
  const [r, g, b] = mixRgb(borderRgb, textRgb, 0.28);
  return { ...theme, wallFill: `rgb(${r}, ${g}, ${b})` };
}

function drawWalls(ctx: CanvasRenderingContext2D, map: CaveMap, layout: CaveLayout, palette: BattlePalette): void {
  const { ox, oy, cell } = layout;
  ctx.fillStyle = palette.bg;
  ctx.fillRect(ox, oy, map.width * cell, map.height * cell);
  ctx.fillStyle = palette.wallFill;
  for (let y = 0; y < map.height; y += 1) {
    const py = oy + y * cell;
    for (let x = 0; x < map.width; x += 1) {
      if (map.isWall(x, y)) {
        ctx.fillRect(ox + x * cell, py, cell + 0.4, cell + 0.4);
      }
    }
  }
}

function drawGridLines(ctx: CanvasRenderingContext2D, map: CaveMap, layout: CaveLayout, border: string): void {
  if (layout.cell < 9) return;
  const { ox, oy, cell } = layout;
  ctx.save();
  ctx.strokeStyle = border;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  for (let x = 0; x <= map.width; x += 1) {
    const px = ox + x * cell;
    ctx.moveTo(px, oy);
    ctx.lineTo(px, oy + map.height * cell);
  }
  for (let y = 0; y <= map.height; y += 1) {
    const py = oy + y * cell;
    ctx.moveTo(ox, py);
    ctx.lineTo(ox + map.width * cell, py);
  }
  ctx.stroke();
  ctx.restore();
}

function drawUnitHpBar(
  ctx: CanvasRenderingContext2D,
  unit: UnitSnapshot,
  px: number,
  py: number,
  cell: number,
  palette: BattlePalette,
): void {
  if (cell < 7) return;
  const barW = Math.max(4, cell * 0.78);
  const barH = Math.max(2, Math.min(4, cell * 0.12));
  const bx = px + (cell - barW) / 2;
  const by = py + cell - barH - Math.max(1, cell * 0.06);
  const ratio = Math.max(0, Math.min(1, unit.hp / INITIAL_UNIT_HP));
  ctx.fillStyle = palette.border;
  ctx.fillRect(bx, by, barW, barH);
  ctx.fillStyle = ratio > 0.5 ? palette.ok : ratio > 0.25 ? palette.gold : palette.err;
  ctx.fillRect(bx, by, barW * ratio, barH);
}

function drawUnit(ctx: CanvasRenderingContext2D, unit: UnitSnapshot, layout: CaveLayout, palette: BattlePalette): void {
  const px = layout.ox + unit.x * layout.cell;
  const py = layout.oy + unit.y * layout.cell;
  const cx = px + layout.cell * 0.5;
  const cy = py + layout.cell * 0.44;
  const r = Math.max(2.5, layout.cell * 0.3);
  ctx.save();
  ctx.fillStyle = unit.faction === 'E' ? palette.ok : palette.err;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  if (layout.cell >= 15) {
    ctx.fillStyle = palette.surface;
    ctx.font = `700 ${Math.round(layout.cell * 0.36)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(unit.faction, cx, cy + 0.5);
  }
  ctx.restore();
  drawUnitHpBar(ctx, unit, px, py, layout.cell, palette);
}

function renderBattle(canvas: HTMLCanvasElement, map: CaveMap, snapshot: BattleSnapshot): void {
  const ctx = prepareHiDpiCanvas(canvas, CANVAS_SIZE, CANVAS_SIZE);
  if (ctx === null) return;
  const palette = buildPalette(canvas);
  ctx.fillStyle = palette.surface;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const avail = CANVAS_SIZE - 2 * PADDING;
  const cell = Math.min(avail / map.width, avail / map.height);
  const layout: CaveLayout = {
    ox: (CANVAS_SIZE - map.width * cell) / 2,
    oy: (CANVAS_SIZE - map.height * cell) / 2,
    cell,
  };
  drawWalls(ctx, map, layout, palette);
  drawGridLines(ctx, map, layout, palette.border);
  for (const unit of snapshot.units) drawUnit(ctx, unit, layout, palette);
}

/** HiDPI Canvas 2D renderer displaying cavern walls, Elves, Goblins, and unit HP bars. */
export function BattleCanvas({ map, snapshot }: { readonly map: CaveMap; readonly snapshot: BattleSnapshot }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current !== null) renderBattle(canvasRef.current, map, snapshot);
  }, [map, snapshot]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Cavern battle ${map.width} by ${map.height} at round ${snapshot.round}`}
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
