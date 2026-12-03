import type { VisualizerProps } from '../../../../shared/viz';
import { TriangleVisualizer } from '../../shared/viz/TriangleVisualizer';
import { solver } from '../domain';

/** Interactive triangle-inequality visualizer for AoC 2016 Day 3 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <TriangleVisualizer rawInput={rawInput} solver={solver} />;
}
