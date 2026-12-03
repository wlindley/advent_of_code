import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { parseIntcodeProgram } from '../../shared/intcode';
import { EXAMPLE_CRYOSTASIS_PROGRAM, EXAMPLE_PART1_ANSWER } from './exampleProgram';
import { solver } from './solver';
import { findShortestPath, type MutableRoom } from './shipMap';

function encodeOut(text: string): number[] {
  return Array.from(text, (ch) => [104, ch.charCodeAt(0)]).flat();
}

function buildStateRom(
  bootText: string,
  transitions: ReadonlyArray<readonly [number, number, number, string, boolean]>,
): string {
  const mem: number[] = [...encodeOut(bootText)];
  const rState = 2000;
  const rCh = 2001;
  const rIdx = 2002;
  const rCh0 = 2003;
  const rTmp = 2004;
  const patches: Array<[number, string]> = [];
  const labels = new Map<string, number>();
  const jmp = (lbl: string): void => {
    mem.push(1105, 1);
    patches.push([mem.length, lbl]);
    mem.push(0);
  };
  const jeq = (a: number, v: number, lbl: string): void => {
    mem.push(1008, a, v, rTmp, 1005, rTmp);
    patches.push([mem.length, lbl]);
    mem.push(0);
  };
  labels.set('read', mem.length);
  mem.push(1101, 0, 0, rIdx, 1101, 0, 0, rCh0);
  labels.set('loop', mem.length);
  mem.push(3, rCh);
  jeq(rCh, 10, 'disp');
  jeq(rIdx, 0, 'save');
  jmp('inc');
  labels.set('save', mem.length);
  mem.push(101, 0, rCh, rCh0);
  labels.set('inc', mem.length);
  mem.push(1001, rIdx, 1, rIdx);
  jmp('loop');
  labels.set('disp', mem.length);
  for (let i = 0; i < transitions.length; i += 1) {
    const [st, ch] = transitions[i]!;
    jeq(rState, st, `chk_${i}`);
    jmp(`next_${i}`);
    labels.set(`chk_${i}`, mem.length);
    jeq(rCh0, ch, `b_${i}`);
    labels.set(`next_${i}`, mem.length);
  }
  jmp('read');
  for (let i = 0; i < transitions.length; i += 1) {
    const [, , nextSt, text, halt] = transitions[i]!;
    labels.set(`b_${i}`, mem.length);
    mem.push(1101, nextSt, 0, rState, ...encodeOut(text));
    if (halt) mem.push(99);
    else jmp('read');
  }
  for (const [pos, lbl] of patches) mem[pos] = labels.get(lbl)!;
  return mem.join(',');
}

describe('Cryostasis explorer and solver', () => {
  it('solves the example starship ROM and records bounded trace phases', () => {
    const result = executeSolver(solver, EXAMPLE_CRYOSTASIS_PROGRAM);
    expect(result.answer).toBe(EXAMPLE_PART1_ANSWER);

    const parsed = solver.parse(EXAMPLE_CRYOSTASIS_PROGRAM);
    const fullTrace = solver.trace(parsed);
    const phases = new Set(fullTrace.map((f) => f.phase));
    expect(phases.has('explore')).toBe(true);
    expect(phases.has('probe')).toBe(true);
    expect(phases.has('travel')).toBe(true);
    expect(phases.has('weigh')).toBe(true);
    expect(phases.has('unlocked')).toBe(true);
    expect(fullTrace.some((f) => f.weightFeedback === 'too-heavy')).toBe(true);
    expect(fullTrace.some((f) => f.weightFeedback === 'too-light')).toBe(true);
    expect(fullTrace[fullTrace.length - 1]!.password).toBe('84210');

    const capped = solver.trace(parsed, { maxSteps: 5 });
    expect(capped.length).toBe(5);
    expect(capped[capped.length - 1]!.password).toBe('84210');
  });

  it('resolves coordinate collisions, cycle revisits, and immediate unlock during DFS', () => {
    const room = (name: string, doors: string[]): string =>
      `== ${name} ==\n\nDoors here lead:\n${doors.map((d) => `- ${d}`).join('\n')}\n\nCommand?\n`;
    const rom = buildStateRom(room('A', ['east']), [
      [0, 101, 1, room('B', ['west', 'south']), false],
      [1, 115, 2, room('C', ['north', 'west']), false],
      [2, 119, 3, room('D', ['east', 'north']), false],
      [3, 110, 4, room('E', ['south', 'east', 'west']), false],
      [4, 101, 0, room('A', ['east', 'west']), false],
      [0, 119, 4, room('E', ['south', 'east', 'west']), false],
      [4, 119, 4, '== Airlock ==\ntyping 777 on the keypad\n', true],
    ]);
    const frames = solver.trace(parseIntcodeProgram(rom));
    const last = frames[frames.length - 1]!;
    expect(last.password).toBe('777');
    const roomE = last.rooms.find((r) => r.name === 'E')!;
    expect([roomE.x, roomE.y]).toEqual([0, -1]);
  });

  it('throws when no security checkpoint exists or no weight unlocks', () => {
    const noCheckRom = buildStateRom('== Solo ==\n\nDoors here lead:\n- north\n\nCommand?\n', [
      [0, 110, 0, '== Solo ==\n\nDoors here lead:\n- north\n\nCommand?\n', false],
    ]);
    expect(() => solver.solve(parseIntcodeProgram(noCheckRom))).toThrow(
      'Security checkpoint not found',
    );

    const impossibleRom = buildStateRom(
      '== Checkpoint ==\n\nDoors here lead:\n- east\n\nCommand?\n',
      [
        [
          0,
          101,
          0,
          '== Pressure-Sensitive Floor ==\nAlert! lighter than the detected value\n== Checkpoint ==\n\nDoors here lead:\n- east\n\nCommand?\n',
          false,
        ],
      ],
    );
    expect(() => solver.solve(parseIntcodeProgram(impossibleRom))).toThrow(
      'No item combination unlocked the airlock',
    );
  });

  it('computes shortest BFS paths and throws for unreachable targets', () => {
    const rooms = new Map<string, MutableRoom>([
      ['A', { name: 'A', x: 0, y: 0, doors: ['east'], safeItems: [], hazardItems: [], neighbors: [['east', 'B']], isCheckpoint: false }],
      ['B', { name: 'B', x: 1, y: 0, doors: ['west'], safeItems: [], hazardItems: [], neighbors: [['west', 'A']], isCheckpoint: false }],
      ['C', { name: 'C', x: 5, y: 5, doors: [], safeItems: [], hazardItems: [], neighbors: [], isCheckpoint: false }],
    ]);
    expect(findShortestPath(rooms, 'A', 'A')).toEqual([]);
    expect(findShortestPath(rooms, 'A', 'B')).toEqual(['east']);
    expect(() => findShortestPath(rooms, 'A', 'C')).toThrow('No path from A to C');
  });
});
