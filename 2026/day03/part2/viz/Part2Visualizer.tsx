import type { VisualizerProps } from '../../../../shared/viz';
import { ANY_ROTATION_SQUARE_POLICY } from '../../shared';
import { ForestVisualizer } from '../../shared/viz/ForestVisualizer';
import { solver } from '../domain';

/** Interactive rotated-square visualizer for Day 3 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return (
    <ForestVisualizer
      rawInput={rawInput}
      solver={solver}
      policyLabel={ANY_ROTATION_SQUARE_POLICY.label}
      resetScope="2026-d03-p2"
    />
  );
}
