import { CursorIoChannel } from '../../shared/intcode';

export interface SpringdroidOutput {
  readonly asciiLog: string;
  readonly hullDamage: bigint | null;
}

/** O(1) cursor-indexed ASCII & BigInt I/O channel for Day 21 Springdroid Intcode VMs. */
export class SpringdroidAsciiIo extends CursorIoChannel {
  drainSpringdroidOutput(): SpringdroidOutput {
    const { asciiLog, value } = this.drainAsciiWithValue('hull damage');
    return Object.freeze({ asciiLog, hullDamage: value });
  }
}
