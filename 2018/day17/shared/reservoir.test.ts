import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  CELL_CLAY,
  CELL_FLOW,
  CELL_REST,
  CELL_SAND,
  REACHABLE_WATER_POLICY,
  ReservoirSolver,
  SETTLED_WATER_POLICY,
  SPRING_X,
  parseGroundScan,
  simulateReservoir,
  traceReservoir,
} from './index';

const OFFICIAL_EXAMPLE = [
  'x=495, y=2..7',
  'y=7, x=495..501',
  'x=501, y=3..7',
  'x=498, y=2..4',
  'x=506, y=1..2',
  'x=498, y=10..13',
  'x=504, y=10..13',
  'y=13, x=498..504',
].join('\n');

const EXPECTED_ASCII = [
  '......+.......',
  '......|.....#.',
  '.#..#||||...#.',
  '.#..#~~#|.....',
  '.#..#~~#|.....',
  '.#~~~~~#|.....',
  '.#~~~~~#|.....',
  '.#######|.....',
  '........|.....',
  '...|||||||||..',
  '...|#~~~~~#|..',
  '...|#~~~~~#|..',
  '...|#~~~~~#|..',
  '...|#######|..',
].join('\n');

describe('2018 Day 17 Reservoir Research parser and official example', () => {
  it('solves the official 8-vein example for both policies and renders exact ASCII', () => {
    const scan = parseGroundScan(OFFICIAL_EXAMPLE);
    expect(scan.minX).toBe(494);
    expect(scan.maxX).toBe(507);
    expect(scan.minY).toBe(1);
    expect(scan.maxY).toBe(13);
    expect(scan.width).toBe(14);
    expect(scan.height).toBe(14);

    const result = simulateReservoir(scan);
    expect(result.settledCount).toBe(29);
    expect(result.flowingCount).toBe(28);
    expect(result.reachableCount).toBe(57);
    expect(result.cellAt(SPRING_X, 0)).toBe(CELL_FLOW);
    expect(result.cellAt(495, 2)).toBe(CELL_CLAY);
    expect(result.cellAt(496, 3)).toBe(CELL_SAND);
    expect(result.cellAt(499, 3)).toBe(CELL_REST);
    expect(result.formatAscii()).toBe(EXPECTED_ASCII);

    const part1Solver = new ReservoirSolver(REACHABLE_WATER_POLICY);
    const part2Solver = new ReservoirSolver(SETTLED_WATER_POLICY);
    expect(part1Solver.mode).toBe('all-reachable');
    expect(part1Solver.policyLabel).toBe('All Reachable Water (| + ~)');
    expect(part2Solver.mode).toBe('settled-only');
    expect(part2Solver.policyLabel).toBe('Settled Water Only (~)');
    expect(executeSolver(part1Solver, OFFICIAL_EXAMPLE).answer).toBe(57);
    expect(executeSolver(part2Solver, OFFICIAL_EXAMPLE).answer).toBe(29);
  });

  it('rejects empty input, malformed lines, and reversed ranges', () => {
    expect(() => parseGroundScan('')).toThrow(SyntaxError);
    expect(() => parseGroundScan('   \n  \n')).toThrow(SyntaxError);
    expect(() => parseGroundScan('x=500, x=1..3')).toThrow(SyntaxError);
    expect(() => parseGroundScan('z=500, y=1..3')).toThrow(SyntaxError);
    expect(() => parseGroundScan('x=500, y=10..5')).toThrow(RangeError);
    expect(() => parseGroundScan('y=10, x=505..500')).toThrow(RangeError);
    expect(() => parseGroundScan('x=9007199254740993, y=1..2')).toThrow(RangeError);
  });

  it('excludes y < minY from counts and handles clay at y=0 and blocked spring', () => {
    const scanWithHighClay = parseGroundScan(['x=497, y=0..4', 'x=503, y=2..4', 'y=4, x=497..503'].join('\n'));
    expect(scanWithHighClay.minY).toBe(0);
    const highRes = simulateReservoir(scanWithHighClay);
    expect(highRes.reachableCount).toBeGreaterThan(0);

    const blockedSpring = parseGroundScan('x=500, y=0..3');
    const blockedRes = simulateReservoir(blockedSpring);
    expect(blockedRes.settledCount).toBe(0);
    expect(blockedRes.flowingCount).toBe(0);
    expect(blockedRes.reachableCount).toBe(0);
    const blockedTrace = traceReservoir(blockedSpring, REACHABLE_WATER_POLICY, 10);
    expect(blockedTrace).toHaveLength(1);
    expect(blockedTrace[0]!.targetAnswer).toBe(0);
  });

  it('produces bounded trace frames with dynamic reachableCount and final targetAnswer', () => {
    const part1Solver = new ReservoirSolver(REACHABLE_WATER_POLICY);
    const scan = part1Solver.parse(OFFICIAL_EXAMPLE);
    const defaultFrames = part1Solver.trace(scan);
    expect(defaultFrames.length).toBeGreaterThan(1);
    expect(defaultFrames.length).toBeLessThanOrEqual(80);
    expect(defaultFrames[0]!.targetAnswer).toBeNull();
    const lastDefault = defaultFrames[defaultFrames.length - 1]!;
    expect(lastDefault.targetAnswer).toBe(57);
    expect(lastDefault.reachableCount).toBe(57);

    const capped = part1Solver.trace(scan, { maxSteps: 3 });
    expect(capped).toHaveLength(3);
    expect(capped[2]!.targetAnswer).toBe(57);

    const part2Trace = traceReservoir(scan, SETTLED_WATER_POLICY, 2);
    expect(part2Trace).toHaveLength(2);
    expect(part2Trace[1]!.targetAnswer).toBe(29);
    expect(() => part1Solver.trace(scan, { maxSteps: 0 })).toThrow(RangeError);
  });
});
