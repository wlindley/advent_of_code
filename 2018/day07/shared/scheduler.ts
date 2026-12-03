import { MinHeap, sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  STEP_LETTER_RE,
  assertNonNegativeInt,
  assertPositiveInt,
  compareLetters,
  type AssemblyGraph,
  type AssemblyTraceFrame,
  type WorkerAssignment,
} from './types';

interface MutableWorker {
  readonly workerId: number;
  step: string | null;
  finishTime: number | null;
}

interface ReadyQueueState {
  readonly graph: AssemblyGraph;
  readonly inDegree: Map<string, number>;
  readonly ready: MinHeap<string>;
  readonly readySet: Set<string>;
}

const EMPTY_WORKERS: readonly WorkerAssignment[] = Object.freeze([]);

function createReadyState(graph: AssemblyGraph): ReadyQueueState {
  const inDegree = graph.inDegrees();
  const ready = new MinHeap<string>(compareLetters);
  const readySet = new Set<string>();
  for (const step of graph.steps) {
    if (inDegree.get(step) === 0) {
      ready.push(step);
      readySet.add(step);
    }
  }
  return { graph, inDegree, ready, readySet };
}

function releaseSuccessors(state: ReadyQueueState, completedStep: string): void {
  for (const next of state.graph.successorsOf(completedStep)) {
    const remaining = state.inDegree.get(next)! - 1;
    state.inDegree.set(next, remaining);
    if (remaining === 0) {
      state.ready.push(next);
      state.readySet.add(next);
    }
  }
}

function freezeWorkers(workers: readonly MutableWorker[]): readonly WorkerAssignment[] {
  const frozen: WorkerAssignment[] = [];
  for (const slot of workers) {
    frozen.push(Object.freeze({ workerId: slot.workerId, step: slot.step, finishTime: slot.finishTime }));
  }
  return Object.freeze(frozen);
}

function buildFrame(
  stepIndex: number,
  mode: 'order' | 'parallel',
  time: number,
  completedOrder: string,
  readySet: ReadonlySet<string>,
  workers: readonly WorkerAssignment[],
  totalSteps: number,
): AssemblyTraceFrame {
  const readySteps = Object.freeze(Array.from(readySet).sort(compareLetters));
  return Object.freeze({ stepIndex, mode, time, completedOrder, readySteps, workers, totalSteps });
}

function assignIdleWorkers(
  workers: MutableWorker[],
  state: ReadyQueueState,
  time: number,
  baseDuration: number,
): void {
  for (const slot of workers) {
    if (slot.step === null && !state.ready.isEmpty) {
      const step = state.ready.pop()!;
      state.readySet.delete(step);
      slot.step = step;
      slot.finishTime = time + stepDuration(step, baseDuration);
    }
  }
}

function findMinFinishTime(workers: readonly MutableWorker[]): number | null {
  let minFinish: number | null = null;
  for (const slot of workers) {
    if (slot.finishTime !== null && (minFinish === null || slot.finishTime < minFinish)) {
      minFinish = slot.finishTime;
    }
  }
  return minFinish;
}

function completeWorkersAtTime(workers: MutableWorker[], time: number): readonly string[] {
  const finished: string[] = [];
  for (const slot of workers) {
    if (slot.finishTime === time) {
      finished.push(slot.step!);
      slot.step = null;
      slot.finishTime = null;
    }
  }
  return finished.sort(compareLetters);
}

function createWorkers(count: number): MutableWorker[] {
  const workers: MutableWorker[] = [];
  for (let i = 0; i < count; i += 1) workers.push({ workerId: i + 1, step: null, finishTime: null });
  return workers;
}

/** Returns duration in seconds for a single step: `baseDuration + (A=1..Z=26)`. */
export function stepDuration(step: string, baseDuration: number): number {
  if (!STEP_LETTER_RE.test(step)) {
    throw new RangeError(`Step identifier must be uppercase A-Z, got "${step}"`);
  }
  const base = assertNonNegativeInt(baseDuration, 'baseDuration');
  return base + step.charCodeAt(0) - 64;
}

/** Computes the unique lexicographical topological order via Kahn's algorithm + MinHeap. */
export function computeLexicographicalOrder(
  graph: AssemblyGraph,
): { readonly order: string; readonly frames: readonly AssemblyTraceFrame[] } {
  const state = createReadyState(graph);
  const frames: AssemblyTraceFrame[] = [
    buildFrame(0, 'order', 0, '', state.readySet, EMPTY_WORKERS, graph.stepCount),
  ];
  let order = '';
  while (!state.ready.isEmpty) {
    const step = state.ready.pop()!;
    state.readySet.delete(step);
    order += step;
    releaseSuccessors(state, step);
    frames.push(buildFrame(frames.length, 'order', order.length, order, state.readySet, EMPTY_WORKERS, graph.stepCount));
  }
  if (order.length < graph.stepCount) throw new RangeError('Assembly graph contains a cycle');
  return Object.freeze({ order, frames: Object.freeze(frames) });
}

/** Simulates event-driven parallel multi-worker assembly scheduling over the DAG. */
export function simulateParallelAssembly(
  graph: AssemblyGraph,
  workerCount: number,
  baseDuration: number,
): { readonly totalTime: number; readonly order: string; readonly frames: readonly AssemblyTraceFrame[] } {
  const workers = createWorkers(assertPositiveInt(workerCount, 'workerCount'));
  const base = assertNonNegativeInt(baseDuration, 'baseDuration');
  const state = createReadyState(graph);
  let time = 0;
  let order = '';
  const frames: AssemblyTraceFrame[] = [];
  while (order.length < graph.stepCount) {
    assignIdleWorkers(workers, state, time, base);
    frames.push(buildFrame(frames.length, 'parallel', time, order, state.readySet, freezeWorkers(workers), graph.stepCount));
    const nextTime = findMinFinishTime(workers);
    if (nextTime === null) {
      throw new RangeError('Assembly graph contains a cycle');
    }
    time = nextTime;
    for (const done of completeWorkersAtTime(workers, time)) {
      order += done;
      releaseSuccessors(state, done);
    }
  }
  frames.push(buildFrame(frames.length, 'parallel', time, order, state.readySet, freezeWorkers(workers), graph.stepCount));
  return Object.freeze({ totalTime: time, order, frames: Object.freeze(frames) });
}

/** Bounds assembly trace frames to at most `maxSteps` preserving endpoints. */
export function sampleAssemblyFrames(
  frames: readonly AssemblyTraceFrame[],
  maxSteps: number,
): readonly AssemblyTraceFrame[] {
  const cap = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const indices = sampleTraceIndices(frames.length, cap);
  const sampled: AssemblyTraceFrame[] = [];
  for (let stepIndex = 0; stepIndex < indices.length; stepIndex += 1) {
    const source = frames[indices[stepIndex]!]!;
    sampled.push(Object.freeze({ ...source, stepIndex }));
  }
  return Object.freeze(sampled);
}
