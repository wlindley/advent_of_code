import type {
  BridgeComponent,
  BridgeImprovement,
  BridgeObjectivePolicy,
  BridgeSearchResult,
  OrientedSegment,
} from './types';

interface PortEdge {
  readonly component: BridgeComponent;
  readonly otherPort: number;
}

interface SearchContext {
  readonly selfLoopsByPort: Map<number, readonly BridgeComponent[]>;
  readonly edgesByPort: Map<number, readonly PortEdge[]>;
  readonly policy: BridgeObjectivePolicy;
  readonly used: Uint8Array;
  readonly currentPath: OrientedSegment[];
  readonly improvements: BridgeImprovement[];
  currentStrength: number;
  bestStrength: number;
  bestLength: number;
  bestPath: readonly OrientedSegment[];
  statesExplored: number;
}

function appendToMap<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const bucket = map.get(key);
  if (bucket === undefined) {
    map.set(key, [value]);
    return;
  }
  bucket.push(value);
}

function buildAdjacency(components: readonly BridgeComponent[]): {
  readonly selfLoopsByPort: Map<number, readonly BridgeComponent[]>;
  readonly edgesByPort: Map<number, readonly PortEdge[]>;
} {
  const selfLoopsByPort = new Map<number, BridgeComponent[]>();
  const edgesByPort = new Map<number, PortEdge[]>();
  for (const component of components) {
    if (component.portA === component.portB) {
      appendToMap(selfLoopsByPort, component.portA, component);
    } else {
      appendToMap(edgesByPort, component.portA, { component, otherPort: component.portB });
      appendToMap(edgesByPort, component.portB, { component, otherPort: component.portA });
    }
  }
  return { selfLoopsByPort, edgesByPort };
}

function consumeSelfLoops(port: number, ctx: SearchContext): readonly BridgeComponent[] {
  const loops = ctx.selfLoopsByPort.get(port);
  if (loops === undefined) return [];
  const added: BridgeComponent[] = [];
  for (const loop of loops) {
    if (ctx.used[loop.id] === 0) {
      ctx.used[loop.id] = 1;
      ctx.currentStrength += loop.portA * 2;
      ctx.currentPath.push(Object.freeze({ id: loop.id, fromPort: port, toPort: port }));
      added.push(loop);
    }
  }
  return added;
}

function restoreSelfLoops(loops: readonly BridgeComponent[], ctx: SearchContext): void {
  for (let i = loops.length - 1; i >= 0; i -= 1) {
    const loop = loops[i]!;
    ctx.currentPath.pop();
    ctx.currentStrength -= loop.portA * 2;
    ctx.used[loop.id] = 0;
  }
}

function recordImprovementIfBetter(ctx: SearchContext): void {
  const currentLength = ctx.currentPath.length;
  if (!ctx.policy.isBetter(currentLength, ctx.currentStrength, ctx.bestLength, ctx.bestStrength)) {
    return;
  }
  ctx.bestLength = currentLength;
  ctx.bestStrength = ctx.currentStrength;
  ctx.bestPath = Object.freeze(ctx.currentPath.slice());
  ctx.improvements.push(
    Object.freeze({
      statesExplored: ctx.statesExplored,
      strength: ctx.bestStrength,
      length: ctx.bestLength,
      path: ctx.bestPath,
    }),
  );
}

function explorePort(port: number, ctx: SearchContext): void {
  ctx.statesExplored += 1;
  const addedLoops = consumeSelfLoops(port, ctx);
  recordImprovementIfBetter(ctx);
  const edges = ctx.edgesByPort.get(port);
  if (edges !== undefined) {
    for (const edge of edges) {
      if (ctx.used[edge.component.id] === 0) {
        ctx.used[edge.component.id] = 1;
        ctx.currentStrength += edge.component.portA + edge.component.portB;
        ctx.currentPath.push(Object.freeze({ id: edge.component.id, fromPort: port, toPort: edge.otherPort }));
        explorePort(edge.otherPort, ctx);
        ctx.currentPath.pop();
        ctx.currentStrength -= edge.component.portA + edge.component.portB;
        ctx.used[edge.component.id] = 0;
      }
    }
  }
  restoreSelfLoops(addedLoops, ctx);
}

/** Finds the optimal bridge starting at port 0 via backtracking DFS with self-loop dominance. */
export function searchOptimalBridge(
  components: readonly BridgeComponent[],
  policy: BridgeObjectivePolicy,
): BridgeSearchResult {
  const { selfLoopsByPort, edgesByPort } = buildAdjacency(components);
  const ctx: SearchContext = {
    selfLoopsByPort,
    edgesByPort,
    policy,
    used: new Uint8Array(components.length),
    currentPath: [],
    improvements: [],
    currentStrength: 0,
    bestStrength: 0,
    bestLength: 0,
    bestPath: Object.freeze([]),
    statesExplored: 0,
  };
  explorePort(0, ctx);
  return Object.freeze({
    bestStrength: ctx.bestStrength,
    bestLength: ctx.bestLength,
    bestPath: ctx.bestPath,
    statesExplored: ctx.statesExplored,
    improvements: Object.freeze(ctx.improvements),
  });
}
