import type { VisualizerProps } from '../../../../shared/viz';
import { FractalVisualizer } from '../../shared/viz/FractalVisualizer';
import { solver } from '../domain';

/** Interactive fractal-art visualizer for AoC 2017 Day 21 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <FractalVisualizer rawInput={rawInput} solver={solver} />;
}
