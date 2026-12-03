import { describe, expect, it } from 'vitest';
import {
  CoprocessorSolver,
  DEBUG_MUL_COUNT_POLICY,
  RELEASE_H_VALUE_POLICY,
} from './policies';
import { RECENT_CHECKS_LIMIT } from './types';

const EXAMPLE_32 = [
  'set b 6', 'set c b', 'jnz a 2', 'jnz 1 5',
  'mul b 2', 'sub b -1', 'set c b', 'sub c -12',
  'set f 1', 'set d 2', 'set e 2', 'set g d',
  'mul g e', 'sub g b', 'jnz g 2', 'set f 0',
  'sub e -1', 'set g e', 'sub g b', 'jnz g -8',
  'sub d -1', 'set g d', 'sub g b', 'jnz g -13',
  'jnz f 2', 'sub h -1', 'set g b', 'sub g c',
  'jnz g 2', 'jnz 1 3', 'sub b -2', 'jnz 1 -23',
].join('\n');

function buildRangeProgram(start: number, count: number, step: number): string {
  const delta = -(count - 1) * step;
  return [
    `set b ${start}`,
    `set c b`,
    `sub c ${delta}`,
    'set f 1', 'set d 2', 'set e 2', 'set g d',
    'mul g e', 'sub g b', 'jnz g 2', 'set f 0',
    'sub e -1', 'set g e', 'sub g b', 'jnz g -8',
    'sub d -1', 'set g d', 'sub g b', 'jnz g -13',
    'jnz f 2', 'sub h -1', 'set g b', 'sub g c',
    'jnz g 2', 'jnz 1 3', `sub b ${-step}`, 'jnz 1 -23',
  ].join('\n');
}

function sieveCompositesInRange(lo: number, hi: number, step: number): bigint {
  const isPrime = new Uint8Array(hi + 1).fill(1);
  isPrime[0] = 0;
  isPrime[1] = 0;
  for (let p = 2; p * p <= hi; p += 1) {
    if (isPrime[p] === 1) {
      for (let m = p * p; m <= hi; m += p) {
        isPrime[m] = 0;
      }
    }
  }
  let composites = 0n;
  for (let n = lo; n <= hi; n += step) {
    if (isPrime[n] === 0) composites += 1n;
  }
  return composites;
}

describe('2017 Day 23 CoprocessorSolver policies', () => {
  it('solves the 32-line example in debug (16n) and release (3n) modes', () => {
    const debugSolver = new CoprocessorSolver(DEBUG_MUL_COUNT_POLICY);
    const releaseSolver = new CoprocessorSolver(RELEASE_H_VALUE_POLICY);

    expect(debugSolver.mode).toBe('debug');
    expect(releaseSolver.mode).toBe('release');

    const prog = debugSolver.parse(EXAMPLE_32);
    expect(debugSolver.solve(prog)).toBe(16n);
    expect(releaseSolver.solve(prog)).toBe(3n);
  });

  it('matches an independent Sieve of Eratosthenes oracle on [109900, 126900] step 17', () => {
    const releaseSolver = new CoprocessorSolver(RELEASE_H_VALUE_POLICY);
    const prog = releaseSolver.parse(buildRangeProgram(109900, 1001, 17));
    expect(releaseSolver.solve(prog)).toBe(sieveCompositesInRange(109900, 126900, 17));
  });

  it('produces bounded trace frames with sliding recentChecks window and respects maxVmSteps', () => {
    const debugSolver = new CoprocessorSolver(DEBUG_MUL_COUNT_POLICY);
    const releaseSolver = new CoprocessorSolver(RELEASE_H_VALUE_POLICY);

    const debugFrames = debugSolver.trace(debugSolver.parse(EXAMPLE_32));
    expect(debugFrames[0]!.step).toBe(0);
    expect(debugFrames[0]!.executedIp).toBeNull();
    expect(debugFrames[debugFrames.length - 1]!.halted).toBe(true);
    expect(debugFrames[debugFrames.length - 1]!.mulCount).toBe(16n);

    const rangeProg = releaseSolver.parse(buildRangeProgram(10, 20, 2));
    const boundedFrames = releaseSolver.trace(rangeProg, { maxSteps: 10 });
    expect(boundedFrames).toHaveLength(10);
    expect(boundedFrames[0]!.step).toBe(0);
    const finalFrame = boundedFrames[boundedFrames.length - 1]!;
    expect(finalFrame.halted).toBe(true);
    expect(finalFrame.recentChecks).toHaveLength(RECENT_CHECKS_LIMIT);
    expect(finalFrame.recentChecks[0]!.candidate).toBe(22n);

    const singleFrame = releaseSolver.trace(rangeProg, { maxSteps: 1 });
    expect(singleFrame).toHaveLength(1);
    expect(singleFrame[0]!.halted).toBe(true);

    expect(() => releaseSolver.trace(rangeProg, { maxSteps: 0 })).toThrow(RangeError);

    const tightSolver = new CoprocessorSolver(DEBUG_MUL_COUNT_POLICY, 5);
    expect(() => tightSolver.solve(tightSolver.parse(EXAMPLE_32))).toThrow(RangeError);
  });
});
