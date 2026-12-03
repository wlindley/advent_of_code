import type { VisualizerProps } from '../../../../shared/viz';
import { TrampolineVisualizer } from '../../shared/viz/TrampolineVisualizer';
import { solver } from '../domain';

/** Interactive trampoline maze visualizer for AoC 2017 Day 5 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TrampolineVisualizer rawInput={rawInput} solver={solver} />;
}
