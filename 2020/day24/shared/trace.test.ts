import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_TRACE_STEPS,
  HexFloorSnapshot,
  LobbyTraceFrame,
} from './trace';

describe('trace module', () => {
  it('exposes DEFAULT_MAX_TRACE_STEPS as 101', () => {
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(101);
  });

  it('constructs frozen HexFloorSnapshot with defensive Uint8Array copy and dynamic counts', () => {
    const source = new Uint8Array([0, 1, 2, 3, 1, 0]);
    const snapshot = new HexFloorSnapshot({ minQ: -1, maxQ: 1, minR: 0, maxR: 1 }, source);
    source[0] = 2;

    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(Object.isFrozen(snapshot.bounds)).toBe(true);
    expect(snapshot.width).toBe(3);
    expect(snapshot.height).toBe(2);
    expect(snapshot.survivingCount).toBe(2);
    expect(snapshot.bornCount).toBe(1);
    expect(snapshot.dyingCount).toBe(1);
    expect(snapshot.blackCount).toBe(3);

    expect(snapshot.stateAt(-1, 0)).toBe(0);
    expect(snapshot.stateAt(0, 0)).toBe(1);
    expect(snapshot.stateAt(1, 0)).toBe(2);
    expect(snapshot.stateAt(-1, 1)).toBe(3);
    expect(snapshot.stateAt(-2, 0)).toBe(0);
    expect(snapshot.stateAt(2, 0)).toBe(0);
    expect(snapshot.stateAt(0, -1)).toBe(0);
    expect(snapshot.stateAt(0, 2)).toBe(0);
  });

  it('rejects invalid bounds, mismatched cell lengths, and non-integer queries', () => {
    expect(() => new HexFloorSnapshot({ minQ: 1, maxQ: 0, minR: 0, maxR: 0 }, new Uint8Array(1))).toThrow(RangeError);
    expect(() => new HexFloorSnapshot({ minQ: 0, maxQ: 1, minR: 0, maxR: 1 }, new Uint8Array(3))).toThrow(RangeError);
    const snap = new HexFloorSnapshot({ minQ: 0, maxQ: 0, minR: 0, maxR: 0 }, new Uint8Array([1]));
    expect(() => snap.stateAt(0.5, 0)).toThrow(RangeError);
    expect(() => snap.stateAt(0, 0.5)).toThrow(RangeError);
  });

  it('builds frozen LobbyTraceFrame delegating telemetry dynamically', () => {
    const snapshot = new HexFloorSnapshot({ minQ: 0, maxQ: 1, minR: 0, maxR: 0 }, new Uint8Array([2, 3]));
    const focus = { q: 1, r: 0 };
    const mid = new LobbyTraceFrame({
      phase: 'flip',
      step: 1,
      totalSteps: 2,
      focusTile: focus,
      snapshot,
    });
    expect(Object.isFrozen(mid)).toBe(true);
    expect(Object.isFrozen(mid.focusTile)).toBe(true);
    expect(mid.blackCount).toBe(1);
    expect(mid.survivingCount).toBe(0);
    expect(mid.bornCount).toBe(1);
    expect(mid.dyingCount).toBe(1);
    expect(mid.isFinal).toBe(false);

    const end = new LobbyTraceFrame({
      phase: 'exhibit',
      step: 2,
      totalSteps: 2,
      focusTile: null,
      snapshot,
    });
    expect(end.focusTile).toBeNull();
    expect(end.isFinal).toBe(true);

    expect(() => new LobbyTraceFrame({ phase: 'flip', step: 0, totalSteps: -1, focusTile: null, snapshot })).toThrow(RangeError);
    expect(() => new LobbyTraceFrame({ phase: 'flip', step: -1, totalSteps: 2, focusTile: null, snapshot })).toThrow(RangeError);
    expect(() => new LobbyTraceFrame({ phase: 'flip', step: 3, totalSteps: 2, focusTile: null, snapshot })).toThrow(RangeError);
  });
});
