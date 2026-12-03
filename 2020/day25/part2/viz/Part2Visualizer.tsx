import { FinaleCanopyVisualizer, type VisualizerProps } from '../../../../shared/viz';
import { TOTAL_2020_STARS } from '../domain';

/** Interactive 50-star canopy visualizer for the 2020 Day 25 Part 2 finale. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <FinaleCanopyVisualizer
      rawInput={rawInput}
      year={2020}
      totalStars={TOTAL_2020_STARS}
      badgeText="Advent of Code 2020 Complete (50/50 First-Try)"
    />
  );
}
