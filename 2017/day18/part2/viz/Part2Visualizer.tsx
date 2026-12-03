import type { VisualizerProps } from '../../../../shared/viz';
import { DuetVisualizer } from '../../shared/viz/DuetVisualizer';
import { solver } from '../domain';

/** Interactive dual-channel Duet VM visualizer for AoC 2017 Day 18 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DuetVisualizer rawInput={rawInput} solver={solver} />;
}
