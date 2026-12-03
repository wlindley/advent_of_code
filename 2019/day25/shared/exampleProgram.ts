const R_ROOM = 10000;
const R_L0 = 10001;
const R_L1 = 10002;
const R_L2 = 10003;
const R_STUCK = 10004;
const R_CH = 10005;
const R_IDX = 10006;
const R_CH0 = 10007;
const R_CH5 = 10008;
const R_W = 10009;
const R_TMP = 10010;

class TinyAsm {
  private readonly mem: number[] = [];
  private readonly labels = new Map<string, number>();
  private readonly patches: Array<readonly [number, string]> = [];

  mark(name: string): void { this.labels.set(name, this.mem.length); }
  jmp(label: string): void { this.mem.push(1105, 1); this.patches.push([this.mem.length, label]); this.mem.push(0); }
  jeq(addr: number, val: number, label: string): void {
    this.mem.push(1008, addr, val, R_TMP, 1005, R_TMP);
    this.patches.push([this.mem.length, label]);
    this.mem.push(0);
  }
  jlt(addr: number, val: number, label: string): void {
    this.mem.push(1007, addr, val, R_TMP, 1005, R_TMP);
    this.patches.push([this.mem.length, label]);
    this.mem.push(0);
  }
  mov(addr: number, val: number): void { this.mem.push(1101, val, 0, addr); }
  copy(dst: number, src: number): void { this.mem.push(101, 0, src, dst); }
  addImm(addr: number, val: number): void { this.mem.push(1001, addr, val, addr); }
  print(text: string): void {
    for (let i = 0; i < text.length; i += 1) this.mem.push(104, text.charCodeAt(i));
  }
  read(addr: number): void { this.mem.push(3, addr); }
  halt(): void { this.mem.push(99); }
  build(): string {
    for (const [pos, label] of this.patches) this.mem[pos] = this.labels.get(label)!;
    return this.mem.join(',');
  }
}

function emitRooms(asm: TinyAsm): void {
  asm.mark('show_room');
  asm.jeq(R_ROOM, 0, 'room_0');
  asm.jeq(R_ROOM, 1, 'room_1');
  asm.jmp('room_2');
  const rooms: ReadonlyArray<readonly [string, string, number, number, string]> = [
    ['room_0', '\n== Hull Breach ==\nDoors here lead:\n- north\n- east\n', R_L0, 0, '\nItems here:\n- pebble\n'],
    ['room_1', '\n== Storage ==\nDoors here lead:\n- south\n\nItems here:\n- molten lava\n', R_L1, 1, '- coin\n'],
    ['room_2', '\n== Security Checkpoint ==\nDoors here lead:\n- west\n- east\n\nItems here:\n- giant electromagnet\n', R_L2, 2, '- wrench\n'],
  ];
  for (const [lbl, header, reg, val, itemLine] of rooms) {
    asm.mark(lbl);
    asm.print(header);
    asm.jeq(reg, val, `${lbl}_item`);
    asm.jmp('prompt');
    asm.mark(`${lbl}_item`);
    asm.print(itemLine);
    asm.jmp('prompt');
  }
}

function emitReadLoop(asm: TinyAsm): void {
  asm.mark('prompt');
  asm.print('\nCommand?\n');
  asm.mov(R_IDX, 0);
  asm.mov(R_CH0, 0);
  asm.mov(R_CH5, 0);
  asm.mark('read_loop');
  asm.read(R_CH);
  asm.jeq(R_CH, 10, 'dispatch');
  asm.jeq(R_IDX, 0, 'save_0');
  asm.jmp('chk_5');
  asm.mark('save_0');
  asm.copy(R_CH0, R_CH);
  asm.mark('chk_5');
  asm.jeq(R_IDX, 5, 'save_5');
  asm.jmp('next_ch');
  asm.mark('save_5');
  asm.copy(R_CH5, R_CH);
  asm.mark('next_ch');
  asm.addImm(R_IDX, 1);
  asm.jmp('read_loop');
}

function emitDispatch(asm: TinyAsm): void {
  asm.mark('dispatch');
  asm.jeq(R_CH0, 110, 'cmd_n');
  asm.jeq(R_CH0, 115, 'cmd_s');
  asm.jeq(R_CH0, 119, 'cmd_w');
  asm.jeq(R_CH0, 101, 'cmd_e');
  asm.jeq(R_CH0, 116, 'cmd_take');
  asm.jeq(R_CH0, 100, 'cmd_drop');
  asm.jmp('prompt');
}

