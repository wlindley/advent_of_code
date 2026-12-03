import { countFrequencies } from '../../../../shared/core';
import { WaypointProgram, type WaypointColor, type WaypointTrack } from '../../shared';

function pickFarthestRemaining(
  position: bigint,
  remaining: ReadonlyMap<WaypointColor, number>,
  track: WaypointTrack,
): { readonly color: WaypointColor; readonly distance: number } {
  let bestColor: WaypointColor | null = null;
  let bestDistance = -1;
  for (const color of remaining.keys()) {
    const distance = track.forwardDistanceFrom(position, color);
    if (distance > bestDistance) {
      bestDistance = distance;
      bestColor = color;
    }
  }
  return { color: bestColor!, distance: bestDistance };
}

/**
 * Rearranges `program` greedily so every step chooses the remaining color instruction
 * maximizing forward travel distance along `track`.
 */
export function rearrangeFarthestFirst(
  program: WaypointProgram,
  track: WaypointTrack,
): WaypointProgram {
  const remaining = countFrequencies(program.instructions);
  const ordered: WaypointColor[] = [];
  let position = 0n;

  while (ordered.length < program.length) {
    const { color, distance } = pickFarthestRemaining(position, remaining, track);
    ordered.push(color);
    position += BigInt(distance);
    const nextCount = remaining.get(color)! - 1;
    if (nextCount === 0) {
      remaining.delete(color);
    } else {
      remaining.set(color, nextCount);
    }
  }
  return WaypointProgram.parse(ordered.join(''));
}
