import { AbsoluteInstruction, MidpointInstruction, OffsetInstruction } from './instructions';
import { createPoint, type LocationInstruction } from './types';

const AT_PATTERN = /^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/;
const OFFSET_PATTERN = /^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/;
const BETWEEN_PATTERN = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;
const EMPTY_RULES: readonly LocationInstruction[] = Object.freeze([]);

/** Structural manual of parsed location instructions preserving duplicates and unresolved names. */
export class LocationManual {
  readonly instructions: readonly LocationInstruction[];
  readonly names: readonly string[];
  private readonly rulesByTarget: ReadonlyMap<string, readonly LocationInstruction[]>;

  constructor(
    instructions: readonly LocationInstruction[],
    names: readonly string[],
    rulesByTarget: ReadonlyMap<string, readonly LocationInstruction[]>,
  ) {
    this.instructions = instructions;
    this.names = names;
    this.rulesByTarget = rulesByTarget;
    Object.freeze(this);
  }

  get instructionCount(): number {
    return this.instructions.length;
  }

  get locationCount(): number {
    return this.names.length;
  }

  rulesFor(name: string): readonly LocationInstruction[] {
    return this.rulesByTarget.get(name) ?? EMPTY_RULES;
  }
}

function parseLine(line: string, lineNumber: number): LocationInstruction {
  const atMatch = AT_PATTERN.exec(line);
  if (atMatch !== null) {
    return new AbsoluteInstruction(atMatch[1]!, createPoint(BigInt(atMatch[2]!), BigInt(atMatch[3]!)), lineNumber);
  }
  const offsetMatch = OFFSET_PATTERN.exec(line);
  if (offsetMatch !== null) {
    return new OffsetInstruction(
      offsetMatch[1]!,
      BigInt(offsetMatch[2]!),
      BigInt(offsetMatch[3]!),
      offsetMatch[4]!,
      lineNumber,
    );
  }
  const betweenMatch = BETWEEN_PATTERN.exec(line);
  if (betweenMatch !== null) {
    return new MidpointInstruction(betweenMatch[1]!, betweenMatch[2]!, betweenMatch[3]!, lineNumber);
  }
  throw new Error(`Invalid location instruction on line ${lineNumber}: ${line}`);
}

function groupRules(
  instructions: readonly LocationInstruction[],
): ReadonlyMap<string, readonly LocationInstruction[]> {
  const grouped = new Map<string, LocationInstruction[]>();
  for (const rule of instructions) {
    const bucket = grouped.get(rule.target);
    if (bucket === undefined) {
      grouped.set(rule.target, [rule]);
    } else {
      bucket.push(rule);
    }
  }
  const frozen = new Map<string, readonly LocationInstruction[]>();
  for (const [key, list] of grouped) {
    frozen.set(key, Object.freeze(list));
  }
  return frozen;
}

/** Parses location instruction lines into an immutable structural LocationManual. */
export function parseLocationManual(rawInput: string): LocationManual {
  const rawLines = rawInput.split(/\r?\n/);
  const instructions: LocationInstruction[] = [];
  const nameSet = new Set<string>();

  for (let i = 0; i < rawLines.length; i += 1) {
    const trimmed = rawLines[i]!.trim();
    if (trimmed.length === 0) continue;
    const rule = parseLine(trimmed, i + 1);
    instructions.push(rule);
    nameSet.add(rule.target);
    for (const dep of rule.dependencies) nameSet.add(dep);
  }

  if (instructions.length === 0) {
    throw new Error('Location manual input cannot be empty');
  }
  return new LocationManual(
    Object.freeze(instructions),
    Object.freeze(Array.from(nameSet)),
    groupRules(instructions),
  );
}
