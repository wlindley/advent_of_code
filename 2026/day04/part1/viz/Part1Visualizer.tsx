import type { VisualizerProps } from '../../../../shared/viz';
import { BarcodeVisualizer } from '../../shared/viz/BarcodeVisualizer';

/** Interactive barcode repair visualizer for Day 4 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <BarcodeVisualizer rawInput={rawInput} />;
}
