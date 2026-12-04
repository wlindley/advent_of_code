import type { LightAction, LightControlPolicy } from './types';

type RowMutator = (grid: Uint16Array, start: number, end: number) => void;

const BINARY_MUTATORS: Readonly<Record<LightAction, RowMutator>> = {
  on: (grid, start, end) => grid.fill(1, start, end + 1),
  off: (grid, start, end) => grid.fill(0, start, end + 1),
  toggle: (grid, start, end) => {
    for (let i = start; i <= end; i += 1) grid[i] = grid[i]! ^ 1;
  },
};

const BRIGHTNESS_MUTATORS: Readonly<Record<LightAction, RowMutator>> = {
  on: (grid, start, end) => {
    for (let i = start; i <= end; i += 1) grid[i] = grid[i]! + 1;
  },
  off: (grid, start, end) => {
    for (let i = start; i <= end; i += 1) {
      const value = grid[i]!;
      if (value > 0) grid[i] = value - 1;
    }
  },
  toggle: (grid, start, end) => {
    for (let i = start; i <= end; i += 1) grid[i] = grid[i]! + 2;
  },
};

const binaryPolicy: LightControlPolicy = {
  id: 'binary',
  label: 'Binary On/Off',
  metricLabel: 'Lights Lit',
  applyRow(grid, rowOffset, x1, x2, action) {
    BINARY_MUTATORS[action](grid, rowOffset + x1, rowOffset + x2);
  },
};

const brightnessPolicy: LightControlPolicy = {
  id: 'brightness',
  label: 'Total Brightness',
  metricLabel: 'Total Brightness',
  applyRow(grid, rowOffset, x1, x2, action) {
    BRIGHTNESS_MUTATORS[action](grid, rowOffset + x1, rowOffset + x2);
  },
};

/** Part 1 binary light policy (on=1, off=0, toggle=flip). */
export const BINARY_LIGHT_POLICY: LightControlPolicy = Object.freeze(binaryPolicy);

/** Part 2 brightness light policy (on=+1, off=max(0, -1), toggle=+2). */
export const BRIGHTNESS_LIGHT_POLICY: LightControlPolicy = Object.freeze(brightnessPolicy);
