import { sampleTraceIndices } from '../../../shared/core';
import { findShortestCanonicalPath, packCanonicalFromConcrete } from './canonicalBfs';
import {
  FLOOR_COUNT,
  type ElevatorMove,
  type FacilityItemRef,
  type FacilitySolution,
  type FacilitySpec,
  type FacilityTraceFrame,
} from './types';

function createItemRefs(spec: FacilitySpec): readonly FacilityItemRef[] {
  const refs: FacilityItemRef[] = [];
  for (const pair of spec.pairs) {
    refs.push(Object.freeze({ element: pair.element, kind: 'generator', shortLabel: `${pair.shortCode}G` }));
    refs.push(Object.freeze({ element: pair.element, kind: 'microchip', shortLabel: `${pair.shortCode}M` }));
  }
  return Object.freeze(refs);
}

function snapshotFloors(
  itemFloors: readonly number[],
  itemRefs: readonly FacilityItemRef[],
): readonly (readonly FacilityItemRef[])[] {
  const buckets: FacilityItemRef[][] = Array.from({ length: FLOOR_COUNT }, () => []);
  for (let i = 0; i < itemFloors.length; i += 1) {
    buckets[itemFloors[i]!]!.push(itemRefs[i]!);
  }
  return Object.freeze(buckets.map((bucket) => Object.freeze(bucket)));
}

function applyMovesToFloors(
  itemFloors: number[],
  indexByLabel: ReadonlyMap<string, number>,
  move: ElevatorMove,
): void {
  for (const item of move.carried) {
    itemFloors[indexByLabel.get(item.shortLabel)!] = move.toFloor;
  }
}

function pickConcreteSubset(
  itemFloors: number[],
  onFloor: readonly number[],
  elevator: number,
  nextElevator: number,
  targetKey: number,
  scratch: Uint8Array,
): readonly [number, number] {
  let chosenA = -1;
  let chosenB = -1;
  for (let i = 0; i < onFloor.length && chosenA === -1; i += 1) {
    const a = onFloor[i]!;
    itemFloors[a] = nextElevator;
    if (packCanonicalFromConcrete(nextElevator, itemFloors, scratch) === targetKey) {
      chosenA = a;
    } else {
      for (let j = i + 1; j < onFloor.length; j += 1) {
        const b = onFloor[j]!;
        itemFloors[b] = nextElevator;
        if (packCanonicalFromConcrete(nextElevator, itemFloors, scratch) === targetKey) {
          chosenA = a;
          chosenB = b;
          itemFloors[b] = elevator;
          break;
        }
        itemFloors[b] = elevator;
      }
    }
    itemFloors[a] = elevator;
  }
  return [chosenA, chosenB];
}

/** Lifts a canonical-pair BFS path back onto concrete labeled element moves. */
export function liftCanonicalPath(spec: FacilitySpec, canonicalPath: readonly number[]): readonly ElevatorMove[] {
  const itemRefs = createItemRefs(spec);
  const itemFloors = spec.pairs.flatMap((pair) => [pair.generatorFloor, pair.microchipFloor]);
  const scratch = new Uint8Array(spec.pairs.length);
  const moves: ElevatorMove[] = [];
  let elevator = spec.initialElevator;

  for (let t = 0; t < canonicalPath.length - 1; t += 1) {
    const targetKey = canonicalPath[t + 1]!;
    const nextElevator = targetKey & 3;
    const onFloor: number[] = [];
    for (let i = 0; i < itemFloors.length; i += 1) {
      if (itemFloors[i] === elevator) onFloor.push(i);
    }
    const [chosenA, chosenB] = pickConcreteSubset(itemFloors, onFloor, elevator, nextElevator, targetKey, scratch);
    itemFloors[chosenA] = nextElevator;
    const carried: FacilityItemRef[] = [itemRefs[chosenA]!];
    if (chosenB >= 0) {
      itemFloors[chosenB] = nextElevator;
      carried.push(itemRefs[chosenB]!);
    }
    moves.push(Object.freeze({ step: t + 1, fromFloor: elevator, toFloor: nextElevator, carried: Object.freeze(carried) }));
    elevator = nextElevator;
  }
  return Object.freeze(moves);
}

/** Solves a FacilitySpec via canonical BFS and concrete bisimulation lifting. */
export function solveFacility(spec: FacilitySpec): FacilitySolution {
  const { canonicalPath, visitedCount } = findShortestCanonicalPath(spec);
  const moves = liftCanonicalPath(spec, canonicalPath);
  const itemRefs = createItemRefs(spec);
  const itemFloors = spec.pairs.flatMap((pair) => [pair.generatorFloor, pair.microchipFloor]);
  const initialFloors = snapshotFloors(itemFloors, itemRefs);
  const indexByLabel = new Map(itemRefs.map((ref, idx) => [ref.shortLabel, idx]));
  for (const move of moves) applyMovesToFloors(itemFloors, indexByLabel, move);
  return Object.freeze({
    minSteps: moves.length,
    visitedCanonicalStates: visitedCount,
    moves,
    initialFloors,
    finalFloors: snapshotFloors(itemFloors, itemRefs),
  });
}

function makeFrame(
  step: number,
  solution: FacilitySolution,
  elevator: number,
  floors: readonly (readonly FacilityItemRef[])[],
  move: ElevatorMove | null,
  totalItems: number,
): FacilityTraceFrame {
  return Object.freeze({
    step,
    totalSteps: solution.minSteps,
    elevator,
    floors,
    move,
    visitedCanonicalStates: solution.visitedCanonicalStates,
    floor4ItemCount: floors[FLOOR_COUNT - 1]!.length,
    totalItems,
  });
}

/** Replays a FacilitySolution into sampled immutable FacilityTraceFrames. */
export function buildFacilityTrace(
  spec: FacilitySpec,
  solution: FacilitySolution,
  maxSteps: number,
): readonly FacilityTraceFrame[] {
  const itemRefs = createItemRefs(spec);
  const itemFloors = spec.pairs.flatMap((pair) => [pair.generatorFloor, pair.microchipFloor]);
  const indexByLabel = new Map(itemRefs.map((ref, idx) => [ref.shortLabel, idx]));
  const allFrames: FacilityTraceFrame[] = [
    makeFrame(0, solution, spec.initialElevator, solution.initialFloors, null, itemRefs.length),
  ];
  for (const move of solution.moves) {
    applyMovesToFloors(itemFloors, indexByLabel, move);
    allFrames.push(makeFrame(move.step, solution, move.toFloor, snapshotFloors(itemFloors, itemRefs), move, itemRefs.length));
  }
  const indices = sampleTraceIndices(allFrames.length, maxSteps);
  return Object.freeze(indices.map((idx) => allFrames[idx]!));
}
