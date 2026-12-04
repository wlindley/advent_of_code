import type { VisualizerProps } from '../../../../shared/viz';
import { DragonChecksumVisualizer } from '../../shared/viz/DragonChecksumVisualizer';
import { solver } from '../domain';

/** Interactive 35.65M-bit dragon-checksum visualizer for AoC 2016 Day 16 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DragonChecksumVisualizer rawInput={rawInput} solver={solver} />;
}
