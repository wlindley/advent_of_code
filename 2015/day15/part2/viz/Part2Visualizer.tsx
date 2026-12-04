import type { VisualizerProps } from '../../../../shared/viz';
import { EXACT_500_CALORIES_POLICY, TOTAL_TEASPOONS } from '../../shared';
import { CookieRecipeVisualizer } from '../../shared/viz/CookieRecipeVisualizer';

/** Interactive 500-calorie cookie recipe optimizer visualizer for AoC 2015 Day 15 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <CookieRecipeVisualizer
      rawInput={rawInput}
      policy={EXACT_500_CALORIES_POLICY}
      totalTeaspoons={TOTAL_TEASPOONS}
    />
  );
}
