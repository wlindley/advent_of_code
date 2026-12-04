import { describe, expect, it } from 'vitest';
import { JosephusSolver, STEAL_ACROSS_POLICY, STEAL_LEFT_POLICY } from './josephus';
import { MAX_SIMULATION_ELVES } from './types';

function naiveSimulate(elfCount: number, targetOffset: (remaining: number) => number): number {
  const ring = Array.from({ length: elfCount }, (_, i) => i + 1);
  let pos = 0;
  while (ring.length > 1) {
    const victimPos = (pos + targetOffset(ring.length)) % ring.length;
    ring.splice(victimPos, 1);
    pos = (victimPos > pos ? pos + 1 : pos) % ring.length;
  }
  return ring[0]!;
}

describe('Josephus policies and solver', () => {
  it('matches naive circle simulation for every N from 1 to 200 on both policies', () => {
    for (let n = 1; n <= 200; n += 1) {
      expect(STEAL_LEFT_POLICY.solve(n)).toBe(naiveSimulate(n, () => 1));
      expect(STEAL_ACROSS_POLICY.solve(n)).toBe(naiveSimulate(n, (rem) => Math.floor(rem / 2)));
    }
  });

  it('solves key boundary cases and large puzzle-scale inputs exactly', () => {
    expect(STEAL_LEFT_POLICY.id).toBe('left');
    expect(STEAL_LEFT_POLICY.baseRadix).toBe(2);
    expect(STEAL_ACROSS_POLICY.id).toBe('across');
    expect(STEAL_ACROSS_POLICY.baseRadix).toBe(3);

    const leftSolver = new JosephusSolver(STEAL_LEFT_POLICY);
    const acrossSolver = new JosephusSolver(STEAL_ACROSS_POLICY);

    expect(leftSolver.solve(leftSolver.parse('1'))).toBe('1');
    expect(leftSolver.solve(leftSolver.parse('5'))).toBe('3');
    expect(acrossSolver.solve(acrossSolver.parse('1'))).toBe('1');
    expect(acrossSolver.solve(acrossSolver.parse('5'))).toBe('2');

    const boundaries: readonly [number, number, number][] = [
      [2, 1, 1],
      [3, 3, 3],
      [4, 1, 1],
      [8, 1, 7],
      [9, 3, 9],
      [10, 5, 1],
      [27, 23, 27],
      [28, 25, 1],
    ];
    for (const [n, expectedLeft, expectedAcross] of boundaries) {
      expect(STEAL_LEFT_POLICY.solve(n)).toBe(expectedLeft);
      expect(STEAL_ACROSS_POLICY.solve(n)).toBe(expectedAcross);
    }

    expect(leftSolver.solve(leftSolver.parse('3000000'))).toBe('1805697');
    expect(acrossSolver.solve(acrossSolver.parse('3000000'))).toBe('1405677');
  });

  it('traces simulation mode for N <= MAX_SIMULATION_ELVES including N = 1 and N = 5', () => {
    const leftSolver = new JosephusSolver(STEAL_LEFT_POLICY);
    const acrossSolver = new JosephusSolver(STEAL_ACROSS_POLICY);

    const single = leftSolver.trace({ elfCount: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.mode).toBe('simulation');
    expect(single[0]!.winner).toBe(1);
    expect(single[0]!.presents).toEqual([1]);

    const leftFive = leftSolver.trace({ elfCount: 5 });
    expect(leftFive).toHaveLength(5);
    expect(leftFive[0]!.activeRing).toEqual([1, 2, 3, 4, 5]);
    expect(leftFive[0]!.winner).toBeNull();
    expect(leftFive[1]!.stealerElf).toBe(1);
    expect(leftFive[1]!.victimElf).toBe(2);
    expect(leftFive[4]!.winner).toBe(3);
    expect(leftFive[4]!.presents).toEqual([0, 0, 5, 0, 0]);

    const acrossFive = acrossSolver.trace({ elfCount: 5 });
    expect(acrossFive[1]!.stealerElf).toBe(1);
    expect(acrossFive[1]!.victimElf).toBe(3);
    expect(acrossFive[4]!.winner).toBe(2);

    const boundarySim = leftSolver.trace({ elfCount: MAX_SIMULATION_ELVES });
    expect(boundarySim).toHaveLength(MAX_SIMULATION_ELVES);
    expect(boundarySim[0]!.mode).toBe('simulation');
  });

  it('traces analytic reduction frames for N > MAX_SIMULATION_ELVES across all regimes', () => {
    const leftSolver = new JosephusSolver(STEAL_LEFT_POLICY);
    const acrossSolver = new JosephusSolver(STEAL_ACROSS_POLICY);

    const left100 = leftSolver.trace({ elfCount: 100 });
    expect(left100).toHaveLength(4);
    expect(left100[0]!.mode).toBe('analytic');
    expect(left100[0]!.winner).toBeNull();
    expect(left100[3]!.winner).toBe(73);
    expect(left100[3]!.highlightElf).toBe(73);

    const acrossLinear = acrossSolver.trace({ elfCount: 100 });
    expect(acrossLinear).toHaveLength(4);
    expect(acrossLinear[2]!.formula).toContain('N - p = 19');
    expect(acrossLinear[3]!.winner).toBe(19);

    const acrossDouble = acrossSolver.trace({ elfCount: 200 });
    expect(acrossDouble).toHaveLength(4);
    expect(acrossDouble[2]!.formula).toContain('2N - 3p = 157');
    expect(acrossDouble[3]!.winner).toBe(157);

    expect(STEAL_LEFT_POLICY.describeReduction(1)[3]!.highlightElf).toBe(1);
    expect(STEAL_ACROSS_POLICY.describeReduction(1)[3]!.highlightElf).toBe(1);
  });

  it('respects maxSteps downsampling and rejects invalid maxSteps', () => {
    const leftSolver = new JosephusSolver(STEAL_LEFT_POLICY);
    const sampledSim = leftSolver.trace({ elfCount: 5 }, { maxSteps: 3 });
    expect(sampledSim).toHaveLength(3);
    expect(sampledSim[0]!.stepIndex).toBe(0);
    expect(sampledSim[2]!.winner).toBe(3);

    const singleFrame = leftSolver.trace({ elfCount: 5 }, { maxSteps: 1 });
    expect(singleFrame).toHaveLength(1);
    expect(singleFrame[0]!.winner).toBe(3);

    const sampledAnalytic = leftSolver.trace({ elfCount: 100 }, { maxSteps: 2 });
    expect(sampledAnalytic).toHaveLength(2);
    expect(sampledAnalytic[1]!.winner).toBe(73);

    expect(() => leftSolver.trace({ elfCount: 5 }, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => leftSolver.trace({ elfCount: 5 }, { maxSteps: -2 })).toThrow(RangeError);
    expect(() => leftSolver.trace({ elfCount: 5 }, { maxSteps: 1.5 })).toThrow(RangeError);
  });
});
