import type { VisualizerProps } from '../../../../shared/viz';
import { ChecksumVisualizer } from '../../shared/viz/ChecksumVisualizer';
import { solver } from '../domain';

/** Interactive spreadsheet matrix visualizer for AoC 2017 Day 2 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <ChecksumVisualizer rawInput={rawInput} solver={solver} />;
}
