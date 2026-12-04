import type { VisualizerProps } from '../../../../shared/viz';
import { GiftOrderVisualizer } from '../../shared/viz/GiftOrderVisualizer';
import { solver } from '../domain';

/** Interactive ribbon-length visualizer for AoC 2015 Day 2 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <GiftOrderVisualizer rawInput={rawInput} solver={solver} />;
}
