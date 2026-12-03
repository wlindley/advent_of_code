/** Cursor-backed O(1) amortized FIFO queue for Duet VM message channels. */
export class FifoQueue<T> {
  private items: T[] = [];
  private head = 0;

  get length(): number {
    return this.items.length - this.head;
  }

  enqueue(value: T): void {
    this.items.push(value);
  }

  dequeue(): T {
    if (this.length === 0) {
      throw new Error('Cannot dequeue from an empty FifoQueue');
    }
    const value = this.items[this.head]!;
    this.head += 1;
    if (this.head >= 32 && this.head * 2 >= this.items.length) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return value;
  }

  peekPreview(limit: number): readonly T[] {
    if (!Number.isInteger(limit) || limit < 0) {
      throw new RangeError(`Preview limit must be a non-negative integer, got ${limit}`);
    }
    return Object.freeze(this.items.slice(this.head, this.head + limit));
  }
}
