import { resolve } from 'node:path';

/** Standard staging directory for uploaded project files in Antigravity Remote Agents. */
export const REMOTE_UPLOAD_SESSION_PATH = '/home/antigravity/upload/.aoc-session';

/**
 * Resolves the AoC session cookie file path:
 * 1. Explicit `AOC_SESSION_PATH` environment override (relative to `cwd` or absolute).
 * 2. Local workspace `.aoc-session` when present.
 * 3. Antigravity Remote Agent uploaded `.aoc-session` when present.
 * 4. Default workspace `.aoc-session` path (produces standard missing-file guidance).
 */
export function resolveSessionPath(
  cwd: string,
  envSessionPath: string | undefined,
  fileExists: (path: string) => boolean,
): string {
  const override = envSessionPath?.trim();
  if (override) return resolve(cwd, override);
  const localPath = resolve(cwd, '.aoc-session');
  if (fileExists(localPath)) return localPath;
  if (fileExists(REMOTE_UPLOAD_SESSION_PATH)) return REMOTE_UPLOAD_SESSION_PATH;
  return localPath;
}
