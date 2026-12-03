import type { VisualizerProps } from '../../../../shared/viz';
import { Ipv7InspectorVisualizer } from '../../shared/viz/Ipv7InspectorVisualizer';
import { solver } from '../domain';

/** Interactive SSL (ABA/BAB) address inspector visualizer for AoC 2016 Day 7 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <Ipv7InspectorVisualizer rawInput={rawInput} solver={solver} />;
}
