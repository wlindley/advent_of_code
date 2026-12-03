import { describe, expect, it } from 'vitest';
import {
  buildCaveRegionGrid,
  CaveRegionGrid,
  CaveSpec,
  FASTEST_RESCUE_POLICY,
  findFastestRescue,
  findRescueWithHeuristicWeight,
  ModeMazeSolver,
  parseCaveSpec,
  REGION_NARROW,
  REGION_ROCKY,
  REGION_WET,
  RISK_LEVEL_POLICY,
  TOOL_TORCH,
} from './index';

const EXAMPLE_INPUT = 'depth: 510\ntarget: 10,10';

describe('2018 Day 22 Mode Maze shared domain', () => {
  it('computes exact geological erosion, region types, and risk level for 510 / 10,10', () => {
    const spec = parseCaveSpec(EXAMPLE_INPUT);
    expect(spec.depth).toBe(510);
    expect(spec.targetX).toBe(10);
    expect(spec.targetY).toBe(10);

    const grid = buildCaveRegionGrid(spec, 11, 11);
    expect(grid.erosionAt(0, 0)).toBe(510);
    expect(grid.typeAt(0, 0)).toBe(REGION_ROCKY);
    expect(grid.erosionAt(1, 0)).toBe(17317);
    expect(grid.typeAt(1, 0)).toBe(REGION_WET);
    expect(grid.erosionAt(0, 1)).toBe(8415);
    expect(grid.typeAt(0, 1)).toBe(REGION_ROCKY);
    expect(grid.erosionAt(1, 1)).toBe(1805);
    expect(grid.typeAt(1, 1)).toBe(REGION_NARROW);
    expect(grid.erosionAt(10, 10)).toBe(510);
    expect(grid.typeAt(10, 10)).toBe(REGION_ROCKY);

    expect(grid.computeTargetRiskLevel()).toBe(114);
    expect(RISK_LEVEL_POLICY.solve(spec)).toBe(114);
  });

  it('finds exact 45-minute rescue path and validates every step invariant', () => {
    const spec = parseCaveSpec(EXAMPLE_INPUT);
    const result = findFastestRescue(spec);
    expect(result.minutes).toBe(45);
    expect(FASTEST_RESCUE_POLICY.solve(spec)).toBe(45);
    expect(result.expandedStates).toBeGreaterThan(0);

    const grid = buildCaveRegionGrid(spec, result.gridWidth, result.gridHeight);
    const first = result.steps[0]!;
    const last = result.steps[result.steps.length - 1]!;
    expect(first).toEqual({ x: 0, y: 0, tool: TOOL_TORCH, minutes: 0, switched: false });
    expect(last.x).toBe(10);
    expect(last.y).toBe(10);
    expect(last.tool).toBe(TOOL_TORCH);
    expect(last.minutes).toBe(45);

    for (let i = 1; i < result.steps.length; i += 1) {
      const prev = result.steps[i - 1]!;
      const curr = result.steps[i]!;
      expect(curr.tool).not.toBe(grid.typeAt(curr.x, curr.y));
      if (curr.switched) {
        expect(curr.x).toBe(prev.x);
        expect(curr.y).toBe(prev.y);
        expect(curr.tool).not.toBe(prev.tool);
        expect(curr.tool).not.toBe(grid.typeAt(prev.x, prev.y));
        expect(curr.minutes - prev.minutes).toBe(7);
      } else {
        const manhattan = Math.abs(curr.x - prev.x) + Math.abs(curr.y - prev.y);
        expect(manhattan).toBe(1);
        expect(curr.tool).toBe(prev.tool);
        expect(curr.minutes - prev.minutes).toBe(1);
      }
    }
  });

  it('handles target (0, 0) edge cases for both parts', () => {
    const rocky = parseCaveSpec('depth: 510\ntarget: 0,0');
    expect(RISK_LEVEL_POLICY.solve(rocky)).toBe(0);
    expect(FASTEST_RESCUE_POLICY.solve(rocky)).toBe(0);
    expect(findFastestRescue(rocky).steps).toHaveLength(1);

    const narrow = new CaveSpec(2, 0, 0);
    expect(RISK_LEVEL_POLICY.solve(narrow)).toBe(2);
    expect(FASTEST_RESCUE_POLICY.solve(narrow)).toBe(0);
  });

  it('matches zero-heuristic Dijkstra across varied small caves', () => {
    const cases: readonly [number, number, number][] = [
      [510, 10, 10],
      [0, 5, 5],
      [1233, 8, 3],
      [7919, 3, 9],
      [4100, 12, 12],
      [9999, 1, 14],
    ];
    for (const [depth, tx, ty] of cases) {
      const spec = new CaveSpec(depth, tx, ty);
      const astar = findFastestRescue(spec);
      const dijkstra = findRescueWithHeuristicWeight(spec, 0);
      expect(astar.minutes).toBe(dijkstra.minutes);
    }
    expect(() => findFastestRescue(new CaveSpec(1234, 8, 3))).toThrow(RangeError);
  });

  it('validates input syntax, numeric ranges, grid bounds, and defensive copies', () => {
    expect(() => parseCaveSpec('')).toThrow(SyntaxError);
    expect(() => parseCaveSpec('depth: 510')).toThrow(SyntaxError);
    expect(() => parseCaveSpec('foo: 510\ntarget: 1,2')).toThrow(SyntaxError);
    expect(() => parseCaveSpec('depth: 510\nfoo: 1,2')).toThrow(SyntaxError);
    expect(() => parseCaveSpec('depth: abc\ntarget: 1,2')).toThrow(SyntaxError);
    expect(() => parseCaveSpec('depth: 510\ntarget: 1,2.5')).toThrow(SyntaxError);
    expect(() => parseCaveSpec('depth: -1\ntarget: 1,1')).toThrow(RangeError);
    expect(() => parseCaveSpec('depth: 10\ntarget: -1,1')).toThrow(RangeError);
    expect(() => parseCaveSpec('depth: 10\ntarget: 1,-1')).toThrow(RangeError);
    expect(() => new CaveSpec(1.5, 0, 0)).toThrow(RangeError);

    const spec = new CaveSpec(510, 2, 2);
    expect(() => buildCaveRegionGrid(spec, 0, 2)).toThrow(RangeError);
    expect(() => buildCaveRegionGrid(spec, 2, 0)).toThrow(RangeError);
    expect(() => new CaveRegionGrid(spec, 2, 2, new Uint16Array(3), new Uint8Array(4))).toThrow(RangeError);

    const small = buildCaveRegionGrid(spec, 2, 3);
    expect(() => small.computeTargetRiskLevel()).toThrow(RangeError);
    const shortHeight = buildCaveRegionGrid(spec, 3, 2);
    expect(() => shortHeight.computeTargetRiskLevel()).toThrow(RangeError);

    expect(() => small.erosionAt(-1, 0)).toThrow(RangeError);
    expect(() => small.erosionAt(2, 0)).toThrow(RangeError);
    expect(() => small.typeAt(0, -1)).toThrow(RangeError);
    expect(() => small.typeAt(0, 3)).toThrow(RangeError);

    const originalType = small.typeAt(0, 0);
    const copy = small.extractTypesCopy();
    copy[0] = (originalType + 1) % 3;
    expect(small.typeAt(0, 0)).toBe(originalType);
  });

  it('produces bounded trace frames for both risk-level and fastest-rescue policies', () => {
    const riskSolver = new ModeMazeSolver(RISK_LEVEL_POLICY);
    const rescueSolver = new ModeMazeSolver(FASTEST_RESCUE_POLICY);
    const spec = riskSolver.parse(EXAMPLE_INPUT);

    expect(riskSolver.mode).toBe('risk-level');
    expect(riskSolver.policyLabel).toBe('Target Risk Level');
    expect(riskSolver.solve(spec)).toBe(114);

    const defaultRiskTrace = riskSolver.trace(spec);
    expect(defaultRiskTrace).toHaveLength(11);
    expect(defaultRiskTrace[10]!.runningRisk).toBe(114);
    expect(defaultRiskTrace[10]!.activeStep).toBeNull();
    expect(defaultRiskTrace[10]!.pathSteps).toHaveLength(0);

    const cappedRiskTrace = riskSolver.trace(spec, { maxSteps: 4 });
    expect(cappedRiskTrace).toHaveLength(4);
    expect(cappedRiskTrace[3]!.scanRow).toBe(10);
    expect(cappedRiskTrace[3]!.runningRisk).toBe(114);

    expect(rescueSolver.mode).toBe('fastest-rescue');
    expect(rescueSolver.policyLabel).toBe('Fastest Rescue (A*)');
    expect(rescueSolver.solve(spec)).toBe(45);

    const rescueTrace = rescueSolver.trace(spec, { maxSteps: 6 });
    expect(rescueTrace).toHaveLength(6);
    const lastFrame = rescueTrace[5]!;
    expect(lastFrame.activeStep?.minutes).toBe(45);
    expect(lastFrame.pathSteps[lastFrame.pathSteps.length - 1]).toEqual(lastFrame.activeStep);
    expect(() => rescueSolver.trace(spec, { maxSteps: 0 })).toThrow(RangeError);
  });
});
