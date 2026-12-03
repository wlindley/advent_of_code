import type { VisualizerProps } from '../../../../shared/viz';
import { CoprocessorVisualizer } from '../../shared/viz/CoprocessorVisualizer';
import { solver } from '../domain';

/** Interactive Coprocessor VM visualizer for AoC 2017 Day 23 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <CoprocessorVisualizer rawInput={rawInput} solver={solver} />;
}
