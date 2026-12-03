import type { VisualizerProps } from '../../../../shared/viz';
import { TinyLcdVisualizer } from '../../shared/viz/TinyLcdVisualizer';
import { solver } from '../domain';

/** Interactive 50x6 LCD screen visualizer for AoC 2016 Day 8 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <TinyLcdVisualizer rawInput={rawInput} solver={solver} />;
}
