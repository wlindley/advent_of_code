import { describe, expect, it } from 'vitest';
import {
  DISTANCE_SCORING_POLICY,
  LEAD_POINTS_SCORING_POLICY,
  maxRaceDistance,
  ReindeerRaceSolver,
  simulateRace,
} from './race';
import { parseReindeerRoster } from './reindeer';
import { RACE_DURATION_SECONDS } from './types';

const EXAMPLE_INPUT = [
  'Comet can fly 14 km/s for 10 seconds, but then must rest for 127 seconds.',
  'Dancer can fly 16 km/s for 11 seconds, but then must rest for 162 seconds.',
].join('\n');

const TIE_INPUT = [
  'Alpha can fly 10 km/s for 2 seconds, but then must rest for 3 seconds.',
  'Beta can fly 10 km/s for 2 seconds, but then must rest for 3 seconds.',
].join('\n');

describe('race simulation and scoring policies', () => {
  it('computes maxRaceDistance in O(N) and matches closed-form distances', () => {
    const roster = parseReindeerRoster(EXAMPLE_INPUT);
    expect(maxRaceDistance(roster, 0)).toBe(0);
    expect(maxRaceDistance(roster, 1000)).toBe(1120);
    expect(maxRaceDistance(roster, RACE_DURATION_SECONDS)).toBe(2660);
  });

  it('awards lead points each second including tie seconds (312 + 689 = 1001 at 1000s)', () => {
    const roster = parseReindeerRoster(EXAMPLE_INPUT);
    const steps = simulateRace(roster, 1000, 1000);
    expect(steps).toHaveLength(1000);

    const last = steps[steps.length - 1]!;
    expect(last.second).toBe(1000);
    expect(last.totalSeconds).toBe(1000);
    expect(last.leaderDistanceKm).toBe(1120);
    expect(last.leaderPoints).toBe(689);

    const comet = last.standings.find((s) => s.name === 'Comet')!;
    const dancer = last.standings.find((s) => s.name === 'Dancer')!;
    expect(comet.distanceKm).toBe(1120);
    expect(comet.leadPoints).toBe(312);
    expect(comet.isDistanceLeader).toBe(true);
    expect(dancer.distanceKm).toBe(1056);
    expect(dancer.leadPoints).toBe(689);
    expect(dancer.isDistanceLeader).toBe(false);
    expect(comet.leadPoints + dancer.leadPoints).toBe(1001);
  });

  it('awards +1 to every tied leader on every tied second', () => {
    const roster = parseReindeerRoster(TIE_INPUT);
    const steps = simulateRace(roster, 3, 10);
    expect(steps).toHaveLength(3);
    expect(steps[2]!.standings.every((s) => s.isDistanceLeader && s.leadPoints === 3)).toBe(true);
    expect(steps[2]!.standings.map((s) => s.isFlying)).toEqual([false, false]);
  });

  it('exposes policy scoreOf and winningMetric helpers for both Part 1 and Part 2', () => {
    const steps = simulateRace(parseReindeerRoster(EXAMPLE_INPUT), 1000, 1);
    expect(steps).toHaveLength(1);
    const finalStep = steps[0]!;
    const comet = finalStep.standings[0]!;
    const dancer = finalStep.standings[1]!;

    expect(DISTANCE_SCORING_POLICY.scoreOf(comet)).toBe(1120);
    expect(DISTANCE_SCORING_POLICY.winningMetric(finalStep)).toBe(1120);
    expect(LEAD_POINTS_SCORING_POLICY.scoreOf(dancer)).toBe(689);
    expect(LEAD_POINTS_SCORING_POLICY.winningMetric(finalStep)).toBe(689);
  });

  it('solves and traces bounded steps via ReindeerRaceSolver for both modes', () => {
    const part1At1000 = new ReindeerRaceSolver(DISTANCE_SCORING_POLICY, 1000);
    const part2At1000 = new ReindeerRaceSolver(LEAD_POINTS_SCORING_POLICY, 1000);
    expect(part1At1000.parse(EXAMPLE_INPUT)).toBe(EXAMPLE_INPUT);
    expect(part1At1000.solve(EXAMPLE_INPUT)).toBe('1120');
    expect(part2At1000.solve(EXAMPLE_INPUT)).toBe('689');

    const part1Full = new ReindeerRaceSolver(DISTANCE_SCORING_POLICY, RACE_DURATION_SECONDS);
    const part2Full = new ReindeerRaceSolver(LEAD_POINTS_SCORING_POLICY, RACE_DURATION_SECONDS);
    expect(part1Full.solve(EXAMPLE_INPUT)).toBe('2660');
    const part2FullSteps = part2Full.trace(EXAMPLE_INPUT, { maxSteps: 5 });
    expect(part2FullSteps).toHaveLength(5);
    expect(part2FullSteps[0]!.second).toBe(1);
    expect(part2FullSteps[4]!.second).toBe(RACE_DURATION_SECONDS);
    expect(part2Full.solve(EXAMPLE_INPUT)).toBe(String(part2FullSteps[4]!.leaderPoints));
    expect(part1Full.trace(EXAMPLE_INPUT).length).toBe(250);
  });

  it('validates empty rosters, invalid durations, and invalid maxSteps', () => {
    const roster = parseReindeerRoster(EXAMPLE_INPUT);
    expect(() => maxRaceDistance([], 10)).toThrow(/at least one reindeer/i);
    expect(() => maxRaceDistance(roster, -1)).toThrow(/non-negative integer/i);
    expect(() => maxRaceDistance(roster, 1.5)).toThrow(/non-negative integer/i);
    expect(() => simulateRace([], 10, 5)).toThrow(/at least one reindeer/i);
    expect(() => simulateRace(roster, 0, 5)).toThrow(/positive integer/i);
    expect(() => simulateRace(roster, 1.5, 5)).toThrow(/positive integer/i);
    expect(() => simulateRace(roster, 10, 0)).toThrow(/positive integer/i);
    expect(() => new ReindeerRaceSolver(DISTANCE_SCORING_POLICY, 0)).toThrow(/positive integer/i);
  });
});
