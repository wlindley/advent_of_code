import { AssemblyGraph, createStepDependency, type StepDependency } from './types';

const STEP_LINE_RE = /^Step ([A-Z]) must be finished before step ([A-Z]) can begin\.$/;

function parseAssemblyLine(line: string, lineNumber: number): StepDependency {
  const match = STEP_LINE_RE.exec(line);
  if (match === null) {
    throw new SyntaxError(`Invalid assembly step at line ${lineNumber}: "${line}"`);
  }
  return createStepDependency(match[1]!, match[2]!);
}

/** Parses sleigh step instructions into an immutable deduplicated AssemblyGraph. */
export function parseAssemblyGraph(raw: string): AssemblyGraph {
  const lines = raw.split(/\r?\n/);
  const edges: StepDependency[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i]!.trim();
    if (trimmed.length === 0) continue;
    edges.push(parseAssemblyLine(trimmed, i + 1));
  }
  return new AssemblyGraph(edges);
}
