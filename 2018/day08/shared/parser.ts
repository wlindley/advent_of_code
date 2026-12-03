import { LicenseNode, LicenseTree } from './types';

const NON_NEG_INT_RE = /^\d+$/;

interface WorkFrame {
  readonly id: number;
  readonly depth: number;
  readonly startToken: number;
  readonly expectedChildren: number;
  readonly metaCount: number;
  readonly children: LicenseNode[];
}

/** Parses whitespace-separated non-negative safe integers from raw license input. */
export function parseLicenseTokens(raw: string): readonly number[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new RangeError('License input cannot be empty');
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length < 2) {
    throw new RangeError('License input requires at least a 2-token root header');
  }
  const tokens: number[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]!;
    if (!NON_NEG_INT_RE.test(part)) {
      throw new SyntaxError(`Invalid license token at index ${i}: "${part}"`);
    }
    const value = Number(part);
    if (!Number.isSafeInteger(value)) {
      throw new RangeError(`License token at index ${i} exceeds safe integer range: "${part}"`);
    }
    tokens.push(value);
  }
  return Object.freeze(tokens);
}

function pushWorkFrame(
  tokens: readonly number[],
  cursor: number,
  depth: number,
  id: number,
  stack: WorkFrame[],
): number {
  if (cursor + 1 >= tokens.length) {
    throw new RangeError(`Unexpected end of license tokens reading header at index ${cursor}`);
  }
  stack.push({
    id,
    depth,
    startToken: cursor,
    expectedChildren: tokens[cursor]!,
    metaCount: tokens[cursor + 1]!,
    children: [],
  });
  return cursor + 2;
}

function finishWorkFrame(
  frame: WorkFrame,
  tokens: readonly number[],
  cursor: number,
  nodes: LicenseNode[],
  stack: WorkFrame[],
): number {
  if (cursor + frame.metaCount > tokens.length) {
    throw new RangeError(
      `Unexpected end of license tokens reading ${frame.metaCount} metadata entries at index ${cursor}`,
    );
  }
  const endCursor = cursor + frame.metaCount;
  const node = new LicenseNode({
    id: frame.id,
    depth: frame.depth,
    startToken: frame.startToken,
    endToken: endCursor,
    children: frame.children,
    metadata: tokens.slice(cursor, endCursor),
  });
  nodes[node.id] = node;
  if (stack.length > 0) {
    stack[stack.length - 1]!.children.push(node);
  }
  return endCursor;
}

/** Iteratively parses license tokens into an immutable LicenseTree without call-stack recursion. */
export function parseLicenseTree(raw: string): LicenseTree {
  const tokens = parseLicenseTokens(raw);
  const stack: WorkFrame[] = [];
  const nodes: LicenseNode[] = [];
  let nextId = 0;
  let cursor = pushWorkFrame(tokens, 0, 0, nextId++, stack);

  while (stack.length > 0) {
    const top = stack[stack.length - 1]!;
    if (top.children.length < top.expectedChildren) {
      cursor = pushWorkFrame(tokens, cursor, top.depth + 1, nextId++, stack);
      continue;
    }
    stack.pop();
    cursor = finishWorkFrame(top, tokens, cursor, nodes, stack);
  }
  if (cursor !== tokens.length) {
    throw new RangeError(`Trailing unconsumed license tokens starting at index ${cursor}`);
  }
  return new LicenseTree(nodes[0]!, nodes, tokens.length);
}
