import { findBestSquareAnySize, findBestSquareForSize } from './fuelGrid';
import type { ChargeMode, FuelGrid, FuelSquare } from './types';

export interface ChargePolicy {
  readonly mode: ChargeMode;
  readonly label: string;
  solve(grid: FuelGrid): FuelSquare;
  formatAnswer(square: FuelSquare): string;
}

export const FIXED_3X3_POLICY: ChargePolicy = Object.freeze({
  mode: 'fixed-3x3',
  label: 'Fixed 3×3 Peak',
  solve(grid: FuelGrid): FuelSquare {
    return findBestSquareForSize(grid, 3);
  },
  formatAnswer(square: FuelSquare): string {
    return `${square.x},${square.y}`;
  },
});

export const ANY_SIZE_POLICY: ChargePolicy = Object.freeze({
  mode: 'any-size',
  label: 'Any-Size Peak',
  solve(grid: FuelGrid): FuelSquare {
    return findBestSquareAnySize(grid);
  },
  formatAnswer(square: FuelSquare): string {
    return `${square.x},${square.y},${square.size}`;
  },
});
