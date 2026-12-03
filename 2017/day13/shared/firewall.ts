import {
  lcmBigInt, sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parseFirewallLayers } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, type FirewallMode, type FirewallTraceFrame,
  type LayerSnapshot, type ScannerLayer, type TripEvaluation,
} from './types';

function assertNonEmptyLayers(layers: readonly ScannerLayer[]): void {
  if (layers.length === 0) throw new Error('Firewall must contain at least one layer');
}

/** Computes a scanner's 0-based position along its range at picosecond `time`. */
export function scannerPositionAt(range: number, period: number, time: number): number {
  if (range === 1) return 0;
  const m = time % period;
  return m < range ? m : period - m;
}

/** Evaluates packet traversal across all firewall layers starting at `delay`. */
export function evaluateTrip(layers: readonly ScannerLayer[], delay: number): TripEvaluation {
  assertNonEmptyLayers(layers);
  if (!Number.isSafeInteger(delay) || delay < 0) {
    throw new RangeError(`Delay must be a non-negative safe integer, got ${delay}`);
  }
  const caughtDepths: number[] = [];
  let severity = 0;
  for (const layer of layers) {
    if ((delay + layer.depth) % layer.period === 0) {
      caughtDepths.push(layer.depth);
      severity += layer.depth * layer.range;
    }
  }
  return Object.freeze({ delay, caughtDepths: Object.freeze(caughtDepths), severity, isCaught: caughtDepths.length > 0 });
}

function computeFirewallCycle(layers: readonly ScannerLayer[]): bigint {
  let cycle = 1n;
  for (const layer of layers) cycle = lcmBigInt(cycle, BigInt(layer.period));
  return cycle;
}

/** Finds the smallest non-negative departure delay that clears every scanner undetected. */
export function findMinimumSafeDelay(layers: readonly ScannerLayer[]): number {
  assertNonEmptyLayers(layers);
  // Check smallest periods first because they reject invalid delays fastest.
  const ordered = [...layers].sort((a, b) => a.period - b.period);
  const n = ordered.length;
  const depths = new Int32Array(n);
  const periods = new Int32Array(n);
  for (let i = 0; i < n; i += 1) {
    depths[i] = ordered[i]!.depth;
    periods[i] = ordered[i]!.period;
  }
  const limit = Number(computeFirewallCycle(ordered));
  for (let delay = 0; delay < limit; delay += 1) {
    let caught = false;
    for (let i = 0; i < n; i += 1) {
      if ((delay + depths[i]!) % periods[i]! === 0) {
        caught = true;
        break;
      }
    }
    if (!caught) return delay;
  }
  throw new Error('No safe departure delay exists for this firewall configuration');
}

function buildLayerSnapshots(
  layers: readonly ScannerLayer[], packetDepth: number, picosecond: number,
): readonly LayerSnapshot[] {
  return Object.freeze(layers.map((layer) => {
    const scannerPos = scannerPositionAt(layer.range, layer.period, picosecond);
    return Object.freeze({
      depth: layer.depth, range: layer.range, scannerPos,
      caughtHere: layer.depth === packetDepth && scannerPos === 0,
    });
  }));
}

function buildTraceFrame(
  layers: readonly ScannerLayer[], mode: FirewallMode, delay: number,
  step: number, totalSteps: number, packetDepth: number, maxDepth: number,
): FirewallTraceFrame {
  const picosecond = delay + packetDepth;
  const caughtSoFar: number[] = [];
  let severitySoFar = 0;
  for (const layer of layers) {
    if (layer.depth <= packetDepth && (delay + layer.depth) % layer.period === 0) {
      caughtSoFar.push(layer.depth);
      severitySoFar += layer.depth * layer.range;
    }
  }
  const caughtHere = caughtSoFar.length > 0 && caughtSoFar[caughtSoFar.length - 1] === packetDepth;
  const summary = caughtHere
    ? `t=${picosecond} (delay ${delay}): caught at depth ${packetDepth} (severity ${severitySoFar})`
    : `t=${picosecond} (delay ${delay}): depth ${packetDepth}/${maxDepth} clear (severity ${severitySoFar})`;
  return Object.freeze({
    step, totalSteps, mode, delay, picosecond, packetDepth, maxDepth,
    layers: buildLayerSnapshots(layers, packetDepth, picosecond),
    caughtSoFar: Object.freeze(caughtSoFar), severitySoFar, summary,
  });
}

function traceTrip(
  layers: readonly ScannerLayer[], mode: FirewallMode, delay: number, maxSteps: number,
): readonly FirewallTraceFrame[] {
  assertNonEmptyLayers(layers);
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const maxDepth = Math.max(...layers.map((layer) => layer.depth));
  const sampled = sampleTraceIndices(maxDepth + 1, limit);
  const frames = sampled.map((packetDepth, idx) =>
    buildTraceFrame(layers, mode, delay, idx + 1, sampled.length, packetDepth, maxDepth));
  return Object.freeze(frames);
}

/** Strategy policy selecting Part 1 severity vs. Part 2 minimum safe delay. */
export interface FirewallPolicy {
  readonly mode: FirewallMode;
  readonly label: string;
  solve(layers: readonly ScannerLayer[]): number;
  trace(layers: readonly ScannerLayer[], maxSteps: number): readonly FirewallTraceFrame[];
}

export const IMMEDIATE_SEVERITY_POLICY: FirewallPolicy = Object.freeze<FirewallPolicy>({
  mode: 'immediate-severity',
  label: 'Trip Severity',
  solve: (layers) => evaluateTrip(layers, 0).severity,
  trace: (layers, maxSteps) => traceTrip(layers, 'immediate-severity', 0, maxSteps),
});

export const SAFE_DELAY_POLICY: FirewallPolicy = Object.freeze<FirewallPolicy>({
  mode: 'safe-delay',
  label: 'Safe Delay',
  solve: (layers) => findMinimumSafeDelay(layers),
  trace: (layers, maxSteps) => traceTrip(layers, 'safe-delay', findMinimumSafeDelay(layers), maxSteps),
});

/** Shared parameterized solver for AoC 2017 Day 13 Parts 1 and 2. */
export class PacketScannersSolver
  implements PuzzleSolver<readonly ScannerLayer[], number, FirewallTraceFrame> {
  private readonly policy: FirewallPolicy;

  constructor(policy: FirewallPolicy) { this.policy = policy; }
  get mode(): FirewallMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly ScannerLayer[] { return parseFirewallLayers(raw); }
  solve(layers: readonly ScannerLayer[]): number { return this.policy.solve(layers); }

  trace(layers: readonly ScannerLayer[], options?: TraceOptions): readonly FirewallTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return this.policy.trace(layers, maxSteps);
  }
}
