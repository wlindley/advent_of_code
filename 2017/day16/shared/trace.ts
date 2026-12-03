import { sampleTraceIndices } from '../../../shared/core';
import { compileDance, composePerm, formatLineup, identityPerm } from './algebra';
import type { DanceMove, DanceTraceFrame } from './types';

interface MoveTraceInfo {
  readonly highlightIndices: readonly number[];
  readonly actionLabel: string;
  readonly summary: string;
}

function lineupToString(lineup: Uint8Array): string {
  return Array.from(lineup, (code) => String.fromCharCode(97 + code)).join('');
}

function swapValues(arr: Uint8Array, i: number, j: number): void {
  const tmp = arr[i]!;
  arr[i] = arr[j]!;
  arr[j] = tmp;
}

function applySpinMove(lineup: Uint8Array, size: number): MoveTraceInfo {
  const n = lineup.length;
  const shift = size % n;
  if (shift > 0) {
    const prev = lineup.slice();
    for (let i = 0; i < n; i += 1) {
      lineup[(i + shift) % n] = prev[i]!;
    }
  }
  return {
    highlightIndices: Array.from({ length: shift }, (_, idx) => idx),
    actionLabel: `s${size}`,
    summary: `Spin ${size}: rotated ${shift} program(s) from end to front.`,
  };
}

function applyPartnerMove(lineup: Uint8Array, nameA: number, nameB: number): MoveTraceInfo {
  const idxA = lineup.indexOf(nameA);
  const idxB = lineup.indexOf(nameB);
  swapValues(lineup, idxA, idxB);
  const labelA = String.fromCharCode(97 + nameA);
  const labelB = String.fromCharCode(97 + nameB);
  return {
    highlightIndices: [idxA, idxB],
    actionLabel: `p${labelA}/${labelB}`,
    summary: `Partner swap between '${labelA}' (pos ${idxA}) and '${labelB}' (pos ${idxB}).`,
  };
}

function applyLineupMove(lineup: Uint8Array, move: DanceMove): MoveTraceInfo {
  if (move.kind === 'spin') return applySpinMove(lineup, move.size);
  if (move.kind === 'exchange') {
    swapValues(lineup, move.posA, move.posB);
    return {
      highlightIndices: [move.posA, move.posB],
      actionLabel: `x${move.posA}/${move.posB}`,
      summary: `Exchange positions ${move.posA} and ${move.posB}.`,
    };
  }
  return applyPartnerMove(lineup, move.nameA, move.nameB);
}

function diffLineupIndices(prev: string, next: string): readonly number[] {
  const changed: number[] = [];
  for (let i = 0; i < prev.length; i += 1) {
    if (prev[i] !== next[i]) changed.push(i);
  }
  return changed;
}

/** Traces sampled move-by-move progression for a single dance. */
export function traceSingleDance(
  moves: readonly DanceMove[],
  dancerCount: number,
  maxSteps: number,
): readonly DanceTraceFrame[] {
  compileDance(moves, dancerCount);
  const sampleSet = new Set(sampleTraceIndices(moves.length + 1, maxSteps));
  const lineup = identityPerm(dancerCount);
  const frames: DanceTraceFrame[] = [];

  if (sampleSet.has(0)) {
    frames.push({
      step: 0,
      totalSteps: moves.length,
      mode: 'single-dance',
      lineup: lineupToString(lineup),
      highlightIndices: [],
      actionLabel: 'Start',
      summary: 'Initial program lineup before any dance moves.',
    });
  }
  for (let i = 0; i < moves.length; i += 1) {
    const info = applyLineupMove(lineup, moves[i]!);
    if (sampleSet.has(i + 1)) {
      frames.push({ step: i + 1, totalSteps: moves.length, mode: 'single-dance', lineup: lineupToString(lineup), ...info });
    }
  }
  return Object.freeze(frames);
}

function makePowerFrame(
  bit: number,
  power: number,
  included: boolean,
  done: number,
  repetitions: number,
  prevLineup: string,
  nextLineup: string,
): DanceTraceFrame {
  const powerLabel = power.toLocaleString('en-US');
  const doneLabel = done.toLocaleString('en-US');
  return {
    step: done,
    totalSteps: repetitions,
    mode: 'billion-dances',
    lineup: nextLineup,
    highlightIndices: diffLineupIndices(prevLineup, nextLineup),
    actionLabel: included ? `+2^${bit} (${powerLabel})` : `Skip 2^${bit} (${powerLabel})`,
    summary: included
      ? `Composed 2^${bit} block: ${doneLabel} / ${repetitions.toLocaleString('en-US')} dances.`
      : `Squared dance to 2^${bit + 1}: total remains ${doneLabel} dances.`,
  };
}

/** Traces binary-exponentiation squaring progression converging to `repetitions` dances. */
export function traceBillionDances(
  moves: readonly DanceMove[],
  dancerCount: number,
  repetitions: number,
  maxSteps: number,
): readonly DanceTraceFrame[] {
  const compiled = compileDance(moves, dancerCount);
  let accPos = identityPerm(dancerCount);
  let accName = identityPerm(dancerCount);
  let basePos = compiled.posPerm;
  let baseName = compiled.namePerm;
  let prevLineup = lineupToString(accPos);
  const raw: DanceTraceFrame[] = [{
    step: 0,
    totalSteps: repetitions,
    mode: 'billion-dances',
    lineup: prevLineup,
    highlightIndices: [],
    actionLabel: 'Initial (0)',
    summary: 'Identity lineup before binary exponentiation.',
  }];

  for (let exp = repetitions, power = 1, bit = 0, done = 0; exp > 0; power *= 2, bit += 1) {
    const included = (exp & 1) === 1;
    if (included) {
      accPos = composePerm(accPos, basePos);
      accName = composePerm(accName, baseName);
      done += power;
    }
    const nextLineup = formatLineup(accPos, accName);
    raw.push(makePowerFrame(bit, power, included, done, repetitions, prevLineup, nextLineup));
    prevLineup = nextLineup;
    exp = Math.floor(exp / 2);
    if (exp > 0) {
      basePos = composePerm(basePos, basePos);
      baseName = composePerm(baseName, baseName);
    }
  }
  return Object.freeze(sampleTraceIndices(raw.length, maxSteps).map((idx) => raw[idx]!));
}
