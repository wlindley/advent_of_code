import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REMOTE_UPLOAD_SESSION_PATH, resolveSessionPath } from './sessionPath';

describe('resolveSessionPath', () => {
  it('prefers explicit AOC_SESSION_PATH override over local and remote paths', () => {
    const exists = () => true;
    expect(resolveSessionPath('/repo', '  /custom/cookie  ', exists)).toBe('/custom/cookie');
    expect(resolveSessionPath('/repo', 'secrets/.aoc-session', exists)).toBe(resolve('/repo', 'secrets/.aoc-session'));
  });

  it('uses local .aoc-session when present and falls back to Remote Agent upload path', () => {
    const localPath = resolve('/repo', '.aoc-session');
    expect(resolveSessionPath('/repo', undefined, (p) => p === localPath)).toBe(localPath);
    expect(resolveSessionPath('/repo', '   ', (p) => p === REMOTE_UPLOAD_SESSION_PATH)).toBe(
      REMOTE_UPLOAD_SESSION_PATH,
    );
  });

  it('returns default local path when neither local nor uploaded session exists', () => {
    const localPath = resolve('/repo', '.aoc-session');
    expect(resolveSessionPath('/repo', undefined, () => false)).toBe(localPath);
  });
});
