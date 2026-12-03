import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseFactorySpec } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type BotSnapshot, type BotTraceFrame, type BotTransferEvent,
  type FactoryQueryMode, type FactoryQueryPolicy, type FactorySpec,
  type OutputSnapshot, type SimulationResult, type TargetRef,
} from './types';

interface RawTraceFrame {
  readonly step: number;
  readonly event: BotTransferEvent | null;
  readonly isTargetEvent: boolean;
  readonly readyQueueSize: number;
  readonly activeBots: readonly BotSnapshot[];
  readonly outputs: readonly OutputSnapshot[];
}

interface TraceCollector { readonly policy: FactoryQueryPolicy; readonly frames: RawTraceFrame[]; }

function validateNonNegativeInt(value: number, label: string): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative safe integer, got ${value}`);
  }
  return value;
}

function getBucket(map: Map<number, number[]>, id: number): number[] {
  let bucket = map.get(id);
  if (bucket === undefined) {
    bucket = [];
    map.set(id, bucket);
  }
  return bucket;
}

function snapshotBots(bots: Map<number, number[]>): readonly BotSnapshot[] {
  const entries = [...bots.entries()].sort((a, b) => a[0] - b[0]);
  return Object.freeze(entries.map(([botId, chips]) => Object.freeze({ botId, chips: Object.freeze([...chips]) })));
}

function snapshotOutputs(outputs: Map<number, number[]>): readonly OutputSnapshot[] {
  const entries = [...outputs.entries()].sort((a, b) => a[0] - b[0]);
  return Object.freeze(entries.map(([outputId, chips]) => Object.freeze({ outputId, chips: Object.freeze([...chips]) })));
}

function deliverToBot(bots: Map<number, number[]>, readyQueue: number[] | null, botId: number, chip: number): void {
  const chips = getBucket(bots, botId);
  if (chips.length >= 2) throw new Error(`Bot ${botId} cannot hold more than 2 chips`);
  chips.push(chip);
  if (readyQueue !== null && chips.length === 2) readyQueue.push(botId);
}

function deliverToTarget(
  bots: Map<number, number[]>, outputs: Map<number, number[]>, readyQueue: number[], target: TargetRef, chip: number,
): void {
  if (target.kind === 'bot') deliverToBot(bots, readyQueue, target.id, chip);
  else getBucket(outputs, target.id).push(chip);
}

function seedInitialBots(spec: FactorySpec): { bots: Map<number, number[]>; readyQueue: number[] } {
  const bots = new Map<number, number[]>();
  for (const input of spec.inputs) deliverToBot(bots, null, input.botId, input.value);
  const readyQueue: number[] = [];
  for (const [botId, chips] of bots.entries()) if (chips.length === 2) readyQueue.push(botId);
  readyQueue.sort((a, b) => a - b);
  return { bots, readyQueue };
}

function recordFrame(
  collector: TraceCollector, step: number, event: BotTransferEvent | null,
  readyQueueSize: number, bots: Map<number, number[]>, outputs: Map<number, number[]>,
): void {
  collector.frames.push({
    step,
    event,
    isTargetEvent: event !== null && collector.policy.matchesEvent(event),
    readyQueueSize,
    activeBots: snapshotBots(bots),
    outputs: snapshotOutputs(outputs),
  });
}

function runFactorySimulation(spec: FactorySpec, collector: TraceCollector | null): SimulationResult {
  const { bots, readyQueue } = seedInitialBots(spec);
  const outputs = new Map<number, number[]>();
  const events: BotTransferEvent[] = [];
  if (collector !== null) recordFrame(collector, 0, null, readyQueue.length, bots, outputs);

  for (let head = 0; head < readyQueue.length; head += 1) {
    const botId = readyQueue[head]!;
    const rule = spec.rules.get(botId);
    if (rule === undefined) throw new Error(`Missing routing rule for bot ${botId}`);
    const held = bots.get(botId)!;
    const lowVal = held[0]! <= held[1]! ? held[0]! : held[1]!;
    const highVal = held[0]! <= held[1]! ? held[1]! : held[0]!;
    bots.delete(botId);

    const event = Object.freeze({ botId, lowVal, highVal, lowTarget: rule.low, highTarget: rule.high });
    events.push(event);
    deliverToTarget(bots, outputs, readyQueue, rule.low, lowVal);
    deliverToTarget(bots, outputs, readyQueue, rule.high, highVal);
    if (collector !== null) recordFrame(collector, events.length, event, readyQueue.length - head - 1, bots, outputs);
  }
  return Object.freeze({ events: Object.freeze(events), outputs });
}

class ComparatorPolicy implements FactoryQueryPolicy {
  readonly mode: FactoryQueryMode = 'comparator';
  constructor(private readonly targetLow: number, private readonly targetHigh: number) {}

  evaluate(result: SimulationResult): number {
    for (const ev of result.events) if (this.matchesEvent(ev)) return ev.botId;
    throw new Error(`No bot compared chips ${this.targetLow} and ${this.targetHigh}`);
  }

  matchesEvent(event: BotTransferEvent): boolean {
    return event.lowVal === this.targetLow && event.highVal === this.targetHigh;
  }
}

class OutputProductPolicy implements FactoryQueryPolicy {
  readonly mode: FactoryQueryMode = 'output-product';
  private readonly idSet: ReadonlySet<number>;
  constructor(private readonly ids: readonly number[]) {
    this.idSet = new Set(ids);
  }

  evaluate(result: SimulationResult): number {
    let product = 1;
    for (const id of this.ids) {
      const bin = result.outputs.get(id);
      if (bin === undefined) throw new Error(`Output bin ${id} has no chip`);
      product *= bin[0]!;
    }
    return product;
  }

  matchesEvent(event: BotTransferEvent): boolean {
    const lowHit = event.lowTarget.kind === 'output' && this.idSet.has(event.lowTarget.id);
    const highHit = event.highTarget.kind === 'output' && this.idSet.has(event.highTarget.id);
    return lowHit || highHit;
  }
}

/** Policy finding the bot ID that compares two distinct microchips. */
export function createComparatorPolicy(chipA: number, chipB: number): FactoryQueryPolicy {
  const a = validateNonNegativeInt(chipA, 'chipA');
  const b = validateNonNegativeInt(chipB, 'chipB');
  if (a === b) throw new RangeError(`Comparator chips must be distinct, got ${a}`);
  return Object.freeze(new ComparatorPolicy(a < b ? a : b, a < b ? b : a));
}

/** Policy multiplying the first chip delivered to each listed output bin. */
export function createOutputProductPolicy(outputIds: readonly number[]): FactoryQueryPolicy {
  if (outputIds.length === 0) throw new RangeError('outputIds must be non-empty');
  return Object.freeze(new OutputProductPolicy(outputIds.map((id) => validateNonNegativeInt(id, 'outputId'))));
}

/** Policy-parameterized Balance Bots factory simulator for AoC 2016 Day 10. */
export class BalanceBotsSolver implements PuzzleSolver<FactorySpec, number, BotTraceFrame> {
  constructor(private readonly policy: FactoryQueryPolicy) {}

  get mode(): FactoryQueryMode { return this.policy.mode; }
  parse(rawInput: string): FactorySpec { return parseFactorySpec(rawInput); }
  solve(spec: FactorySpec): number { return this.policy.evaluate(runFactorySimulation(spec, null)); }

  trace(spec: FactorySpec, options?: TraceOptions): readonly BotTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const frames: RawTraceFrame[] = [];
    runFactorySimulation(spec, { policy: this.policy, frames });
    const totalEvents = frames.length - 1;
    const indices = sampleTraceIndices(frames.length, maxSteps);
    return Object.freeze(indices.map((idx) => Object.freeze({ ...frames[idx]!, totalEvents })));
  }
}
