import type { VisualizerProps } from '../../../../shared/viz';
import { TrapFloorVisualizer } from '../../shared/viz/TrapFloorVisualizer';
import { solver } from '../domain';

/** Interactive Rule 90 trap-floor visualizer for AoC 2016 Day 18 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <TrapFloorVisualizer
      input={rawInput}
      solver={solver}
      title="Trap Floor Automaton — 400,000 Rows"
      subtitle="Rule 90 (left !== right) sampled rolling window across 400,000 rows"
    />
  );
}
