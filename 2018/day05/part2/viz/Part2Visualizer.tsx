import type { VisualizerProps } from '../../../../shared/viz';
import { PolymerVisualizer } from '../../shared/viz/PolymerVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 5 Part 2 interactive unit-removal optimization visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <PolymerVisualizer rawInput={rawInput} solver={solver} />;
}
