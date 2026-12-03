import { FinaleCanopyVisualizer, type VisualizerProps } from '../../../../shared/viz';
import { TOTAL_2021_STARS } from '../domain';

/** Interactive 50-star canopy visualizer for the 2021 Day 25 Part 2 finale. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <FinaleCanopyVisualizer
      rawInput={rawInput}
      year={2021}
      totalStars={TOTAL_2021_STARS}
      badgeText="Advent of Code 2021 Complete (50/50 First-Try)"
    />
  );
}
