export const FLOOR_COUNT = 4;
export const MAX_PAIRS = 7;
export const DEFAULT_MAX_TRACE_STEPS = 500;

export type ItemKind = 'generator' | 'microchip';

export interface FacilityItemRef {
  readonly element: string;
  readonly kind: ItemKind;
  readonly shortLabel: string;
}

export interface ElementPairSpec {
  readonly element: string;
  readonly shortCode: string;
  readonly generatorFloor: number;
  readonly microchipFloor: number;
}

export interface FacilitySpec {
  readonly initialElevator: number;
  readonly pairs: readonly ElementPairSpec[];
}

export interface ExtraElementSpec {
  readonly element: string;
  readonly generatorFloor: number;
  readonly microchipFloor: number;
}

export interface FacilitySetupPolicy {
  readonly id: string;
  readonly label: string;
  apply(parsed: FacilitySpec): FacilitySpec;
}

export interface ElevatorMove {
  readonly step: number;
  readonly fromFloor: number;
  readonly toFloor: number;
  readonly carried: readonly FacilityItemRef[];
}

export interface FacilityTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly elevator: number;
  readonly floors: readonly (readonly FacilityItemRef[])[];
  readonly move: ElevatorMove | null;
  readonly visitedCanonicalStates: number;
  readonly floor4ItemCount: number;
  readonly totalItems: number;
}

export interface FacilitySolution {
  readonly minSteps: number;
  readonly visitedCanonicalStates: number;
  readonly moves: readonly ElevatorMove[];
  readonly initialFloors: readonly (readonly FacilityItemRef[])[];
  readonly finalFloors: readonly (readonly FacilityItemRef[])[];
}
