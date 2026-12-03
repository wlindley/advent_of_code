import type { VisualizerProps } from '../../../../shared/viz';
import { CoprocessorVisualizer } from '../../shared/viz/CoprocessorVisualizer';
import { solver } from '../domain';

/** Interactive coprocessor-conflagration visualizer for AoC 2017 Day 23 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <CoprocessorVisualizer rawInput={rawInput} solver={solver} />;
}
