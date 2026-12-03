import { describe, expect, it } from 'vitest';
import { BufferedIoChannel, CursorIoChannel } from './io';

describe('BufferedIoChannel', () => {
  it('consumes initial and pushed inputs in FIFO order with dynamic counts', () => {
    const seed = [1n, -7n];
    const channel = new BufferedIoChannel(seed);
    seed.push(999n);

    expect(channel.pendingInputCount).toBe(2);
    expect(channel.outputCount).toBe(0);
    expect(channel.readInput()).toBe(1n);
    expect(channel.pendingInputCount).toBe(1);

    channel.pushInput(42n);
    expect(channel.pendingInputCount).toBe(2);
    expect(channel.readInput()).toBe(-7n);
    expect(channel.readInput()).toBe(42n);
    expect(channel.pendingInputCount).toBe(0);
    expect(channel.readInput()).toBeNull();
  });

  it('records outputs and returns frozen defensive snapshots', () => {
    const channel = new BufferedIoChannel([5n, 6n]);
    expect(channel.readInput()).toBe(5n);

    const inputsSnap = channel.snapshotInputs();
    expect(Object.isFrozen(inputsSnap)).toBe(true);
    expect(inputsSnap).toEqual([6n]);

    channel.writeOutput(0n);
    channel.writeOutput(9007199254740993n);
    expect(channel.outputCount).toBe(2);

    const outputsSnap = channel.snapshotOutputs();
    expect(Object.isFrozen(outputsSnap)).toBe(true);
    expect(outputsSnap).toEqual([0n, 9007199254740993n]);

    channel.writeOutput(10n);
    expect(outputsSnap).toEqual([0n, 9007199254740993n]);
  });
});

describe('CursorIoChannel', () => {
  it('drains outputs via takeOutput and drainOutputs while preserving full output history', () => {
    const channel = new CursorIoChannel();
    expect(channel.pendingInputCount).toBe(0);
    expect(channel.outputCount).toBe(0);
    expect(channel.pendingOutputCount).toBe(0);
    expect(channel.takeOutput()).toBeNull();
    expect(channel.drainOutputs()).toEqual([]);

    channel.writeOutput(10n);
    channel.writeOutput(20n);
    channel.writeOutput(30n);
    expect(channel.outputCount).toBe(3);
    expect(channel.pendingOutputCount).toBe(3);

    expect(channel.takeOutput()).toBe(10n);
    expect(channel.pendingOutputCount).toBe(2);

    const drained = channel.drainOutputs();
    expect(Object.isFrozen(drained)).toBe(true);
    expect(drained).toEqual([20n, 30n]);
    expect(channel.pendingOutputCount).toBe(0);
    expect(channel.takeOutput()).toBeNull();
    expect(channel.outputCount).toBe(3);
    expect(channel.snapshotOutputs()).toEqual([10n, 20n, 30n]);
  });

  it('encodes ASCII input strings and rejects non-ASCII code points', () => {
    const channel = new CursorIoChannel();
    channel.pushAscii('AB\n');
    expect(channel.pendingInputCount).toBe(3);
    expect(channel.snapshotInputs()).toEqual([65n, 66n, 10n]);
    expect(channel.readInput()).toBe(65n);
    expect(channel.readInput()).toBe(66n);
    expect(channel.readInput()).toBe(10n);
    expect(channel.readInput()).toBeNull();
    expect(() => channel.pushAscii('A\u0080')).toThrow(RangeError);
  });

  it('drains pure ASCII and mixed ASCII + non-ASCII BigInt payloads with validation', () => {
    const pure = new CursorIoChannel();
    pure.writeOutput(72n);
    pure.writeOutput(105n);
    expect(pure.drainAscii()).toBe('Hi');
    expect(pure.drainAscii()).toBe('');

    pure.writeOutput(-1n);
    expect(() => pure.drainAscii()).toThrow(RangeError);
    pure.writeOutput(128n);
    expect(() => pure.drainAscii()).toThrow(RangeError);

    const mixed = new CursorIoChannel();
    mixed.writeOutput(79n);
    mixed.writeOutput(75n);
    mixed.writeOutput(999999n);
    const res = mixed.drainAsciiWithValue('score');
    expect(Object.isFrozen(res)).toBe(true);
    expect(res).toEqual({ asciiLog: 'OK', value: 999999n });
    expect(mixed.drainAsciiWithValue('score')).toEqual({ asciiLog: '', value: null });

    mixed.writeOutput(-5n);
    expect(() => mixed.drainAsciiWithValue('score')).toThrow(RangeError);
    mixed.writeOutput(200n);
    mixed.writeOutput(300n);
    expect(() => mixed.drainAsciiWithValue('score')).toThrow(/Multiple score values/);
  });
});
