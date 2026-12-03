import { describe, expect, it } from 'vitest';
import {
  buildMonadProgramSource,
  EXAMPLE_MONAD_INPUT,
  EXAMPLE_MONAD_SPECS,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
} from './example';

describe('MONAD synthetic example builder', () => {
  it('generates a 252-line ALU program from 14 block specs', () => {
    expect(EXAMPLE_MONAD_SPECS).toHaveLength(14);
    expect(EXAMPLE_PART1_ANSWER).toBe('79494999195969');
    expect(EXAMPLE_PART2_ANSWER).toBe('16131119161415');

    const lines = EXAMPLE_MONAD_INPUT.split('\n');
    expect(lines).toHaveLength(252);
    expect(lines[0]).toBe('inp w');
    expect(lines[4]).toBe('div z 1');
    expect(lines[5]).toBe('add x 11');
    expect(lines[15]).toBe('add y 8');

    const single = buildMonadProgramSource([[26, -4, 3]]);
    expect(single.split('\n')).toHaveLength(18);
  });
});
