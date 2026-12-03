import type { VisualizerProps } from '../../../../shared/viz';
import { PromenadeVisualizer } from '../../shared/viz/PromenadeVisualizer';
import { solver } from '../domain';

/** Interactive dancer promenade visualizer for AoC 2017 Day 16 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <PromenadeVisualizer rawInput={rawInput} solver={solver} />;
}
