import type { VisualizerProps } from '../../../../shared/viz';
import { ANY_CALORIES_POLICY, TOTAL_TEASPOONS } from '../../shared';
import { CookieRecipeVisualizer } from '../../shared/viz/CookieRecipeVisualizer';

/** Interactive cookie recipe optimizer visualizer for AoC 2015 Day 15 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <CookieRecipeVisualizer
      rawInput={rawInput}
      policy={ANY_CALORIES_POLICY}
      totalTeaspoons={TOTAL_TEASPOONS}
    />
  );
}
