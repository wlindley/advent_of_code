import type { VisualizerProps } from '../../../../shared/viz';
import { FacilityVisualizer } from '../../shared/viz/FacilityVisualizer';
import { solver } from '../domain';

/** Interactive distant-rooms BFS visualizer for AoC 2018 Day 20 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <FacilityVisualizer rawInput={rawInput} solver={solver} />;
}
