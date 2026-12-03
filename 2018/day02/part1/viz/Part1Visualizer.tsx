import type { VisualizerProps } from '../../../../shared/viz';
import { InventoryVisualizer } from '../../shared/viz/InventoryVisualizer';
import { solver } from '../domain';

/** Interactive barcode checksum visualizer for AoC 2018 Day 2 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <InventoryVisualizer rawInput={rawInput} solver={solver} />;
}
