import { useMemo } from 'react';
import type { VisualizerProps } from '../../../../shared/viz';
import { FeedbackOverridePolicy } from '../../shared';
import { CircuitVisualizer } from '../../shared/viz/CircuitVisualizer';

/** Interactive topological circuit visualizer for AoC 2015 Day 7 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  const policy = useMemo(() => new FeedbackOverridePolicy('b'), []);
  return <CircuitVisualizer input={rawInput} policy={policy} targetWire="a" />;
}
