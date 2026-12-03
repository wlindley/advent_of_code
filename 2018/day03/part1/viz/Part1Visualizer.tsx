import type { VisualizerProps } from '../../../../shared/viz';
import { FabricVisualizer } from '../../shared/viz/FabricVisualizer';
import { solver } from '../domain';

/** Interactive fabric overlap quilt visualizer for AoC 2018 Day 3 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <FabricVisualizer rawInput={rawInput} solver={solver} />;
}
