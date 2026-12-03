import { describe, expect, it } from 'vitest';
import {
  CELL_CHAR_BY_CODE,
  CELL_EAST,
  CELL_EMPTY,
  CELL_SOUTH,
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_SEAFLOOR_INPUT,
  SeafloorMap,
  parseSeafloorMap,
  simulateUntilDeadlock,
  stepSeafloor,
  traceSeafloorSimulation,
} from './index';

describe('SeafloorMap', () => {
  it('validates dimensions, cell length, cell codes, and coordinates', () => {
    const valid = new SeafloorMap(2, 2, new Uint8Array([CELL_EMPTY, CELL_EAST, CELL_SOUTH, CELL_EMPTY]));
    expect(Object.isFrozen(valid)).toBe(true);
    expect(valid.width).toBe(2);
    expect(valid.height).toBe(2);
    expect(valid.cellCount).toBe(4);
    expect(valid.eastCount).toBe(1);
    expect(valid.southCount).toBe(1);
    expect(valid.emptyCount).toBe(2);
    expect(valid.cellAt(0, 1)).toBe(CELL_EAST);
    expect(valid.toAscii()).toBe('.>\nv.');
    expect(CELL_CHAR_BY_CODE[CELL_SOUTH]).toBe('v');

    const copied = valid.copyCells();
    copied[0] = CELL_SOUTH;
    expect(valid.cellAt(0, 0)).toBe(CELL_EMPTY);

    expect(() => new SeafloorMap(0, 2, new Uint8Array(0))).toThrow(RangeError);
    expect(() => new SeafloorMap(2, 0, new Uint8Array(0))).toThrow(RangeError);
    expect(() => new SeafloorMap(1.5, 2, new Uint8Array(3))).toThrow(RangeError);
    expect(() => new SeafloorMap(2, 2, new Uint8Array(3))).toThrow(RangeError);
    expect(() => new SeafloorMap(1, 1, new Uint8Array([3]))).toThrow(RangeError);
    expect(() => valid.cellAt(-1, 0)).toThrow(RangeError);
    expect(() => valid.cellAt(2, 0)).toThrow(RangeError);
    expect(() => valid.cellAt(0, -1)).toThrow(RangeError);
    expect(() => valid.cellAt(0, 2)).toThrow(RangeError);
    expect(() => valid.cellAt(0.5, 0)).toThrow(RangeError);
  });
});

describe('parseSeafloorMap', () => {
  it('normalizes CRLF and rejects empty, ragged, blank-line, and invalid inputs', () => {
    const parsed = parseSeafloorMap('  .>\r\nv.\r\n  ');
    expect(parsed.toAscii()).toBe('.>\nv.');

    expect(() => parseSeafloorMap('   \n  ')).toThrow();
    expect(() => parseSeafloorMap('.>\nv')).toThrow();
    expect(() => parseSeafloorMap('.>\n\nv.')).toThrow();
    expect(() => parseSeafloorMap('.x\nv.')).toThrow();
  });
});

