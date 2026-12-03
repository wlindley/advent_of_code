import { FLOOR_COUNT, type FacilitySpec } from './types';

export interface CanonicalPathResult {
  readonly canonicalPath: readonly number[];
  readonly visitedCount: number;
}

/** Checks whether all microchips are either paired with their generator or on a generator-free floor. */
export function isPairCodesSafe(codes: Uint8Array, pairCount: number): boolean {
  let genMask = 0;
  let exposedMask = 0;
  for (let i = 0; i < pairCount; i += 1) {
    const code = codes[i]!;
    const g = code >> 2;
    const m = code & 3;
    genMask |= 1 << g;
    if (g !== m) exposedMask |= 1 << m;
  }
  return (genMask & exposedMask) === 0;
}

/** Sorts 4-bit pair nibbles ascending into a 30-bit canonical key with the elevator in bits 0..1. */
export function packCanonicalKey(
  elevator: number,
  codes: Uint8Array,
  pairCount: number,
  scratch: Uint8Array,
): number {
  for (let i = 0; i < pairCount; i += 1) {
    scratch[i] = codes[i]!;
  }
  for (let i = 1; i < pairCount; i += 1) {
    const val = scratch[i]!;
    let j = i - 1;
    while (j >= 0 && scratch[j]! > val) {
      scratch[j + 1] = scratch[j]!;
      j -= 1;
    }
    scratch[j + 1] = val;
  }
  let key = elevator;
  for (let i = 0; i < pairCount; i += 1) {
    key |= scratch[i]! << (2 + i * 4);
  }
  return key;
}

/** Packs a flat concrete floor array (2*i = gen, 2*i+1 = chip) into its 30-bit canonical key. */
export function packCanonicalFromConcrete(
  elevator: number,
  itemFloors: readonly number[],
  scratch: Uint8Array,
): number {
  const pairCount = itemFloors.length >> 1;
  for (let i = 0; i < pairCount; i += 1) {
    scratch[i] = (itemFloors[i * 2]! << 2) | itemFloors[i * 2 + 1]!;
  }
  return packCanonicalKey(elevator, scratch, pairCount, scratch);
}

function moveItemInCodes(codes: Uint8Array, itemId: number, nextFloor: number): void {
  const pairIdx = itemId >> 1;
  const code = codes[pairIdx]!;
  codes[pairIdx] = (itemId & 1) === 0 ? (nextFloor << 2) | (code & 3) : (code & 12) | nextFloor;
}

function tryTransition(
  baseCodes: Uint8Array,
  workCodes: Uint8Array,
  scratch: Uint8Array,
  pairCount: number,
  nextFloor: number,
  itemA: number,
  itemB: number,
): number {
  workCodes.set(baseCodes);
  moveItemInCodes(workCodes, itemA, nextFloor);
  if (itemB >= 0) moveItemInCodes(workCodes, itemB, nextFloor);
  if (!isPairCodesSafe(workCodes, pairCount)) return -1;
  return packCanonicalKey(nextFloor, workCodes, pairCount, scratch);
}

function enqueueNext(
  nextKey: number,
  currIdx: number,
  goalKey: number,
  visited: Set<number>,
  queueKeys: number[],
  parentIdx: number[],
): boolean {
  if (nextKey < 0 || visited.has(nextKey)) return false;
  visited.add(nextKey);
  queueKeys.push(nextKey);
  parentIdx.push(currIdx);
  return nextKey === goalKey;
}

function expandState(
  currIdx: number,
  currKey: number,
  pairCount: number,
  goalKey: number,
  visited: Set<number>,
  queueKeys: number[],
  parentIdx: number[],
  baseCodes: Uint8Array,
  workCodes: Uint8Array,
  scratch: Uint8Array,
): boolean {
  const elevator = currKey & 3;
  const floorItems: number[] = [];
  for (let i = 0; i < pairCount; i += 1) {
    const code = (currKey >>> (2 + i * 4)) & 15;
    baseCodes[i] = code;
    if (code >> 2 === elevator) floorItems.push(i * 2);
    if ((code & 3) === elevator) floorItems.push(i * 2 + 1);
  }
  for (const nextFloor of [elevator + 1, elevator - 1]) {
    if (nextFloor < 0 || nextFloor >= FLOOR_COUNT) continue;
    for (let a = 0; a < floorItems.length; a += 1) {
      const k1 = tryTransition(baseCodes, workCodes, scratch, pairCount, nextFloor, floorItems[a]!, -1);
      if (enqueueNext(k1, currIdx, goalKey, visited, queueKeys, parentIdx)) return true;
      for (let b = a + 1; b < floorItems.length; b += 1) {
        const k2 = tryTransition(baseCodes, workCodes, scratch, pairCount, nextFloor, floorItems[a]!, floorItems[b]!);
        if (enqueueNext(k2, currIdx, goalKey, visited, queueKeys, parentIdx)) return true;
      }
    }
  }
  return false;
}

function backtrackPath(queueKeys: readonly number[], parentIdx: readonly number[], goalIdx: number): readonly number[] {
  const path: number[] = [];
  for (let idx = goalIdx; idx >= 0; idx = parentIdx[idx]!) {
    path.push(queueKeys[idx]!);
  }
  path.reverse();
  return Object.freeze(path);
}

/** Finds a minimum-step safe canonical elevator path to floor 4 using unpruned exact BFS. */
export function findShortestCanonicalPath(spec: FacilitySpec): CanonicalPathResult {
  const pairCount = spec.pairs.length;
  const baseCodes = new Uint8Array(pairCount);
  const workCodes = new Uint8Array(pairCount);
  const scratch = new Uint8Array(pairCount);
  for (let i = 0; i < pairCount; i += 1) {
    const pair = spec.pairs[i]!;
    baseCodes[i] = (pair.generatorFloor << 2) | pair.microchipFloor;
  }
  if (!isPairCodesSafe(baseCodes, pairCount)) {
    throw new Error('Initial facility state is unsafe');
  }
  const startKey = packCanonicalKey(spec.initialElevator, baseCodes, pairCount, scratch);
  const goalKey = (1 << (2 + 4 * pairCount)) - 1;
  if (startKey === goalKey) {
    return Object.freeze({ canonicalPath: Object.freeze([startKey]), visitedCount: 1 });
  }
  const queueKeys = [startKey];
  const parentIdx = [-1];
  const visited = new Set<number>([startKey]);
  for (let head = 0; head < queueKeys.length; head += 1) {
    const reached = expandState(
      head, queueKeys[head]!, pairCount, goalKey, visited, queueKeys, parentIdx, baseCodes, workCodes, scratch,
    );
    if (reached) {
      return Object.freeze({
        canonicalPath: backtrackPath(queueKeys, parentIdx, queueKeys.length - 1),
        visitedCount: visited.size,
      });
    }
  }
  throw new Error('No safe elevator sequence reaches floor 4');
}
