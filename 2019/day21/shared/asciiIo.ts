import { CursorIoChannel } from '../../shared/intcode';

const MAX_ASCII_BIGINT = 127n;

export interface SpringdroidOutput {
  readonly asciiLog: string;
  readonly hullDamage: bigint | null;
}

/** O(1) cursor-indexed ASCII & BigInt I/O channel for Day 21 Springdroid Intcode VMs. */
export class SpringdroidAsciiIo extends CursorIoChannel {
  drainSpringdroidOutput(): SpringdroidOutput {
    const chars: string[] = [];
    let hullDamage: bigint | null = null;
    for (const value of this.drainOutputs()) {
      if (value < 0n) {
        throw new RangeError(`Negative output value ${value}`);
      }
      if (value <= MAX_ASCII_BIGINT) {
        chars.push(String.fromCharCode(Number(value)));
      } else if (hullDamage !== null) {
        throw new Error('Multiple hull damage values in output');
      } else {
        hullDamage = value;
      }
    }
    return Object.freeze({ asciiLog: chars.join(''), hullDamage });
  }
}
