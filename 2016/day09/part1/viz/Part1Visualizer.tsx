import type { VisualizerProps } from '../../../../shared/viz';
import { DecompressionVisualizer } from '../../shared/viz/DecompressionVisualizer';
import { solver } from '../domain';

/** Interactive flat (v1) decompression visualizer for AoC 2016 Day 9 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DecompressionVisualizer rawInput={rawInput} solver={solver} />;
}
