import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  ShuffleSolver,
  buildRingLayout,
  type DeckWindowSlot,
  type RingLayout,
  type ShuffleTraceFrame,
} from '../index';
import { DeckRingSvg } from './DeckRingSvg';

interface ShuffleVisualizerProps {
  readonly rawInput: string;
  readonly solver: ShuffleSolver;
}

type VizState =
  | { readonly ok: true; readonly frames: readonly ShuffleTraceFrame[] }
  | { readonly ok: false; readonly message: string };

function buildVizState(rawInput: string, solver: ShuffleSolver): VizState {
  try {
    const script = solver.parse(rawInput);
    return { ok: true, frames: solver.trace(script, { maxSteps: DEFAULT_MAX_TRACE_STEPS }) };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function ShuffleHud({ solver, frame, metricValue }: { readonly solver: ShuffleSolver; readonly frame: ShuffleTraceFrame; readonly metricValue: bigint }) {
  return (
    <div className="meta-row" style={{ margin: 0 }}>
      <span className="badge">Step {frame.stepIndex + 1} / {frame.totalSteps}</span>
      <span className="badge" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>{frame.label}</span>
      <span className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
        Reps: {String(frame.completedRepetitions)} / {String(solver.policy.repetitions)}
      </span>
      <span className="badge" style={{ borderColor: 'var(--ok)', color: 'var(--ok)' }}>
        {solver.policy.metricLabel}: {String(metricValue)}
      </span>
    </div>
  );
}

function renderWindowRow(slot: DeckWindowSlot) {
  const highlight = slot.isTargetSlot || slot.isTrackedCard;
  const rowColor = slot.isTargetSlot ? 'var(--accent)' : slot.isTrackedCard ? 'var(--gold)' : 'var(--text)';
  const tag = slot.isTargetSlot && slot.isTrackedCard ? 'Focus + Card' : slot.isTargetSlot ? 'Focus Slot' : slot.isTrackedCard ? 'Tracked Card' : 'Neighbor';
  return (
    <tr key={String(slot.position)} style={{ borderTop: '1px solid var(--border)', color: rowColor, fontWeight: highlight ? 600 : 400 }}>
      <td style={{ padding: '0.25rem 0.45rem', fontFamily: 'ui-monospace, monospace' }}>{String(slot.position)}</td>
      <td style={{ padding: '0.25rem 0.45rem', fontFamily: 'ui-monospace, monospace' }}>{String(slot.cardId)}</td>
      <td style={{ padding: '0.25rem 0.45rem' }}>{tag}</td>
    </tr>
  );
}

function DeckWindowPanel({ frame, layout }: { readonly frame: ShuffleTraceFrame; readonly layout: RingLayout }) {
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '0.65rem', background: 'var(--surface)' }}>
      <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.3rem' }}>Local Deck Neighborhood</div>
      <div className="muted" style={{ fontSize: '0.76rem', fontFamily: 'ui-monospace, monospace', marginBottom: '0.45rem' }}>
        {frame.map.formula}
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
        <thead>
          <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
            <th style={{ padding: '0.25rem 0.45rem' }}>Slot</th>
            <th style={{ padding: '0.25rem 0.45rem' }}>Card ID</th>
            <th style={{ padding: '0.25rem 0.45rem' }}>Role</th>
          </tr>
        </thead>
        <tbody>{layout.window.map(renderWindowRow)}</tbody>
      </table>
    </div>
  );
}

/** Interactive light-mode visualizer for AoC 2019 Day 22 Parts 1 and 2. */
export function ShuffleVisualizer({ rawInput, solver }: ShuffleVisualizerProps) {
  const state = useMemo(() => buildVizState(rawInput, solver), [rawInput, solver]);
  const frames = state.ok ? state.frames : [];
  const playback = usePlayback(frames.length, `${solver.policy.id}:${rawInput}`, 260);

  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text" style={{ color: 'var(--err)' }}>Unable to visualize input: {state.message}</p>
      </div>
    );
  }

  const frame = frames[playback.step]!;
  const layout = buildRingLayout(frame, solver.policy);

  return (
    <div className="stack">
      <ShuffleHud solver={solver} frame={frame} metricValue={layout.metricValue} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.8rem', alignItems: 'start' }}>
        <DeckRingSvg frame={frame} layout={layout} deckSize={solver.policy.deckSize} />
        <DeckWindowPanel frame={frame} layout={layout} />
      </div>
      <PlaybackControls
        step={playback.step}
        totalSteps={frames.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
