/** Streaming I/O channel contract exposed to an Intcode VM instance. */
export interface IoChannel {
  readonly pendingInputCount: number;
  readonly outputCount: number;
  pushInput(value: bigint): void;
  readInput(): bigint | null;
  writeOutput(value: bigint): void;
  snapshotInputs(): readonly bigint[];
  snapshotOutputs(): readonly bigint[];
}

const MAX_ASCII_CODE = 127;

/** O(1) cursor-indexed FIFO input queue and append-only output buffer. */
export class BufferedIoChannel implements IoChannel {
  private readonly inputs: bigint[];
  private inputCursor = 0;
  protected readonly outputs: bigint[] = [];

  constructor(initialInputs: readonly bigint[]) {
    this.inputs = [...initialInputs];
  }

  get pendingInputCount(): number {
    return this.inputs.length - this.inputCursor;
  }

  get outputCount(): number {
    return this.outputs.length;
  }

  pushInput(value: bigint): void {
    this.inputs.push(value);
  }

  readInput(): bigint | null {
    if (this.inputCursor >= this.inputs.length) {
      return null;
    }
    const value = this.inputs[this.inputCursor]!;
    this.inputCursor += 1;
    return value;
  }

  writeOutput(value: bigint): void {
    this.outputs.push(value);
  }

  snapshotInputs(): readonly bigint[] {
    return Object.freeze(this.inputs.slice(this.inputCursor));
  }

  snapshotOutputs(): readonly bigint[] {
    return Object.freeze([...this.outputs]);
  }
}

/** O(1) cursor-draining bidirectional I/O channel with optional ASCII input encoding. */
export class CursorIoChannel extends BufferedIoChannel {
  private outputCursor = 0;

  constructor() {
    super([]);
  }

  get pendingOutputCount(): number {
    return this.outputs.length - this.outputCursor;
  }

  takeOutput(): bigint | null {
    if (this.outputCursor >= this.outputs.length) {
      return null;
    }
    const value = this.outputs[this.outputCursor]!;
    this.outputCursor += 1;
    return value;
  }

  drainOutputs(): readonly bigint[] {
    const drained = this.outputs.slice(this.outputCursor);
    this.outputCursor = this.outputs.length;
    return Object.freeze(drained);
  }

  pushAscii(text: string): void {
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code > MAX_ASCII_CODE) {
        throw new RangeError(`Non-ASCII code point ${code} at index ${i}`);
      }
      this.pushInput(BigInt(code));
    }
  }
}
