import type { VisualizerProps } from '../../../../shared/viz';
import { ScramblerVisualizer } from '../../shared/viz/ScramblerVisualizer';
import { solver } from '../domain';

/** Interactive password unscrambler visualizer for AoC 2016 Day 21 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <ScramblerVisualizer
      rawInput={rawInput}
      solver={solver}
      title="Password Unscrambler — Reverse Execution"
      subtitle="Inverting swap, rotate, reverse, and move operations from 'fbgdceah'"
    />
  );
}
