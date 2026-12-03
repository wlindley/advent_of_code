import type { VisualizerProps } from '../../../../shared/viz';
import { DuetVisualizer } from '../../shared/viz/DuetVisualizer';
import { solver } from '../domain';

/** Interactive Duet VM visualizer for AoC 2017 Day 18 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DuetVisualizer rawInput={rawInput} solver={solver} />;
}
