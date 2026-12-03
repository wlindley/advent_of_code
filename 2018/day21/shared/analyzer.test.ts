import { describe, expect, it } from 'vitest';
import { IpProgram, SymbolicInstruction, parseIpProgram } from '../../shared/wristDevice';
import { REGISTER_COUNT, detectDivLoopKernel, detectHaltCheckSite } from './index';

function buildDivLoopLines(
  k: number,
  ip: number,
  q: number,
  tmp: number,
  div: number,
  d: number,
  swapAddr: boolean,
): string[] {
  const addrOp = swapAddr ? `addr ${ip} ${tmp} ${ip}` : `addr ${tmp} ${ip} ${ip}`;
  return [
    `seti 0 0 ${q}`,
    `addi ${q} 1 ${tmp}`,
    `muli ${tmp} ${d} ${tmp}`,
    `gtrr ${tmp} ${div} ${tmp}`,
    addrOp,
    `addi ${ip} 1 ${ip}`,
    `seti ${k + 8} 0 ${ip}`,
    `addi ${q} 1 ${q}`,
    `seti ${k} 0 ${ip}`,
  ];
}

describe('2018 Day 21 structural analyzer', () => {
  it('detects halt check sites in either operand order and rejects 0 or >1 sites', () => {
    const prog = parseIpProgram('#ip 2\neqrr 0 0 1\neqrr 1 3 4\neqrr 0 5 1', REGISTER_COUNT);
    const site = detectHaltCheckSite(prog);
    expect(site.ip).toBe(2);
    expect(site.compareReg).toBe(5);
    expect(site.resultReg).toBe(1);

    const rev = parseIpProgram('#ip 2\neqrr 3 0 4', REGISTER_COUNT);
    expect(detectHaltCheckSite(rev).compareReg).toBe(3);

    expect(() => detectHaltCheckSite(parseIpProgram('#ip 0\nseti 1 0 1', REGISTER_COUNT))).toThrow(RangeError);
    expect(() => detectHaltCheckSite(parseIpProgram('#ip 0\neqrr 1 0 2\neqrr 0 3 2', REGISTER_COUNT))).toThrow(RangeError);
  });

  it('detects div-loop kernels across registers and commutative addr, and rejects invalid shapes', () => {
    const lines = ['#ip 2', ...buildDivLoopLines(0, 2, 1, 3, 5, 4, true), 'seti 1 0 1'];
    const kernelProg = parseIpProgram(lines.join('\n'), REGISTER_COUNT);
    const kernel = detectDivLoopKernel(kernelProg);
    expect(kernel).not.toBeNull();
    expect(kernel!.entryIp).toBe(0);
    expect(kernel!.exitIp).toBe(9);
    expect(kernel!.divisor).toBe(4);

    expect(detectDivLoopKernel(parseIpProgram('#ip 0\neqrr 1 0 2', 4))).toBeNull();
    expect(detectDivLoopKernel(parseIpProgram('#ip 0\nseti 1 0 1', REGISTER_COUNT))).toBeNull();

    for (let i = 0; i < 9; i += 1) {
      const insts = kernelProg.instructions.slice();
      insts[i] = new SymbolicInstruction('seti', 99, 0, 0);
      expect(detectDivLoopKernel(new IpProgram(2, insts, REGISTER_COUNT))).toBeNull();
    }
    const lowDiv = parseIpProgram(['#ip 2', ...buildDivLoopLines(0, 2, 1, 3, 5, 1, false)].join('\n'), REGISTER_COUNT);
    expect(detectDivLoopKernel(lowDiv)).toBeNull();
    const dupReg = parseIpProgram(['#ip 2', ...buildDivLoopLines(0, 2, 1, 3, 1, 4, false)].join('\n'), REGISTER_COUNT);
    expect(detectDivLoopKernel(dupReg)).toBeNull();
  });
});
