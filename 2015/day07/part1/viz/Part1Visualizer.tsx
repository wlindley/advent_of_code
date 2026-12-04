import { useMemo } from 'react';
import type { VisualizerProps } from '../../../../shared/viz';
import { DirectCircuitPolicy } from '../../shared';
import { CircuitVisualizer } from '../../shared/viz/CircuitVisualizer';

/** Interactive topological circuit visualizer for AoC 2015 Day 7 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  const policy = useMemo(() => new DirectCircuitPolicy(), []);
  return <CircuitVisualizer input={rawInput} policy={policy} targetWire="a" />;
}
