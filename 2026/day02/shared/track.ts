import { modPositiveBigInt } from '../../../shared/core';
import { parseWaypointColor, type WaypointColor } from './colors';

/** Immutable repeating sequence of colored waypoints along an infinite 1D farmland track. */
export class WaypointTrack {
  private readonly _pattern: readonly WaypointColor[];

  private constructor(pattern: readonly WaypointColor[]) {
    this._pattern = Object.freeze([...pattern]);
    Object.freeze(this);
  }

  /** Builds a `WaypointTrack` from a non-empty string of `[roygbv]` color codes. */
  static fromPattern(pattern: string): WaypointTrack {
    if (pattern.length === 0) {
      throw new SyntaxError('Track pattern must not be empty');
    }
    const parsed: WaypointColor[] = [];
    for (let i = 0; i < pattern.length; i += 1) {
      parsed.push(parseWaypointColor(pattern[i]!, i));
    }
    return new WaypointTrack(parsed);
  }

  get period(): number {
    return this._pattern.length;
  }

  get colors(): readonly WaypointColor[] {
    return this._pattern;
  }

  /** Returns the zero-based phase index in `[0, period)` for any `bigint` position. */
  phaseAt(position: bigint): number {
    return Number(modPositiveBigInt(position, BigInt(this._pattern.length)));
  }

  /** Returns the waypoint color at `position`. */
  colorAt(position: bigint): WaypointColor {
    return this._pattern[this.phaseAt(position)]!;
  }

  /** Returns the smallest positive forward step `>= 1` from `position` onto `target`. */
  forwardDistanceFrom(position: bigint, target: WaypointColor): number {
    const period = this._pattern.length;
    const startPhase = this.phaseAt(position);
    for (let offset = 1; offset <= period; offset += 1) {
      if (this._pattern[(startPhase + offset) % period] === target) {
        return offset;
      }
    }
    throw new RangeError(`Track pattern does not contain color '${target}'`);
  }
}

export const CANONICAL_RAINBOW_TRACK = WaypointTrack.fromPattern('roygbv');
