import { FLOOR_COUNT, MAX_PAIRS, type ElementPairSpec, type FacilitySpec } from './types';

const FLOOR_NAMES = ['first', 'second', 'third', 'fourth'] as const;
const FLOOR_LINE_RE = /^The (first|second|third|fourth) floor contains (.+)\.$/;
const ITEM_SPLIT_RE = /, and |, | and /;
const ITEM_RE = /^an? ([a-z]+)(?: (generator)|-compatible (microchip))$/;

function pickShortCode(element: string, usedCodes: Set<string>): string {
  const head = element[0]!.toUpperCase();
  for (let i = 1; i < element.length; i += 1) {
    const candidate = `${head}${element[i]!.toLowerCase()}`;
    if (!usedCodes.has(candidate)) {
      usedCodes.add(candidate);
      return candidate;
    }
  }
  let suffix = 1;
  while (usedCodes.has(`${head}${suffix}`)) {
    suffix += 1;
  }
  const fallback = `${head}${suffix}`;
  usedCodes.add(fallback);
  return fallback;
}

/** Assigns deterministic unique 2-character display codes for element names. */
export function assignShortCodes(elements: readonly string[], usedCodes: Set<string>): readonly string[] {
  return Object.freeze(elements.map((element) => pickShortCode(element, usedCodes)));
}

function parseFloorLine(
  line: string,
  floorIndex: number,
  genFloors: Map<string, number>,
  chipFloors: Map<string, number>,
): void {
  const floorMatch = FLOOR_LINE_RE.exec(line.trim());
  const expectedName = FLOOR_NAMES[floorIndex]!;
  if (!floorMatch || floorMatch[1] !== expectedName) {
    throw new Error(`Invalid ${expectedName} floor line: "${line}"`);
  }
  const contents = floorMatch[2]!;
  if (contents === 'nothing relevant') return;
  for (const phrase of contents.split(ITEM_SPLIT_RE)) {
    const itemMatch = ITEM_RE.exec(phrase);
    if (!itemMatch) {
      throw new Error(`Invalid item phrase on floor ${floorIndex + 1}: "${phrase}"`);
    }
    const element = itemMatch[1]!;
    if (itemMatch[2] === 'generator') {
      if (genFloors.has(element)) throw new Error(`Duplicate generator for ${element}`);
      genFloors.set(element, floorIndex);
    } else {
      if (chipFloors.has(element)) throw new Error(`Duplicate microchip for ${element}`);
      chipFloors.set(element, floorIndex);
    }
  }
}

function buildPairs(genFloors: Map<string, number>, chipFloors: Map<string, number>): readonly ElementPairSpec[] {
  for (const element of genFloors.keys()) {
    if (!chipFloors.has(element)) throw new Error(`Unmatched generator for ${element}`);
  }
  for (const element of chipFloors.keys()) {
    if (!genFloors.has(element)) throw new Error(`Unmatched microchip for ${element}`);
  }
  if (genFloors.size === 0) throw new Error('At least 1 element pair is required');
  if (genFloors.size > MAX_PAIRS) throw new Error(`At most ${MAX_PAIRS} element pairs are supported`);

  const elements = Array.from(genFloors.keys());
  const codes = assignShortCodes(elements, new Set<string>());
  const pairs = elements.map((element, index) =>
    Object.freeze({
      element,
      shortCode: codes[index]!,
      generatorFloor: genFloors.get(element)!,
      microchipFloor: chipFloors.get(element)!,
    }),
  );
  return Object.freeze(pairs);
}

/** Parses 4-floor RTG containment notes into an immutable FacilitySpec. */
export function parseFacilitySpec(rawInput: string): FacilitySpec {
  const lines = rawInput.trim().split(/\r?\n/);
  if (lines.length !== FLOOR_COUNT) {
    throw new Error(`Expected ${FLOOR_COUNT} floor lines, got ${lines.length}`);
  }
  const genFloors = new Map<string, number>();
  const chipFloors = new Map<string, number>();
  for (let floor = 0; floor < FLOOR_COUNT; floor += 1) {
    parseFloorLine(lines[floor]!, floor, genFloors, chipFloors);
  }
  return Object.freeze({
    initialElevator: 0,
    pairs: buildPairs(genFloors, chipFloors),
  });
}
