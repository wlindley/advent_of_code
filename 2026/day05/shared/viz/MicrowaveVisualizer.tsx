import { useMemo, type ReactElement } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MicrowaveReachabilitySolver,
  type MicrowavePolicy,
} from '../index';
import {
  MicrowaveKeypad,
  RecentDiscoveriesTable,
  formatRecipe,
  renderMetricTile,
} from './MicrowaveChrome';

export interface MicrowaveVisualizerProps {
  readonly rawInput: string;
  readonly policy: MicrowavePolicy;
}

function renderDepthBars(counts: readonly number[], activeDepth: number): ReactElement {
  const peak = Math.max(1, ...counts);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      {counts.map((count, depth) => {
        const pct = Math.max(4, Math.round((count / peak) * 100));
        const active = depth === activeDepth;
        return (
          <div key={depth} style={{ display: 'grid', gridTemplateColumns: '4.5rem 1fr 4rem', gap: '0.5rem', alignItems: 'center' }}>
            <span className="eyebrow">Press {depth}</span>
            <div style={{ height: '12px', background: 'var(--bg)', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: active ? 'var(--gold)' : 'var(--accent)',
                  transition: 'width 150ms ease',
                }}
              />
            </div>
            <span className="nowrap" style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.85rem' }}>
              {count}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Interactive fancy microwave keypad & BFS discovery visualizer for 2026 Day 5. */
export function MicrowaveVisualizer({ rawInput, policy }: MicrowaveVisualizerProps) {
  const traceState = useMemo(() => {
    try {
      const solver = new MicrowaveReachabilitySolver(policy);
      const parsed = solver.parse(rawInput);
      const steps = solver.trace(parsed, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
      return { ok: true as const, steps };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
    }
  }, [rawInput, policy]);

  const steps = traceState.ok ? traceState.steps : [];
  const playback = usePlayback(steps.length, rawInput, 90);

  if (!traceState.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {traceState.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="metrics-grid">
        {renderMetricTile(policy.summaryLabel, current.runningSum.toString(), true)}
        {renderMetricTile('Discovered Values', String(current.discoveredCount))}
        {renderMetricTile('Press Depth', `${current.depth} / ${current.maxPresses}`)}
        {renderMetricTile('Display Value', current.discoveredValue.toString())}
        {renderMetricTile('Last Button', current.activeButtonLabel ?? 'Start')}
      </div>
      <div style={{ padding: '1rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg)' }}>
        <div className="eyebrow" style={{ marginBottom: '0.35rem' }}>Fancy Microwave Display &amp; Active Recipe</div>
        <div style={{ fontFamily: 'monospace', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.5rem' }}>
          {current.sourceValue !== null ? `${current.sourceValue.toString()} → ` : ''}
          {current.discoveredValue.toString()}
        </div>
        <div style={{ fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '0.85rem' }}>
          {formatRecipe(current)}
        </div>
        <MicrowaveKeypad labels={current.buttonLabels} activeLabel={current.activeButtonLabel} />
      </div>
      {renderDepthBars(current.levelCounts, current.depth)}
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
