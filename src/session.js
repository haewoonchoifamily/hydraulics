// 회로 하나의 편집·운전 상태. 2D, 3D, 부품 실습이 모두 이것을 쓴다
import { tr } from './i18n.js';
import { PARTS, newPart, portOf, sanitize } from './parts.js';
import { Sim, DT } from './sim.js';

export const BOARD = { w: 1600, h: 960 };
const KIND = { air: '공압', oil: '유압', elec: '전기' };

export class Session {
  constructor({ locked = false, onChange = () => {}, toast = () => {} } = {}) {
    Object.assign(this, { locked, onChange, toast, running: false, speed: 1, sel: null, pending: null, rev: 0, undoStack: [], redoStack: [], acc: 0, history: [] });
    this.c = { parts: [], wires: [] };
    this.sim = new Sim(this.c);
  }
  load(c, keepUndo) {
    if (!keepUndo) { this.undoStack = []; this.redoStack = []; }
    this.c = c; this.sel = this.pending = null; this.running = false;
    this.sim = new Sim(c); this.history = []; this.touch();
  }
  touch(what = 'circuit') { this.rev++; this.onChange(what); }
  snap() {
    if (this.locked) return;
    this.undoStack.push(JSON.stringify(this.c));
    if (this.undoStack.length > 80) this.undoStack.shift();
    this.redoStack = [];
  }
  travel(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(this.c));
    this.c = sanitize(JSON.parse(from.pop()));
    this.sel = this.pending = null;
    this.sim.c = this.c; this.sim.rebuild(); this.touch();
  }
  undo() { this.travel(this.undoStack, this.redoStack); }
  redo() { this.travel(this.redoStack, this.undoStack); }
  topo() { this.sim.rebuild(); this.touch(); }

  part(id) { return this.c.parts.find((p) => p.id === id); }
  clamp(p) {
    const d = PARTS[p.type];
    p.x = Math.round(Math.min(BOARD.w - d.w, Math.max(0, p.x)) / 10) * 10;
    p.y = Math.round(Math.min(BOARD.h - d.h, Math.max(0, p.y)) / 10) * 10;
  }
  addPart(type, x, y) {
    if (this.locked) return null;
    this.snap();
    const d = PARTS[type];
    if (x === undefined) [x, y] = this.free(d);
    const p = newPart(type, x, y, {}, undefined, this.c.parts);
    const cyl = this.c.parts.find((q) => PARTS[q.type].isCyl);
    if (p.params.cyl && cyl) p.params.cyl = cyl.label;
    this.clamp(p); this.c.parts.push(p);
    this.sel = { part: p.id }; this.topo();
    return p;
  }
  free(d) {
    for (let y = 60; y < BOARD.h - d.h; y += 40) for (let x = 60; x < BOARD.w - d.w; x += 40) {
      const hit = this.c.parts.some((p) => { const q = PARTS[p.type]; return x < p.x + q.w + 40 && x + d.w + 40 > p.x && y < p.y + q.h + 40 && y + d.h + 40 > p.y; });
      if (!hit) return [x, y];
    }
    return [60, 60];
  }
  select(sel) { this.sel = sel; this.onChange('sel'); }
  remove() {
    if (this.locked || !this.sel) return;
    this.snap();
    if (this.sel.wire) this.c.wires = this.c.wires.filter((w) => w.id !== this.sel.wire);
    else {
      const pre = this.sel.part + '.';
      this.c.parts = this.c.parts.filter((p) => p.id !== this.sel.part);
      this.c.wires = this.c.wires.filter((w) => !w.a.startsWith(pre) && !w.b.startsWith(pre));
    }
    this.sel = this.pending = null; this.topo();
  }
  clickPort(key) {
    if (this.locked) return;
    if (!this.pending) { this.pending = key; this.onChange('sel'); return; }
    const from = this.pending; this.pending = null;
    if (from !== key) this.connect(from, key);
    this.onChange('sel');
  }
  connect(a, b) {
    const A = portOf(this.c, a), B = portOf(this.c, b);
    if (!A || !B) return false;
    if (A.kind !== B.kind) { this.toast(tr`${tr(KIND[A.kind])} 포트와 ${tr(KIND[B.kind])} 포트는 연결할 수 없습니다.`); return false; }
    if (this.c.wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a))) { this.toast(tr('이미 연결되어 있습니다.')); return false; }
    this.snap();
    let i = 1; while (this.c.wires.some((w) => w.id === 'w' + i)) i++;
    this.c.wires.push({ id: 'w' + i, a, b }); this.topo();
    return true;
  }
  setParam(p, k, v) { p.params[k] = v; this.touch('param'); }

  start() { this.sim = new Sim(this.c); this.history = []; this.running = true; this.acc = 0; this.onChange('run'); }
  stop() { this.running = false; this.sim = new Sim(this.c); this.onChange('run'); }
  op(id, key, v) { const s = this.sim.st[id]; if (this.running && s) { s[key] = v; this.onChange('op'); } }
  // 화면 위 부품을 누름: 동작을 시작하고, 놓을 때 부를 함수를 돌려준다
  press(id, key, val) {
    const p = this.part(id), o = p && PARTS[p.type].ops.find((q) => q.key === key);
    if (!o || !this.running) return null;
    const s = this.sim.st[id];
    if (o.type === 'hold') {
      if (s.lock) { s.lock = false; this.op(id, key, 0); return null; }
      this.op(id, key, 1);
      return () => { if (!s.lock) this.op(id, key, 0); };
    }
    if (o.type === 'toggle') this.op(id, key, s[key] ? 0 : 1);
    else this.op(id, key, s[key] === val || (val === undefined && s[key]) ? 0 : val ?? -1);
    return null;
  }
  signals() {
    const out = [];
    for (const p of this.c.parts) {
      const t = p.type, s = () => this.sim.st[p.id] || {};
      if (PARTS[t].isCyl) out.push({ id: p.id, name: tr`실린더 ${p.label} 위치`, unit: '%', min: 0, max: 100, get: () => (s().x || 0) / (p.params.stroke / 1000) * 100 });
      else if (t === 'gaugeair') out.push({ id: p.id, name: tr`${p.label} 압력`, unit: 'bar', min: 0, max: 8, get: () => this.sim.p(p.id, '1') });
      else if (t === 'gaugeoil') out.push({ id: p.id, name: tr`${p.label} 압력`, unit: 'bar', min: 0, max: 80, get: () => this.sim.p(p.id, '1') });
      else if (t === 'flowoil') out.push({ id: p.id, name: tr`${p.label} 유량`, unit: 'L/min', min: 0, max: 20, get: () => s().q || 0 });
      else if (t === 'motoroil') out.push({ id: p.id, name: tr`${p.label} 회전수`, unit: 'rpm', min: -1000, max: 1000, get: () => (s().v || 0) * 60 });
    }
    return out.slice(0, 5);
  }
  tick(real) {
    if (!this.running) return;
    this.acc += Math.min(real, 0.05) * this.speed;
    while (this.acc >= DT) {
      this.sim.step(); this.acc -= DT;
      if (Math.round(this.sim.t / DT) % 10 === 0) {
        this.history.push({ t: this.sim.t, v: Object.fromEntries(this.signals().map((g) => [g.id, g.get()])) });
        if (this.history.length > 600) this.history.shift();
      }
    }
  }
}
