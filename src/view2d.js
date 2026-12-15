// 2D 회로도: 표준 기호와 자동 배선
import { tr } from './i18n.js';
import { PARTS, portOf } from './parts.js';
import { BOARD } from './session.js';
import { wireColor, css } from './color.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const BACK = new Set(['lr', 'rl', 'ud', 'du']);

// ---- 배선 경로: 후보 중 짧고, 덜 꺾이고, 부품을 피하는 것을 고른다 ----
export function routeAll(c) {
  const rects = c.parts.map((p) => { const d = PARTS[p.type]; return [p.x + 4, p.y + 4, p.x + d.w - 4, p.y + d.h - 4]; });
  const done = [], out = {}, up = new Map();
  const root = (k) => { while (up.has(k)) k = up.get(k); return k; };
  for (const w of c.wires) { const a = root(w.a), b = root(w.b); if (a !== b) up.set(a, b); }
  for (const w of c.wires) {
    const A = portOf(c, w.a), B = portOf(c, w.b); if (!A || !B) continue;
    const a = [A.part.x + A.x, A.part.y + A.y], b = [B.part.x + B.x, B.part.y + B.y], da = DIR[A.dir], db = DIR[B.dir], S = 16;
    const p = [a[0] + da[0] * S, a[1] + da[1] * S], q = [b[0] + db[0] * S, b[1] + db[1] * S], cand = [];
    const xs = new Set([(p[0] + q[0]) / 2]), ys = new Set([(p[1] + q[1]) / 2]);
    for (let i = 0; i <= 5; i++) {
      for (const v of [p[0], q[0]]) { xs.add(v + i * 12); xs.add(v - i * 12); }
      for (const v of [p[1], q[1]]) { ys.add(v + i * 12); ys.add(v - i * 12); }
    }
    for (const r of rects) { xs.add(r[0] - 16); xs.add(r[2] + 16); ys.add(r[1] - 18); ys.add(r[3] + 18); }
    for (const x of xs) cand.push([[x, p[1]], [x, q[1]]]);
    for (const y of ys) cand.push([[p[0], y], [q[0], y]]);
    const net = root(w.a); let best = null, bc = Infinity;
    const score = (line) => {
      let cost = 0, last = null;
      for (let i = 1; i < line.length; i++) {
        const [x1, y1] = line[i - 1], [x2, y2] = line[i], len = Math.abs(x2 - x1) + Math.abs(y2 - y1); if (len < 0.5) continue;
        const dir = Math.abs(x2 - x1) > 0.5 ? (x2 > x1 ? 'r' : 'l') : y2 > y1 ? 'd' : 'u', hor = dir === 'l' || dir === 'r';
        if (last && last !== dir) cost += BACK.has(last + dir) ? 400 : 22;
        last = dir; cost += len;
        if (cost > bc) return cost;
        const lx = Math.min(x1, x2), hx = Math.max(x1, x2), ly = Math.min(y1, y2), hy = Math.max(y1, y2);
        for (const r of rects) if (hx > r[0] && lx < r[2] && hy > r[1] && ly < r[3]) cost += 260;
        if (lx < 0 || ly < 0) cost += 200;
        for (const s of done) {
          if (s.net === net) continue;
          if (s.hor === hor) {
            if (hor ? Math.abs(s.y1 - y1) < 7 && Math.min(s.x2, hx) - Math.max(s.x1, lx) > 2 : Math.abs(s.x1 - x1) < 7 && Math.min(s.y2, hy) - Math.max(s.y1, ly) > 2) cost += 160;
          } else if (hor ? s.x1 > lx && s.x1 < hx && s.y1 < y1 && s.y2 > y1 : s.y1 > ly && s.y1 < hy && s.x1 < x1 && s.x2 > x1) cost += 14;
        }
      }
      return cost;
    };
    const tryLine = (m) => { const l = [a, p, ...m, q, b], k = score(l); if (k < bc) { bc = k; best = l; } };
    if (a[0] === b[0] || a[1] === b[1]) { best = [a, b]; bc = score(best); }      // 나란한 포트는 곧바로
    cand.forEach(tryLine);
    if (bc > 260) for (const x of xs) for (const y of ys) { tryLine([[x, p[1]], [x, y], [q[0], y]]); tryLine([[p[0], y], [x, y], [x, q[1]]]); }   // 막히면 더 꺾는 경로
    const line = [];
    for (const v of best) {
      const n = line.length, u = line[n - 1], t = line[n - 2];
      if (u && u[0] === v[0] && u[1] === v[1]) continue;
      if (t && ((t[0] === u[0] && u[0] === v[0]) || (t[1] === u[1] && u[1] === v[1]))) line[n - 1] = v; else line.push(v);
    }
    for (let i = 1; i < line.length; i++) {
      const [x1, y1] = line[i - 1], [x2, y2] = line[i];
      done.push({ net, hor: Math.abs(x2 - x1) > Math.abs(y2 - y1), x1: Math.min(x1, x2), x2: Math.max(x1, x2), y1: Math.min(y1, y2), y2: Math.max(y1, y2) });
    }
    out[w.id] = line;
  }
  return out;
}

