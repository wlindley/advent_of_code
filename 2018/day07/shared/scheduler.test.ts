import { describe, expect, it } from 'vitest';
import {
  AssemblyGraph,
  AssemblySolver,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_2W0B_ANSWER,
  EXAMPLE_PART2_BASE_DURATION,
  EXAMPLE_PART2_WORKERS,
  EXAMPLE_SLEIGH_STEPS,
  LEXICOGRAPHICAL_ORDER_POLICY,
  PARALLEL_5_WORKERS_POLICY,
  computeLexicographicalOrder,
  createParallelPolicy,
  createStepDependency,
  parseAssemblyGraph,
  sampleAssemblyFrames,
  simulateParallelAssembly,
  stepDuration,
} from './index';

function buildRandomDagInput(seedInit: number, nodeCount: number): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, nodeCount);
  const lines: string[] = [];
  let seed = seedInit;
  for (let i = 0; i < nodeCount; i += 1) {
    for (let j = i + 1; j < nodeCount; j += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      if ((seed & 3) === 0) {
        lines.push(`Step ${letters[i]!} must be finished before step ${letters[j]!} can begin.`);
      }
    }
  }
  return lines.length > 0 ? lines.join('\n') : 'Step A must be finished before step B can begin.';
}

function tickOracleOrder(graph: AssemblyGraph): string {
  const remaining = new Set(graph.steps);
  const inDegree = graph.inDegrees();
  let order = '';
  while (remaining.size > 0) {
    const pick = [...remaining].filter((s) => inDegree.get(s) === 0).sort()[0]!;
    remaining.delete(pick);
    order += pick;
    for (const next of graph.successorsOf(pick)) {
      inDegree.set(next, inDegree.get(next)! - 1);
    }
  }
  return order;
}

function tickOracleParallel(
  graph: AssemblyGraph,
  workerCount: number,
  baseDuration: number,
): { readonly totalTime: number; readonly order: string } {
  const inDegree = graph.inDegrees();
  const pending = new Set(graph.steps);
  const slots = Array.from({ length: workerCount }, () => ({ step: null as string | null, left: 0 }));
  let order = '';
  let time = 0;
  while (order.length < graph.stepCount) {
    const ready = [...pending].filter((s) => inDegree.get(s) === 0).sort();
    for (const slot of slots) {
      if (slot.step === null && ready.length > 0) {
        const pick = ready.shift()!;
        pending.delete(pick);
        slot.step = pick;
        slot.left = stepDuration(pick, baseDuration);
      }
    }
    time += 1;
    const finished: string[] = [];
    for (const slot of slots) {
      if (slot.step !== null && --slot.left === 0) {
        finished.push(slot.step);
        slot.step = null;
      }
    }
    for (const done of finished.sort()) {
      order += done;
      for (const next of graph.successorsOf(done)) inDegree.set(next, inDegree.get(next)! - 1);
    }
  }
  return { totalTime: time, order };
}

