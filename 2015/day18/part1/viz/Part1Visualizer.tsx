import type { VisualizerProps } from '../../../../shared/viz';
import { DEFAULT_STEPS, STANDARD_CORNER_POLICY } from '../../shared';
import { YardLifeVisualizer } from '../../shared/viz/YardLifeVisualizer';

/** Interactive Game of Life yard-lights visualizer for AoC 2015 Day 18 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <YardLifeVisualizer
      rawInput={rawInput}
      policy={STANDARD_CORNER_POLICY}
      generations={DEFAULT_STEPS}
    />
  );
}
