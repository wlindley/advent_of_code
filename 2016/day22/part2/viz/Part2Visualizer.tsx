import type { VisualizerProps } from '../../../../shared/viz';
import { GridClusterVisualizer } from '../../shared/viz/GridClusterVisualizer';
import { solver } from '../domain';

/** Interactive goal-transfer sliding-puzzle visualizer for AoC 2016 Day 22 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <GridClusterVisualizer rawInput={rawInput} solver={solver} />;
}
