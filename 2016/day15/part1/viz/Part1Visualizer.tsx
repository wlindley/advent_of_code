import type { VisualizerProps } from '../../../../shared/viz';
import { SculptureVisualizer } from '../../shared/viz/SculptureVisualizer';
import { solver } from '../domain';

/** Interactive kinetic sculpture visualizer for AoC 2016 Day 15 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <SculptureVisualizer rawInput={rawInput} solver={solver} />;
}
