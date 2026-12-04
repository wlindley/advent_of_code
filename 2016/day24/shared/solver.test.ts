import { describe, expect, it } from 'vitest';
import { parseDuctMap } from './parser';
import {
  DuctSpelunkingSolver,
  OPEN_TOUR_POLICY,
  RETURN_TO_ORIGIN_POLICY,
} from './solver';

const EXAMPLE = [
  '###########',
  '#0.1.....2#',
  '#.#######.#',
  '#4.......3#',
  '###########',
].join('\n');

describe('DuctSpelunkingSolver', () => {
  it('solves the official example under both open-tour and return-to-origin policies', () => {
    const part1 = new DuctSpelunkingSolver(OPEN_TOUR_POLICY);
    const part2 = new DuctSpelunkingSolver(RETURN_TO_ORIGIN_POLICY);
    const map = part1.parse(EXAMPLE);

    expect(part1.solve(map)).toBe('14');
    expect(part2.solve(map)).toBe('20');
    expect(part1.policy.mode).toBe('open-tour');
    expect(part2.policy.mode).toBe('return-origin');
  });

  it('produces complete frozen trace frames for default maxSteps and sampled maxSteps', () => {
    const solver = new DuctSpelunkingSolver(OPEN_TOUR_POLICY);
    const map = solver.parse(EXAMPLE);
    const frames = solver.trace(map);

    expect(frames.length).toBe(15);
    expect(frames[0]!.stepIndex).toBe(0);
    expect(frames[0]!.totalSteps).toBe(14);
    expect(frames[0]!.visitedPoiIds).toEqual([0]);
    expect(frames[0]!.trailCells).toEqual([1 * map.cols + 1]);
    expect(frames[0]!.activeLegFrom).toBe(0);
    expect(frames[0]!.activeLegTo).toBe(frames[0]!.tourOrder[1]);

    const last = frames[frames.length - 1]!;
    expect(last.stepIndex).toBe(14);
    expect(last.visitedPoiIds.length).toBe(5);
    expect(last.trailCells.length).toBe(15);
    expect(Object.isFrozen(last)).toBe(true);
    expect(Object.isFrozen(last.visitedPoiIds)).toBe(true);
    expect(Object.isFrozen(last.trailCells)).toBe(true);

    const sampled = solver.trace(map, { maxSteps: 5 });
    expect(sampled.length).toBe(5);
    expect(sampled[0]!.stepIndex).toBe(0);
    expect(sampled[4]!.stepIndex).toBe(14);

    const singleSample = solver.trace(map, { maxSteps: 1 });
    expect(singleSample.length).toBe(1);
    expect(singleSample[0]!.stepIndex).toBe(14);
  });

  it('handles single-POI maps and return-to-origin tracing, and rejects invalid maxSteps', () => {
    const singleSolver = new DuctSpelunkingSolver(RETURN_TO_ORIGIN_POLICY);
    const singleMap = parseDuctMap('0');
    expect(singleSolver.solve(singleMap)).toBe('0');
    const singleFrames = singleSolver.trace(singleMap);
    expect(singleFrames.length).toBe(1);
    expect(singleFrames[0]!.activeLegFrom).toBe(0);
    expect(singleFrames[0]!.activeLegTo).toBe(0);

    const exampleMap = singleSolver.parse(EXAMPLE);
    const closedFrames = singleSolver.trace(exampleMap);
    expect(closedFrames.length).toBe(21);
    expect(closedFrames[closedFrames.length - 1]!.robotCell).toBe(1 * exampleMap.cols + 1);
    expect(closedFrames[closedFrames.length - 1]!.activeLegTo).toBe(0);

    expect(() => singleSolver.trace(exampleMap, { maxSteps: 0 })).toThrow(RangeError);
  });
});
