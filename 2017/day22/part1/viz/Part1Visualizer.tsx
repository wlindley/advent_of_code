import type { VisualizerProps } from '../../../../shared/viz';
import { VirusVisualizer } from '../../shared/viz/VirusVisualizer';
import { solver } from '../domain';

/** Interactive Sporifica Virus visualizer for AoC 2017 Day 22 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <VirusVisualizer rawInput={rawInput} solver={solver} />;
}
