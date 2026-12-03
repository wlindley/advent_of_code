import type { Box3D, Nanobot, Point3D } from './types';

/** Computes the L1 Manhattan distance between two 3D points. */
export function manhattanDist(a: Point3D, b: Point3D): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z);
}

/** Computes the L1 Manhattan distance from a 3D point to the origin `(0, 0, 0)`. */
export function originDist(p: Point3D): number {
  return Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.z);
}

/** Distance from `value` to the closed integer interval `[min, max]`. */
export function axisDist(value: number, min: number, max: number): number {
  return value < min ? min - value : value > max ? value - max : 0;
}

/** Minimum L1 distance from the origin `(0, 0, 0)` to any integer point inside `box`. */
export function boxMinOriginDist(box: Box3D): number {
  const maxX = box.minX + box.size - 1;
  const maxY = box.minY + box.size - 1;
  const maxZ = box.minZ + box.size - 1;
  return axisDist(0, box.minX, maxX) + axisDist(0, box.minY, maxY) + axisDist(0, box.minZ, maxZ);
}

/** Returns whether a nanobot's L1 octahedron intersects any integer point inside `box`. */
export function botIntersectsBox(bot: Nanobot, box: Box3D): boolean {
  const maxX = box.minX + box.size - 1;
  const maxY = box.minY + box.size - 1;
  const maxZ = box.minZ + box.size - 1;
  return axisDist(bot.x, box.minX, maxX) + axisDist(bot.y, box.minY, maxY) + axisDist(bot.z, box.minZ, maxZ) <= bot.r;
}

/** Builds the smallest power-of-two cube enclosing the origin and every nanobot's L1 range. */
export function createInitialCube(bots: readonly Nanobot[]): Box3D {
  let minX = 0, maxX = 0, minY = 0, maxY = 0, minZ = 0, maxZ = 0;
  for (const bot of bots) {
    minX = Math.min(minX, bot.x - bot.r); maxX = Math.max(maxX, bot.x + bot.r);
    minY = Math.min(minY, bot.y - bot.r); maxY = Math.max(maxY, bot.y + bot.r);
    minZ = Math.min(minZ, bot.z - bot.r); maxZ = Math.max(maxZ, bot.z + bot.r);
  }
  const maxSpan = Math.max(maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1);
  // Multiply by 2 rather than bit-shifting so spans > 2^31 never overflow 32-bit ints.
  let size = 1;
  while (size < maxSpan) size *= 2;
  return Object.freeze({ minX, minY, minZ, size });
}

/** Splits an even-sized cube (`size >= 2`) into 8 disjoint frozen octant cubes. */
export function subdivideBox(box: Box3D): readonly Box3D[] {
  if (box.size < 2 || box.size % 2 !== 0) {
    throw new RangeError(`Box size must be an even integer >= 2, got ${box.size}`);
  }
  const half = box.size / 2;
  const octants: Box3D[] = [];
  for (let dx = 0; dx <= half; dx += half) {
    for (let dy = 0; dy <= half; dy += half) {
      for (let dz = 0; dz <= half; dz += half) {
        octants.push(Object.freeze({ minX: box.minX + dx, minY: box.minY + dy, minZ: box.minZ + dz, size: half }));
      }
    }
  }
  return Object.freeze(octants);
}
