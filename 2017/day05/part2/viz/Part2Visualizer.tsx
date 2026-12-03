import type { VisualizerProps } from '../../../../shared/viz';
import { TrampolineVisualizer } from '../../shared/viz/TrampolineVisualizer';
import { solver } from '../domain';

/** Interactive stranger-offset trampoline visualizer for AoC 2017 Day 5 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <TrampolineVisualizer rawInput={rawInput} solver={solver} />;
}
