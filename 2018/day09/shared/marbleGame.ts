import { sampleTraceIndices } from '../../../shared/core';
import {
  COUNTER_CLOCKWISE_REMOVAL,
  LOCAL_WINDOW_RADIUS,
  SCORING_MULTIPLE,
  type MarbleTraceFrame,
  type PlayerScoreEntry,
} from './types';

const TOP_SCORES_LIMIT = 8;

interface TraceState {
  readonly next: Int32Array;
  readonly prev: Int32Array;
  readonly scores: Float64Array;
  readonly players: number;
  readonly lastMarble: number;
  current: number;
  circleSize: number;
  scoredThisTurn: number;
  removedMarble: number | null;
}

function walkBack(prev: Int32Array, start: number, steps: number): number {
  let cursor = start;
  for (let i = 0; i < steps; i += 1) {
    cursor = prev[cursor]!;
  }
  return cursor;
}

function unlinkMarble(next: Int32Array, prev: Int32Array, target: number): number {
  const before = prev[target]!;
  const after = next[target]!;
  next[before] = after;
  prev[after] = before;
  return after;
}

function insertMarble(next: Int32Array, prev: Int32Array, current: number, marble: number): number {
  const left = next[current]!;
  const right = next[left]!;
  next[marble] = right;
  prev[marble] = left;
  next[left] = marble;
  prev[right] = marble;
  return marble;
}

function findHighScore(scores: Float64Array): number {
  let best = 0;
  for (let i = 0; i < scores.length; i += 1) {
    if (scores[i]! > best) best = scores[i]!;
  }
  return best;
}

/** Zero-allocation O(N) marble circle simulation backed by flat Int32Array next/prev links. */
export function playMarbleGame(players: number, lastMarble: number): number {
  const next = new Int32Array(lastMarble + 1);
  const prev = new Int32Array(lastMarble + 1);
  const scores = new Float64Array(players);
  let current = 0;

  for (let m = 1; m <= lastMarble; m += 1) {
    if (m % SCORING_MULTIPLE === 0) {
      const target = walkBack(prev, current, COUNTER_CLOCKWISE_REMOVAL);
      current = unlinkMarble(next, prev, target);
      const playerIdx = (m - 1) % players;
      scores[playerIdx] = scores[playerIdx]! + m + target;
    } else {
      current = insertMarble(next, prev, current, m);
    }
  }
  return findHighScore(scores);
}

function compareScoreDesc(a: PlayerScoreEntry, b: PlayerScoreEntry): number {
  return b.score - a.score;
}

function collectTopScores(scores: Float64Array): readonly PlayerScoreEntry[] {
  const entries: PlayerScoreEntry[] = [];
  for (let i = 0; i < scores.length; i += 1) {
    const score = scores[i]!;
    if (score > 0) entries.push(Object.freeze({ player: i + 1, score }));
  }
  entries.sort(compareScoreDesc);
  if (entries.length > TOP_SCORES_LIMIT) entries.length = TOP_SCORES_LIMIT;
  return Object.freeze(entries);
}

function readRingFromStart(next: Int32Array, start: number, count: number): readonly number[] {
  const result: number[] = [];
  let cursor = start;
  for (let i = 0; i < count; i += 1) {
    result.push(cursor);
    cursor = next[cursor]!;
  }
  return Object.freeze(result);
}

function readWindowMarbles(
  next: Int32Array,
  prev: Int32Array,
  current: number,
  circleSize: number,
): readonly number[] {
  const fullWindow = 2 * LOCAL_WINDOW_RADIUS + 1;
  if (circleSize <= fullWindow) {
    return readRingFromStart(next, 0, circleSize);
  }
  const start = walkBack(prev, current, LOCAL_WINDOW_RADIUS);
  return readRingFromStart(next, start, fullWindow);
}

function stepTraceTurn(state: TraceState, marble: number): void {
  if (marble % SCORING_MULTIPLE === 0) {
    const target = walkBack(state.prev, state.current, COUNTER_CLOCKWISE_REMOVAL);
    state.current = unlinkMarble(state.next, state.prev, target);
    state.circleSize -= 1;
    state.scoredThisTurn = marble + target;
    state.removedMarble = target;
    const playerIdx = (marble - 1) % state.players;
    state.scores[playerIdx] = state.scores[playerIdx]! + state.scoredThisTurn;
    return;
  }
  state.current = insertMarble(state.next, state.prev, state.current, marble);
  state.circleSize += 1;
  state.scoredThisTurn = 0;
  state.removedMarble = null;
}

function maybeRecordFrame(
  frames: MarbleTraceFrame[],
  state: TraceState,
  samples: readonly number[],
  cursor: number,
  marble: number,
): number {
  if (samples[cursor] !== marble) return cursor;
  const topScores = collectTopScores(state.scores);
  const leader = topScores[0];
  frames.push(
    Object.freeze({
      stepIndex: frames.length,
      marble,
      totalMarbles: state.lastMarble,
      activePlayer: marble === 0 ? 0 : ((marble - 1) % state.players) + 1,
      currentMarble: state.current,
      circleSize: state.circleSize,
      scoredThisTurn: state.scoredThisTurn,
      removedMarble: state.removedMarble,
      highScore: leader === undefined ? 0 : leader.score,
      leadingPlayer: leader === undefined ? null : leader.player,
      windowMarbles: readWindowMarbles(state.next, state.prev, state.current, state.circleSize),
      topScores,
    }),
  );
  return cursor + 1;
}

/** Single-pass sampled trace of the marble circle and top Elf scores. */
export function traceMarbleGame(
  players: number,
  lastMarble: number,
  maxSteps: number,
): readonly MarbleTraceFrame[] {
  const samples = sampleTraceIndices(lastMarble + 1, maxSteps);
  const state: TraceState = {
    next: new Int32Array(lastMarble + 1),
    prev: new Int32Array(lastMarble + 1),
    scores: new Float64Array(players),
    players,
    lastMarble,
    current: 0,
    circleSize: 1,
    scoredThisTurn: 0,
    removedMarble: null,
  };
  const frames: MarbleTraceFrame[] = [];
  let sampleCursor = maybeRecordFrame(frames, state, samples, 0, 0);

  for (let m = 1; m <= lastMarble; m += 1) {
    stepTraceTurn(state, m);
    sampleCursor = maybeRecordFrame(frames, state, samples, sampleCursor, m);
  }
  return Object.freeze(frames);
}
