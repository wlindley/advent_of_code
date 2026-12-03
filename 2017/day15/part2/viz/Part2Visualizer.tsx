import type { VisualizerProps } from '../../../../shared/viz';
import { DuelVisualizer } from '../../shared/viz/DuelVisualizer';
import { solver } from '../domain';

/** Interactive dueling-generators visualizer for AoC 2017 Day 15 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <DuelVisualizer rawInput={rawInput} solver={solver} />;
}
