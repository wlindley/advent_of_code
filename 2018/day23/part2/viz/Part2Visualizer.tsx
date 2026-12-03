import type { VisualizerProps } from '../../../../shared/viz';
import { TeleportationVisualizer } from '../../shared/viz/TeleportationVisualizer';
import { solver } from '../domain';

/** Interactive octree branch-and-bound visualizer for AoC 2018 Day 23 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <TeleportationVisualizer rawInput={rawInput} solver={solver} />;
}
