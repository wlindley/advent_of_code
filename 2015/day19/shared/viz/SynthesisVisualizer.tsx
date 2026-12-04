import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MedicineSolver,
  SYNTHESIS_STRATEGY,
  type SynthesisStep,
} from '../index';
import { MoleculeRibbon } from './MoleculeRibbon';

type SynthesisTraceState =
  | { readonly ok: true; readonly steps: readonly SynthesisStep[] }
  | { readonly ok: false; readonly message: string };

function buildSynthesisTrace(rawInput: string): SynthesisTraceState {
  try {
    const solver = new MedicineSolver(SYNTHESIS_STRATEGY);
    const spec = solver.parse(rawInput);
    const steps = solver.trace(spec, { maxSteps: DEFAULT_MAX_TRACE_STEPS });
    return { ok: true, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function TokenGrowthChart({
  steps,
  activeIndex,
}: {
  readonly steps: readonly SynthesisStep[];
  readonly activeIndex: number;
}) {
  const width = 460;
  const height = 76;
  const pad = 10;
  const maxLen = steps.reduce((best, s) => Math.max(best, s.tokens.length), 1);
  const denom = Math.max(1, steps.length - 1);
  const points = steps
    .map((s, idx) => {
      const x = pad + (idx / denom) * (width - pad * 2);
      const y = height - pad - (s.tokens.length / maxLen) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const active = steps[activeIndex]!;
  const ax = pad + (activeIndex / denom) * (width - pad * 2);
  const ay = height - pad - (active.tokens.length / maxLen) * (height - pad * 2);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Molecule growth up to ${maxLen} tokens`}
      style={{ maxWidth: `${width}px` }}
    >
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={points} />
      <line className="chart-cursor" x1={ax} y1={pad} x2={ax} y2={height - pad} />
      <circle cx={ax} cy={ay} r="4" fill="var(--ok)" stroke="var(--surface)" strokeWidth="1.5" />
    </svg>
  );
}

/** Interactive minimum-step CYK synthesis visualizer for AoC 2015 Day 19 Part 2. */
export function SynthesisVisualizer({ rawInput }: { readonly rawInput: string }) {
  const trace = useMemo(() => buildSynthesisTrace(rawInput), [rawInput]);
  const steps = trace.ok ? trace.steps : [];
  const playback = usePlayback(steps.length, rawInput, 90);

  if (!trace.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to visualize input: {trace.message}</p>
      </div>
    );
  }

  const current = steps[playback.step]!;
  const pct = current.totalSteps === 0 ? 100 : Math.round((current.derivationStep / current.totalSteps) * 100);

  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{SYNTHESIS_STRATEGY.label}</span>
        {current.totalSteps + 1 > steps.length && (
          <span className="muted">
            Sampled {steps.length} of {(current.totalSteps + 1).toLocaleString()} derivation states
          </span>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="eyebrow">Step</span>
          <strong>{current.derivationStep} / {current.totalSteps}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Token Count</span>
          <strong style={{ color: 'var(--ok)' }}>{current.tokens.length}</strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Active Rule</span>
          <strong>
            {current.rule ? `${current.rule.from} => ${current.rule.to} @ #${current.tokenOffset}` : 'Initial Seed'}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="eyebrow">Progress</span>
          <strong>{pct}%</strong>
        </div>
      </div>

      <MoleculeRibbon
        label="Current Molecule"
        tokens={current.tokens}
        highlightStart={current.tokenOffset}
        highlightLength={current.insertedLength}
        highlightColor={current.rule ? 'var(--ok)' : 'var(--accent)'}
      />

      <TokenGrowthChart steps={steps} activeIndex={playback.step} />

      <PlaybackControls
        step={playback.step}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay}
        onStepChange={playback.setStep}
        onSpeedChange={playback.setSpeedMs}
      />
    </div>
  );
}
