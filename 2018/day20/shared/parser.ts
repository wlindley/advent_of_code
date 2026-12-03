import { RouteRegex } from './types';

function validateBody(body: string): void {
  let depth = 0;
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i]!;
    if (ch === '(') {
      depth += 1;
    } else if (ch === '|') {
      if (depth === 0) throw new SyntaxError(`Stray '|' outside branch at index ${i + 1}`);
    } else if (ch === ')') {
      if (depth === 0) throw new SyntaxError(`Unmatched ')' at index ${i + 1}`);
      depth -= 1;
    } else if (ch !== 'N' && ch !== 'S' && ch !== 'E' && ch !== 'W') {
      throw new SyntaxError(`Invalid route character '${ch}' at index ${i + 1}`);
    }
  }
  if (depth !== 0) {
    throw new SyntaxError(`Unclosed '(' in route regex (${depth} unclosed)`);
  }
}

/** Parses and validates an anchored `^...$` North Pole route regular expression. */
export function parseRouteRegex(raw: string): RouteRegex {
  const trimmed = raw.trim();
  if (trimmed.length < 2 || trimmed[0] !== '^' || trimmed[trimmed.length - 1] !== '$') {
    throw new SyntaxError("Route regex must start with '^' and end with '$'");
  }
  validateBody(trimmed.slice(1, -1));
  return new RouteRegex(trimmed);
}
