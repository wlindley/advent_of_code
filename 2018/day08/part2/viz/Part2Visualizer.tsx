import type { VisualizerProps } from '../../../../shared/viz';
import { LicenseVisualizer } from '../../shared/viz/LicenseVisualizer';
import { solver } from '../domain';

/** AoC 2018 Day 8 Part 2 interactive license-tree root-value visualizer. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  return <LicenseVisualizer rawInput={rawInput} solver={solver} />;
}
