import { FabricClaim, FabricPlan } from './types';

const CLAIM_LINE_PATTERN = /^#(\d+)\s*@\s*(\d+),(\d+):\s*(\d+)x(\d+)$/;

function parseClaimLine(line: string, lineNumber: number): FabricClaim {
  const match = CLAIM_LINE_PATTERN.exec(line);
  if (match === null) {
    throw new SyntaxError(`Invalid fabric claim at line ${lineNumber}: "${line}"`);
  }
  return new FabricClaim(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
  );
}

/** Parses newline-delimited AoC Day 3 fabric claims into an immutable FabricPlan. */
export function parseFabricPlan(raw: string): FabricPlan {
  const lines = raw.split(/\r?\n/);
  const claims: FabricClaim[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length > 0) {
      claims.push(parseClaimLine(trimmed, i + 1));
    }
  }
  return new FabricPlan(claims);
}
