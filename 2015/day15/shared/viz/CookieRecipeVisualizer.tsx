import { useMemo } from 'react';
import { PlaybackControls, usePlayback } from '../../../../shared/viz';
import {
  CookieRecipeSolver, DEFAULT_MAX_TRACE_STEPS, parseIngredients,
  type CaloriePolicy, type Ingredient, type RecipeTraceStep,
} from '../index';
import { RecipeCanvas } from './RecipeCanvas';

export interface CookieRecipeVisualizerProps {
  readonly rawInput: string;
  readonly policy: CaloriePolicy;
  readonly totalTeaspoons: number;
}

type VisualizationState =
  | { readonly ok: true; readonly ingredients: readonly Ingredient[]; readonly steps: readonly RecipeTraceStep[] }
  | { readonly ok: false; readonly message: string };

const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PANEL_STYLE = {
  border: '1px solid var(--border)', borderRadius: '8px',
  background: 'var(--surface)', padding: '0.6rem 0.75rem',
} as const;

function buildVisualizationState(
  rawInput: string, policy: CaloriePolicy, totalTeaspoons: number,
): VisualizationState {
  try {
    const ingredients = parseIngredients(rawInput);
    const steps = new CookieRecipeSolver(policy, totalTeaspoons).trace(rawInput, {
      maxSteps: DEFAULT_MAX_TRACE_STEPS,
    });
    return { ok: true, ingredients, steps };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
}

function MetricTile({ eyebrow, value, sub, color }: {
  readonly eyebrow: string; readonly value: string | number; readonly sub: string; readonly color?: string;
}) {
  return (
    <div className="metric-tile">
      <span className="eyebrow">{eyebrow}</span>
      <strong style={color === undefined ? undefined : { color }}>{value}</strong>
      <span className="metric-sub">{sub}</span>
    </div>
  );
}

function RecipeMetrics({ step, totalSteps, policy }: {
  readonly step: RecipeTraceStep; readonly totalSteps: number; readonly policy: CaloriePolicy;
}) {
  const { evaluation } = step;
  const calLabel = policy.targetCalories === null ? 'Unconstrained' : `Target ${policy.targetCalories} kcal`;
  const calColor = policy.accepts(evaluation.calories) ? 'var(--ok)' : 'var(--gold)';
  return (
    <div className="metrics-grid">
      <MetricTile eyebrow="Best Cookie Score" value={evaluation.score.toLocaleString()} sub="cap × dur × fla × tex" color="var(--gold)" />
      <MetricTile eyebrow="Calories" value={`${evaluation.calories} kcal`} sub={calLabel} color={calColor} />
      <MetricTile eyebrow="Recipes Tested" value={`${step.recipesTested.toLocaleString()} / ${step.totalCompositions.toLocaleString()}`} sub="Compositions checked" color="var(--accent)" />
      <MetricTile eyebrow="Milestone" value={`${step.stepIndex + 1} / ${totalSteps}`} sub="Improvement snapshot" />
    </div>
  );
}

function IngredientBreakdownTable({ ingredients, step }: {
  readonly ingredients: readonly Ingredient[]; readonly step: RecipeTraceStep;
}) {
  const { evaluation } = step;
  return (
    <div style={PANEL_STYLE}>
      <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>Ingredient Allocation & Property Totals</span>
      <div className="table-scroll">
        <table className="quality-table" style={{ fontFamily: MONO_FONT }}>
          <thead>
            <tr><th>Ingredient</th><th>Teaspoons</th><th>Cap</th><th>Dur</th><th>Fla</th><th>Tex</th><th>Cal</th></tr>
          </thead>
          <tbody>
            {ingredients.map((ing, idx) => {
              const tsp = evaluation.amounts[idx] ?? 0;
              return (
                <tr key={ing.name}>
                  <td>{ing.name}</td><td><strong>{tsp}</strong></td>
                  <td>{ing.capacity * tsp}</td><td>{ing.durability * tsp}</td>
                  <td>{ing.flavor * tsp}</td><td>{ing.texture * tsp}</td><td>{ing.calories * tsp}</td>
                </tr>
              );
            })}
            <tr style={{ fontWeight: 700, color: 'var(--accent)' }}>
              <td>Clamped Totals</td><td>{evaluation.amounts.reduce((a, b) => a + b, 0)}</td>
              <td>{evaluation.capacity}</td><td>{evaluation.durability}</td>
              <td>{evaluation.flavor}</td><td>{evaluation.texture}</td><td>{evaluation.calories}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Shared interactive cookie recipe optimizer visualizer for AoC 2015 Day 15. */
export function CookieRecipeVisualizer({ rawInput, policy, totalTeaspoons }: CookieRecipeVisualizerProps) {
  const state = useMemo(
    () => buildVisualizationState(rawInput, policy, totalTeaspoons),
    [rawInput, policy, totalTeaspoons],
  );
  const steps = state.ok ? state.steps : [];
  const playback = usePlayback(steps.length, rawInput, 180);
  if (!state.ok) {
    return (
      <div className="stack">
        <p className="error-text">Unable to parse ingredient list: {state.message}</p>
      </div>
    );
  }
  const activeStep = steps[playback.step]!;
  return (
    <div className="stack">
      <div className="meta-row">
        <span className="badge">{policy.label}</span>
        <span className="badge">{state.ingredients.length} ingredients</span>
        <span className="badge">{totalTeaspoons} tsp budget</span>
      </div>
      <RecipeMetrics step={activeStep} totalSteps={steps.length} policy={policy} />
      <RecipeCanvas steps={steps} activeIndex={playback.step} totalTeaspoons={totalTeaspoons} />
      <PlaybackControls
        step={playback.step} totalSteps={steps.length} isPlaying={playback.isPlaying} speedMs={playback.speedMs}
        onTogglePlay={playback.togglePlay} onStepChange={playback.setStep} onSpeedChange={playback.setSpeedMs}
      />
      <IngredientBreakdownTable ingredients={state.ingredients} step={activeStep} />
    </div>
  );
}
