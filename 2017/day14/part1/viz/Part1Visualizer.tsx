import type { VisualizerProps } from '../../../../shared/viz';
import { DiskVisualizer } from '../../shared/viz/DiskVisualizer';
import { solver } from '../domain';

/** Interactive disk occupancy visualizer for AoC 2017 Day 14 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DiskVisualizer rawInput={rawInput} solver={solver} />;
}
