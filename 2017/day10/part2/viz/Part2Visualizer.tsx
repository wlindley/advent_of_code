import type { VisualizerProps } from '../../../../shared/viz';
import { KnotHashVisualizer } from '../../shared/viz/KnotHashVisualizer';
import { solver } from '../domain';

/** Interactive 64-round Knot Hash visualizer for AoC 2017 Day 10 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <KnotHashVisualizer rawInput={rawInput} solver={solver} />;
}
