import type { VisualizerProps } from '../../../../shared/viz';
import { JosephusVisualizer } from '../../shared/viz/JosephusVisualizer';
import { solver } from '../domain';

/** Interactive Josephus circle visualizer for AoC 2016 Day 19 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <JosephusVisualizer
      rawInput={rawInput}
      solver={solver}
      title="White Elephant Circle — Steal Across"
      subtitle="Opposite-circle stealing (simulated for N <= 48, base-3 reduction for larger N)"
    />
  );
}