// 드래그 공통 처리
export function drag(move, up) {
  const mv = (e) => move && move(e);
  const fin = (e) => { removeEventListener('pointermove', mv); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); if (up) up(e); };
  addEventListener('pointermove', mv); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
}

export class View2D {
  constructor(host, session, { fixed = false } = {}) {
    Object.assign(this, { s: session, host, fixed, rev: -1, off: {}, vb: [0, 0, 1000, 600] });
    this.svg = el('svg', { class: 'v2d', tabindex: 0, role: 'application', 'aria-label': tr('2D 회로도') }, host);
    if (!fixed) {
      const pat = el('pattern', { id: 'grid', width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, el('defs', {}, this.svg));
      el('circle', { cx: 1, cy: 1, r: 1, class: 'dot' }, pat);
      el('rect', { width: BOARD.w, height: BOARD.h, class: 'sheet' }, this.svg);
      el('rect', { width: BOARD.w, height: BOARD.h, fill: 'url(#grid)' }, this.svg);
    }
    this.gW = el('g', {}, this.svg); this.gP = el('g', {}, this.svg); this.rubber = el('path', { class: 'rubber' }, this.svg);
    this.events();
  }
  fit() {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const p of this.s.c.parts) {
      const d = PARTS[p.type];
      b[0] = Math.min(b[0], p.x); b[1] = Math.min(b[1], p.y); b[2] = Math.max(b[2], p.x + d.w + (d.shape === 'valve' ? 60 : 10)); b[3] = Math.max(b[3], p.y + d.h);
    }
    if (b[0] > b[2]) this.vb = [0, 0, 1000, 600];
    else {
      const m = this.fixed ? 34 : 60, w = Math.max(b[2] - b[0] + 2 * m, this.fixed ? 300 : 700), top = this.fixed ? 0 : 50, h = Math.max(b[3] - b[1] + 2 * m + top, this.fixed ? 200 : 420);
      this.vb = [(b[0] + b[2] - w) / 2, (b[1] + b[3] - h - top) / 2, w, h];
    }
    this.applyBox();
  }
  applyBox() { this.svg.setAttribute('viewBox', this.vb.map((v) => v.toFixed(1)).join(' ')); }
  zoom(f, cx, cy) {
    const [x, y, w, h] = this.vb, nw = Math.min(2600, Math.max(260, w * f)), k = nw / w;
    cx ??= x + w / 2; cy ??= y + h / 2;
    this.vb = [cx - (cx - x) * k, cy - (cy - y) * k, nw, h * k]; this.applyBox();
  }
  toBoard(cx, cy) { const m = this.svg.getScreenCTM(); if (!m) return null; const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()); return [p.x, p.y]; }

  events() {
    const S = this.s, svg = this.svg;
    svg.addEventListener('pointerdown', (e) => {
      if (e.button > 1) return;
      svg.focus({ preventScroll: true });
      const t = e.target, pk = t.closest('[data-port]')?.dataset.port, g = t.closest('[data-part]'), w = t.closest('[data-wire]'), op = t.closest('[data-op]');
      const at = this.toBoard(e.clientX, e.clientY), far = (ev) => Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 6;
      if (pk && !S.locked) {
        e.preventDefault();
        const first = !S.pending; S.clickPort(pk); this.cursor = at;
        if (first) drag((ev) => { this.cursor = this.toBoard(ev.clientX, ev.clientY); }, (ev) => {
          if (!far(ev)) return;
          const k = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-port]')?.dataset.port;
          if (k && k !== pk) S.clickPort(k); else { S.pending = null; S.onChange('sel'); }
        });
      } else if (op && S.running) {
        e.preventDefault();
        const id = g.dataset.part, rel = S.press(id, op.dataset.op, op.dataset.val === undefined ? undefined : +op.dataset.val);
        S.select({ part: id }); if (rel) drag(null, rel);
      } else if (g) {
        S.pending = null; S.select({ part: g.dataset.part });
        if (S.locked) return;
        const p = S.part(g.dataset.part), ox = p.x, oy = p.y; let moved = false;
        drag((ev) => {
          if (!moved && !far(ev)) return;
          if (!moved) { S.snap(); moved = true; }
          const q = this.toBoard(ev.clientX, ev.clientY); p.x = ox + q[0] - at[0]; p.y = oy + q[1] - at[1]; S.clamp(p); S.rev++;
        }, () => moved && S.touch('move'));
      } else if (w) { S.pending = null; S.select({ wire: w.dataset.wire }); } else {
        S.pending = null; S.select(null);
        if (this.fixed) return;
        const v0 = this.vb.slice(), k = svg.getScreenCTM().a; svg.classList.add('pan');
        drag((ev) => { this.vb = [v0[0] - (ev.clientX - e.clientX) / k, v0[1] - (ev.clientY - e.clientY) / k, v0[2], v0[3]]; this.applyBox(); }, () => svg.classList.remove('pan'));
      }
    });
    svg.addEventListener('pointermove', (e) => { if (S.pending) this.cursor = this.toBoard(e.clientX, e.clientY); });
    if (!this.fixed) svg.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, ...this.toBoard(e.clientX, e.clientY)); }, { passive: false });
  }

  relabel() { this.svg.setAttribute('aria-label', tr('2D 회로도')); this.rebuild(); }
  rebuild() {
    const c = this.s.c, routes = routeAll(c), cnt = {};
    this.rev = this.s.rev; this.gW.replaceChildren(); this.gP.replaceChildren(); this.wires = {}; this.parts = {};
    for (const w of c.wires) {
      if (!routes[w.id]) continue;
      const d = 'M' + routes[w.id].map((p) => p.map((v) => +v.toFixed(1)).join(' ')).join('L'), g = el('g', { 'data-wire': w.id }, this.gW);
      el('path', { d, class: 'wirehit' }, g);
      this.wires[w.id] = { g, line: el('path', { d, class: 'wire' }, g), flow: el('path', { d, class: 'flow' }, g) };
      for (const k of [w.a, w.b]) cnt[k] = (cnt[k] || 0) + 1;
    }
    for (const p of c.parts) {
      const d = PARTS[p.type], g = el('g', { 'data-part': p.id, transform: `translate(${p.x} ${p.y})`, class: 'part' }, this.gP);
      el('title', {}, g).textContent = `${p.label} ${tr(d.name)}`;
      el('rect', { x: -6, y: -6, width: d.w + 12, height: d.h + 12, rx: 4, class: 'frame' }, g);
      const sym = el('g', { class: 'sym' }, g);
      el('text', { x: 0, y: -10, class: 'label' }, g).textContent = p.label;
      for (const [n, q] of Object.entries(d.ports)) {
        const k = p.id + '.' + n, pg = el('g', { 'data-port': k, class: 'port ' + q.kind, transform: `translate(${q.x} ${q.y})` }, g);
        el('circle', { r: 10, class: 'porthit' }, pg);
        el('circle', { r: cnt[k] > 1 ? 4.6 : 3.8, class: 'pdot' + (cnt[k] ? ' used' : '') }, pg);
        el('title', {}, pg).textContent = `${p.label}.${n} ${tr(q.desc)}`;
      }
      this.parts[p.id] = { g, sym, html: '' };
    }
  }
  frame(dt) {
    const S = this.s; if (this.rev !== S.rev) this.rebuild();
    const flow = S.running ? S.sim.flowsByWire() : {};
    for (const p of S.c.parts) {
      const v = this.parts[p.id], h = PARTS[p.type].sym(p, S.sim.st[p.id], S.sim);
      if (h !== v.html) { v.sym.innerHTML = h; v.html = h; }
      v.g.classList.toggle('sel', S.sel?.part === p.id);
    }
    const kind = S.pending && portOf(S.c, S.pending)?.kind;
    for (const k of ['air', 'oil', 'elec']) this.svg.classList.toggle('want-' + k, kind === k);
    this.svg.classList.toggle('live', S.running);
    for (const w of S.c.wires) {
      const v = this.wires[w.id]; if (!v) continue;
      const c = wireColor(S, w), col = css(c.rgb);
      if (v.col !== col) { v.col = col; v.line.style.stroke = col; }
      v.line.classList.toggle('elec', c.kind === 'elec'); v.g.classList.toggle('sel', S.sel?.wire === w.id);
      const q = flow[w.id] || 0, on = c.kind !== 'elec' && Math.abs(q) > (c.kind === 'air' ? 1.5 : 0.1);
      if (on !== v.on) { v.on = on; v.flow.style.display = on ? 'inline' : 'none'; }
      if (on) {
        const sp = Math.sign(q) * Math.min(160, 30 + Math.abs(q) * (c.kind === 'air' ? 0.5 : 9)) * S.speed;
        this.off[w.id] = ((this.off[w.id] || 0) - sp * dt) % 22; v.flow.style.strokeDashoffset = this.off[w.id];
      }
    }
    const a = S.pending && this.cursor && portOf(S.c, S.pending);
    if (a) this.rubber.setAttribute('d', `M${a.part.x + a.x} ${a.part.y + a.y}L${this.cursor.join(' ')}`);
    this.rubber.style.display = a ? 'inline' : 'none';
  }
}
