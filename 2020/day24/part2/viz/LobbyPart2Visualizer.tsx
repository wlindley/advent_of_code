import type { VisualizerProps } from '../../../../shared/viz';
import { LobbyVisualizer } from '../../shared/viz/LobbyVisualizer';
import { solver } from '../domain';

/** Interactive hexagonal living-exhibit visualizer for 2020 Day 24 Part 2. */
export function LobbyPart2Visualizer({ rawInput }: VisualizerProps) {
  return <LobbyVisualizer rawInput={rawInput} solver={solver} />;
}
