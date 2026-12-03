import { describe, expect, it } from 'vitest';
import {
  ACRE_LUMBER,
  ACRE_OPEN,
  ACRE_TREES,
  LumberArea,
  LumberSolver,
  ONE_BILLION_MINUTES_POLICY,
  TEN_MINUTES_POLICY,
  evolveLumberArea,
  parseLumberArea,
  stepLumberArea,
  traceLumberArea,
} from './index';

const EXAMPLE_INITIAL = [
  '.#.#...|#.',
  '.....#|##|',
  '.|..|...#.',
  '..|#.....#',
  '#.#|||#|#|',
  '...#.||...',
  '.|....|...',
  '||...#|.#|',
  '|.||||..|.',
  '...#.|..|.',
].join('\n');

const EXAMPLE_MINUTE_1 = [
  '.......##.',
  '......|###',
  '.|..|...#.',
  '..|#||...#',
  '..##||.|#|',
  '...#||||..',
  '||...|||..',
  '|||||.||.|',
  '||||||||||',
  '....||..|.',
].join('\n');

const EXAMPLE_MINUTE_10 = [
  '.||##.....',
  '||###.....',
  '||##......',
  '|##.....##',
  '|##.....##',
  '|##....##|',
  '||##.####|',
  '||#####|||',
  '||||#|||||',
  '||||||||||',
].join('\n');

const OSCILLATOR_GRID = [
  '.|#|..',
  '||#|.#',
  '.||#..',
  '#|||#.',
  '..|#||',
  '.#..|.',
].join('\n');

