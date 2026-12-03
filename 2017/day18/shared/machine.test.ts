import { describe, expect, it } from 'vitest';
import { ARITH_OPS, DuetVm, type DuetIoHandler } from './machine';
import { parseDuetProgram } from './parser';
import { FifoQueue } from './queue';

function makeIo(outcome: 'continue' | 'wait' | 'recovered'): DuetIoHandler {
  return {
    onSnd(value) {
      return `snd ${value}`;
    },
    onRcv(target, evalOp, writeReg) {
      if (outcome === 'continue' && target.kind === 'reg') {
        writeReg(target.name, evalOp(target) + 99n);
      }
      return { outcome, label: `rcv ${outcome}` };
    },
  };
}

describe('2017 Day 18 DuetVm', () => {
  it('initializes p with initialP and defaults other registers to 0n', () => {
    const vm = new DuetVm(1, 1n);
    const inbox = new FifoQueue<bigint>();
    expect(vm.id).toBe(1);
    expect(vm.ip).toBe(0);
    expect(vm.status).toBe('running');
    expect(vm.isHalted).toBe(false);
    expect(vm.sendCount).toBe(0);
    expect(vm.lastSound).toBeNull();
    expect(vm.readReg('p')).toBe(1n);
    expect(vm.readReg('a')).toBe(0n);

    for (let i = 0; i < 10; i += 1) {
      inbox.enqueue(BigInt(i));
    }
    const snap = vm.snapshot(['a', 'p'], inbox);
    expect(Object.isFrozen(snap)).toBe(true);
    expect(Object.isFrozen(snap.registers)).toBe(true);
    expect(snap.registers).toEqual({ a: 0n, p: 1n });
    expect(snap.inboxLength).toBe(10);
    expect(snap.inboxPreview).toEqual([0n, 1n, 2n, 3n, 4n, 5n, 6n, 7n]);
  });

  it('executes BigInt arithmetic accurately and throws on modulo by zero', () => {
    const huge = 1n << 70n;
    const prog = parseDuetProgram([`set a ${huge}`, 'mul a 3', 'add a 5', 'mod a 10'].join('\n'));
    const vm = new DuetVm(0, 0n);
    const io = makeIo('continue');

    expect(vm.step(prog.instructions, io)).toContain('set a');
    expect(vm.step(prog.instructions, io)).toContain('mul a');
    expect(vm.step(prog.instructions, io)).toContain('add a');
    expect(vm.step(prog.instructions, io)).toContain('mod a');
    expect(vm.readReg('a')).toBe((huge * 3n + 5n) % 10n);
    expect(vm.status).toBe('halted');
    expect(() => ARITH_OPS.mod(5n, 0n)).toThrow(/modulo by zero/i);
  });

  it('handles snd and all rcv outcomes (continue, wait, recovered)', () => {
    const prog = parseDuetProgram(['snd 7', 'rcv a', 'rcv a'].join('\n'));
    const vm = new DuetVm(0, 0n);

    expect(vm.step(prog.instructions, makeIo('continue'))).toBe('snd 7');
    expect(vm.lastSound).toBe(7n);
    expect(vm.sendCount).toBe(1);
    expect(vm.ip).toBe(1);

    expect(vm.step(prog.instructions, makeIo('wait'))).toBe('rcv wait');
    expect(vm.status).toBe('waiting');
    expect(vm.ip).toBe(1);

    vm.setBlocked(false);
    expect(vm.status).toBe('running');
    vm.setBlocked(true);
    expect(vm.status).toBe('waiting');

    expect(vm.step(prog.instructions, makeIo('continue'))).toBe('rcv continue');
    expect(vm.readReg('a')).toBe(99n);
    expect(vm.ip).toBe(2);

    expect(vm.step(prog.instructions, makeIo('recovered'))).toBe('rcv recovered');
    expect(vm.status).toBe('recovered');
    expect(vm.ip).toBe(2);
    expect(() => vm.step(prog.instructions, makeIo('continue'))).toThrow(/cannot step/i);
  });

  it('handles jgz literal/skip/negative/past-end/huge >2^100 jumps', () => {
    const prog = parseDuetProgram(['jgz 0 5', 'jgz -1 5', 'jgz 1 2', 'set a 9', 'jgz 1 -10'].join('\n'));
    const vm = new DuetVm(0, 0n);
    const io = makeIo('continue');

    expect(vm.step(prog.instructions, io)).toBe('jgz skip');
    expect(vm.step(prog.instructions, io)).toBe('jgz skip');
    expect(vm.step(prog.instructions, io)).toBe('jgz +2');
    expect(vm.ip).toBe(4);
    expect(vm.step(prog.instructions, io)).toBe('jgz -10');
    expect(vm.status).toBe('halted');
    expect(() => vm.step(prog.instructions, io)).toThrow(/cannot step/i);

    const hugeJump = parseDuetProgram(`jgz 1 ${1n << 120n}`);
    const vm2 = new DuetVm(0, 0n);
    vm2.step(hugeJump.instructions, io);
    expect(vm2.isHalted).toBe(true);

    const vm3 = new DuetVm(0, 0n);
    expect(vm3.step([], io)).toBe('halted');
    expect(vm3.isHalted).toBe(true);
  });
});
