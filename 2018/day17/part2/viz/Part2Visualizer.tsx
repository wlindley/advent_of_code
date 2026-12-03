import type { VisualizerProps } from '../../../../shared/viz';
import { ReservoirVisualizer } from '../../shared/viz/ReservoirVisualizer';
import { solver } from '../domain';

/** Interactive retained-water cross-section visualizer for AoC 2018 Day 17 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <ReservoirVisualizer rawInput={rawInput} solver={solver} />;
}
