import { CursorIoChannel } from '../../shared/intcode';

/** Output payload drained from an ASCII-capable dust collection Intcode run. */
export interface AsciiDustOutput {
  readonly asciiLog: string;
  readonly dust: bigint;
}

/** O(1) cursor-draining ASCII & BigInt I/O channel for Day 17 Intcode VMs. */
export class AsciiIoChannel extends CursorIoChannel {
  drainDustOutput(): AsciiDustOutput {
    const { asciiLog, value } = this.drainAsciiWithValue('dust');
    if (value === null) {
      throw new Error('Missing dust output value');
    }
    return Object.freeze({ asciiLog, dust: value });
  }
}
