import type { VisualizerProps } from '../../../../shared/viz';
import { DEFAULT_STEPS, STUCK_CORNERS_POLICY } from '../../shared';
import { YardLifeVisualizer } from '../../shared/viz/YardLifeVisualizer';

/** Interactive stuck-corners Game of Life visualizer for AoC 2015 Day 18 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <YardLifeVisualizer
      rawInput={rawInput}
      policy={STUCK_CORNERS_POLICY}
      generations={DEFAULT_STEPS}
    />
  );
}
