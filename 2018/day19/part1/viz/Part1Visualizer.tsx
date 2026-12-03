import type { VisualizerProps } from '../../../../shared/viz';
import { FlowVisualizer } from '../../shared/viz/FlowVisualizer';
import { solver } from '../domain';

/** Interactive wrist-device CPU visualizer for AoC 2018 Day 19 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <FlowVisualizer rawInput={rawInput} solver={solver} />;
}