function emitMovement(asm: TinyAsm): void {
  asm.mark('stuck');
  asm.print("You can't move!! You're stuck to the floor!\n");
  asm.jmp('prompt');
  for (let r = 0; r < 3; r += 1) {
    asm.mark(`go_${r}`);
    asm.mov(R_ROOM, r);
    asm.jmp('show_room');
  }
  const simpleMoves: ReadonlyArray<readonly [string, number, string]> = [
    ['cmd_n', 0, 'go_1'],
    ['cmd_s', 1, 'go_0'],
    ['cmd_w', 2, 'go_0'],
  ];
  for (const [cmd, reqRoom, target] of simpleMoves) {
    asm.mark(cmd);
    asm.jeq(R_STUCK, 1, 'stuck');
    asm.jeq(R_ROOM, reqRoom, target);
    asm.jmp('prompt');
  }
  asm.mark('cmd_e');
  asm.jeq(R_STUCK, 1, 'stuck');
  asm.jeq(R_ROOM, 0, 'go_2');
  asm.jeq(R_ROOM, 2, 'sensor');
  asm.jmp('prompt');
}

function emitSensor(asm: TinyAsm): void {
  asm.mark('sensor');
  asm.mov(R_W, 0);
  const weights: ReadonlyArray<readonly [number, number, string]> = [[R_L0, 1, 'w0'], [R_L1, 2, 'w1'], [R_L2, 4, 'w2']];
  for (const [reg, w, lbl] of weights) {
    asm.jeq(reg, 99, lbl);
    asm.jmp(`${lbl}_done`);
    asm.mark(lbl);
    asm.addImm(R_W, w);
    asm.mark(`${lbl}_done`);
  }
  asm.print('== Pressure-Sensitive Floor ==\nAnalyzing...\n\nDoors here lead:\n- west\n\n');
  asm.jeq(R_W, 3, 'win');
  asm.jlt(R_W, 3, 'too_light');
  asm.print('Alert! Droids on this ship are lighter than the detected value!\n');
  asm.jmp('room_2');
  asm.mark('too_light');
  asm.print('Alert! Droids on this ship are heavier than the detected value!\n');
  asm.jmp('room_2');
  asm.mark('win');
  asm.print('Oh, hello! You should be able to get in by typing 84210 on the keypad at the main airlock.\n');
  asm.halt();
}

function emitTakeAndDrop(asm: TinyAsm): void {
  const safe: ReadonlyArray<readonly [number, number, string]> = [[112, R_L0, 'pebble'], [99, R_L1, 'coin'], [119, R_L2, 'wrench']];
  asm.mark('cmd_take');
  for (const [ch, , name] of safe) asm.jeq(R_CH5, ch, `tk_${name}`);
  asm.jeq(R_CH5, 109, 'tk_lava');
  asm.jeq(R_CH5, 103, 'tk_mag');
  asm.jmp('prompt');
  asm.mark('cmd_drop');
  for (const [ch, , name] of safe) asm.jeq(R_CH5, ch, `dr_${name}`);
  asm.jmp('prompt');
  for (const [, reg, name] of safe) {
    asm.mark(`tk_${name}`); asm.mov(reg, 99); asm.print(`You take the ${name}.\n`); asm.jmp('prompt');
    asm.mark(`dr_${name}`); asm.copy(reg, R_ROOM); asm.print(`You drop the ${name}.\n`); asm.jmp('prompt');
  }
  asm.mark('tk_lava'); asm.print('The molten lava is way too hot! You melt!\n'); asm.halt();
  asm.mark('tk_mag'); asm.mov(R_STUCK, 1); asm.print('You take the giant electromagnet.\n'); asm.jmp('prompt');
}

function buildExampleCryostasisProgram(): string {
  const asm = new TinyAsm();
  asm.mov(R_L1, 1);
  asm.mov(R_L2, 2);
  emitRooms(asm);
  emitReadLoop(asm);
  emitDispatch(asm);
  emitMovement(asm);
  emitSensor(asm);
  emitTakeAndDrop(asm);
  return asm.build();
}

export const EXAMPLE_PART1_ANSWER = '84210';
export const EXAMPLE_CRYOSTASIS_PROGRAM = buildExampleCryostasisProgram();
