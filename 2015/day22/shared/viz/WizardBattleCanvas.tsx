import { useEffect, useRef } from 'react';
import {
  mixRgb,
  parseCssRgb,
  prepareHiDpiCanvas,
  resolveCanvasTheme,
  type CanvasTheme,
} from '../../../../shared/viz';
import { SPELL_BY_ID, type BattleTraceFrame, type BossStats, type PlayerConfig } from '../index';

export interface WizardBattleCanvasProps {
  readonly frame: BattleTraceFrame;
  readonly boss: BossStats;
  readonly playerConfig: PlayerConfig;
}

const WIDTH = 620;
const HEIGHT = 248;

function tint(baseHex: string, targetHex: string, ratio: number, fallback: readonly [number, number, number]): string {
  const rgb = mixRgb(parseCssRgb(baseHex, [255, 255, 255]), parseCssRgb(targetHex, fallback), ratio);
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function drawBar(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number,
  label: string, value: number, maxValue: number, fill: string, theme: CanvasTheme,
): void {
  const safeVal = Math.max(0, value);
  const ratio = Math.max(0, Math.min(1, safeVal / Math.max(1, maxValue)));
  ctx.fillStyle = theme.text;
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.textAlign = 'right';
  ctx.fillText(`${safeVal} / ${maxValue}`, x + w, y);
  ctx.fillStyle = theme.border;
  ctx.fillRect(x, y + 5, w, 10);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y + 5, w * ratio, 10);
}

function drawBadge(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, color: string, theme: CanvasTheme): number {
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  const w = ctx.measureText(label).width + 14;
  ctx.fillStyle = tint(theme.surface, color, 0.14, [9, 105, 218]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, w, 20);
  ctx.strokeRect(x, y, w, 20);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 7, y + 14);
  return x + w + 6;
}

function drawCardFrame(
  ctx: CanvasRenderingContext2D, x: number, title: string, rightText: string, highlight: string | null, theme: CanvasTheme,
): void {
  ctx.fillStyle = theme.bg;
  ctx.strokeStyle = highlight ?? theme.border;
  ctx.lineWidth = highlight !== null ? 2 : 1;
  ctx.fillRect(x, 44, 214, 178);
  ctx.strokeRect(x, 44, 214, 178);
  ctx.fillStyle = theme.text;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 14, 66);
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(rightText, x + 200, 66);
}

function drawUnitCards(
  ctx: CanvasRenderingContext2D, frame: BattleTraceFrame, boss: BossStats, playerConfig: PlayerConfig, theme: CanvasTheme,
): void {
  const { state, armor } = frame;
  drawCardFrame(ctx, 20, 'WIZARD', `ARM ${armor}`, armor > 0 ? theme.accent : null, theme);
  drawBar(ctx, 34, 90, 186, 'HP', state.playerHp, playerConfig.hitPoints, theme.ok, theme);
  drawBar(ctx, 34, 128, 186, 'MANA', state.mana, Math.max(playerConfig.mana, state.mana, 1), theme.accent, theme);
  let bx = 34;
  if (state.shieldTimer > 0) bx = drawBadge(ctx, bx, 166, `Shield ${state.shieldTimer}t`, theme.accent, theme);
  if (state.rechargeTimer > 0) drawBadge(ctx, bx, 166, `Recharge ${state.rechargeTimer}t`, theme.gold, theme);

  drawCardFrame(ctx, 386, 'BOSS', `${boss.damage} DMG`, state.poisonTimer > 0 ? theme.ok : null, theme);
  drawBar(ctx, 400, 90, 186, 'HP', state.bossHp, boss.hitPoints, theme.err, theme);
  if (state.poisonTimer > 0) drawBadge(ctx, 400, 166, `Poison ${state.poisonTimer}t (-3 HP)`, theme.ok, theme);
}

function drawArenaExchange(ctx: CanvasRenderingContext2D, frame: BattleTraceFrame, theme: CanvasTheme): void {
  const midX = WIDTH / 2;
  const midY = 128;
  ctx.textAlign = 'center';
  if (frame.phase === 'victory') {
    ctx.fillStyle = tint(theme.surface, theme.ok, 0.16, [26, 127, 55]);
    ctx.strokeStyle = theme.ok;
    ctx.lineWidth = 2;
    ctx.fillRect(246, 102, 128, 52);
    ctx.strokeRect(246, 102, 128, 52);
    ctx.fillStyle = theme.ok;
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('VICTORY', midX, 125);
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`${frame.manaSpent} mana`, midX, 143);
    return;
  }
  if (frame.spellCast !== null) {
    const spell = SPELL_BY_ID[frame.spellCast];
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(246, midY);
    ctx.lineTo(372, midY);
    ctx.stroke();
    ctx.fillStyle = theme.accent;
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(spell.name, midX, midY - 12);
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`-${spell.cost} mana →`, midX, midY + 18);
    return;
  }
  if (frame.phase === 'boss-turn') {
    ctx.strokeStyle = theme.err;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(372, midY);
    ctx.lineTo(246, midY);
    ctx.stroke();
    ctx.fillStyle = theme.err;
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText('← Boss Turn', midX, midY - 12);
    return;
  }
  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('Ready', midX, midY);
}

/** Light-mode Canvas 2D arena displaying Wizard, Boss, active timers, and spell exchange. */
export function WizardBattleCanvas({ frame, boss, playerConfig }: WizardBattleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const ctx = prepareHiDpiCanvas(canvas, WIDTH, HEIGHT);
    if (ctx === null) return;
    const theme = resolveCanvasTheme(canvas);
    ctx.fillStyle = theme.surface;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, WIDTH - 1, HEIGHT - 1);
    ctx.fillStyle = theme.muted;
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Turn ${frame.turn} · ${frame.phase}`, 20, 26);
    ctx.textAlign = 'right';
    ctx.fillText(`Cumulative mana spent: ${frame.manaSpent}`, WIDTH - 20, 26);
    drawUnitCards(ctx, frame, boss, playerConfig, theme);
    drawArenaExchange(ctx, frame, theme);
  }, [frame, boss, playerConfig]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', maxWidth: `${WIDTH}px`, height: 'auto', display: 'block', borderRadius: '8px' }}
      aria-label={`Wizard battle arena at turn ${frame.turn}, phase ${frame.phase}`}
    />
  );
}
