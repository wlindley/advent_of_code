import type { VisualizerProps } from '../../../../shared/viz';
import { NiceStringsVisualizer } from '../../shared/viz/NiceStringsVisualizer';
import { solver } from '../domain';

/** Interactive V2 string-rule inspection visualizer for AoC 2015 Day 5 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <NiceStringsVisualizer rawInput={rawInput} solver={solver} />;
}
