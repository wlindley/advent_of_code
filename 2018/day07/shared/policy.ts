import {
  computeLexicographicalOrder,
  sampleAssemblyFrames,
  simulateParallelAssembly,
} from './scheduler';
import {
  PART2_BASE_DURATION,
  PART2_WORKERS,
  assertNonNegativeInt,
  assertPositiveInt,
  type AssemblyGraph,
  type AssemblyTraceFrame,
} from './types';

export interface AssemblyPolicy<TAnswer> {
  readonly id: 'order' | 'parallel';
  readonly label: string;
  solve(graph: AssemblyGraph): TAnswer;
  trace(graph: AssemblyGraph, maxSteps: number): readonly AssemblyTraceFrame[];
}

function solveLexicographicalOrder(graph: AssemblyGraph): string {
  return computeLexicographicalOrder(graph).order;
}

function traceLexicographicalOrder(
  graph: AssemblyGraph,
  maxSteps: number,
): readonly AssemblyTraceFrame[] {
  return sampleAssemblyFrames(computeLexicographicalOrder(graph).frames, maxSteps);
}

/** Part 1 policy: single-stream lexicographical topological ordering. */
export const LEXICOGRAPHICAL_ORDER_POLICY: AssemblyPolicy<string> = Object.freeze({
  id: 'order',
  label: 'Lexicographical Order',
  solve: solveLexicographicalOrder,
  trace: traceLexicographicalOrder,
});

class ParallelAssemblyPolicy implements AssemblyPolicy<number> {
  readonly id = 'parallel' as const;
  readonly label: string;
  private readonly workerCount: number;
  private readonly baseDuration: number;

  constructor(workerCount: number, baseDuration: number) {
    this.workerCount = assertPositiveInt(workerCount, 'workerCount');
    this.baseDuration = assertNonNegativeInt(baseDuration, 'baseDuration');
    this.label = `${this.workerCount} Workers (+${this.baseDuration}s)`;
    Object.freeze(this);
  }

  solve(graph: AssemblyGraph): number {
    return simulateParallelAssembly(graph, this.workerCount, this.baseDuration).totalTime;
  }

  trace(graph: AssemblyGraph, maxSteps: number): readonly AssemblyTraceFrame[] {
    const result = simulateParallelAssembly(graph, this.workerCount, this.baseDuration);
    return sampleAssemblyFrames(result.frames, maxSteps);
  }
}

/** Creates a parallel multi-worker scheduling policy for arbitrary worker count and base seconds. */
export function createParallelPolicy(
  workerCount: number,
  baseDuration: number,
): AssemblyPolicy<number> {
  return new ParallelAssemblyPolicy(workerCount, baseDuration);
}

/** Part 2 policy: 5 workers with 60s base step duration. */
export const PARALLEL_5_WORKERS_POLICY: AssemblyPolicy<number> = createParallelPolicy(
  PART2_WORKERS,
  PART2_BASE_DURATION,
);
