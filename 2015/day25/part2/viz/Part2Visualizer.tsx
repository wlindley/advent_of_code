import { FinaleCanopyVisualizer, type VisualizerProps } from '../../../../shared/viz';
import { TOTAL_2015_STARS } from '../domain';

/** Interactive 50-star canopy visualizer for the 2015 Day 25 Part 2 finale. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <FinaleCanopyVisualizer
      rawInput={rawInput}
      year={2015}
      totalStars={TOTAL_2015_STARS}
      badgeText="Advent of Code 2015 Complete (50/50 First-Try)"
    />
  );
}
