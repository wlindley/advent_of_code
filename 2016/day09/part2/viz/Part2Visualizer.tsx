import type { VisualizerProps } from '../../../../shared/viz';
import { DecompressionVisualizer } from '../../shared/viz/DecompressionVisualizer';
import { solver } from '../domain';

/** Interactive recursive (v2) decompression visualizer for AoC 2016 Day 9 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DecompressionVisualizer rawInput={rawInput} solver={solver} />;
}
