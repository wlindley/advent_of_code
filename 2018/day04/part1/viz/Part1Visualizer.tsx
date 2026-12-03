import type { VisualizerProps } from '../../../../shared/viz';
import { ReposeVisualizer } from '../../shared/viz/ReposeVisualizer';
import { solver } from '../domain';

/** Interactive sleep-heatmap visualizer for AoC 2018 Day 4 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ReposeVisualizer rawInput={rawInput} solver={solver} />;
}