describe('2018 Day 18 shared lumber automaton', () => {
  it('parses trimmed grids and rejects malformed inputs', () => {
    const area = parseLumberArea(`\n\r\n${EXAMPLE_INITIAL}\r\n\n`);
    expect(area.width).toBe(10);
    expect(area.height).toBe(10);
    expect(area.cellAt(0, 0)).toBe(ACRE_OPEN);
    expect(area.cellAt(1, 0)).toBe(ACRE_LUMBER);
    expect(area.cellAt(7, 0)).toBe(ACRE_TREES);
    expect(area.renderAscii()).toBe(EXAMPLE_INITIAL);
    expect(Object.isFrozen(area)).toBe(true);

    const copy = area.extractCellsCopy();
    copy[0] = ACRE_LUMBER;
    expect(area.cellAt(0, 0)).toBe(ACRE_OPEN);

    expect(() => parseLumberArea('  \n\n ')).toThrow(SyntaxError);
    expect(() => parseLumberArea('.|.\n..')).toThrow(SyntaxError);
    expect(() => parseLumberArea('.|.\n\n.|.')).toThrow(SyntaxError);
    expect(() => parseLumberArea('.|.\n.?#')).toThrow(SyntaxError);
  });

  it('validates LumberArea constructor invariants and coordinate bounds', () => {
    expect(() => new LumberArea(0, 2, new Uint8Array(0))).toThrow(RangeError);
    expect(() => new LumberArea(2, 0, new Uint8Array(0))).toThrow(RangeError);
    expect(() => new LumberArea(1.5, 2, new Uint8Array(3))).toThrow(RangeError);
    expect(() => new LumberArea(2, 2, new Uint8Array(3))).toThrow(RangeError);

    const area = parseLumberArea('...\n|||');
    expect(() => area.cellAt(-1, 0)).toThrow(RangeError);
    expect(() => area.cellAt(3, 0)).toThrow(RangeError);
    expect(() => area.cellAt(0, -1)).toThrow(RangeError);
    expect(() => area.cellAt(0, 2)).toThrow(RangeError);
    expect(() => area.cellAt(0.5, 0)).toThrow(RangeError);
  });

  it('matches official example after 1 and 10 minutes', () => {
    const initial = parseLumberArea(EXAMPLE_INITIAL);
    const min1 = stepLumberArea(initial);
    expect(min1.renderAscii()).toBe(EXAMPLE_MINUTE_1);

    const min10 = evolveLumberArea(initial, 10, 100);
    expect(min10.cycle).toBeNull();
    expect(min10.simulatedMinutes).toBe(10);
    expect(min10.finalArea.renderAscii()).toBe(EXAMPLE_MINUTE_10);
    expect(min10.finalArea.treeCount).toBe(37);
    expect(min10.finalArea.lumberyardCount).toBe(31);
    expect(min10.finalArea.resourceValue).toBe(1147);
  });

  it('handles zero minutes, step-limit errors, and cycle extrapolation', () => {
    const initial = parseLumberArea(EXAMPLE_INITIAL);
    const zero = evolveLumberArea(initial, 0, 10);
    expect(zero.finalArea.toKey()).toBe(initial.toKey());
    expect(zero.simulatedMinutes).toBe(0);
    expect(zero.cycle).toBeNull();

    expect(() => evolveLumberArea(initial, -1, 10)).toThrow(RangeError);
    expect(() => evolveLumberArea(initial, 1.5, 10)).toThrow(RangeError);
    expect(() => evolveLumberArea(initial, 10, 0)).toThrow(RangeError);
    expect(() => evolveLumberArea(initial, 10, 5)).toThrow(RangeError);

    const exactCycle = evolveLumberArea(parseLumberArea('...\n...\n...'), 1, 10);
    expect(exactCycle.cycle).toEqual({ startMinute: 0, detectedAtMinute: 1, period: 1 });
    expect(exactCycle.simulatedMinutes).toBe(1);

    const osc = parseLumberArea(OSCILLATOR_GRID);
    const billion = evolveLumberArea(osc, ONE_BILLION_MINUTES_POLICY.targetMinutes, 500);
    expect(billion.cycle).not.toBeNull();
    const { startMinute, period } = billion.cycle!;
    const equiv = startMinute + ((1_000_000_000 - startMinute) % period);
    let direct = osc;
    for (let m = 0; m < equiv; m += 1) direct = stepLumberArea(direct);
    expect(billion.finalArea.toKey()).toBe(direct.toKey());
  });

  it('runs LumberSolver policies and produces bounded trace frames', () => {
    const part1 = new LumberSolver(TEN_MINUTES_POLICY);
    expect(part1.mode).toBe('ten-minutes');
    expect(part1.policyLabel).toBe('10 Minutes');
    expect(part1.targetMinutes).toBe(10);
    const area = part1.parse(EXAMPLE_INITIAL);
    expect(part1.solve(area)).toBe(1147);

    const fullTrace = part1.trace(area);
    expect(fullTrace).toHaveLength(11);
    expect(fullTrace[0]!.minute).toBe(0);
    expect(fullTrace[10]!.minute).toBe(10);
    expect(fullTrace[10]!.jumpedToTarget).toBe(false);
    expect(fullTrace[10]!.resourceHistory).toHaveLength(11);

    const sampled = part1.trace(area, { maxSteps: 4 });
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.minute).toBe(0);
    expect(sampled[3]!.minute).toBe(10);

    const part2 = new LumberSolver(ONE_BILLION_MINUTES_POLICY);
    expect(part2.mode).toBe('one-billion');
    const osc = part2.parse(OSCILLATOR_GRID);
    const jumpedTrace = part2.trace(osc, { maxSteps: 6 });
    const last = jumpedTrace[jumpedTrace.length - 1]!;
    expect(last.minute).toBe(1_000_000_000);
    expect(last.jumpedToTarget).toBe(true);
    expect(last.cycle).not.toBeNull();
    expect(last.area.resourceValue).toBe(part2.solve(osc));

    const exactTrace = traceLumberArea(parseLumberArea('...\n...\n...'), {
      mode: 'ten-minutes',
      targetMinutes: 1,
      maxSimulationSteps: 10,
      label: 'Exact',
    }, 10);
    expect(exactTrace).toHaveLength(2);
    expect(exactTrace[1]!.jumpedToTarget).toBe(false);
    expect(exactTrace[1]!.cycle).toEqual({ startMinute: 0, detectedAtMinute: 1, period: 1 });

    expect(() => traceLumberArea(area, TEN_MINUTES_POLICY, 0)).toThrow(RangeError);
  });
});
