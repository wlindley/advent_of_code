import type { BotRule, FactorySpec, TargetKind, TargetRef, ValueInput } from './types';

const VALUE_PATTERN = /^value (\d+) goes to bot (\d+)$/;
const RULE_PATTERN = /^bot (\d+) gives low to (bot|output) (\d+) and high to (bot|output) (\d+)$/;

function parseNonNegativeInt(raw: string, label: string, lineNumber: number): number {
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} out of safe integer range at line ${lineNumber}: ${raw}`);
  }
  return value;
}

function createTargetRef(kindRaw: string, idRaw: string, label: string, lineNumber: number): TargetRef {
  return Object.freeze({
    kind: kindRaw as TargetKind,
    id: parseNonNegativeInt(idRaw, label, lineNumber),
  });
}

function parseLine(
  rawLine: string,
  lineNumber: number,
  inputs: ValueInput[],
  rules: Map<number, BotRule>,
): void {
  const line = rawLine.trim();
  if (line.length === 0) {
    throw new Error(`Empty instruction at line ${lineNumber}`);
  }

  const valueMatch = VALUE_PATTERN.exec(line);
  if (valueMatch !== null) {
    const value = parseNonNegativeInt(valueMatch[1]!, 'chip value', lineNumber);
    const botId = parseNonNegativeInt(valueMatch[2]!, 'bot id', lineNumber);
    inputs.push(Object.freeze({ value, botId }));
    return;
  }

  const ruleMatch = RULE_PATTERN.exec(line);
  if (ruleMatch !== null) {
    const botId = parseNonNegativeInt(ruleMatch[1]!, 'bot id', lineNumber);
    if (rules.has(botId)) {
      throw new Error(`Duplicate routing rule for bot ${botId} at line ${lineNumber}`);
    }
    const low = createTargetRef(ruleMatch[2]!, ruleMatch[3]!, 'low target id', lineNumber);
    const high = createTargetRef(ruleMatch[4]!, ruleMatch[5]!, 'high target id', lineNumber);
    rules.set(botId, Object.freeze({ botId, low, high }));
    return;
  }

  throw new Error(`Invalid instruction at line ${lineNumber}: ${line}`);
}

/** Parses newline-delimited Balance Bots instructions into a frozen `FactorySpec`. */
export function parseFactorySpec(rawInput: string): FactorySpec {
  if (rawInput.trim().length === 0) {
    throw new Error('Balance bots input must not be empty');
  }
  const rawLines = rawInput.trim().split(/\r?\n/);
  const inputs: ValueInput[] = [];
  const rules = new Map<number, BotRule>();

  for (let i = 0; i < rawLines.length; i += 1) {
    parseLine(rawLines[i]!, i + 1, inputs, rules);
  }

  return Object.freeze({
    inputs: Object.freeze(inputs),
    rules,
  });
}
