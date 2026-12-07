import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseLocationManual, type LocationManual } from './parser';
import { resolveTargetForward, type ForwardResolution } from './resolve';
import {
  formatPoint,
  type LocationPlotData,
  type LocationTraceStep,
  type PlottedEdge,
  type PlottedLocation,
} from './types';

export const DEFAULT_MAX_TRACE_STEPS = 160;

/** Polymorphic policy evaluating a location target and producing plot/trace views. */
export interface LocationPolicy {
  readonly metricLabel: string;
  readonly targetLabel: string;
  evaluate(manual: LocationManual): string;
  buildPlot(manual: LocationManual): LocationPlotData;
  trace(manual: LocationManual, maxSteps: number): readonly LocationTraceStep[];
}

function buildForwardPlot(
  resolution: ForwardResolution,
  answer: string,
  targetNames: readonly string[],
): LocationPlotData {
  const indexByName = new Map<string, number>();
  const nodes: PlottedLocation[] = [];
  for (let i = 0; i < resolution.order.length; i += 1) {
    const item = resolution.order[i]!;
    indexByName.set(item.name, i);
    nodes.push(
      Object.freeze({ name: item.name, x: item.point.x, y: item.point.y, depth: item.depth, orderIndex: i }),
    );
  }
  const edges: PlottedEdge[] = [];
  for (const item of resolution.order) {
    const toOrderIndex = indexByName.get(item.name)!;
    for (const dep of item.rule.dependencies) {
      edges.push(Object.freeze({ fromName: dep, toName: item.name, toOrderIndex }));
    }
  }
  return Object.freeze({
    nodes: Object.freeze(nodes),
    edges: Object.freeze(edges),
    targetNames: Object.freeze([...targetNames]),
    answer,
  });
}

function buildForwardTrace(
  resolution: ForwardResolution,
  answer: string,
  maxSteps: number,
): readonly LocationTraceStep[] {
  const total = resolution.order.length;
  const indices = sampleTraceIndices(total, maxSteps);
  const steps: LocationTraceStep[] = [];
  for (let i = 0; i < indices.length; i += 1) {
    const idx = indices[i]!;
    const item = resolution.order[idx]!;
    steps.push(
      Object.freeze({
        stepIndex: i,
        totalSteps: indices.length,
        resolvedCount: idx + 1,
        totalLocations: total,
        activeName: item.name,
        activeCoord: formatPoint(item.point),
        ruleText: item.rule.describe(),
        kind: item.rule.kind,
        depth: item.depth,
        answerSoFar: idx + 1 === total ? answer : '...',
      }),
    );
  }
  return Object.freeze(steps);
}

/** Constructs a forward-DAG LocationPolicy resolving a single named target location. */
export function createForwardTargetPolicy(targetName: string, metricLabel: string): LocationPolicy {
  return Object.freeze({
    metricLabel,
    targetLabel: targetName,
    evaluate: (manual: LocationManual): string =>
      formatPoint(resolveTargetForward(manual, targetName).targetPoint),
    buildPlot: (manual: LocationManual): LocationPlotData => {
      const resolution = resolveTargetForward(manual, targetName);
      return buildForwardPlot(resolution, formatPoint(resolution.targetPoint), [targetName]);
    },
    trace: (manual: LocationManual, maxSteps: number): readonly LocationTraceStep[] => {
      const resolution = resolveTargetForward(manual, targetName);
      return buildForwardTrace(resolution, formatPoint(resolution.targetPoint), maxSteps);
    },
  });
}

/** Part 1 policy resolving the emergency `SHOVEL` coordinates. */
export const SHOVEL_LOCATION_POLICY: LocationPolicy = createForwardTargetPolicy(
  'SHOVEL',
  'SHOVEL Coordinates',
);

/** Policy-driven solver for 2026 Day 7 location instruction manuals. */
export class LocationSolver
  implements Required<PuzzleSolver<LocationManual, string, LocationTraceStep>>
{
  private readonly policy: LocationPolicy;

  constructor(policy: LocationPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): LocationManual {
    return parseLocationManual(raw);
  }

  buildPlot(manual: LocationManual): LocationPlotData {
    return this.policy.buildPlot(manual);
  }

  solve(manual: LocationManual): string {
    return this.policy.evaluate(manual);
  }

  trace(manual: LocationManual, options?: TraceOptions): readonly LocationTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(manual, maxSteps);
  }
}
