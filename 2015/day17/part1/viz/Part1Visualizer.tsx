import type { VisualizerProps } from '../../../../shared/viz';
import { ALL_COMBINATIONS_POLICY, TARGET_EGGNOG_LITERS } from '../../shared';
import { EggnogVisualizer } from '../../shared/viz/EggnogVisualizer';

/** Interactive 2D subset-sum DP visualizer for AoC 2015 Day 17 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <EggnogVisualizer
      rawInput={rawInput}
      policy={ALL_COMBINATIONS_POLICY}
      targetLiters={TARGET_EGGNOG_LITERS}
    />
  );
}