describe('stepSeafloor and simulateUntilDeadlock', () => {
  it('advances 1D east-wrapping line and 4x10 east-then-south priority grid', () => {
    const line1 = stepSeafloor(parseSeafloorMap('...>>>>>...'));
    expect(line1.eastMoved).toBe(1);
    expect(line1.southMoved).toBe(0);
    expect(line1.map.toAscii()).toBe('...>>>>.>..');

    const line2 = stepSeafloor(line1.map);
    expect(line2.map.toAscii()).toBe('...>>>.>.>.');

    const priority = stepSeafloor(parseSeafloorMap('..........\n.>v....v..\n.......>..\n..........'));
    expect(priority.eastMoved).toBe(1);
    expect(priority.southMoved).toBe(2);
    expect(priority.map.toAscii()).toBe('..........\n.>........\n..v....v>.\n..........');
  });

  it('handles 7x7 wrap seams where east clears or blocks south moves', () => {
    const start = parseSeafloorMap('...>..>\n.......\n......>\nv.....>\n......>\n.......\n..vvv..');
    const step1 = stepSeafloor(start);
    expect(step1.map.toAscii()).toBe('>.vv>..\n.......\n>......\nv.....>\n>......\n.......\n....v..');

    const southOnly = stepSeafloor(parseSeafloorMap('v\n.'));
    expect(southOnly.eastMoved).toBe(0);
    expect(southOnly.southMoved).toBe(1);
    expect(southOnly.map.toAscii()).toBe('.\nv');
  });

  it('solves the 9x10 official example at step 58 and matches step-1 and final grids', () => {
    const initial = parseSeafloorMap(EXAMPLE_SEAFLOOR_INPUT);
    expect(stepSeafloor(initial).map.toAscii()).toBe(
      '....>.>v.>\nv.v>.>v.v.\n>v>>..>v..\n>>v>v>.>.v\n.>v.v...v.\nv>>.>vvv..\n..v...>>..\nvv...>>vv.\n>.v.v..v.v',
    );
    const result = simulateUntilDeadlock(initial);
    expect(String(result.deadlockStep)).toBe(EXAMPLE_PART1_ANSWER);
    expect(result.totalEastMoves).toBeGreaterThan(0);
    expect(result.totalSouthMoves).toBeGreaterThan(0);
    expect(result.finalMap.toAscii()).toBe(
      '..>>v>vv..\n..v.>>vv..\n..>>v>>vv.\n..>>>>>vv.\nv......>vv\nv>v....>>v\nvvv.....>>\n>vv......>\n.>v.vv.v..',
    );
  });

  it('handles immediate step-1 deadlocks and throws when exceeding maxSimulationSteps', () => {
    expect(simulateUntilDeadlock(parseSeafloorMap('.')).deadlockStep).toBe(1);
    expect(simulateUntilDeadlock(parseSeafloorMap('>>\nvv')).deadlockStep).toBe(1);
    expect(simulateUntilDeadlock(parseSeafloorMap('.\n.')).deadlockStep).toBe(1);

    expect(() => simulateUntilDeadlock(parseSeafloorMap('>.'), { maxSimulationSteps: 5 })).toThrow(RangeError);
    expect(() => simulateUntilDeadlock(parseSeafloorMap('v\n.'), { maxSimulationSteps: 4 })).toThrow(RangeError);
    expect(() => simulateUntilDeadlock(parseSeafloorMap('.'), { maxSimulationSteps: 0 })).toThrow(RangeError);
  });
});

describe('traceSeafloorSimulation', () => {
  it('supports omitted options, maxSteps=1, bounded sampling, and rejects invalid maxSteps', () => {
    const initial = parseSeafloorMap(EXAMPLE_SEAFLOOR_INPUT);
    const full = traceSeafloorSimulation(initial);
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(80);
    expect(full).toHaveLength(59);
    expect(full[0]?.step).toBe(0);
    expect(full[0]?.eastMoved).toBe(0);
    expect(full[0]?.southMoved).toBe(0);
    expect(full[58]?.step).toBe(58);
    expect(full[58]?.deadlockStep).toBe(58);
    expect(full[58]?.eastMoved).toBe(0);
    expect(full[58]?.southMoved).toBe(0);

    const lastOnly = traceSeafloorSimulation(initial, { maxSteps: 1 });
    expect(lastOnly).toHaveLength(1);
    expect(lastOnly[0]?.step).toBe(58);

    const sampled = traceSeafloorSimulation(initial, { maxSteps: 5 });
    expect(sampled).toHaveLength(5);
    expect(sampled[0]?.step).toBe(0);
    expect(sampled[4]?.step).toBe(58);

    expect(() => traceSeafloorSimulation(initial, { maxSteps: 0 })).toThrow(RangeError);
  });
});
