import type { VisualizerProps } from '../../../../shared/viz';
import { JosephusVisualizer } from '../../shared/viz/JosephusVisualizer';
import { solver } from '../domain';

/** Interactive Josephus circle visualizer for AoC 2016 Day 19 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <JosephusVisualizer
      rawInput={rawInput}
      solver={solver}
      title="White Elephant Circle — Steal Left"
      subtitle="Clockwise +1 stealing (simulated for N <= 48, binary reduction for larger N)"
    />
  );
}
