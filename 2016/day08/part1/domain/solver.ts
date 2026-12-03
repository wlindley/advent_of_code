import {
  DEFAULT_DISPLAY_HEIGHT,
  DEFAULT_DISPLAY_WIDTH,
  LIT_PIXEL_COUNT_POLICY,
  TwoFactorDisplaySolver,
} from '../../shared';

/** AoC 2016 Day 8 Part 1 solver counting lit pixels on a 50x6 tiny LCD screen. */
export const solver = new TwoFactorDisplaySolver(
  LIT_PIXEL_COUNT_POLICY,
  DEFAULT_DISPLAY_WIDTH,
  DEFAULT_DISPLAY_HEIGHT,
);
