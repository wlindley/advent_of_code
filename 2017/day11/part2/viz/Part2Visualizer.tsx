import type { VisualizerProps } from '../../../../shared/viz';
import { HexGridVisualizer } from '../../shared/viz/HexGridVisualizer';
import { solver } from '../domain';

/** Interactive furthest-hex-distance visualizer for AoC 2017 Day 11 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <HexGridVisualizer rawInput={rawInput} solver={solver} />;
}
