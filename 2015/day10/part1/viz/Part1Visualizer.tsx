import type { VisualizerProps } from '../../../../shared/viz';
import { LookAndSayVisualizer } from '../../shared/viz/LookAndSayVisualizer';

/** Interactive Look-and-Say visualizer for AoC 2015 Day 10 Part 1 (40 rounds). */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <LookAndSayVisualizer rawInput={rawInput} rounds={40} />;
}
