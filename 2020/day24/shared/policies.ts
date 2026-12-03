import { traceInitialFlips, traceLivingExhibit } from './engine';
import type { LobbyPlan } from './hex';
import type { LobbyTraceFrame } from './trace';

export type LobbyPolicyId = 'initial-floor' | 'living-exhibit';

export const LIVING_EXHIBIT_DAYS = 100;

export interface LobbyPolicy {
  readonly id: LobbyPolicyId;
  readonly label: string;
  readonly days: number;
  trace(plan: LobbyPlan, maxSteps: number): readonly LobbyTraceFrame[];
}

/** Part 1 policy: apply initial flip paths (0 exhibit days) and count black tiles. */
export const INITIAL_FLOOR_POLICY: LobbyPolicy = Object.freeze({
  id: 'initial-floor',
  label: 'Initial Floor Flips',
  days: 0,
  trace: (plan: LobbyPlan, maxSteps: number) => traceInitialFlips(plan, maxSteps),
});

/** Part 2 policy: flip initial tiles, then run 100 days of the living art exhibit. */
export const LIVING_EXHIBIT_POLICY: LobbyPolicy = Object.freeze({
  id: 'living-exhibit',
  label: 'Living Exhibit (100 days)',
  days: LIVING_EXHIBIT_DAYS,
  trace: (plan: LobbyPlan, maxSteps: number) => traceLivingExhibit(plan, LIVING_EXHIBIT_DAYS, maxSteps),
});
