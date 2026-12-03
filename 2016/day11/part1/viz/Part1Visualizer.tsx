import type { VisualizerProps } from '../../../../shared/viz';
import { FacilityVisualizer } from '../../shared/viz/FacilityVisualizer';
import { solver } from '../domain';

/** Interactive RTG containment shaft visualizer for AoC 2016 Day 11 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <FacilityVisualizer rawInput={rawInput} solver={solver} />;
}
