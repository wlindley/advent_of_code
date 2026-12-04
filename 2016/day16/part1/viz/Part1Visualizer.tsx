import type { VisualizerProps } from '../../../../shared/viz';
import { DragonChecksumVisualizer } from '../../shared/viz/DragonChecksumVisualizer';
import { solver } from '../domain';

/** Interactive dragon-checksum visualizer for AoC 2016 Day 16 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <DragonChecksumVisualizer rawInput={rawInput} solver={solver} />;
}
