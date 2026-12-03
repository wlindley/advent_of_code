import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { parseIntcodeProgram } from '../../shared/intcode';
import {
  CategorySixSolver,
  DEFAULT_MAX_ROUNDS,
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_NIC_PROGRAM,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  FIRST_NAT_Y_POLICY,
  NETWORK_SIZE,
  REPEATED_NAT_Y_POLICY,
  simulateNetwork,
} from './index';

describe('2019 Day 23 Category Six network simulation', () => {
  it('routes packets to NAT 255 for Part 1 example and solves via CategorySixSolver', () => {
    const solver = new CategorySixSolver(FIRST_NAT_Y_POLICY);
    const result = executeSolver(solver, EXAMPLE_NIC_PROGRAM);
    expect(String(result.answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(FIRST_NAT_Y_POLICY.onNatWakeup({ from: 1, to: 255, x: 10n, y: 142n }, null)).toBeNull();
  });

  it('handles NAT overwrite and repeated NAT wakeup delivery for Part 2 example', () => {
    const solver = new CategorySixSolver(REPEATED_NAT_Y_POLICY);
    const result = executeSolver(solver, EXAMPLE_NIC_PROGRAM);
    expect(String(result.answer)).toBe(EXAMPLE_PART2_ANSWER);

    const frames = solver.trace(solver.parse(EXAMPLE_NIC_PROGRAM));
    expect(frames[0]?.phase).toBe('boot');
    expect(frames[0]?.queueDepths.length).toBe(NETWORK_SIZE);
    expect(frames.some((frame) => frame.phase === 'idle-nat')).toBe(true);
    expect(frames[frames.length - 1]?.phase).toBe('done');
    expect(frames[frames.length - 1]?.deliveredY).toBe(200n);
  });

  it('samples trace frames down to maxSteps while preserving boot and done endpoints', () => {
    const solver = new CategorySixSolver(REPEATED_NAT_Y_POLICY);
    const program = solver.parse(EXAMPLE_NIC_PROGRAM);
    const bounded = solver.trace(program, { maxSteps: 3 });
    expect(bounded.length).toBe(3);
    expect(bounded[0]?.phase).toBe('boot');
    expect(bounded[2]?.phase).toBe('done');
    expect(bounded[2]?.deliveredY).toBe(200n);
  });

  it('supports reverse-order NIC routing (higher address -> NIC 0) without premature idle polling', () => {
    const reverseProgram = parseIntcodeProgram(
      '3,40,1008,40,1,41,1005,41,19,1008,40,0,41,1005,41,28,3,40,99,104,0,104,7,104,99,1105,1,16,3,40,3,41,104,255,4,40,4,41,99',
    );
    const sim = simulateNetwork(reverseProgram, FIRST_NAT_Y_POLICY, {
      maxRounds: DEFAULT_MAX_ROUNDS,
      maxTraceSteps: DEFAULT_MAX_TRACE_STEPS,
      recordTrace: true,
    });
    expect(sim.answer).toBe(99n);
    expect(sim.frames[sim.frames.length - 1]?.phase).toBe('done');
  });

  it('routes NAT packets emitted in response to -1 idle polling', () => {
    const pollResponder = parseIntcodeProgram(
      '3,22,1008,22,-1,23,1005,23,12,1105,1,0,104,255,104,5,104,77,99',
    );
    const sim = simulateNetwork(pollResponder, FIRST_NAT_Y_POLICY, {
      maxRounds: 10,
      maxTraceSteps: 10,
      recordTrace: false,
    });
    expect(sim.answer).toBe(77n);
    expect(sim.frames).toEqual([]);
  });

  it('rejects invalid destination addresses (negative or >= 50 other than 255)', () => {
    const negativeDest = parseIntcodeProgram('3,20,104,-2,104,1,104,2,99');
    expect(() =>
      simulateNetwork(negativeDest, FIRST_NAT_Y_POLICY, {
        maxRounds: 10,
        maxTraceSteps: 10,
        recordTrace: false,
      }),
    ).toThrow(RangeError);

    const outOfRangeDest = parseIntcodeProgram('3,20,104,50,104,1,104,2,99');
    expect(() =>
      simulateNetwork(outOfRangeDest, FIRST_NAT_Y_POLICY, {
        maxRounds: 10,
        maxTraceSteps: 10,
        recordTrace: false,
      }),
    ).toThrow(RangeError);
  });

  it('rejects truncated output triplets when a NIC halts', () => {
    const truncated = parseIntcodeProgram('3,20,104,1,104,2,99');
    expect(() =>
      simulateNetwork(truncated, FIRST_NAT_Y_POLICY, {
        maxRounds: 10,
        maxTraceSteps: 10,
        recordTrace: false,
      }),
    ).toThrow(RangeError);
  });

  it('rejects networks that go idle before NAT receives any packet', () => {
    const immediateHalt = parseIntcodeProgram('99');
    expect(() =>
      simulateNetwork(immediateHalt, FIRST_NAT_Y_POLICY, {
        maxRounds: 10,
        maxTraceSteps: 10,
        recordTrace: false,
      }),
    ).toThrow(/idle before any packet reached NAT/i);
  });

  it('rejects simulations that exceed maxRounds or invalid maxRounds', () => {
    const silentLoop = parseIntcodeProgram('3,10,1105,1,0');
    expect(() =>
      simulateNetwork(silentLoop, FIRST_NAT_Y_POLICY, {
        maxRounds: 1,
        maxTraceSteps: 10,
        recordTrace: false,
      }),
    ).toThrow(/exceeded maxRounds/i);

    expect(() =>
      simulateNetwork(silentLoop, FIRST_NAT_Y_POLICY, {
        maxRounds: 0,
        maxTraceSteps: 10,
        recordTrace: false,
      }),
    ).toThrow(RangeError);
  });
});
