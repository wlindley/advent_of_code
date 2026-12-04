import type { VisualizerProps } from '../../../../shared/viz';
import { ScramblerVisualizer } from '../../shared/viz/ScramblerVisualizer';
import { solver } from '../domain';

/** Interactive password scrambler visualizer for AoC 2016 Day 21 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <ScramblerVisualizer
      rawInput={rawInput}
      solver={solver}
      title="Password Scrambler — Forward Execution"
      subtitle="Applying swap, rotate, reverse, and move operations to seed 'abcdefgh'"
    />
  );
}
