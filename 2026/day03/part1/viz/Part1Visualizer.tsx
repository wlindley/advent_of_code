import type { VisualizerProps } from '../../../../shared/viz';
import { AXIS_ALIGNED_SQUARE_POLICY } from '../../shared';
import { ForestVisualizer } from '../../shared/viz/ForestVisualizer';
import { solver } from '../domain';

/** Interactive square-detection visualizer for Day 3 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return (
    <ForestVisualizer
      rawInput={rawInput}
      solver={solver}
      policyLabel={AXIS_ALIGNED_SQUARE_POLICY.label}
      resetScope="2026-d03-p1"
    />
  );
}