describe('2018 Day 7 shared DAG scheduler', () => {
  it('solves the official Part 1 and Part 2 examples accurately', () => {
    const graph = parseAssemblyGraph(EXAMPLE_SLEIGH_STEPS);
    expect(graph.stepCount).toBe(6);
    expect(graph.edgeCount).toBe(7);
    expect(graph.successorsOf('Z')).toEqual([]);
    expect(computeLexicographicalOrder(graph).order).toBe(EXAMPLE_PART1_ANSWER);

    const p2Ex = simulateParallelAssembly(graph, EXAMPLE_PART2_WORKERS, EXAMPLE_PART2_BASE_DURATION);
    expect(String(p2Ex.totalTime)).toBe(EXAMPLE_PART2_2W0B_ANSWER);
    expect(p2Ex.order).toBe('CABFDE');

    const p2Five = simulateParallelAssembly(graph, 5, 60);
    expect(p2Five.totalTime).toBe(253);
    expect(p2Five.order).toBe('CAFBDE');
  });

  it('deduplicates identical dependency edges without inflating in-degrees', () => {
    const dupInput = [
      'Step C must be finished before step A can begin.',
      '',
      'Step C must be finished before step A can begin.',
      'Step A must be finished before step B can begin.',
    ].join('\n');
    const graph = parseAssemblyGraph(dupInput);
    expect(graph.edgeCount).toBe(2);
    expect(graph.inDegrees().get('A')).toBe(1);
    expect(computeLexicographicalOrder(graph).order).toBe('CAB');
  });

  it('matches an independent second-by-second tick oracle across 12 random DAGs', () => {
    for (let k = 0; k < 12; k += 1) {
      const graph = parseAssemblyGraph(buildRandomDagInput(1000 + k * 7919, 8 + (k % 5)));
      const workers = 1 + (k % 5);
      const base = k % 4;
      expect(computeLexicographicalOrder(graph).order).toBe(tickOracleOrder(graph));
      const actual = simulateParallelAssembly(graph, workers, base);
      const expected = tickOracleParallel(graph, workers, base);
      expect(actual.totalTime).toBe(expected.totalTime);
      expect(actual.order).toBe(expected.order);
    }
  });

  it('computes step durations and samples bounded trace frames', () => {
    expect(stepDuration('A', 0)).toBe(1);
    expect(stepDuration('Z', 60)).toBe(86);
    const graph = parseAssemblyGraph(EXAMPLE_SLEIGH_STEPS);
    const full = computeLexicographicalOrder(graph).frames;
    expect(sampleAssemblyFrames(full, 3).map((f) => f.stepIndex)).toEqual([0, 1, 2]);
    expect(sampleAssemblyFrames(full, 1)).toHaveLength(1);
    expect(sampleAssemblyFrames([], 5)).toEqual([]);

    const p1Solver = new AssemblySolver(LEXICOGRAPHICAL_ORDER_POLICY);
    expect(p1Solver.policyLabel).toBe('Lexicographical Order');
    expect(p1Solver.trace(graph)).toHaveLength(full.length);

    const p2Solver = new AssemblySolver(createParallelPolicy(2, 0));
    expect(p2Solver.solve(graph)).toBe(15);
    expect(p2Solver.trace(graph, { maxSteps: 3 })).toHaveLength(3);
    expect(PARALLEL_5_WORKERS_POLICY.solve(graph)).toBe(253);
  });

  it('rejects malformed inputs, invalid args, self-loops, and cycles', () => {
    expect(() => parseAssemblyGraph('  \n ')).toThrow(RangeError);
    expect(() => parseAssemblyGraph('Bad line')).toThrow(SyntaxError);
    expect(() => parseAssemblyGraph('Step A must be finished before step A can begin.')).toThrow(RangeError);
    expect(() => createStepDependency('1', 'A')).toThrow(RangeError);
    expect(() => createStepDependency('A', 'a')).toThrow(RangeError);
    expect(() => new AssemblyGraph([])).toThrow(RangeError);
    expect(() => stepDuration('1', 0)).toThrow(RangeError);
    expect(() => stepDuration('A', -1)).toThrow(RangeError);
    expect(() => stepDuration('A', 1.5)).toThrow(RangeError);

    const cycle2 = parseAssemblyGraph(
      'Step A must be finished before step B can begin.\nStep B must be finished before step A can begin.',
    );
    const cycle3AfterRoot = parseAssemblyGraph([
      'Step X must be finished before step A can begin.',
      'Step A must be finished before step B can begin.',
      'Step B must be finished before step C can begin.',
      'Step C must be finished before step A can begin.',
    ].join('\n'));
    expect(() => computeLexicographicalOrder(cycle2)).toThrow(RangeError);
    expect(() => computeLexicographicalOrder(cycle3AfterRoot)).toThrow(RangeError);
    expect(() => simulateParallelAssembly(cycle2, 2, 0)).toThrow(RangeError);
    expect(() => simulateParallelAssembly(cycle3AfterRoot, 2, 0)).toThrow(RangeError);

    const valid = parseAssemblyGraph(EXAMPLE_SLEIGH_STEPS);
    expect(() => simulateParallelAssembly(valid, 0, 0)).toThrow(RangeError);
    expect(() => simulateParallelAssembly(valid, 1.5, 0)).toThrow(RangeError);
    expect(() => simulateParallelAssembly(valid, 2, -1)).toThrow(RangeError);
    expect(() => createParallelPolicy(0, 0)).toThrow(RangeError);
    expect(() => sampleAssemblyFrames([], 0)).toThrow(RangeError);
  });
});
