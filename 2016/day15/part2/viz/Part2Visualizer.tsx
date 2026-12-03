import type { VisualizerProps } from '../../../../shared/viz';
import { SculptureVisualizer } from '../../shared/viz/SculptureVisualizer';
import { solver } from '../domain';

/** Interactive extra-disc kinetic sculpture visualizer for AoC 2016 Day 15 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <SculptureVisualizer rawInput={rawInput} solver={solver} />;
}
