/** Destination type for a bot chip transfer. */
export type TargetKind = 'bot' | 'output';

/** Routing destination (bot or output bin) for a low/high chip transfer. */
export interface TargetRef {
  readonly kind: TargetKind;
  readonly id: number;
}

/** Initial value assignment delivering a microchip to a starting bot. */
export interface ValueInput {
  readonly value: number;
  readonly botId: number;
}

/** Routing rule specifying where a bot sends its low and high chips. */
export interface BotRule {
  readonly botId: number;
  readonly low: TargetRef;
  readonly high: TargetRef;
}

/** Parsed, immutable factory wiring and initial chip assignment specification. */
export interface FactorySpec {
  readonly inputs: readonly ValueInput[];
  readonly rules: ReadonlyMap<number, BotRule>;
}

/** Single bot firing event recording compared chip values and destinations. */
export interface BotTransferEvent {
  readonly botId: number;
  readonly lowVal: number;
  readonly highVal: number;
  readonly lowTarget: TargetRef;
  readonly highTarget: TargetRef;
}

/** Snapshot of a bot currently holding one or two microchips. */
export interface BotSnapshot {
  readonly botId: number;
  readonly chips: readonly number[];
}

/** Snapshot of an output bin containing delivered microchips. */
export interface OutputSnapshot {
  readonly outputId: number;
  readonly chips: readonly number[];
}

/** Complete deterministic simulation output passed to a query policy. */
export interface SimulationResult {
  readonly events: readonly BotTransferEvent[];
  readonly outputs: ReadonlyMap<number, readonly number[]>;
}

/** Supported factory query modes for AoC 2016 Day 10. */
export type FactoryQueryMode = 'comparator' | 'output-product';

/** Strategy evaluating a simulated factory run and highlighting matching trace events. */
export interface FactoryQueryPolicy {
  readonly mode: FactoryQueryMode;
  evaluate(result: SimulationResult): number;
  matchesEvent(event: BotTransferEvent): boolean;
}

/** Sampled trace snapshot emitted by `BalanceBotsSolver.trace`. */
export interface BotTraceFrame {
  readonly step: number;
  readonly totalEvents: number;
  readonly event: BotTransferEvent | null;
  readonly isTargetEvent: boolean;
  readonly readyQueueSize: number;
  readonly activeBots: readonly BotSnapshot[];
  readonly outputs: readonly OutputSnapshot[];
}

/** Upper bound on sampled visualization trace frames to keep browser rendering responsive. */
export const DEFAULT_MAX_TRACE_STEPS = 500;
