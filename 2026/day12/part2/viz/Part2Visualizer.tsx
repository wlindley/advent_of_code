import { FinaleCanopyVisualizer, type VisualizerProps } from '../../../../shared/viz';
import { TOTAL_2026_STARS } from '../domain';

/** Interactive 24-star canopy visualizer for the 2026 Day 12 Part 2 finale. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <FinaleCanopyVisualizer
      rawInput={rawInput}
      year={2026}
      totalStars={TOTAL_2026_STARS}
      badgeText="Advent of Code 2026 Complete (24/24 First-Try)"
    />
  );
}
