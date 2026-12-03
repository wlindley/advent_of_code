import type { VisualizerProps } from '../../../../shared/viz';
import { LicenseVisualizer } from '../../shared/viz/LicenseVisualizer';
import { solver } from '../domain';

/** Interactive license tree visualizer for AoC 2018 Day 8 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <LicenseVisualizer rawInput={rawInput} solver={solver} />;
}
