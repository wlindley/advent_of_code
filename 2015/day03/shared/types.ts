export const DEFAULT_MAX_TRACE_STEPS = 240;

export type MoveChar = '^' | 'v' | '<' | '>';

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface DeliveryInput {
  readonly moves: string;
}

export interface HouseCell {
  readonly x: number;
  readonly y: number;
  readonly presents: number;
  /** Bitmask of couriers that visited this house (bit 0 = Santa, bit 1 = Robo-Santa). */
  readonly visitedByMask: number;
}

export interface DeliveryBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

export interface DeliveryFrame {
  readonly stepIndex: number;
  readonly moveIndex: number;
  readonly totalMoves: number;
  readonly activeCourier: number | null;
  readonly lastMove: MoveChar | null;
  readonly courierPositions: readonly Point2D[];
  readonly uniqueHouseCount: number;
  readonly totalPresents: number;
  readonly houses: readonly HouseCell[];
  readonly bounds: DeliveryBounds;
}
