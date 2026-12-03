import type { VisualizerProps } from '../../../../shared/viz';
import { FacilityVisualizer } from '../../shared/viz/FacilityVisualizer';
import { solver } from '../domain';

/** Interactive expanded-floor-1 RTG containment shaft visualizer for AoC 2016 Day 11 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <FacilityVisualizer rawInput={rawInput} solver={solver} />;
}
