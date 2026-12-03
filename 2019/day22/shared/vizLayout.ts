import { AffineMap, modPositive } from './affine';
import type { ShufflePolicy } from './policy';
import type { ShuffleTraceFrame } from './solver';

export interface RingPoint {
  readonly x: number;
  readonly y: number;
}

export interface RingTick {
  readonly position: bigint;
  readonly point: RingPoint;
  readonly labelPoint: RingPoint;
}

export interface DeckWindowSlot {
  readonly position: bigint;
  readonly cardId: bigint;
  readonly isTargetSlot: boolean;
  readonly isTrackedCard: boolean;
}

export interface RingLayout {
  readonly cx: number;
  readonly cy: number;
  readonly radius: number;
  readonly cardId: bigint;
  readonly slotPosition: bigint;
  readonly metricValue: bigint;
  readonly cardPoint: RingPoint;
  readonly slotPoint: RingPoint;
  readonly ticks: readonly RingTick[];
  readonly window: readonly DeckWindowSlot[];
}

const ANGLE_SCALE = 1_000_000n;
const ANGLE_DIVISOR = 1_000_000;

/** Maps a BigInt deck index into `[ -PI/2, 3*PI/2 )` with BigInt precision scaling. */
export function deckPositionToAngle(position: bigint, deckSize: bigint): number {
  if (deckSize < 2n) {
    throw new RangeError(`Deck size must be at least 2, got ${deckSize}`);
  }
  if (position < 0n || position >= deckSize) {
    throw new RangeError(`Position ${position} must be in [0, ${deckSize - 1n}]`);
  }
  const scaled = Number((position * ANGLE_SCALE) / deckSize) / ANGLE_DIVISOR;
  return -Math.PI / 2 + scaled * 2 * Math.PI;
}

function angleToRingPoint(angle: number, cx: number, cy: number, radius: number): RingPoint {
  return Object.freeze({
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  });
}

function makeWindowSlot(position: bigint, cardId: bigint, center: bigint, trackedCard: bigint): DeckWindowSlot {
  return Object.freeze({
    position,
    cardId,
    isTargetSlot: position === center,
    isTrackedCard: cardId === trackedCard,
  });
}

/** Builds a contiguous local neighborhood of deck slots around the policy's focus slot. */
export function buildLocalDeckWindow(
  map: AffineMap,
  policy: ShufflePolicy,
  radius: number,
): readonly DeckWindowSlot[] {
  if (!Number.isInteger(radius) || radius < 0) {
    throw new RangeError(`Window radius must be a non-negative integer, got ${radius}`);
  }
  const deckSize = policy.deckSize;
  const center = policy.windowCenterPosition(map);
  const trackedCard = policy.trackedCardId(map);
  const invMap = map.invert();
  const slots: DeckWindowSlot[] = [];

  if (deckSize <= BigInt(radius * 2 + 1)) {
    for (let pos = 0n; pos < deckSize; pos += 1n) {
      slots.push(makeWindowSlot(pos, invMap.apply(pos), center, trackedCard));
    }
  } else {
    for (let offset = -radius; offset <= radius; offset += 1) {
      const pos = modPositive(center + BigInt(offset), deckSize);
      slots.push(makeWindowSlot(pos, invMap.apply(pos), center, trackedCard));
    }
  }

  return Object.freeze(slots);
}

/** Computes pure SVG ring geometry and local deck window for a trace frame. */
export function buildRingLayout(frame: ShuffleTraceFrame, policy: ShufflePolicy): RingLayout {
  const cx = 180;
  const cy = 150;
  const radius = 100;
  const cardId = policy.trackedCardId(frame.map);
  const slotPosition = policy.windowCenterPosition(frame.map);
  const metricValue = policy.evaluate(frame.map);
  const cardPoint = angleToRingPoint(deckPositionToAngle(cardId, policy.deckSize), cx, cy, radius);
  const slotPoint = angleToRingPoint(deckPositionToAngle(slotPosition, policy.deckSize), cx, cy, radius);
  const tickPositions = [0n, policy.deckSize / 4n, policy.deckSize / 2n, (policy.deckSize * 3n) / 4n];
  const ticks = Object.freeze(
    tickPositions.map((position) => {
      const angle = deckPositionToAngle(position, policy.deckSize);
      return Object.freeze({
        position,
        point: angleToRingPoint(angle, cx, cy, radius),
        labelPoint: angleToRingPoint(angle, cx, cy, radius + 18),
      });
    }),
  );

  return Object.freeze({
    cx,
    cy,
    radius,
    cardId,
    slotPosition,
    metricValue,
    cardPoint,
    slotPoint,
    ticks,
    window: buildLocalDeckWindow(frame.map, policy, 4),
  });
}
