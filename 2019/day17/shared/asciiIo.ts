import { CursorIoChannel } from '../../shared/intcode';

const MAX_ASCII_BIGINT = 127n;

/** Output payload drained from an ASCII-capable dust collection Intcode run. */
export interface AsciiDustOutput {
  readonly asciiLog: string;
  readonly dust: bigint;
}

/** O(1) cursor-draining ASCII & BigInt I/O channel for Day 17 Intcode VMs. */
export class AsciiIoChannel extends CursorIoChannel {
  drainAscii(): string {
    const chars: string[] = [];
    for (const value of this.drainOutputs()) {
      if (value < 0n || value > MAX_ASCII_BIGINT) {
        throw new RangeError(`Non-ASCII output value ${value}`);
      }
      chars.push(String.fromCharCode(Number(value)));
    }
    return chars.join('');
  }

  drainDustOutput(): AsciiDustOutput {
    const chars: string[] = [];
    let dust: bigint | null = null;
    for (const value of this.drainOutputs()) {
      if (value < 0n) {
        throw new RangeError(`Negative output value ${value}`);
      }
      if (value <= MAX_ASCII_BIGINT) {
        chars.push(String.fromCharCode(Number(value)));
      } else if (dust !== null) {
        throw new Error('Multiple dust values in output');
      } else {
        dust = value;
      }
    }
    if (dust === null) {
      throw new Error('Missing dust output value');
    }
    return Object.freeze({ asciiLog: chars.join(''), dust });
  }
}
