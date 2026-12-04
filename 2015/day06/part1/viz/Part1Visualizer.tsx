import type { VisualizerProps } from '../../../../shared/viz';
import { LightGridVisualizer } from '../../shared/viz/LightGridVisualizer';
import { solver } from '../domain';

/** Interactive 1000x1000 binary light-grid visualizer for AoC 2015 Day 6 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <LightGridVisualizer rawInput={rawInput} solver={solver} />;
}
