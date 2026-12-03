import { parseWaypointColor, type WaypointColor } from './colors';

/** Immutable validated sequence of target waypoint color instructions. */
export class WaypointProgram {
  private readonly _instructions: readonly WaypointColor[];

  private constructor(instructions: readonly WaypointColor[]) {
    this._instructions = Object.freeze([...instructions]);
    Object.freeze(this);
  }

  /** Parses a trimmed input line of `[roygbv]` characters into a `WaypointProgram`. */
  static parse(raw: string): WaypointProgram {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
      throw new SyntaxError('Waypoint program must not be empty');
    }
    const instructions: WaypointColor[] = [];
    for (let i = 0; i < trimmed.length; i += 1) {
      instructions.push(parseWaypointColor(trimmed[i]!, i));
    }
    return new WaypointProgram(instructions);
  }

  get length(): number {
    return this._instructions.length;
  }

  get instructions(): readonly WaypointColor[] {
    return this._instructions;
  }
}
