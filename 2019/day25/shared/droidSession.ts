import {
  CursorIoChannel,
  IntcodeMachine,
  type CompleteParameterMode,
  type IntcodeProgram,
} from '../../shared/intcode';
import { decodeAscii, parseRoomScreen } from './asciiParser';
import { PROBE_STEP_LIMIT, type CardinalDirection, type ParsedRoomScreen } from './types';

function pushAsciiCommand(machine: IntcodeMachine<CompleteParameterMode>, command: string): void {
  const line = `${command}\n`;
  for (let i = 0; i < line.length; i += 1) {
    machine.pushInput(BigInt(line.charCodeAt(i)));
  }
}

/** Stateful ASCII console wrapper around one Intcode starship VM instance. */
export class DroidSession {
  private readonly io: CursorIoChannel;
  private readonly machine: IntcodeMachine<CompleteParameterMode>;

  constructor(program: IntcodeProgram) {
    this.io = new CursorIoChannel();
    this.machine = IntcodeMachine.fromCompleteProgram(program, { io: this.io });
  }

  get isHalted(): boolean {
    return this.machine.status === 'halted';
  }

  boot(stepLimit: number): ParsedRoomScreen {
    this.machine.run(this.machine.stepCount + stepLimit);
    return parseRoomScreen(decodeAscii(this.io.drainOutputs()));
  }

  sendCommand(command: string, stepLimit: number): ParsedRoomScreen {
    pushAsciiCommand(this.machine, command);
    this.machine.run(this.machine.stepCount + stepLimit);
    return parseRoomScreen(decodeAscii(this.io.drainOutputs()));
  }
}

/**
 * Probes an item on an isolated VM clone by taking it and attempting one step.
 * Returns `false` for infinite loops, lethal halts, missing prompts, or stuck hazards.
 */
export function isItemSafe(
  program: IntcodeProgram,
  pathToRoom: readonly CardinalDirection[],
  item: string,
  probeMoveDir: CardinalDirection,
): boolean {
  const session = new DroidSession(program);
  session.boot(PROBE_STEP_LIMIT);
  for (const dir of pathToRoom) {
    session.sendCommand(dir, PROBE_STEP_LIMIT);
  }
  try {
    const takeScreen = session.sendCommand(`take ${item}`, PROBE_STEP_LIMIT);
    if (session.isHalted || !takeScreen.waitingForCommand) {
      return false;
    }
    const moveScreen = session.sendCommand(probeMoveDir, PROBE_STEP_LIMIT);
    if (moveScreen.password !== null) {
      return true;
    }
    if (session.isHalted || !moveScreen.waitingForCommand) {
      return false;
    }
    return !/can't move|stuck/i.test(moveScreen.rawText);
  } catch {
    return false;
  }
}
