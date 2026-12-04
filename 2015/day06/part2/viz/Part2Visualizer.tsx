import type { VisualizerProps } from '../../../../shared/viz';
import { LightGridVisualizer } from '../../shared/viz/LightGridVisualizer';
import { solver } from '../domain';

/** Interactive 1000x1000 brightness light-grid visualizer for AoC 2015 Day 6 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <LightGridVisualizer rawInput={rawInput} solver={solver} />;
}
