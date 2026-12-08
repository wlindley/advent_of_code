import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { PART2_START_OFFSET, solver } from './index';

const EXAMPLE_INPUT = [
  'Seed: abcde',
  'Password start: 60',
  'Password length: 8',
].join('\n');

describe('2026 day08 part2 solver', () => {
  it('solves the official +10^14 shifted example to edebcaac', () => {
    expect(PART2_START_OFFSET).toBe(100_000_000_000_000n);
    const execution = executeSolver(solver, EXAMPLE_INPUT);
    expect(execution.answer).toBe('edebcaac');
    expect(execution.elapsedMs).toBeLessThan(2000);
  });

  it('traces exact BigInt band invariants across O(log log p) hops', () => {
    const spec = solver.parse(EXAMPLE_INPUT);
    const full = solver.trace!(spec);
    expect(full).toHaveLength(8);
    expect(full[0]?.lineage.targetPos).toBe(100_000_000_000_060n);
    expect(full.at(-1)?.passwordSoFar).toBe('edebcaac');

    for (const frame of full) {
      for (const hop of frame.lineage.hops) {
        expect(hop.pos).toBeGreaterThanOrEqual(hop.bandStart);
        expect(hop.pos).toBeLessThanOrEqual(hop.bandEnd);
        expect(hop.parentPos).toBeGreaterThanOrEqual(hop.sourceStart);
        expect(hop.parentPos).toBeLessThanOrEqual(hop.sourceEnd);
      }
    }

    const sampled = solver.trace!(spec, { maxSteps: 4 });
    expect(sampled).toHaveLength(4);
    expect(sampled.at(-1)?.passwordSoFar).toBe('edebcaac');
  });

  it('rejects empty inputs cleanly', () => {
    expect(() => solver.parse('   ')).toThrow(/empty/i);
  });
});
