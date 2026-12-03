import type { VisualizerProps } from '../../../../shared/viz';
import { StreamVisualizer } from '../../shared/viz/StreamVisualizer';
import { solver } from '../domain';

/** Interactive garbage-character counter visualizer for AoC 2017 Day 9 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <StreamVisualizer rawInput={rawInput} solver={solver} />;
}
