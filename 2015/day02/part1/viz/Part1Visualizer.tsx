import type { VisualizerProps } from '../../../../shared/viz';
import { GiftOrderVisualizer } from '../../shared/viz/GiftOrderVisualizer';
import { solver } from '../domain';

/** Interactive wrapping-paper visualizer for AoC 2015 Day 2 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <GiftOrderVisualizer rawInput={rawInput} solver={solver} />;
}
