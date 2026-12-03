import type { VisualizerProps } from '../../../../shared/viz';
import { VirusVisualizer } from '../../shared/viz/VirusVisualizer';
import { solver } from '../domain';

/** Interactive Sporifica-virus visualizer for AoC 2017 Day 22 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <VirusVisualizer rawInput={rawInput} solver={solver} />;
}
