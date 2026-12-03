export type MonadBlockSpec = readonly [divZ: 1 | 26, addX: number, addY: number];

/** Generates an 18-instruction MONAD program source from block parameter triples. */
export function buildMonadProgramSource(specs: readonly MonadBlockSpec[]): string {
  const lines: string[] = [];
  for (const [divZ, addX, addY] of specs) {
    lines.push(
      'inp w',
      'mul x 0',
      'add x z',
      'mod x 26',
      `div z ${divZ}`,
      `add x ${addX}`,
      'eql x w',
      'eql x 0',
      'mul y 0',
      'add y 25',
      'mul y x',
      'add y 1',
      'mul z y',
      'mul y 0',
      'add y w',
      `add y ${addY}`,
      'mul y x',
      'add z y',
    );
  }
  return lines.join('\n');
}

export const EXAMPLE_MONAD_SPECS: readonly MonadBlockSpec[] = Object.freeze([
  [1, 11, 8],
  [1, 12, 4],
  [26, -9, 3],
  [26, -6, 7],
  [1, 13, 10],
  [1, 10, 6],
  [26, -6, 2],
  [1, 14, 2],
  [26, -10, 1],
  [26, -5, 4],
  [1, 11, 9],
  [1, 15, 5],
  [26, -8, 6],
  [26, -5, 2],
]);

export const EXAMPLE_MONAD_INPUT = buildMonadProgramSource(EXAMPLE_MONAD_SPECS);
export const EXAMPLE_PART1_ANSWER = '79494999195969';
export const EXAMPLE_PART2_ANSWER = '16131119161415';
