import type { VisualizerProps } from '../../../../shared/viz';
import { MarbleVisualizer } from '../../shared/viz/MarbleVisualizer';
import { solver } from '../domain';

/** Interactive Marble Mania visualizer for AoC 2018 Day 9 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <MarbleVisualizer rawInput={rawInput} solver={solver} />;
}
