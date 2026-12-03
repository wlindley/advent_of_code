import { describe, expect, it } from 'vitest';
import {
  BalanceBotsSolver,
  createComparatorPolicy,
  createOutputProductPolicy,
} from './factory';

const OFFICIAL_EXAMPLE = [
  'value 5 goes to bot 2',
  'bot 2 gives low to bot 1 and high to bot 0',
  'value 3 goes to bot 1',
  'bot 1 gives low to output 1 and high to bot 0',
  'bot 0 gives low to output 2 and high to output 0',
  'value 2 goes to bot 2',
].join('\n');

describe('FactoryQueryPolicy factories', () => {
  it('validates createComparatorPolicy inputs and normalizes order', () => {
    expect(() => createComparatorPolicy(-1, 5)).toThrow(RangeError);
    expect(() => createComparatorPolicy(2, 1.5)).toThrow(RangeError);
    expect(() => createComparatorPolicy(5, 5)).toThrow(/distinct/i);

    const policy = createComparatorPolicy(5, 2);
    expect(policy.mode).toBe('comparator');
  });

  it('validates createOutputProductPolicy inputs', () => {
    expect(() => createOutputProductPolicy([])).toThrow(/non-empty/i);
    expect(() => createOutputProductPolicy([0, -2])).toThrow(RangeError);

    const policy = createOutputProductPolicy([0, 1, 2]);
    expect(policy.mode).toBe('output-product');
  });
});

describe('BalanceBotsSolver', () => {
  it('solves the official (2, 5) example to bot 2 and (0,1,2) product to 30', () => {
    const compSolver = new BalanceBotsSolver(createComparatorPolicy(5, 2));
    expect(compSolver.mode).toBe('comparator');
    const spec = compSolver.parse(OFFICIAL_EXAMPLE);
    expect(compSolver.solve(spec)).toBe(2);

    const prodSolver = new BalanceBotsSolver(createOutputProductPolicy([0, 1, 2]));
    expect(prodSolver.mode).toBe('output-product');
    expect(prodSolver.solve(spec)).toBe(30);
  });

  it('seeds ready queue in ascending bot ID order and handles low-first & high-first chips', () => {
    const raw = [
      'value 10 goes to bot 5',
      'value 2 goes to bot 5',
      'value 1 goes to bot 1',
      'value 4 goes to bot 1',
      'bot 1 gives low to output 0 and high to output 1',
      'bot 5 gives low to output 2 and high to output 3',
    ].join('\n');
    const solver = new BalanceBotsSolver(createOutputProductPolicy([0, 2]));
    const frames = solver.trace(solver.parse(raw));
    expect(frames).toHaveLength(3);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.event).toBeNull();
    expect(frames[0]!.readyQueueSize).toBe(2);
    expect(frames[1]!.event?.botId).toBe(1);
    expect(frames[1]!.event?.lowVal).toBe(1);
    expect(frames[1]!.event?.highVal).toBe(4);
    expect(frames[2]!.event?.botId).toBe(5);
    expect(frames[2]!.event?.lowVal).toBe(2);
    expect(frames[2]!.event?.highVal).toBe(10);
  });

  it('records frozen trace frames, highlights target events, and samples when capped', () => {
    const compSolver = new BalanceBotsSolver(createComparatorPolicy(2, 5));
    const spec = compSolver.parse(OFFICIAL_EXAMPLE);
    const full = compSolver.trace(spec);
    expect(full).toHaveLength(4);
    expect(Object.isFrozen(full)).toBe(true);
    expect(Object.isFrozen(full[0])).toBe(true);
    expect(full[0]).toMatchObject({
      step: 0,
      totalEvents: 3,
      event: null,
      isTargetEvent: false,
      readyQueueSize: 1,
      activeBots: [
        { botId: 1, chips: [3] },
        { botId: 2, chips: [5, 2] },
      ],
      outputs: [],
    });
    expect(full[1]!.isTargetEvent).toBe(true);
    expect(full[2]!.isTargetEvent).toBe(false);
    expect(full[3]!.outputs).toEqual([
      { outputId: 0, chips: [5] },
      { outputId: 1, chips: [2] },
      { outputId: 2, chips: [3] },
    ]);

    const sampled = compSolver.trace(spec, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[1]!.step).toBe(3);

    const prodSolver = new BalanceBotsSolver(createOutputProductPolicy([1]));
    const prodTrace = prodSolver.trace(spec);
    expect(prodTrace[1]!.isTargetEvent).toBe(false);
    expect(prodTrace[2]!.isTargetEvent).toBe(true);
    expect(prodTrace[3]!.isTargetEvent).toBe(false);
  });

  it('throws on invalid simulation or query states', () => {
    const compSolver = new BalanceBotsSolver(createComparatorPolicy(17, 61));
    expect(() => compSolver.solve(compSolver.parse(OFFICIAL_EXAMPLE))).toThrow(/no bot/i);

    const prodSolver = new BalanceBotsSolver(createOutputProductPolicy([0, 99]));
    expect(() => prodSolver.solve(prodSolver.parse(OFFICIAL_EXAMPLE))).toThrow(/output bin 99/i);

    const threeInitial = 'value 1 goes to bot 0\nvalue 2 goes to bot 0\nvalue 3 goes to bot 0';
    expect(() => compSolver.solve(compSolver.parse(threeInitial))).toThrow(/more than 2 chips/i);

    const overflowMidRun = [
      'value 1 goes to bot 0',
      'value 2 goes to bot 0',
      'value 3 goes to bot 1',
      'value 4 goes to bot 1',
      'value 5 goes to bot 2',
      'bot 0 gives low to bot 2 and high to output 0',
      'bot 1 gives low to bot 2 and high to bot 2',
      'bot 2 gives low to output 1 and high to output 2',
    ].join('\n');
    expect(() => compSolver.solve(compSolver.parse(overflowMidRun))).toThrow(/more than 2 chips/i);

    const missingRule = 'value 1 goes to bot 9\nvalue 2 goes to bot 9';
    expect(() => compSolver.solve(compSolver.parse(missingRule))).toThrow(/missing routing rule/i);

    expect(() => compSolver.trace(compSolver.parse(OFFICIAL_EXAMPLE), { maxSteps: 0 })).toThrow(
      RangeError,
    );
  });

  it('appends multiple chips delivered to the same output bin', () => {
    const raw = [
      'value 4 goes to bot 0',
      'value 9 goes to bot 0',
      'bot 0 gives low to output 7 and high to output 7',
    ].join('\n');
    const solver = new BalanceBotsSolver(createOutputProductPolicy([7]));
    const frames = solver.trace(solver.parse(raw));
    expect(frames[1]!.isTargetEvent).toBe(true);
    expect(frames[1]!.outputs).toEqual([{ outputId: 7, chips: [4, 9] }]);
  });
});
