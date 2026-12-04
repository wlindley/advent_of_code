import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ElevatorSolver,
  FINAL_FLOOR_POLICY,
  FIRST_BASEMENT_POLICY,
  parseElevatorInstructions,
} from './index';

describe('FINAL_FLOOR_POLICY', () => {
  it.each([
    ['(())', '0'],
    ['()()', '0'],
    ['(((', '3'],
    ['(()(()(', '3'],
    ['))(((((', '3'],
    ['())', '-1'],
    ['))(', '-1'],
    [')))', '-3'],
    [')())())', '-3'],
  ])('evaluates %s to floor %s', (raw, expected) => {
    const solver = new ElevatorSolver(FINAL_FLOOR_POLICY);
    expect(solver.mode).toBe('final-floor');
    expect(solver.policyLabel).toBe('Final Floor');
    expect(solver.solve(solver.parse(raw))).toBe(expected);
  });
});

describe('FIRST_BASEMENT_POLICY', () => {
  it.each([
    [')', '1'],
    ['()())', '5'],
    ['()())(((', '5'],
  ])('finds first basement position for %s -> %s', (raw, expected) => {
    const solver = new ElevatorSolver(FIRST_BASEMENT_POLICY);
    expect(solver.mode).toBe('first-basement');
    expect(solver.policyLabel).toBe('First Basement');
    expect(solver.solve(solver.parse(raw))).toBe(expected);
  });

  it('throws RangeError in both solve and trace when Santa never reaches the basement', () => {
    const solver = new ElevatorSolver(FIRST_BASEMENT_POLICY);
    for (const raw of ['(((', '()()']) {
      const parsed = solver.parse(raw);
      expect(() => solver.solve(parsed)).toThrow(RangeError);
      expect(() => solver.trace(parsed)).toThrow(RangeError);
    }
  });
});

describe('ElevatorSolver.trace', () => {
  it('records full step-by-step frames and frozen snapshots for short final-floor input', () => {
    const solver = new ElevatorSolver(FINAL_FLOOR_POLICY);
    const frames = solver.trace(parseElevatorInstructions('()())'));
    expect(frames).toHaveLength(6);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(Object.isFrozen(frames[0])).toBe(true);
    expect(Object.isFrozen(frames[0]!.recentFloors)).toBe(true);
    expect(frames[0]).toEqual({
      stepIndex: 0,
      position: 0,
      totalSteps: 5,
      instruction: null,
      floor: 0,
      minFloor: 0,
      maxFloor: 0,
      firstBasementPosition: null,
      recentFloors: [0],
    });
    expect(frames[5]).toEqual({
      stepIndex: 5,
      position: 5,
      totalSteps: 5,
      instruction: ')',
      floor: -1,
      minFloor: -1,
      maxFloor: 1,
      firstBasementPosition: 5,
      recentFloors: [0, 1, 0, 1, 0, -1],
    });
  });

  it('stops tracing at firstBasementPosition in first-basement mode', () => {
    const solver = new ElevatorSolver(FIRST_BASEMENT_POLICY);
    const frames = solver.trace(solver.parse('()())(((('), {});
    expect(frames).toHaveLength(6);
    const last = frames[frames.length - 1]!;
    expect(last.position).toBe(5);
    expect(last.totalSteps).toBe(5);
    expect(last.floor).toBe(-1);
    expect(last.firstBasementPosition).toBe(5);
  });

  it('caps frames and downsamples recentFloors when trace exceeds maxSteps', () => {
    const solver = new ElevatorSolver(FINAL_FLOOR_POLICY);
    const longInput = '('.repeat(300) + ')'.repeat(10);
    const defaultFrames = solver.trace(solver.parse(longInput));
    expect(defaultFrames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(defaultFrames[0]!.position).toBe(0);
    expect(defaultFrames[defaultFrames.length - 1]!.position).toBe(310);
    expect(defaultFrames[defaultFrames.length - 1]!.recentFloors).toHaveLength(DEFAULT_MAX_TRACE_STEPS);

    const smallFrames = solver.trace(solver.parse(longInput), { maxSteps: 5 });
    expect(smallFrames).toHaveLength(5);
    expect(smallFrames.map((f) => f.stepIndex)).toEqual([0, 1, 2, 3, 4]);
    expect(smallFrames[4]!.position).toBe(310);
  });

  it('rejects invalid maxSteps values via validateMaxSteps', () => {
    const solver = new ElevatorSolver(FINAL_FLOOR_POLICY);
    const parsed = solver.parse('(())');
    for (const bad of [0, -1, 1.5, Number.NaN]) {
      expect(() => solver.trace(parsed, { maxSteps: bad })).toThrow(RangeError);
    }
  });
});
