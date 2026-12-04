import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { DeliverySolver } from './index';

describe('DeliverySolver', () => {
  it.each([0, -1, 1.5, Number.NaN])(
    'rejects invalid courierCount %s',
    (courierCount) => {
      expect(() => new DeliverySolver(courierCount)).toThrow(RangeError);
    },
  );

  it.each([
    ['>', '2'],
    ['^>v<', '4'],
    ['^v^v^v^v^v', '2'],
  ])('solves Part 1 (1 courier) example %s -> %s', (raw, expected) => {
    const solver = new DeliverySolver(1);
    expect(executeSolver(solver, raw).answer).toBe(expected);
  });

  it.each([
    ['^v', '3'],
    ['^>v<', '3'],
    ['^v^v^v^v^v', '11'],
  ])('solves Part 2 (2 couriers) example %s -> %s', (raw, expected) => {
    const solver = new DeliverySolver(2);
    expect(executeSolver(solver, raw).answer).toBe(expected);
  });

  it('supports 3 couriers alternating moves', () => {
    const solver = new DeliverySolver(3);
    expect(executeSolver(solver, '>v<').answer).toBe('4');
  });

  it('traces full walk with frozen frames, global bounds, and courier bitmasks', () => {
    const solver = new DeliverySolver(2);
    const frames = solver.trace(solver.parse('^>v<'));
    expect(frames).toHaveLength(5);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(Object.isFrozen(frames[0])).toBe(true);

    expect(frames[0]).toMatchObject({
      stepIndex: 0,
      moveIndex: 0,
      totalMoves: 4,
      activeCourier: null,
      lastMove: null,
      courierPositions: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
      uniqueHouseCount: 1,
      totalPresents: 2,
      bounds: { minX: 0, maxX: 1, minY: -1, maxY: 0 },
    });
    expect(frames[0]!.houses).toEqual([{ x: 0, y: 0, presents: 2, visitedByMask: 3 }]);

    expect(frames[4]).toMatchObject({
      stepIndex: 4,
      moveIndex: 4,
      activeCourier: 1,
      lastMove: '<',
      courierPositions: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
      uniqueHouseCount: 3,
      totalPresents: 6,
      bounds: { minX: 0, maxX: 1, minY: -1, maxY: 0 },
    });
    const origin = frames[4]!.houses.find((h) => h.x === 0 && h.y === 0);
    expect(origin).toEqual({ x: 0, y: 0, presents: 4, visitedByMask: 3 });
  });

  it('caps trace length via maxSteps while preserving global bounds', () => {
    const solver = new DeliverySolver(1);
    const frames = solver.trace(solver.parse('>>vv<<^^'), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames.map((f) => f.moveIndex)).toEqual([0, 4, 8]);
    expect(frames[0]!.bounds).toEqual({ minX: 0, maxX: 2, minY: 0, maxY: 2 });
    expect(frames[2]!.uniqueHouseCount).toBe(8);
    expect(frames[2]!.totalPresents).toBe(9);

    const single = solver.trace(solver.parse('<<vv>>^^'), { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.moveIndex).toBe(8);
    expect(single[0]!.bounds).toEqual({ minX: -2, maxX: 0, minY: 0, maxY: 2 });
  });

  it.each([0, -2, 1.5])('rejects invalid maxSteps %s', (maxSteps) => {
    const solver = new DeliverySolver(1);
    const parsed = solver.parse('^>');
    expect(() => solver.trace(parsed, { maxSteps })).toThrow(RangeError);
  });
});
