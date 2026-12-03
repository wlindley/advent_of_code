import type { VisualizerProps } from '../../../../shared/viz';
import { OneTimePadVisualizer } from '../../shared/viz/OneTimePadVisualizer';
import { solver } from '../domain';

/** Interactive key-stretched one-time pad visualizer for AoC 2016 Day 14 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <OneTimePadVisualizer rawInput={rawInput} solver={solver} />;
}
