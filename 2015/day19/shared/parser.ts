import type { PlantSpec, ReplacementRule } from './types';

const SECTION_SPLIT_RE = /\r?\n\s*\r?\n/;
const RULE_LINE_RE = /^(\S+)\s*=>\s*(\S+)$/;
const TOKEN_RE = /[A-Z][a-z]*|[\s\S]/g;

function parseRuleLine(line: string): ReplacementRule {
  const match = line.trim().match(RULE_LINE_RE);
  if (!match) {
    throw new Error(`Invalid replacement rule: "${line.trim()}"`);
  }
  return Object.freeze({ from: match[1]!, to: match[2]! });
}

/** Parses AoC 2015 Day 19 replacement rules and target molecule into an immutable spec. */
export function parsePlantSpec(raw: string): PlantSpec {
  const sections = raw.trim().split(SECTION_SPLIT_RE);
  if (sections.length !== 2) {
    throw new Error(
      'Input must contain replacement rules followed by a blank line and a single target molecule',
    );
  }

  const ruleLines = sections[0]!.split(/\r?\n/);
  const rules = Object.freeze(ruleLines.map(parseRuleLine));
  const molecule = sections[1]!.trim();
  if (/\s/.test(molecule)) {
    throw new Error('Target molecule must be a single non-empty line without whitespace');
  }

  return Object.freeze({ rules, molecule });
}

/** Splits a molecule string into chemical element tokens (`[A-Z][a-z]*`) or single-char symbols. */
export function tokenizeMolecule(molecule: string): readonly string[] {
  if (molecule.length === 0) {
    throw new Error('Molecule must be non-empty');
  }
  return Object.freeze(molecule.match(TOKEN_RE)!);
}
