import { describe, expect, it } from 'vitest';
import {
  DoorPasswordSolver,
  POSITIONAL_PASSWORD_POLICY,
  SEQUENTIAL_PASSWORD_POLICY,
  writeDecimalAscii,
} from './password';

describe('writeDecimalAscii', () => {
  it('writes zero and multi-digit non-negative integers in-place after prefixLen', () => {
    const buf = new Uint8Array(16);
    buf[0] = 97;
    buf[1] = 98;
    buf[2] = 99;
    const len0 = writeDecimalAscii(buf, 3, 0);
    expect(len0).toBe(4);
    expect(new TextDecoder().decode(buf.subarray(0, len0))).toBe('abc0');

    const lenN = writeDecimalAscii(buf, 3, 3231929);
    expect(lenN).toBe(10);
    expect(new TextDecoder().decode(buf.subarray(0, lenN))).toBe('abc3231929');
  });
});

describe('PasswordPolicy implementations', () => {
  it('SEQUENTIAL_PASSWORD_POLICY fills the next sequential slot using sixthNibble', () => {
    expect(SEQUENTIAL_PASSWORD_POLICY.mode).toBe('sequential');
    const decision = SEQUENTIAL_PASSWORD_POLICY.evaluateHit(0xa, 0x5, [null, null], 1);
    expect(decision).toEqual({
      accepted: true,
      status: 'accepted',
      position: 1,
      char: 'a',
    });
  });

  it('POSITIONAL_PASSWORD_POLICY accepts empty in-range slots and ignores out-of-range or filled slots', () => {
    expect(POSITIONAL_PASSWORD_POLICY.mode).toBe('positional');
    expect(POSITIONAL_PASSWORD_POLICY.evaluateHit(1, 0x5, [null, null], 0)).toEqual({
      accepted: true,
      status: 'accepted',
      position: 1,
      char: '5',
    });
    expect(POSITIONAL_PASSWORD_POLICY.evaluateHit(2, 0xf, [null, '5'], 1)).toEqual({
      accepted: false,
      status: 'ignored-range',
      position: 2,
      char: 'f',
    });
    expect(POSITIONAL_PASSWORD_POLICY.evaluateHit(1, 0xe, [null, '5'], 1)).toEqual({
      accepted: false,
      status: 'ignored-filled',
      position: 1,
      char: 'e',
    });
  });
});

describe('DoorPasswordSolver', () => {
  it('validates constructor arguments and exposes mode and parse', () => {
    expect(() => new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 0, 0)).toThrow(RangeError);
    expect(() => new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 17, 0)).toThrow(RangeError);
    expect(() => new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 1.5, 0)).toThrow(RangeError);
    expect(() => new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 8, -1)).toThrow(RangeError);
    expect(() => new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 8, 1.5)).toThrow(RangeError);

    const solver = new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 3, 3_231_920);
    expect(solver.mode).toBe('sequential');
    expect(solver.parse('  abc \n')).toBe('abc');
  });

  it('solves sequential passwords from a configured startIndex and traces all hit events', () => {
    const solver = new DoorPasswordSolver(SEQUENTIAL_PASSWORD_POLICY, 3, 3_231_920);
    expect(solver.solve('abc')).toBe('18f');

    const fullTrace = solver.trace('abc');
    expect(fullTrace).toHaveLength(4);
    expect(fullTrace[0]).toEqual({
      step: 0,
      totalHits: 3,
      index: null,
      candidateInput: null,
      hashHex: null,
      position: null,
      char: null,
      status: 'init',
      slots: [null, null, null],
      filledCount: 0,
    });
    expect(fullTrace[1]).toMatchObject({
      step: 1,
      totalHits: 3,
      index: 3_231_929,
      candidateInput: 'abc3231929',
      position: 0,
      char: '1',
      status: 'accepted',
      slots: ['1', null, null],
      filledCount: 1,
    });
    expect(fullTrace[1]!.hashHex).toMatch(/^0000015/);
    expect(fullTrace[3]!.slots).toEqual(['1', '8', 'f']);
    expect(Object.isFrozen(fullTrace)).toBe(true);
    expect(Object.isFrozen(fullTrace[3])).toBe(true);
    expect(Object.isFrozen(fullTrace[3]!.slots)).toBe(true);
  }, 30_000);

  it('solves positional passwords ignoring out-of-range nibbles and supports trace sampling', () => {
    const solver = new DoorPasswordSolver(POSITIONAL_PASSWORD_POLICY, 1, 8_036_660);
    expect(solver.solve('abc')).toBe('0');

    const fullTrace = solver.trace('abc', {});
    expect(fullTrace).toHaveLength(3);
    expect(fullTrace[1]).toMatchObject({
      step: 1,
      totalHits: 2,
      index: 8_036_669,
      position: 3,
      char: 'c',
      status: 'ignored-range',
      slots: [null],
      filledCount: 0,
    });
    expect(fullTrace[2]).toMatchObject({
      step: 2,
      totalHits: 2,
      index: 8_605_828,
      position: 0,
      char: '0',
      status: 'accepted',
      slots: ['0'],
      filledCount: 1,
    });

    const sampled = solver.trace('abc', { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.status).toBe('init');
    expect(sampled[1]!.status).toBe('accepted');
  }, 30_000);
});
