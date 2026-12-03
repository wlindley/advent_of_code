import {
  DECODED_CODE_POLICY,
  DEFAULT_DISPLAY_HEIGHT,
  DEFAULT_DISPLAY_WIDTH,
  TwoFactorDisplaySolver,
} from '../../shared';

/** AoC 2016 Day 8 Part 2 solver decoding 5x6 bitmap letters on a 50x6 tiny LCD screen. */
export const solver = new TwoFactorDisplaySolver(
  DECODED_CODE_POLICY,
  DEFAULT_DISPLAY_WIDTH,
  DEFAULT_DISPLAY_HEIGHT,
);
