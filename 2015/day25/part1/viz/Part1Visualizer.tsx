import type { VisualizerProps } from '../../../../shared/viz';
import { WeatherMachineSolver } from '../../shared';
import { WeatherMachineVisualizer } from '../../shared/viz/WeatherMachineVisualizer';

const sharedSolver = new WeatherMachineSolver();

/** Interactive weather-machine code visualizer for AoC 2015 Day 25 Part 1. */
export function Part1Visualizer({ rawInput }: VisualizerProps) {
  return <WeatherMachineVisualizer rawInput={rawInput} solver={sharedSolver} />;
}
