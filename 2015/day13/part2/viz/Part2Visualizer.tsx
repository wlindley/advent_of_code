import type { VisualizerProps } from '../../../../shared/viz';
import { INCLUDE_HOST_POLICY } from '../../shared';
import { DinnerTableVisualizer } from '../../shared/viz/DinnerTableVisualizer';

/** Interactive circular seating visualizer for AoC 2015 Day 13 Part 2 (including neutral host). */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DinnerTableVisualizer rawInput={rawInput} policy={INCLUDE_HOST_POLICY} />;
}
