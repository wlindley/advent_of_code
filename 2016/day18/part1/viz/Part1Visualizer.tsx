import type { VisualizerProps } from '../../../../shared/viz';
import { TrapFloorVisualizer } from '../../shared/viz/TrapFloorVisualizer';
import { solver } from '../domain';

/** Interactive Rule 90 trap-floor visualizer for AoC 2016 Day 18 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <TrapFloorVisualizer
      input={rawInput}
      solver={solver}
      title="Trap Floor Automaton — 40 Rows"
      subtitle="Rule 90 (left !== right) across 40 rows"
    />
  );
}
