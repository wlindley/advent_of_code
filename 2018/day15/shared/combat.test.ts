import { describe, expect, it } from 'vitest';
import {
  BeverageBanditsSolver,
  DEFAULT_ATTACK_POWER,
  STANDARD_COMBAT_POLICY,
  parseCaveMap,
  simulateBattle,
  traceBattle,
} from './index';

const MOVE_EXAMPLE = [
  '#########',
  '#G..G..G#',
  '#.......#',
  '#.......#',
  '#G..E..G#',
  '#.......#',
  '#.......#',
  '#G..G..G#',
  '#########',
].join('\n');

const OFFICIAL_COMBAT_EXAMPLES = [
  { map: ['#######', '#.G...#', '#...EG#', '#.#.#G#', '#..G#E#', '#.....#', '#######'].join('\n'), rounds: 47, hp: 590, outcome: 27730 },
  { map: ['#######', '#G..#E#', '#E#E.E#', '#G.##.#', '#...#E#', '#...E.#', '#######'].join('\n'), rounds: 37, hp: 982, outcome: 36334 },
  { map: ['#######', '#E..EG#', '#.#G.E#', '#E.##E#', '#G..#.#', '#..E#.#', '#######'].join('\n'), rounds: 46, hp: 859, outcome: 39514 },
  { map: ['#######', '#E.G#.#', '#.#G..#', '#G.#.G#', '#G..#.#', '#...E.#', '#######'].join('\n'), rounds: 35, hp: 793, outcome: 27755 },
  { map: ['#######', '#.E...#', '#.#..G#', '#.###.#', '#E#G#G#', '#...#G#', '#######'].join('\n'), rounds: 54, hp: 536, outcome: 28944 },
  { map: ['#########', '#G......#', '#.E.#...#', '#..##..G#', '#...##..#', '#...#...#', '#.G...G.#', '#.....G.#', '#########'].join('\n'), rounds: 20, hp: 937, outcome: 18740 },
];

const PART1_CFG = { elfAttackPower: DEFAULT_ATTACK_POWER, goblinAttackPower: DEFAULT_ATTACK_POWER, stopOnElfDeath: false };

function singlePassFirstStepOracle(raw: string): number {
  const map = parseCaveMap(raw);
  const { stride } = map;
  const walls = map.extractWallsCopy();
  const unitAt = new Int32Array(walls.length).fill(-1);
  const units = map.initialUnits.map((u) => {
    const pos = (u.y + 1) * stride + (u.x + 1);
    unitAt[pos] = u.id;
    return { id: u.id, faction: u.faction, pos, hp: u.hp };
  });
  const dirs = [-stride, -1, 1, stride];
  for (let fullRounds = 0; ; fullRounds += 1) {
    const order = units.filter((u) => u.hp > 0).sort((a, b) => a.pos - b.pos);
    for (const u of order) {
      if (u.hp <= 0) continue;
      const enemies = units.filter((e) => e.hp > 0 && e.faction !== u.faction);
      if (enemies.length === 0) return fullRounds * units.filter((x) => x.hp > 0).reduce((s, x) => s + x.hp, 0);
      if (!dirs.some((d) => unitAt[u.pos + d]! >= 0 && units[unitAt[u.pos + d]!]!.faction !== u.faction)) {
        const targets = new Set<number>();
        for (const e of enemies) for (const d of dirs) {
          const n = e.pos + d;
          if (walls[n] === 0 && unitAt[n] === -1) targets.add(n);
        }
        const seen = new Set<number>([u.pos]);
        const q: Array<{ pos: number; first: number; dist: number }> = [];
        for (const d of dirs) {
          const n = u.pos + d;
          if (walls[n] === 0 && unitAt[n] === -1) { seen.add(n); q.push({ pos: n, first: n, dist: 1 }); }
        }
        let bestDist = Infinity, bestTarget = Infinity, bestFirst = -1;
        for (let i = 0; i < q.length; i++) {
          const cur = q[i]!;
          if (cur.dist > bestDist) break;
          if (targets.has(cur.pos) && (cur.dist < bestDist || cur.pos < bestTarget)) {
            bestDist = cur.dist; bestTarget = cur.pos; bestFirst = cur.first;
          }
          if (cur.dist < bestDist) {
            for (const d of dirs) {
              const n = cur.pos + d;
              if (walls[n] === 0 && unitAt[n] === -1 && !seen.has(n)) {
                seen.add(n); q.push({ pos: n, first: cur.first, dist: cur.dist + 1 });
              }
            }
          }
        }
        if (bestFirst !== -1) { unitAt[u.pos] = -1; u.pos = bestFirst; unitAt[u.pos] = u.id; }
      }
      let victim: (typeof units)[number] | null = null;
      for (const d of dirs) {
        const id = unitAt[u.pos + d]!;
        if (id >= 0 && units[id]!.faction !== u.faction && (victim === null || units[id]!.hp < victim.hp)) victim = units[id]!;
      }
      if (victim !== null) {
        victim.hp -= 3;
        if (victim.hp <= 0) unitAt[victim.pos] = -1;
      }
    }
  }
}

