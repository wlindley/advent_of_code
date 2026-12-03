export interface BoardState {
  len: number;
  elf1: number;
  elf2: number;
}

export interface NextTenResult {
  readonly answer: string;
  readonly rounds: number;
  readonly finalLen: number;
}

export interface FirstMatchResult {
  readonly index: number;
  readonly rounds: number;
  readonly finalLen: number;
}

const INITIAL_MATCH_CAPACITY = 65_536;

function validateIntMin(value: number, label: string, min: number): void {
  if (!Number.isInteger(value) || value < min) {
    throw new RangeError(`${label} must be an integer >= ${min}, got ${value}`);
  }
}

export function createInitialBoard(capacity: number): { board: Uint8Array; state: BoardState } {
  const board = new Uint8Array(capacity);
  board[0] = 3;
  board[1] = 7;
  return { board, state: { len: 2, elf1: 0, elf2: 1 } };
}

export function stepBoard(board: Uint8Array, state: BoardState): void {
  const s1 = board[state.elf1]!;
  const s2 = board[state.elf2]!;
  const sum = s1 + s2;
  if (sum >= 10) {
    board[state.len++] = 1;
    board[state.len++] = sum - 10;
  } else {
    board[state.len++] = sum;
  }
  state.elf1 = (state.elf1 + 1 + s1) % state.len;
  state.elf2 = (state.elf2 + 1 + s2) % state.len;
}

function matchesSuffix(board: Uint8Array, len: number, target: ArrayLike<number>): boolean {
  const m = target.length;
  if (len < m) return false;
  const start = len - m;
  for (let i = m - 1; i >= 0; i -= 1) {
    if (board[start + i] !== target[i]) return false;
  }
  return true;
}

function growBoard(board: Uint8Array): Uint8Array {
  const next = new Uint8Array(board.length * 2);
  next.set(board);
  return next;
}

function formatScoreWindow(board: Uint8Array, start: number, windowSize: number): string {
  let out = '';
  for (let i = 0; i < windowSize; i += 1) {
    out += String(board[start + i]!);
  }
  return out;
}

export function runNextTen(practiceCount: number, windowSize: number): NextTenResult {
  validateIntMin(practiceCount, 'practiceCount', 0);
  validateIntMin(windowSize, 'windowSize', 1);
  const targetLen = practiceCount + windowSize;
  const { board, state } = createInitialBoard(targetLen + 2);
  let rounds = 0;
  while (state.len < targetLen) {
    stepBoard(board, state);
    rounds += 1;
  }
  return { answer: formatScoreWindow(board, practiceCount, windowSize), rounds, finalLen: state.len };
}

export function runFirstMatch(targetDigits: ArrayLike<number>, maxRecipes: number): FirstMatchResult {
  const m = targetDigits.length;
  validateIntMin(m, 'targetDigits.length', 1);
  validateIntMin(maxRecipes, 'maxRecipes', 2);
  let { board, state } = createInitialBoard(INITIAL_MATCH_CAPACITY);
  if (matchesSuffix(board, 1, targetDigits)) return { index: 0, rounds: 0, finalLen: 2 };
  if (matchesSuffix(board, 2, targetDigits)) return { index: 2 - m, rounds: 0, finalLen: 2 };
  let rounds = 0;
  while (true) {
    if (state.len + 2 > board.length) board = growBoard(board);
    const s1 = board[state.elf1]!;
    const s2 = board[state.elf2]!;
    const sum = s1 + s2;
    rounds += 1;
    if (sum >= 10) {
      board[state.len++] = 1;
      if (matchesSuffix(board, state.len, targetDigits)) return { index: state.len - m, rounds, finalLen: state.len + 1 };
      board[state.len++] = sum - 10;
      if (matchesSuffix(board, state.len, targetDigits)) return { index: state.len - m, rounds, finalLen: state.len };
    } else {
      board[state.len++] = sum;
      if (matchesSuffix(board, state.len, targetDigits)) return { index: state.len - m, rounds, finalLen: state.len };
    }
    if (state.len >= maxRecipes) throw new RangeError(`Sequence not found within ${maxRecipes} recipes`);
    state.elf1 = (state.elf1 + 1 + s1) % state.len;
    state.elf2 = (state.elf2 + 1 + s2) % state.len;
  }
}

/** Simulates scoreboard creation until `practiceCount + windowSize` recipes and returns the window. */
export function scoresAfterPractice(practiceCount: number, windowSize: number): string {
  return runNextTen(practiceCount, windowSize).answer;
}

/** Counts recipes created strictly to the left of the first occurrence of `targetDigits`. */
export function recipesBeforeSequence(targetDigits: ArrayLike<number>, maxRecipes: number): number {
  return runFirstMatch(targetDigits, maxRecipes).index;
}
