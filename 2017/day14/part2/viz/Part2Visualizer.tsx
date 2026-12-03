import type { VisualizerProps } from '../../../../shared/viz';
import { DiskVisualizer } from '../../shared/viz/DiskVisualizer';
import { solver } from '../domain';

/** Interactive disk-defragmentation visualizer for AoC 2017 Day 14 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DiskVisualizer rawInput={rawInput} solver={solver} />;
}
