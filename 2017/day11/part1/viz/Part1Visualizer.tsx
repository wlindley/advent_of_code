import type { VisualizerProps } from '../../../../shared/viz';
import { HexGridVisualizer } from '../../shared/viz/HexGridVisualizer';
import { solver } from '../domain';

/** Interactive axial hex-grid walk visualizer for AoC 2017 Day 11 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <HexGridVisualizer rawInput={rawInput} solver={solver} />;
}
