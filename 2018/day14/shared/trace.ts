import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { createInitialBoard, runFirstMatch, runNextTen, stepBoard, type BoardState } from './recipes';
import {
  DEFAULT_MAX_RECIPES,
  DEFAULT_WINDOW_SIZE,
  RecipeSpec,
  type ChocolateMode,
  type RecipeTraceFrame,
} from './types';

const TRACE_WINDOW_SIZE = 24;

interface TraceTarget {
  readonly totalRounds: number;
  readonly finalLen: number;
  readonly highlightStart: number;
  readonly highlightLength: number;
  readonly answer: string;
}

function resolveTraceTarget(spec: RecipeSpec, mode: ChocolateMode): TraceTarget {
  if (mode === 'next-ten') {
    const result = runNextTen(spec.practiceCount, DEFAULT_WINDOW_SIZE);
    return {
      totalRounds: result.rounds,
      finalLen: result.finalLen,
      highlightStart: spec.practiceCount,
      highlightLength: DEFAULT_WINDOW_SIZE,
      answer: result.answer,
    };
  }
  const result = runFirstMatch(spec.toDigitsCopy(), DEFAULT_MAX_RECIPES);
  return {
    totalRounds: result.rounds,
    finalLen: result.finalLen,
    highlightStart: result.index,
    highlightLength: spec.digitCount,
    answer: String(result.index),
  };
}

function buildTraceFrame(
  stepIndex: number,
  totalSteps: number,
  round: number,
  mode: ChocolateMode,
  board: Uint8Array,
  state: BoardState,
  target: TraceTarget,
): RecipeTraceFrame {
  const windowWidth = Math.max(TRACE_WINDOW_SIZE, target.highlightLength + 4);
  const windowStart = Math.max(0, state.len - windowWidth);
  const windowDigits: number[] = [];
  for (let i = windowStart; i < state.len; i += 1) {
    windowDigits.push(board[i]!);
  }
  const solved = round === target.totalRounds;
  return Object.freeze({
    stepIndex,
    totalSteps,
    round,
    mode,
    recipeCount: state.len,
    elf1: state.elf1,
    elf2: state.elf2,
    windowStart,
    windowDigits: Object.freeze(windowDigits),
    highlightStart: solved ? target.highlightStart : null,
    highlightLength: solved ? target.highlightLength : 0,
    answerSoFar: solved ? target.answer : null,
  });
}

/** Captures up to `maxSteps` uniformly sampled scoreboard frames in a fast replay pass. */
export function traceRecipes(
  spec: RecipeSpec,
  mode: ChocolateMode,
  maxSteps: number,
): readonly RecipeTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const target = resolveTraceTarget(spec, mode);
  const sampled = sampleTraceIndices(target.totalRounds + 1, limit);
  const { board, state } = createInitialBoard(target.finalLen + 2);
  let cursor = 0;
  const frames: RecipeTraceFrame[] = [];
  for (let round = 0; round <= target.totalRounds; round += 1) {
    if (round === sampled[cursor]) {
      frames.push(buildTraceFrame(cursor, sampled.length, round, mode, board, state, target));
      cursor += 1;
    }
    if (round < target.totalRounds) stepBoard(board, state);
  }
  return Object.freeze(frames);
}