describe('2018 Day 15 Part 1 combat & pathfinding', () => {
  it('solves all 6 official Part 1 combat examples and matches oracle', () => {
    const solver = new BeverageBanditsSolver(STANDARD_COMBAT_POLICY);
    expect(solver.mode).toBe('standard');
    expect(solver.policyLabel).toBe('Standard Combat (AP 3)');
    for (const ex of OFFICIAL_COMBAT_EXAMPLES) {
      const map = solver.parse(ex.map);
      const res = simulateBattle(map, PART1_CFG);
      expect(res.fullRounds).toBe(ex.rounds);
      expect(res.remainingHp).toBe(ex.hp);
      expect(res.outcome).toBe(ex.outcome);
      expect(solver.solve(map)).toBe(ex.outcome);
      expect(singlePassFirstStepOracle(ex.map)).toBe(ex.outcome);
    }
  });

  it('matches official round 1, 2, 23 snapshots on Example 1 and 3-round movement', () => {
    const ex1 = parseCaveMap(OFFICIAL_COMBAT_EXAMPLES[0]!.map);
    const trace1 = traceBattle(ex1, PART1_CFG, 60);
    expect(trace1[1]!.units.map((u) => `${u.x},${u.y}:${u.hp}`)).toEqual(['3,1:200', '4,2:197', '5,2:197', '3,3:200', '5,3:197', '5,4:197']);
    expect(trace1[2]!.units.map((u) => `${u.x},${u.y}:${u.hp}`)).toEqual(['4,1:200', '3,2:200', '4,2:188', '5,2:194', '5,3:194', '5,4:194']);
    expect(trace1[23]!.units.map((u) => `${u.x},${u.y}:${u.hp}`)).toEqual(['4,1:200', '3,2:200', '5,2:131', '5,3:131', '5,4:131']);

    const moveTrace = traceBattle(parseCaveMap(MOVE_EXAMPLE), PART1_CFG, 250);
    expect(moveTrace[1]!.units.map((u) => `${u.faction}@${u.x},${u.y}`)).toEqual([
      'G@2,1', 'G@6,1', 'G@4,2', 'E@4,3', 'G@7,3', 'G@2,4', 'G@1,6', 'G@4,6', 'G@7,6',
    ]);
    expect(moveTrace[3]!.units.map((u) => `${u.faction}@${u.x},${u.y}`)).toEqual([
      'G@3,2', 'G@4,2', 'G@5,2', 'G@3,3', 'E@4,3', 'G@5,3', 'G@1,4', 'G@4,4', 'G@7,5',
    ]);
  });

  it('enforces two-level reading-order tie-breaking and round-end boundaries', () => {
    const targetBeforeStep = [
      '##########',
      '#......G##',
      '######.###',
      '#...E....#',
      '#.########',
      '#G########',
      '##########',
    ].join('\n');
    const stepTrace = traceBattle(parseCaveMap(targetBeforeStep), PART1_CFG, 250);
    const elf1 = stepTrace[1]!.units.find((u) => u.faction === 'E')!;
    expect([elf1.x, elf1.y]).toEqual([5, 3]);

    const stepTie = ['#######', '#....G#', '#..E..#', '#.....#', '#######'].join('\n');
    const tieTrace = traceBattle(parseCaveMap(stepTie), PART1_CFG, 250);
    const elf2 = tieTrace[1]!.units.find((u) => u.faction === 'E')!;
    expect([elf2.x, elf2.y]).toEqual([3, 1]);

    const lastUnitKill = parseCaveMap(['######', '#E..G#', '######'].join('\n'));
    const lastRes = simulateBattle(lastUnitKill, { elfAttackPower: 200, goblinAttackPower: 3, stopOnElfDeath: false });
    expect(lastRes.fullRounds).toBe(2);
    expect(lastRes.winner).toBe('E');

    const midRoundKill = parseCaveMap(['######', '#E.GE#', '######'].join('\n'));
    const midRes = simulateBattle(midRoundKill, { elfAttackPower: 200, goblinAttackPower: 3, stopOnElfDeath: false });
    expect(midRes.fullRounds).toBe(0);
    expect(midRes.winner).toBe('E');
  });
});
