import type { VisualizerProps } from '../../../../shared/viz';
import { GridClusterVisualizer } from '../../shared/viz/GridClusterVisualizer';
import { solver } from '../domain';

/** Interactive viable-pair scan visualizer for AoC 2016 Day 22 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <GridClusterVisualizer rawInput={rawInput} solver={solver} />;
}
