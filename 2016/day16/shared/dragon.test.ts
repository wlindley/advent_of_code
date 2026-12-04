import { describe, expect, it } from 'vitest';
import {
  computeDragonChecksum,
  dragonSeparatorBit,
  DragonChecksumSolver,
  factorDiskLength,
} from './index';

/** Naive reference expansion + pairwise XNOR checksum for differential testing. */
function expandAndChecksumNaive(seed: string, diskLength: number): string {
  let data = seed;
  while (data.length < diskLength) {
    let tail = '';
    for (let i = data.length - 1; i >= 0; i -= 1) {
      tail += data[i] === '0' ? '1' : '0';
    }
    data = `${data}0${tail}`;
  }
  let checksum = data.slice(0, diskLength);
  while (checksum.length % 2 === 0) {
    let next = '';
    for (let i = 0; i < checksum.length; i += 2) {
      next += checksum[i] === checksum[i + 1] ? '1' : '0';
    }
    checksum = next;
  }
  return checksum;
}

describe('dragonSeparatorBit & factorDiskLength', () => {
  it('computes the first paperfolding separator bits accurately', () => {
    const bits = Array.from({ length: 8 }, (_, c) => dragonSeparatorBit(c));
    expect(bits).toEqual([0, 0, 1, 0, 0, 1, 1, 0]);
  });

  it('factors disk lengths into oddLen * 2^rounds and validates range', () => {
    expect(factorDiskLength(20)).toEqual({ oddLen: 5, blockSize: 4, rounds: 2 });
    expect(factorDiskLength(272)).toEqual({ oddLen: 17, blockSize: 16, rounds: 4 });
    expect(factorDiskLength(35_651_584)).toEqual({ oddLen: 17, blockSize: 2_097_152, rounds: 21 });
    expect(factorDiskLength(15)).toEqual({ oddLen: 15, blockSize: 1, rounds: 0 });
    expect(() => factorDiskLength(0)).toThrow(RangeError);
    expect(() => factorDiskLength(-4)).toThrow(RangeError);
    expect(() => factorDiskLength(12.5)).toThrow(RangeError);
    expect(() => factorDiskLength(100_000_001)).toThrow(RangeError);
  });
});

describe('computeDragonChecksum differential verification', () => {
  it('matches the official example (seed 10000, diskLength 20 -> 01100)', () => {
    expect(computeDragonChecksum('10000', 20)).toBe('01100');
  });

  it('matches naive expansion on single-step examples and odd disk lengths', () => {
    const cases: readonly [string, number][] = [
      ['1', 3],
      ['0', 3],
      ['11111', 11],
      ['111100001010', 25],
      ['101', 1],
      ['10010', 15],
    ];
    for (const [seed, len] of cases) {
      expect(computeDragonChecksum(seed, len)).toBe(expandAndChecksumNaive(seed, len));
    }
  });

  it('matches naive expansion across varied seeds and disk lengths up to 1000', () => {
    const seeds = ['0', '1', '10110', '10000', '011010011'];
    const lengths = [12, 20, 48, 272, 1000];
    for (const seed of seeds) {
      for (const len of lengths) {
        expect(computeDragonChecksum(seed, len)).toBe(expandAndChecksumNaive(seed, len));
      }
    }
  });
});

describe('DragonChecksumSolver', () => {
  it('validates diskLength in constructor and exposes diskLength getter', () => {
    const solver = new DragonChecksumSolver(272);
    expect(solver.diskLength).toBe(272);
    expect(() => new DragonChecksumSolver(0)).toThrow(RangeError);
  });

  it('parses and solves Part 1 and Part 2 scale inputs rapidly', () => {
    const part1 = new DragonChecksumSolver(272);
    expect(part1.solve(part1.parse(' 10000\n'))).toBe(expandAndChecksumNaive('10000', 272));

    const part2 = new DragonChecksumSolver(35_651_584);
    const startMs = performance.now();
    const answer = part2.solve('10010000000110000');
    expect(answer).toMatch(/^[01]{17}$/);
    expect(performance.now() - startMs).toBeLessThan(2000);
  });

  it('produces frozen DragonTraceFrame snapshots with bounded sampling', () => {
    const solver = new DragonChecksumSolver(20);
    const frames = solver.trace('10000');
    expect(frames).toHaveLength(5);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(Object.isFrozen(frames[0])).toBe(true);
    expect(frames[0]).toEqual({
      step: 0,
      totalBlocks: 5,
      blockIndex: 0,
      blockStart: 0,
      blockEnd: 4,
      blockSize: 4,
      reductionRounds: 2,
      blockParity: 1,
      checksumBit: '0',
      checksumSoFar: '0',
      previewBits: '1000',
    });
    expect(frames[4]!.checksumSoFar).toBe('01100');

    const sampled = solver.trace('10000', { maxSteps: 3 });
    expect(sampled.map((f) => f.blockIndex)).toEqual([0, 2, 4]);
    expect(sampled.map((f) => f.step)).toEqual([0, 1, 2]);
    expect(sampled[2]!.checksumSoFar).toBe('01100');
  });

  it('caps previewBits at 32 bits for large blocks and handles k = 0', () => {
    const largeSolver = new DragonChecksumSolver(35_651_584);
    const largeFrames = largeSolver.trace('10000', { maxSteps: 2 });
    expect(largeFrames).toHaveLength(2);
    expect(largeFrames[0]!.previewBits).toHaveLength(32);
    expect(largeFrames[1]!.blockIndex).toBe(16);

    const oddSolver = new DragonChecksumSolver(9);
    const oddFrames = oddSolver.trace('101');
    expect(oddFrames).toHaveLength(9);
    expect(oddFrames[0]!.reductionRounds).toBe(0);
    expect(oddFrames[8]!.checksumSoFar).toBe(expandAndChecksumNaive('101', 9));
  });

  it('rejects invalid maxSteps or invalid seeds in trace', () => {
    const solver = new DragonChecksumSolver(20);
    expect(() => solver.trace('10000', { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace('102')).toThrow("only '0' and '1'");
  });
});
