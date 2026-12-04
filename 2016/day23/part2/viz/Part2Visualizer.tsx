import type { VisualizerProps } from '../../../../shared/viz';
import { SafeCrackingVisualizer } from '../../shared/viz/SafeCrackingVisualizer';
import { solver } from '../domain';

/** Interactive self-modifying Assembunny visualizer for AoC 2016 Day 23 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <SafeCrackingVisualizer rawInput={rawInput} solver={solver} />;
}
