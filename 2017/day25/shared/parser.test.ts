import { describe, expect, it } from 'vitest';
import { parseTuringBlueprint } from './parser';

const OFFICIAL_EXAMPLE = [
  'Begin in state A.',
  'Perform a diagnostic checksum after 6 steps.',
  '',
  'In state A:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state B.',
  '  If the current value is 1:',
  '    - Write the value 0.',
  '    - Move one slot to the left.',
  '    - Continue with state B.',
  '',
  'In state B:',
  '  If the current value is 0:',
  '    - Write the value 1.',
  '    - Move one slot to the left.',
  '    - Continue with state A.',
  '  If the current value is 1:',
  '    - Write the value 1.',
  '    - Move one slot to the right.',
  '    - Continue with state A.',
].join('\n');

describe('parseTuringBlueprint', () => {
  it('parses the official 2-state example into a frozen blueprint', () => {
    const bp = parseTuringBlueprint(OFFICIAL_EXAMPLE);
    expect(bp.startState).toBe('A');
    expect(bp.checksumSteps).toBe(6);
    expect(bp.states).toHaveLength(2);
    expect(bp.states[0]).toEqual({
      name: 'A',
      onZero: { writeValue: 1, move: 1, nextState: 'B' },
      onOne: { writeValue: 0, move: -1, nextState: 'B' },
    });
    expect(bp.states[1]).toEqual({
      name: 'B',
      onZero: { writeValue: 1, move: -1, nextState: 'A' },
      onOne: { writeValue: 1, move: 1, nextState: 'A' },
    });
    expect(Object.isFrozen(bp)).toBe(true);
    expect(Object.isFrozen(bp.states)).toBe(true);
    expect(Object.isFrozen(bp.states[0])).toBe(true);
    expect(Object.isFrozen(bp.states[0]!.onZero)).toBe(true);
  });

  it('accepts reversed 1/0 branch order, CRLF line endings, and extra blank lines', () => {
    const raw = [
      'Begin in state ALPHA.',
      'Perform a diagnostic checksum after 1 step.',
      '',
      '',
      'In state ALPHA:',
      '  If the current value is 1:',
      '    - Write the value 0.',
      '    - Move one slot to the right.',
      '    - Continue with state ALPHA.',
      '  If the current value is 0:',
      '    - Write the value 1.',
      '    - Move one slot to the left.',
      '    - Continue with state ALPHA.',
    ].join('\r\n');

    const bp = parseTuringBlueprint(raw);
    expect(bp.startState).toBe('ALPHA');
    expect(bp.checksumSteps).toBe(1);
    expect(bp.states[0]!.onZero).toEqual({ writeValue: 1, move: -1, nextState: 'ALPHA' });
    expect(bp.states[0]!.onOne).toEqual({ writeValue: 0, move: 1, nextState: 'ALPHA' });
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseTuringBlueprint('  \n\t  ')).toThrow(/empty/i);
  });

  it('rejects missing or malformed header lines', () => {
    expect(() => parseTuringBlueprint('Start in A.\nPerform a diagnostic checksum after 6 steps.')).toThrow(
      /begin in state/i,
    );
    expect(() => parseTuringBlueprint('Begin in state A.')).toThrow(/checksum/i);
    expect(() => parseTuringBlueprint('Begin in state A.\nChecksum after 6 steps.')).toThrow(/checksum/i);
    expect(() =>
      parseTuringBlueprint('Begin in state A.\nPerform a diagnostic checksum after 0 steps.'),
    ).toThrow(/positive integer/i);
    expect(() =>
      parseTuringBlueprint('Begin in state A.\nPerform a diagnostic checksum after 99999999999999999999 steps.'),
    ).toThrow(/positive integer/i);
  });

  it('rejects blueprints without state blocks or with malformed state headers', () => {
    expect(() =>
      parseTuringBlueprint('Begin in state A.\nPerform a diagnostic checksum after 1 steps.'),
    ).toThrow(/no state/i);
    expect(() =>
      parseTuringBlueprint('Begin in state A.\nPerform a diagnostic checksum after 1 steps.\nState A:'),
    ).toThrow(/state header/i);
  });

  it('rejects incomplete or malformed branch lines', () => {
    const header = 'Begin in state A.\nPerform a diagnostic checksum after 1 steps.\nIn state A:\n';
    expect(() => parseTuringBlueprint(`${header}If the current value is 0:\n- Write the value 1.`)).toThrow(
      /incomplete/i,
    );
    expect(() =>
      parseTuringBlueprint(
        `${header}If value 0:\n- Write the value 1.\n- Move one slot to the right.\n- Continue with state A.`,
      ),
    ).toThrow(/current value/i);
    expect(() =>
      parseTuringBlueprint(
        `${header}If the current value is 0:\n- Write 1.\n- Move one slot to the right.\n- Continue with state A.`,
      ),
    ).toThrow(/write/i);
    expect(() =>
      parseTuringBlueprint(
        `${header}If the current value is 0:\n- Write the value 1.\n- Move up.\n- Continue with state A.`,
      ),
    ).toThrow(/move/i);
    expect(() =>
      parseTuringBlueprint(
        `${header}If the current value is 0:\n- Write the value 1.\n- Move one slot to the right.\n- Go to A.`,
      ),
    ).toThrow(/continue/i);
  });

  it('rejects duplicate value branches and duplicate state names', () => {
    const dupBranch = [
      'Begin in state A.',
      'Perform a diagnostic checksum after 2 steps.',
      'In state A:',
      'If the current value is 0:',
      '- Write the value 1.',
      '- Move one slot to the right.',
      '- Continue with state A.',
      'If the current value is 0:',
      '- Write the value 0.',
      '- Move one slot to the left.',
      '- Continue with state A.',
    ].join('\n');
    expect(() => parseTuringBlueprint(dupBranch)).toThrow(/duplicate branch/i);

    const dupState = `${OFFICIAL_EXAMPLE}\nIn state A:\nIf the current value is 0:\n- Write the value 1.\n- Move one slot to the right.\n- Continue with state A.\nIf the current value is 1:\n- Write the value 0.\n- Move one slot to the left.\n- Continue with state A.`;
    expect(() => parseTuringBlueprint(dupState)).toThrow(/duplicate state/i);
  });

  it('rejects unknown startState or nextState references', () => {
    const badStart = OFFICIAL_EXAMPLE.replace('Begin in state A.', 'Begin in state Z.');
    expect(() => parseTuringBlueprint(badStart)).toThrow(/unknown start state/i);

    const badNextZero = OFFICIAL_EXAMPLE.replace('Continue with state B.', 'Continue with state Z.');
    expect(() => parseTuringBlueprint(badNextZero)).toThrow(/unknown next state/i);

    const badNextOne = OFFICIAL_EXAMPLE.replace(
      'If the current value is 1:\n    - Write the value 0.\n    - Move one slot to the left.\n    - Continue with state B.',
      'If the current value is 1:\n    - Write the value 0.\n    - Move one slot to the left.\n    - Continue with state Z.',
    );
    expect(() => parseTuringBlueprint(badNextOne)).toThrow(/unknown next state/i);
  });
});
