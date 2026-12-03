import { describe, expect, it } from 'vitest';
import { FifoQueue } from './queue';

describe('2017 Day 18 FifoQueue', () => {
  it('enqueues, peeks frozen preview slices, and dequeues in FIFO order', () => {
    const queue = new FifoQueue<bigint>();
    expect(queue.length).toBe(0);
    expect(queue.peekPreview(4)).toEqual([]);

    queue.enqueue(10n);
    queue.enqueue(20n);
    queue.enqueue(30n);
    expect(queue.length).toBe(3);

    const preview = queue.peekPreview(2);
    expect(Object.isFrozen(preview)).toBe(true);
    expect(preview).toEqual([10n, 20n]);

    expect(queue.dequeue()).toBe(10n);
    expect(queue.length).toBe(2);
    expect(queue.peekPreview(4)).toEqual([20n, 30n]);
    expect(queue.dequeue()).toBe(20n);
    expect(queue.dequeue()).toBe(30n);
    expect(queue.length).toBe(0);
  });

  it('compacts internal buffer cleanly over sustained FIFO traffic', () => {
    const queue = new FifoQueue<number>();
    for (let i = 0; i < 100; i += 1) {
      queue.enqueue(i);
    }
    for (let i = 0; i < 80; i += 1) {
      expect(queue.dequeue()).toBe(i);
    }
    expect(queue.length).toBe(20);
    expect(queue.peekPreview(3)).toEqual([80, 81, 82]);
  });

  it('throws when dequeuing from an empty queue or peeking with invalid limit', () => {
    const queue = new FifoQueue<bigint>();
    expect(() => queue.dequeue()).toThrow(/empty/i);
    expect(() => queue.peekPreview(-1)).toThrow(/non-negative integer/i);
    expect(() => queue.peekPreview(1.5)).toThrow(/non-negative integer/i);
  });
});
