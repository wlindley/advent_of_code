import type { VisualizerProps } from '../../../../shared/viz';
import { GardenVisualizer } from '../../shared/viz/GardenVisualizer';
import { solver } from '../domain';

/** Interactive space-time plant growth visualizer for AoC 2018 Day 12 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <GardenVisualizer rawInput={rawInput} solver={solver} />;
}
