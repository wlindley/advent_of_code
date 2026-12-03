import type { FacilityMap, FacilityMode } from './types';

/** Polymorphic distance-query policy shared across Part 1 and Part 2. */
export interface FacilityPolicy {
  readonly mode: FacilityMode;
  readonly threshold: number;
  readonly label: string;
  solve(map: FacilityMap): number;
}

/** Part 1 policy: find the shortest-path door count to the furthest room. */
export const FURTHEST_ROOM_POLICY: FacilityPolicy = Object.freeze<FacilityPolicy>({
  mode: 'furthest-room',
  threshold: 0,
  label: 'Furthest Room (Max Doors)',
  solve: (map) => map.maxDistance,
});

/** Part 2 policy: count rooms whose shortest path requires at least 1000 doors. */
export const DISTANT_ROOMS_1000_POLICY: FacilityPolicy = Object.freeze<FacilityPolicy>({
  mode: 'distant-rooms',
  threshold: 1000,
  label: 'Rooms >= 1000 Doors',
  solve: (map) => map.countRoomsAtLeast(1000),
});
