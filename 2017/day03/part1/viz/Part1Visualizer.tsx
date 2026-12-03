import type { VisualizerProps } from '../../../../shared/viz';
import { SpiralVisualizer } from '../../shared/viz/SpiralVisualizer';
import { solver } from '../domain';

/** Interactive spiral memory visualizer for AoC 2017 Day 3 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <SpiralVisualizer rawInput={rawInput} solver={solver} />;
}
