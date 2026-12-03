import { describe, expect, it } from 'vitest';
import { parseIpv7Addresses } from './parser';
import {
  findAbas,
  findAbbas,
  Ipv7Solver,
  SSL_PROTOCOL_POLICY,
  TLS_PROTOCOL_POLICY,
} from './protocol';

const TLS_EXAMPLES = [
  'abba[mnop]qrst',
  'abcd[bddb]xyyx',
  'aaaa[qwer]tyui',
  'ioxxoj[asdfgh]zxcvbn',
].join('\n');

const SSL_EXAMPLES = [
  'aba[bab]xyz',
  'xyx[xyx]xyx',
  'aaa[kek]eke',
  'zazbz[bzb]cdb',
].join('\n');

describe('IPv7 pattern detection', () => {
  it('finds all 4-character ABBA windows including overlaps', () => {
    expect(findAbbas('abba')).toEqual(['abba']);
    expect(findAbbas('ioxxoj')).toEqual(['oxxo']);
    expect(findAbbas('aaaa')).toEqual([]);
    expect(findAbbas('xyyxxy')).toEqual(['xyyx', 'yxxy']);
    expect(findAbbas('abc')).toEqual([]);
  });

  it('finds all 3-character ABA windows including overlaps', () => {
    expect(findAbas('aba')).toEqual(['aba']);
    expect(findAbas('zazbz')).toEqual(['zaz', 'zbz']);
    expect(findAbas('aaa')).toEqual([]);
    expect(findAbas('ab')).toEqual([]);
  });
});

describe('IPv7 protocol policies', () => {
  it('evaluates TLS support across official examples', () => {
    const parsed = parseIpv7Addresses(TLS_EXAMPLES);
    const results = parsed.map((addr) => TLS_PROTOCOL_POLICY.evaluate(addr));

    expect(results[0]!.supported).toBe(true);
    expect(results[0]!.supernetMatches).toEqual(['abba']);
    expect(results[0]!.hypernetMatches).toEqual([]);
    expect(results[0]!.reason).toContain('Supported');
    expect(Object.isFrozen(results[0])).toBe(true);

    expect(results[1]!.supported).toBe(false);
    expect(results[1]!.hypernetMatches).toEqual(['bddb']);
    expect(results[1]!.reason).toContain('hypernet ABBA');

    expect(results[2]!.supported).toBe(false);
    expect(results[2]!.reason).toContain('no supernet ABBA');

    expect(results[3]!.supported).toBe(true);
    expect(results[3]!.supernetMatches).toEqual(['oxxo']);
  });

  it('evaluates SSL support across official examples and deduplicates repeated pairs', () => {
    const parsed = parseIpv7Addresses(`${SSL_EXAMPLES}\naba[bab]xyz[bab]\nabc[def]ghi`);
    const results = parsed.map((addr) => SSL_PROTOCOL_POLICY.evaluate(addr));

    expect(results[0]!.supported).toBe(true);
    expect(results[0]!.supernetMatches).toEqual(['aba']);
    expect(results[0]!.hypernetMatches).toEqual(['bab']);
    expect(results[0]!.reason).toContain('aba/bab');

    expect(results[1]!.supported).toBe(false);
    expect(results[1]!.reason).toContain('no matching hypernet BAB');

    expect(results[2]!.supported).toBe(true);
    expect(results[2]!.supernetMatches).toEqual(['eke']);
    expect(results[2]!.hypernetMatches).toEqual(['kek']);

    expect(results[3]!.supported).toBe(true);
    expect(results[3]!.supernetMatches).toEqual(['zbz']);
    expect(results[3]!.hypernetMatches).toEqual(['bzb']);

    expect(results[4]!.supported).toBe(true);
    expect(results[4]!.supernetMatches).toEqual(['aba']);
    expect(results[4]!.hypernetMatches).toEqual(['bab']);

    expect(results[5]!.supported).toBe(false);
    expect(results[5]!.reason).toContain('no supernet ABA');
  });
});

describe('Ipv7Solver', () => {
  it('solves TLS and SSL counts and exposes mode', () => {
    const tlsSolver = new Ipv7Solver(TLS_PROTOCOL_POLICY);
    const sslSolver = new Ipv7Solver(SSL_PROTOCOL_POLICY);

    expect(tlsSolver.mode).toBe('tls');
    expect(sslSolver.mode).toBe('ssl');

    expect(tlsSolver.solve(tlsSolver.parse(TLS_EXAMPLES))).toBe(2);
    expect(sslSolver.solve(sslSolver.parse(SSL_EXAMPLES))).toBe(3);
  });

  it('produces frozen full and sampled traces with accurate running counts', () => {
    const solver = new Ipv7Solver(TLS_PROTOCOL_POLICY);
    const parsed = solver.parse(TLS_EXAMPLES);

    const fullTrace = solver.trace(parsed);
    expect(Object.isFrozen(fullTrace)).toBe(true);
    expect(fullTrace).toHaveLength(4);
    expect(fullTrace.map((f) => f.supportedSoFar)).toEqual([1, 1, 1, 2]);
    expect(fullTrace[3]!.step).toBe(4);
    expect(fullTrace[3]!.totalAddresses).toBe(4);
    expect(Object.isFrozen(fullTrace[0])).toBe(true);

    const sampled = solver.trace(parsed, { maxSteps: 2 });
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.step).toBe(1);
    expect(sampled[0]!.supportedSoFar).toBe(1);
    expect(sampled[1]!.step).toBe(4);
    expect(sampled[1]!.supportedSoFar).toBe(2);

    expect(solver.trace([])).toEqual([]);
    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
  });
});
