import { describe, expect, it } from 'vitest';
import { parseReindeerRoster, Reindeer } from './reindeer';

const COMET_LINE = 'Comet can fly 14 km/s for 10 seconds, but then must rest for 127 seconds.';
const DANCER_LINE = 'Dancer can fly 16 km/s for 11 seconds, but then must rest for 162 seconds.';

describe('Reindeer', () => {
  it('parses valid reindeer specifications and computes derived cycle properties', () => {
    const comet = Reindeer.parse(COMET_LINE);
    expect(comet.name).toBe('Comet');
    expect(comet.speedKmPerSec).toBe(14);
    expect(comet.flySeconds).toBe(10);
    expect(comet.restSeconds).toBe(127);
    expect(comet.cycleSeconds).toBe(137);
    expect(comet.cycleDistanceKm).toBe(140);
    expect(Object.isFrozen(comet)).toBe(true);
  });

  it('computes exact distanceAt for Comet and Dancer across key timestamps', () => {
    const comet = Reindeer.parse(COMET_LINE);
    const dancer = Reindeer.parse(DANCER_LINE);

    expect(comet.distanceAt(0)).toBe(0);
    expect(comet.distanceAt(1)).toBe(14);
    expect(comet.distanceAt(10)).toBe(140);
    expect(comet.distanceAt(11)).toBe(140);
    expect(comet.distanceAt(12)).toBe(140);
    expect(comet.distanceAt(138)).toBe(154);
    expect(comet.distanceAt(1000)).toBe(1120);
    expect(comet.distanceAt(2503)).toBe(2660);

    expect(dancer.distanceAt(1)).toBe(16);
    expect(dancer.distanceAt(1000)).toBe(1056);
    expect(dancer.distanceAt(2503)).toBe(2640);
  });

  it('reports flying vs resting state accurately across cycle transitions', () => {
    const comet = Reindeer.parse(COMET_LINE);
    expect(comet.isFlyingDuring(1)).toBe(true);
    expect(comet.isFlyingDuring(10)).toBe(true);
    expect(comet.isFlyingDuring(11)).toBe(false);
    expect(comet.isFlyingDuring(137)).toBe(false);
    expect(comet.isFlyingDuring(138)).toBe(true);
  });

  it('rejects malformed lines, invalid constructor parameters, and invalid time queries', () => {
    expect(() => Reindeer.parse('Comet flies fast')).toThrow(/invalid reindeer/i);
    expect(() => Reindeer.parse('Comet can fly 0 km/s for 10 seconds, but then must rest for 5 seconds.')).toThrow(
      /positive integer/i,
    );
    expect(() => Reindeer.parse('Comet can fly 10 km/s for 0 seconds, but then must rest for 5 seconds.')).toThrow(
      /positive integer/i,
    );
    expect(() => Reindeer.parse('Comet can fly 10 km/s for 5 seconds, but then must rest for 0 seconds.')).toThrow(
      /positive integer/i,
    );
    expect(() => new Reindeer('   ', 10, 5, 5)).toThrow(/name/i);

    const comet = Reindeer.parse(COMET_LINE);
    expect(() => comet.distanceAt(-1)).toThrow(/non-negative integer/i);
    expect(() => comet.distanceAt(1.5)).toThrow(/non-negative integer/i);
    expect(() => comet.isFlyingDuring(0)).toThrow(/positive integer/i);
    expect(() => comet.isFlyingDuring(2.5)).toThrow(/positive integer/i);
  });
});

describe('parseReindeerRoster', () => {
  it('parses trimmed non-empty lines into a frozen roster', () => {
    const roster = parseReindeerRoster(`\n  ${COMET_LINE}  \n\n${DANCER_LINE}\n`);
    expect(roster).toHaveLength(2);
    expect(roster[0]?.name).toBe('Comet');
    expect(roster[1]?.name).toBe('Dancer');
    expect(Object.isFrozen(roster)).toBe(true);
  });

  it('rejects empty inputs and duplicate reindeer names', () => {
    expect(() => parseReindeerRoster('   \n  ')).toThrow(/at least one reindeer/i);
    expect(() => parseReindeerRoster(`${COMET_LINE}\n${COMET_LINE}`)).toThrow(/duplicate reindeer/i);
  });
});
