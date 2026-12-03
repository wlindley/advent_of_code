import type { VisualizerProps } from '../../../../shared/viz';
import { OneTimePadVisualizer } from '../../shared/viz/OneTimePadVisualizer';
import { solver } from '../domain';

/** Interactive one-time pad visualizer for AoC 2016 Day 14 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <OneTimePadVisualizer rawInput={rawInput} solver={solver} />;
}
