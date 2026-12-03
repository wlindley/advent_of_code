import { describe, expect, it } from 'vitest';
import {
  BeverageBanditsSolver,
  FLAWLESS_ELF_POLICY,
  STANDARD_COMBAT_POLICY,
  parseCaveMap,
  simulateBattle,
  traceBattle,
} from './index';

const PART2_EXAMPLES: ReadonlyArray<{ readonly map: string; readonly ap: number; readonly outcome: number }> = [
  { map: ['#######', '#.G...#', '#...EG#', '#.#.#G#', '#..G#E#', '#.....#', '#######'].join('\n'), ap: 15, outcome: 4988 },
  { map: ['#######', '#E..EG#', '#.#G.E#', '#E.##E#', '#G..#.#', '#..E#.#', '#######'].join('\n'), ap: 4, outcome: 31284 },
  { map: ['#######', '#E.G#.#', '#.#G..#', '#G.#.G#', '#G..#.#', '#...E.#', '#######'].join('\n'), ap: 15, outcome: 3478 },
  { map: ['#######', '#.E...#', '#.#..G#', '#.###.#', '#E#G#G#', '#...#G#', '#######'].join('\n'), ap: 12, outcome: 6474 },
  {
    map: ['#########', '#G......#', '#.E.#...#', '#..##..G#', '#...##..#', '#...#...#', '#.G...G.#', '#.....G.#', '#########'].join('\n'),
    ap: 34,
    outcome: 1140,
  },
];

function buildSeededArena(seed: number): string {
  let state = seed >>> 0;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const rows: string[] = ['#########'];
  for (let y = 1; y < 8; y++) {
    let row = '#';
    for (let x = 1; x < 8; x++) {
      const r = next();
      if (x % 2 === 0 && y % 2 === 0 && r < 0.5) row += '#';
      else row += r < 0.15 ? 'E' : r < 0.3 ? 'G' : '.';
    }
    rows.push(row + '#');
  }
  rows.push('#########');
  return rows.join('\n');
}

describe('2018 Day 15 Part 2, validation, and model boundaries', () => {
  it('solves all 5 official Part 2 flawless-elf examples and exposes power trials', () => {
    const solver = new BeverageBanditsSolver(FLAWLESS_ELF_POLICY);
    expect(solver.mode).toBe('flawless-elf');
    expect(solver.policyLabel).toBe('Flawless Elf Victory (AP >= 4)');

    for (const ex of PART2_EXAMPLES) {
      const map = solver.parse(ex.map);
      const outcome = FLAWLESS_ELF_POLICY.solve(map);
      expect(outcome.battle.elfAttackPower).toBe(ex.ap);
      expect(outcome.battle.isFlawlessElfWin).toBe(true);
      expect(outcome.battle.elfDeaths).toBe(0);
      expect(outcome.battle.winner).toBe('E');
      expect(solver.solve(map)).toBe(ex.outcome);
      expect(outcome.trials[outcome.trials.length - 1]!.flawless).toBe(true);
    }

    const frames = solver.trace(solver.parse(PART2_EXAMPLES[0]!.map));
    expect(frames.length).toBeGreaterThan(2);
    expect(frames[0]!.targetOutcome).toBeNull();
    expect(frames[0]!.snapshot.elfDeaths).toBe(0);
    expect(frames[0]!.snapshot.goblinDeaths).toBe(0);
    expect(frames[frames.length - 1]!.targetOutcome).toBe(4988);
    expect(frames[frames.length - 1]!.snapshot.goblinDeaths).toBeGreaterThan(0);
    expect(frames[frames.length - 1]!.trials.length).toBeGreaterThan(1);
  });

  it('handles zero-enemy, aborted-on-elf-death, stalemate, and unwinnable Part 2 caves', () => {
    const onlyElves = parseCaveMap(['#####', '#E.E#', '#####'].join('\n'));
    expect(onlyElves.isWall(-1, 0)).toBe(true);
    expect(onlyElves.isWall(5, 0)).toBe(true);
    expect(onlyElves.isWall(0, -1)).toBe(true);
    expect(onlyElves.isWall(0, 3)).toBe(true);
    expect(onlyElves.isWall(0, 0)).toBe(true);
    expect(onlyElves.isWall(1, 1)).toBe(false);
    expect(onlyElves.elfCount).toBe(2);
    expect(onlyElves.goblinCount).toBe(0);

    const zeroEnemyRes = simulateBattle(onlyElves, { elfAttackPower: 3, goblinAttackPower: 3, stopOnElfDeath: false });
    expect(zeroEnemyRes.fullRounds).toBe(0);
    expect(zeroEnemyRes.outcome).toBe(0);
    expect(zeroEnemyRes.winner).toBe('E');

    const zeroTrace = traceBattle(onlyElves, { elfAttackPower: 3, goblinAttackPower: 3, stopOnElfDeath: false }, 5);
    expect(zeroTrace).toHaveLength(1);

    const ex1 = parseCaveMap(PART2_EXAMPLES[0]!.map);
    const aborted = simulateBattle(ex1, { elfAttackPower: 3, goblinAttackPower: 3, stopOnElfDeath: true });
    expect(aborted.abortedOnElfDeath).toBe(true);
    expect(aborted.winner).toBeNull();
    expect(aborted.isFlawlessElfWin).toBe(false);
    expect(aborted.goblinDeaths).toBeGreaterThanOrEqual(0);

    const stalemate = parseCaveMap(['#####', '#E#G#', '#####'].join('\n'));
    expect(() => simulateBattle(stalemate, { elfAttackPower: 3, goblinAttackPower: 3, stopOnElfDeath: false })).toThrow(RangeError);

    const noElves = parseCaveMap(['#####', '#G.G#', '#####'].join('\n'));
    expect(() => FLAWLESS_ELF_POLICY.solve(noElves)).toThrow(RangeError);

    const border = '#'.repeat(11);
    const overwhelm = [
      border,
      ...Array.from({ length: 9 }, (_, idx) => `#${idx === 4 ? 'GGGGGEGGG' : 'GGGGGGGGG'}#`),
      border,
    ].join('\n');
    expect(() => FLAWLESS_ELF_POLICY.solve(parseCaveMap(overwhelm))).toThrow(RangeError);
  });

  it('rejects malformed maps and bounds trace frames cleanly', () => {
    expect(() => parseCaveMap('')).toThrow(SyntaxError);
    expect(() => parseCaveMap('   \n  ')).toThrow(SyntaxError);
    expect(() => parseCaveMap('####\n###')).toThrow(SyntaxError);
    expect(() => parseCaveMap('####\n#X.#\n####')).toThrow(SyntaxError);
    expect(() => parseCaveMap('####\n#..#\n####')).toThrow(SyntaxError);

    const map = parseCaveMap(`\r\n${PART2_EXAMPLES[0]!.map}\r\n`);
    const solver = new BeverageBanditsSolver(STANDARD_COMBAT_POLICY);
    const bounded = solver.trace(map, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[0]!.snapshot.round).toBe(0);
    expect(bounded[5]!.targetOutcome).toBe(27730);
    expect(() => solver.trace(map, { maxSteps: 0 })).toThrow(RangeError);

    const seeded = parseCaveMap(buildSeededArena(42));
    expect(seeded.elfCount + seeded.goblinCount).toBeGreaterThan(0);
    const res = simulateBattle(seeded, { elfAttackPower: 3, goblinAttackPower: 3, stopOnElfDeath: false });
    expect(res.fullRounds).toBeGreaterThanOrEqual(0);
  });
});
