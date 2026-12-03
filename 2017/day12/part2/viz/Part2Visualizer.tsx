import type { VisualizerProps } from '../../../../shared/viz';
import { PlumbingVisualizer } from '../../shared/viz/PlumbingVisualizer';
import { solver } from '../domain';

/** Interactive connected-groups visualizer for AoC 2017 Day 12 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <PlumbingVisualizer rawInput={rawInput} solver={solver} />;
}
