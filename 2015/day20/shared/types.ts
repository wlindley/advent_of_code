export const DEFAULT_MAX_TRACE_STEPS = 120;

export interface DeliveryPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly presentsPerElf: number;
  readonly maxHousesPerElf: number | null;
}

export interface HouseRecordStep {
  readonly stepIndex: number;
  readonly recordIndex: number;
  readonly totalRecords: number;
  readonly houseNumber: number;
  readonly presents: number;
  readonly targetPresents: number;
  readonly activeDivisorCount: number;
  readonly reachedTarget: boolean;
}

export interface HouseSearchResult {
  readonly winningHouse: number;
  readonly winningPresents: number;
  readonly sieveLimit: number;
  readonly records: readonly HouseRecordStep[];
}
