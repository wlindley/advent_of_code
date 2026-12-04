import { useEffect, useRef } from 'react';
import { formatCompactBigInt } from '../../../../shared/core';
import { mixRgb, parseCssRgb, prepareHiDpiCanvas, resolveCanvasTheme, type CanvasTheme } from '../../../../shared/viz';
import type { BalanceEventKind, BalanceTraceFrame, PartitionPolicy } from '../index';

export interface SleighBalanceCanvasProps {
  readonly frame: BalanceTraceFrame;
  readonly policy: PartitionPolicy;
}

const WIDTH = 640;
const HEIGHT = 276;

function tint(baseHex: string, targetHex: string, ratio: number, fallback: readonly [number, number, number]): string {
  const rgb = mixRgb(parseCssRgb(baseHex, [255, 255, 255]), parseCssRgb(targetHex, fallback), ratio);
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function formatQe(qe: bigint): string {
  const str = qe.toString();
  return str.length <= 20 ? str : formatCompactBigInt(qe);
}

function eventStyle(kind: BalanceEventKind, theme: CanvasTheme): { readonly label: string; readonly color: string } {
  if (kind === 'candidate-infeasible') return { label: 'INFEASIBLE', color: theme.err };
  if (kind === 'candidate-accepted') return { label: 'ACCEPTED', color: theme.ok };
  if (kind === 'complete') return { label: 'BALANCED', color: theme.gold };
  if (kind === 'size-start') return { label: 'SEARCH SIZE', color: theme.accent };
  return { label: 'READY', color: theme.muted };
}

function drawHeader(ctx: CanvasRenderingContext2D, frame: BalanceTraceFrame, theme: CanvasTheme): void {
  const badge = eventStyle(frame.kind, theme);
  ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  const bw = ctx.measureText(badge.label).width + 14;
  ctx.fillStyle = tint(theme.surface, badge.color, 0.14, [9, 105, 218]);
  ctx.strokeStyle = badge.color;
  ctx.lineWidth = 1;
  ctx.fillRect(16, 14, bw, 20);
  ctx.strokeRect(16, 14, bw, 20);
  ctx.fillStyle = badge.color;
  ctx.textAlign = 'left';
  ctx.fillText(badge.label, 23, 28);

  ctx.fillStyle = theme.muted;
  ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  const bestText = frame.bestQe === null ? '—' : formatQe(frame.bestQe);
  ctx.fillText(`Best QE: ${bestText}  ·  Checked: ${frame.candidatesChecked}  ·  Pruned QE: ${frame.prunedByQe}`, WIDTH - 16, 28);
}

function drawPackageBlocks(
  ctx: CanvasRenderingContext2D,
  weights: readonly number[],
  panX: number,
  panY: number,
  panW: number,
  color: string,
  theme: CanvasTheme,
): void {
  const maxCols = 4;
  const gap = 4;
  const blockW = Math.floor((panW - 14 - gap * (maxCols - 1)) / maxCols);
  for (let i = 0; i < weights.length; i += 1) {
    const bx = panX + 7 + (i % maxCols) * (blockW + gap);
    const by = panY - 26 - Math.floor(i / maxCols) * (20 + gap);
    if (by < 82) break;
    ctx.fillStyle = tint(theme.surface, color, 0.16, [9, 105, 218]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.fillRect(bx, by, blockW, 20);
    ctx.strokeRect(bx, by, blockW, 20);
    ctx.fillStyle = theme.text;
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(weights[i]), bx + blockW / 2, by + 13);
  }
}

function drawCompartmentPan(
  ctx: CanvasRenderingContext2D,
  idx: number,
  label: string,
  weights: readonly number[],
  panX: number,
  panY: number,
  panW: number,
  isInfeasible: boolean,
  theme: CanvasTheme,
): void {
  const isPassenger = idx === 0;
  const accent = isInfeasible ? theme.err : isPassenger ? theme.accent : theme.ok;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(panX + panW / 2, panY - 126);
  ctx.lineTo(panX + panW / 2, panY);
  ctx.stroke();

  ctx.fillStyle = theme.bg;
  ctx.strokeStyle = weights.length > 0 ? accent : theme.border;
  ctx.lineWidth = isPassenger && weights.length > 0 ? 2 : 1;
  ctx.fillRect(panX, panY, panW, 38);
  ctx.strokeRect(panX, panY, panW, 38);

  const sum = weights.reduce((acc, w) => acc + w, 0);
  ctx.fillStyle = isPassenger ? theme.accent : theme.text;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, panX + panW / 2, panY + 15);
  ctx.fillStyle = theme.muted;
  ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(weights.length > 0 ? `${weights.length} pkg · Σ=${sum}` : isInfeasible ? 'Cannot balance' : 'Waiting', panX + panW / 2, panY + 30);
  drawPackageBlocks(ctx, weights, panX, panY, panW, accent, theme);
}

function drawBalanceScene(ctx: CanvasRenderingContext2D, frame: BalanceTraceFrame, policy: PartitionPolicy, theme: CanvasTheme): void {
  const k = policy.groupCount;
  const marginX = 22;
  const gap = 14;
  const panW = Math.floor((WIDTH - marginX * 2 - gap * (k - 1)) / k);
  const beamY = 66;
  const isInfeasible = frame.kind === 'candidate-infeasible';
  const tilt = isInfeasible ? -14 : 0;

  ctx.strokeStyle = isInfeasible ? theme.err : frame.bestQe !== null ? theme.gold : theme.muted;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(marginX + panW / 2, beamY + tilt);
  ctx.lineTo(WIDTH - marginX - panW / 2, beamY - tilt);
  ctx.stroke();

  ctx.fillStyle = theme.text;
  ctx.beginPath();
  ctx.arc(WIDTH / 2, beamY, 5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < k; i += 1) {
    const panX = marginX + i * (panW + gap);
    const panY = 216 - Math.round(((2 * i) / (k - 1) - 1) * tilt);
    const weights = frame.witnessGroups.length === k ? frame.witnessGroups[i]! : isInfeasible && i === 0 ? frame.candidateGroup : [];
    drawCompartmentPan(ctx, i, policy.compartmentLabels[i]!, weights, panX, panY, panW, isInfeasible, theme);
  }
}

/** Light-mode Canvas 2D balance beam and compartment witness display for 2015 Day 24. */
export function SleighBalanceCanvas({ frame, policy }: SleighBalanceCanvasProps) {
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
    drawHeader(ctx, frame, theme);
    drawBalanceScene(ctx, frame, policy, theme);
  }, [frame, policy]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', maxWidth: `${WIDTH}px`, height: 'auto', display: 'block', borderRadius: '8px' }}
      aria-label={`Sleigh balance state at step ${frame.step}: ${frame.note}`}
    />
  );
}
