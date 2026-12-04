import { FinaleCanopyVisualizer, type VisualizerProps } from '../../../../shared/viz';
import { TOTAL_2016_STARS } from '../domain';

/** Interactive 50-star canopy visualizer for the 2016 Day 25 Part 2 finale. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <FinaleCanopyVisualizer
      rawInput={rawInput}
      year={2016}
      totalStars={TOTAL_2016_STARS}
      badgeText="Advent of Code 2016 Complete (50/50 First-Try)"
    />
  );
}
