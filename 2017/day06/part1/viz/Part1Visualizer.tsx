import type { VisualizerProps } from '../../../../shared/viz';
import { ReallocationVisualizer } from '../../shared/viz/ReallocationVisualizer';
import { solver } from '../domain';

/** Interactive memory reallocation visualizer for AoC 2017 Day 6 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ReallocationVisualizer rawInput={rawInput} solver={solver} />;
}
