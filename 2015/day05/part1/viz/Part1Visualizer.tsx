import type { VisualizerProps } from '../../../../shared/viz';
import { NiceStringsVisualizer } from '../../shared/viz/NiceStringsVisualizer';
import { solver } from '../domain';

/** Interactive string-rule inspection visualizer for AoC 2015 Day 5 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <NiceStringsVisualizer rawInput={rawInput} solver={solver} />;
}
