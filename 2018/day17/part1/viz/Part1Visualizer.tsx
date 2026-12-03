import type { VisualizerProps } from '../../../../shared/viz';
import { ReservoirVisualizer } from '../../shared/viz/ReservoirVisualizer';
import { solver } from '../domain';

/** Interactive reservoir cross-section visualizer for AoC 2018 Day 17 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ReservoirVisualizer rawInput={rawInput} solver={solver} />;
}
