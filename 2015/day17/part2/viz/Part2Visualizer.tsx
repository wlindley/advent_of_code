import type { VisualizerProps } from '../../../../shared/viz';
import { MIN_CONTAINERS_POLICY, TARGET_EGGNOG_LITERS } from '../../shared';
import { EggnogVisualizer } from '../../shared/viz/EggnogVisualizer';

/** Interactive minimum-container eggnog DP visualizer for AoC 2015 Day 17 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <EggnogVisualizer
      rawInput={rawInput}
      policy={MIN_CONTAINERS_POLICY}
      targetLiters={TARGET_EGGNOG_LITERS}
    />
  );
}
