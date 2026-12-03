import { describe, expect, it } from 'vitest';
import {
  evolveGenerations,
  FIFTY_BILLION_GENERATIONS_POLICY,
  parseTunnelConfig,
  PotGeneration,
  stepGeneration,
  SubterraneanSolver,
  traceEvolution,
  TWENTY_GENERATIONS_POLICY,
} from './index';

const EXAMPLE_INPUT = [
  'initial state: #..#.#..##......###...###',
  '',
  '...## => #',
  '..#.. => #',
  '.#... => #',
  '.#.#. => #',
  '.#.## => #',
  '.##.. => #',
  '.#### => #',
  '#.#.# => #',
  '#.### => #',
  '##.#. => #',
  '##.## => #',
  '###.. => #',
  '###.# => #',
  '####. => #',
].join('\n');

const OSCILLATOR_P2_INPUT = [
  'initial state: #',
  '...#. => #',
  '..#.. => #',
  '##... => #',
  '..... => .',
].join('\n');

const EXTINCTION_INPUT = [
  'initial state: #.#',
  '...#. => .',
  '..#.. => .',
].join('\n');

describe('2018 Day 12 Subterranean Sustainability domain', () => {
  it('parses official example and computes dynamic PotGeneration properties', () => {
    const config = parseTunnelConfig(EXAMPLE_INPUT);
    expect(config.activeRuleCount).toBe(14);
    expect(config.initial.generation).toBe(0n);
    expect(config.initial.origin).toBe(0n);
    expect(config.initial.width).toBe(25);
    expect(config.initial.plantCount).toBe(11);
    expect(config.initial.potSum).toBe(145n);
    expect(config.initial.isEmpty).toBe(false);

    const gen1 = stepGeneration(config.initial, config.ruleMask);
    expect(gen1.generation).toBe(1n);
    expect(gen1.origin).toBe(0n);
    expect(gen1.plantCount).toBe(7);
    expect(gen1.pattern).toBe('#...#....#.....#..#..#..#');
  });

  it('solves official example after 20 generations including negative pot indices', () => {
    const solver = new SubterraneanSolver(TWENTY_GENERATIONS_POLICY);
    expect(solver.mode).toBe('short-20');
    expect(solver.targetGenerations).toBe(20n);
    expect(solver.policyLabel).toContain('20');

    const config = solver.parse(EXAMPLE_INPUT);
    const result = solver.solveDetailed(config);
    expect(result.finalState.generation).toBe(20n);
    expect(result.finalState.origin).toBe(-2n);
    expect(result.finalState.plantCount).toBe(19);
    expect(result.finalState.potSum).toBe(325n);
    expect(solver.solve(config)).toBe('325');
  });

  it('rejects malformed headers, rules, duplicates, and spontaneous generation', () => {
    expect(() => parseTunnelConfig('   \n  ')).toThrow(SyntaxError);
    expect(() => parseTunnelConfig('state: #.#\n..#.. => #')).toThrow(SyntaxError);
    expect(() => parseTunnelConfig('initial state: #.#')).toThrow(SyntaxError);
    expect(() => parseTunnelConfig('initial state: #.#\nbad rule')).toThrow(SyntaxError);
    expect(() =>
      parseTunnelConfig('initial state: #.#\n..#.. => #\n..#.. => .'),
    ).toThrow(SyntaxError);
    expect(() => parseTunnelConfig('initial state: #.#\n..... => #')).toThrow(RangeError);

    const dupOk = parseTunnelConfig('initial state: ...\n..#.. => #\n..#.. => #');
    expect(dupOk.activeRuleCount).toBe(1);
    expect(dupOk.initial.isEmpty).toBe(true);
    expect(dupOk.initial.potSum).toBe(0n);
    expect(stepGeneration(dupOk.initial, dupOk.ruleMask).isEmpty).toBe(true);
  });

  it('handles 0 generations, extinction cycles, and step limits', () => {
    const config = parseTunnelConfig(EXAMPLE_INPUT);
    const zero = evolveGenerations(config, 0n, 10);
    expect(zero.finalState.generation).toBe(0n);
    expect(zero.cycle).toBeNull();

    expect(() => evolveGenerations(config, -1n, 10)).toThrow(RangeError);
    expect(() => evolveGenerations(config, 20n, 0)).toThrow(RangeError);
    expect(() => evolveGenerations(config, 20n, 5)).toThrow(RangeError);

    const extConfig = parseTunnelConfig(EXTINCTION_INPUT);
    const ext = evolveGenerations(extConfig, 50_000_000_000n, 100);
    expect(ext.finalState.isEmpty).toBe(true);
    expect(ext.finalState.potSum).toBe(0n);
    expect(ext.cycle).toMatchObject({ period: 1n, shiftPerCycle: 0n });
  });

  it('extrapolates period-2 shifted oscillators and 50B glider generations accurately', () => {
    const oscConfig = parseTunnelConfig(OSCILLATOR_P2_INPUT);
    const evenTarget = 500n;
    const oddTarget = 501n;

    let bruteEven = oscConfig.initial;
    for (let i = 0; i < 500; i += 1) bruteEven = stepGeneration(bruteEven, oscConfig.ruleMask);
    const bruteOdd = stepGeneration(bruteEven, oscConfig.ruleMask);

    const fastEven = evolveGenerations(oscConfig, evenTarget, 100);
    const fastOdd = evolveGenerations(oscConfig, oddTarget, 100);
    expect(fastEven.cycle).toMatchObject({ period: 2n, shiftPerCycle: 1n });
    expect(fastEven.finalState.potSum).toBe(bruteEven.potSum);
    expect(fastOdd.finalState.potSum).toBe(bruteOdd.potSum);

    const solver50B = new SubterraneanSolver(FIFTY_BILLION_GENERATIONS_POLICY);
    expect(solver50B.mode).toBe('long-50b');
    const ans = solver50B.solve(solver50B.parse(EXAMPLE_INPUT));
    expect(ans).toBe('999999999374');
  });

  it('builds bounded trace frames for short, zero, and cycle-jumping evolutions', () => {
    const solver20 = new SubterraneanSolver(TWENTY_GENERATIONS_POLICY);
    const config = solver20.parse(EXAMPLE_INPUT);

    const fullTrace = solver20.trace(config);
    expect(fullTrace).toHaveLength(21);
    expect(fullTrace[0]!.stepIndex).toBe(0);
    expect(fullTrace[20]!.state.potSum).toBe(325n);
    expect(fullTrace[20]!.jumpedToTarget).toBe(false);

    const capped = solver20.trace(config, { maxSteps: 5 });
    expect(capped).toHaveLength(5);
    expect(capped[4]!.state.potSum).toBe(325n);

    const single = traceEvolution(config, 0n, 'short-20', 1);
    expect(single).toHaveLength(1);
    expect(single[0]!.state.generation).toBe(0n);

    const extAtTarget = traceEvolution(parseTunnelConfig(EXTINCTION_INPUT), 2n, 'short-20', 10);
    const extLast = extAtTarget[extAtTarget.length - 1]!;
    expect(extLast.cycle).not.toBeNull();
    expect(extLast.jumpedToTarget).toBe(false);

    const solver50B = new SubterraneanSolver(FIFTY_BILLION_GENERATIONS_POLICY);
    const longTrace = solver50B.trace(config, { maxSteps: 30 });
    expect(longTrace.length).toBeLessThanOrEqual(30);
    const last = longTrace[longTrace.length - 1]!;
    expect(last.jumpedToTarget).toBe(true);
    expect(last.cycle).not.toBeNull();
    expect(last.state.generation).toBe(50_000_000_000n);
    expect(PotGeneration.fromRaw(0n, 0n, '...').isEmpty).toBe(true);
  });
});
