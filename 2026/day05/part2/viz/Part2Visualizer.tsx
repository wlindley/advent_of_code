import { useMemo } from 'react';
import { PlaybackControls, usePlayback, type VisualizerProps } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  exploreBoundedReachable,
  parseMicrowaveButtons,
  sampleCatalogTrace,
} from '../../shared';
import {
  MicrowaveKeypad,
  RecentDiscoveriesTable,
  formatRecipe,
  renderMetricTile,
} from '../../shared/viz/MicrowaveChrome';
import { PART2_MAX_DISPLAY } from '../domain';
import { DisplayMatrixCanvas } from './DisplayMatrixCanvas';

/** Interactive 4-digit bounded reachability heatmap & keypad visualizer for 2026 Day 5 Part 2. */
export function Part2Visualizer({ rawInput }: VisualizerProps) {
  const state = useMemo(() => {
    try {
      const buttons = parseMicrowaveButtons(rawInput);
      const catalog = exploreBoundedReachable(buttons, PART2_MAX_DISPLAY, 0n);
      const steps = sampleCatalogTrace(catalog, buttons, catalog.maxDepth, {
        maxSteps: DEFAULT_MAX_TRACE_STEPS,
      });
      return { ok: true as const, catalog, steps };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
    }
  }, [rawInput]);

  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 65);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {state.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="metrics-grid">
        {renderMetricTile('Reachable Sum', current.runningSum.toString(), true)}
        {renderMetricTile('Reachable (of 10,000)', `${current.discoveredCount} / ${state.catalog.size}`)}
        {renderMetricTile('Press Depth', `${current.depth} / ${state.catalog.maxDepth}`)}
        {renderMetricTile('Display Value', current.discoveredValue.toString())}
        {renderMetricTile('Last Button', current.activeButtonLabel ?? 'Start')}
      </div>
      <DisplayMatrixCanvas
        catalog={state.catalog}
        visibleCount={current.discoveredCount}
        activeValue={current.discoveredValue}
      />
      <div style={{ padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg)' }}>
        <div className="eyebrow" style={{ marginBottom: '0.35rem' }}>
          Active Shortest Recipe ({current.depth} presses)
        </div>
        <div style={{ fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.65rem', wordBreak: 'break-all' }}>
          {formatRecipe(current)} = {current.discoveredValue.toString()}
        </div>
        <MicrowaveKeypad labels={current.buttonLabels} activeLabel={current.activeButtonLabel} />
      </div>
      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
      <RecentDiscoveriesTable steps={steps} activeIndex={playback.step} />
    </div>
  );
}
