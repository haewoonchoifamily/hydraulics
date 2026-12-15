// 유공압·전기 회로 계산 엔진 (화면과 무관, Node에서도 동작)
// 단위: 압력 bar(게이지), 유량 L/min(공압은 NL/min), 면적 cm², 길이 m, 힘 N, 시간 s
import { tr } from './i18n.js';
import { PARTS } from './parts.js';

export const DT = 0.002;
const BULK = 3000;          // 유압유 + 호스의 유효 체적탄성계수
const H = 1e-5;

// ---- 유량식: (p1, p2) → 1에서 2로 흐르는 유량 ----
export const oilOrifice = (K) => (a, b) => { const d = a - b; return K * d / Math.sqrt(Math.abs(d) + 0.05); };
export const airOrifice = (K) => (a, b) => {
  const s = a >= b ? 1 : -1;
  const hi = Math.max(a, b) + 1, lo = Math.max(Math.min(a, b) + 1, 0.02);
  const d = hi - lo;
  if (lo < hi / 2) return s * K * hi / 2;                         // 음속 막힘
  return s * K * d * Math.sqrt(lo) / Math.sqrt(d + 0.005);
};
export const orifice = (kind, K) => (kind === 'air' ? airOrifice(K) : oilOrifice(K));

class UF {
  constructor() { this.m = new Map(); }
  find(k) {
    if (!this.m.has(k)) this.m.set(k, k);
    let r = k; while (this.m.get(r) !== r) r = this.m.get(r);
    while (this.m.get(k) !== r) { const n = this.m.get(k); this.m.set(k, r); k = n; }
    return r;
  }
  join(a, b) { this.m.set(this.find(a), this.find(b)); }
}

export class Sim {
  constructor(circuit) {
    this.c = circuit;
    this.t = 0;
    this.st = {};
    this.on = true;
    this.pNode = []; this.nodeOf = new Map(); this.kind = []; this.pf = new Map();
    this.v = {};              // 기계 속도(피스톤 m/s, 모터 rev/s)
    this.volt = new Map(); this.short = false;
    this.rebuild();
  }

  // 배선이 바뀌면 절점을 다시 묶는다. 부품 상태와 압력은 이어받는다.
  rebuild() {
    const c = this.c, old = this.nodeOf, oldP = this.pNode;
    this.byId = new Map(c.parts.map((p) => [p.id, p]));
    for (const id of Object.keys(this.st)) if (!this.byId.has(id)) { delete this.st[id]; delete this.v[id]; }
    for (const p of c.parts) if (!this.st[p.id]) this.st[p.id] = PARTS[p.type].init(p);
    const uf = new UF();
    const edges = [];
    for (const w of c.wires) { uf.join(w.a, w.b); edges.push({ a: w.a, b: w.b, id: w.id }); }
    for (const p of c.parts) for (const [a, b] of PARTS[p.type].joins || []) {
      uf.join(p.id + '.' + a, p.id + '.' + b); edges.push({ a: p.id + '.' + a, b: p.id + '.' + b });
    }
    this.nodeOf = new Map(); this.kind = []; const roots = new Map(), sums = [];
    this.vol0 = [];
    for (const p of c.parts) {
      const d = PARTS[p.type];
      for (const [pid, po] of Object.entries(d.ports)) {
        if (po.kind === 'elec') continue;
        const key = p.id + '.' + pid, r = uf.find(key);
        let n = roots.get(r);
        if (n === undefined) { n = this.kind.length; roots.set(r, n); this.kind.push(po.kind); sums.push([0, 0]); this.vol0.push(0); }
        this.nodeOf.set(key, n);
        this.vol0[n] += po.kind === 'air' ? 0.004 : 0.04;
        if (old.has(key)) { sums[n][0] += oldP[old.get(key)]; sums[n][1]++; }
      }
    }
    this.pNode = sums.map(([s, k]) => (k ? s / k : 0));
    this.edges = edges;
    // 호스별 유량 계산용 신장 트리
    const adj = new Map();
    edges.forEach((e, i) => {
      for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) { if (!adj.has(x)) adj.set(x, []); adj.get(x).push([y, i]); }
    });
    this.tree = []; const seen = new Set();
    for (const root of adj.keys()) {
      if (seen.has(root)) continue;
      seen.add(root); const order = [root];
      for (let q = 0; q < order.length; q++) for (const [y, i] of adj.get(order[q])) {
        if (seen.has(y)) continue;
        seen.add(y); order.push(y); this.tree.push({ parent: order[q], child: y, e: i });
      }
    }
    this.wireFlow = {};
  }

  // ---- 값 읽기 ----
  p(id, port) { const n = this.nodeOf.get(id + '.' + port); return n === undefined ? 0 : this.pNode[n]; }
  q(id, port) { return this.pf.get(id + '.' + port) || 0; }       // + = 부품으로 들어감
  live(id, port) { return this.volt.get(id + '.' + port) || 0; }  // 1 = 24 V, -1 = 0 V, 0 = 연결 없음

  cylinder(label) {
    const all = this.c.parts.filter((p) => PARTS[p.type].isCyl);
    return all.find((p) => p.label === label) || all[0];
  }
  // 롤러·리밋 스위치가 눌렸는지
  sensed(part) {
    const cyl = this.cylinder(part.params.cyl);
    if (!cyl) return false;
    const f = this.st[cyl.id].x / (cyl.params.stroke / 1000);
    return part.params.at === 'in' ? f < 0.02 : f > 0.98;
  }

  electric() {
    const uf = new UF(); const c = this.c; let plus = [], minus = [];
    for (const w of c.wires) uf.join(w.a, w.b);
    for (const p of c.parts) {
      const d = PARTS[p.type];
      if (d.contacts) for (const [a, b] of d.contacts(p, this.st[p.id], this)) uf.join(p.id + '.' + a, p.id + '.' + b);
      if (p.type === 'power24') { plus.push(p.id + '.+'); minus.push(p.id + '.-'); }
    }
    const P = new Set(plus.map((k) => uf.find(k))), M = new Set(minus.map((k) => uf.find(k)));
    this.short = [...P].some((r) => M.has(r));
    const on = this.on && !this.short;
    this.volt = new Map();
    for (const p of c.parts) {
      const d = PARTS[p.type];
      for (const [pid, po] of Object.entries(d.ports)) if (po.kind === 'elec') {
        const r = uf.find(p.id + '.' + pid);
        this.volt.set(p.id + '.' + pid, on && P.has(r) ? 1 : M.has(r) ? -1 : 0);
      }
      for (const [key, a, b] of d.loads || []) {
        const x = this.volt.get(p.id + '.' + a), y = this.volt.get(p.id + '.' + b);
        this.st[p.id][key] = on && x * y === -1;
      }
    }
  }

  step(dt = DT) {
    const c = this.c;
    this.electric();
    for (const p of c.parts) { const d = PARTS[p.type]; if (d.update) d.update(p, this.st[p.id], this, dt); }
    this.fluid(dt);
    this.t += dt;
  }

  fluid(dt) {
    const N = this.kind.length; if (!N) return;
    const flows = [], mech = [];
    for (const part of this.c.parts) {
      const d = PARTS[part.type]; if (!d.fluid) continue;
      const id = part.id;
      const node = (port) => (port === null ? -1 : this.nodeOf.get(id + '.' + port));
      d.fluid(part, this.st[id], {
        sim: this, on: this.on,
        wired: (port) => this.wired(id + '.' + port),
        p: (port) => this.p(id, port),
        flow: (a, b, fn) => flows.push({ a: node(a), b: node(b), fn, ka: a && id + '.' + a, kb: b && id + '.' + b }),
        mech: (m) => mech.push({ ...m, id, na: node(m.pa), nb: m.pb ? node(m.pb) : -1, v0: this.v[id] || 0 }),
      });
    }
    const M = mech.length, U = N + M;
    const p0 = this.pNode, x = new Float64Array(U);
    for (let i = 0; i < N; i++) x[i] = p0[i];
    mech.forEach((m, j) => { x[N + j] = m.v0; });
    const V0 = this.vol0.slice();
    for (const m of mech) { V0[m.na] += m.volA; if (m.nb >= 0) V0[m.nb] += m.volB; }
    const cap = 60 / dt;
    const J = []; for (let i = 0; i < U; i++) J.push(new Float64Array(U + 1));

    for (let it = 0; it < 25; it++) {
      for (const r of J) r.fill(0);
      const V = V0.slice();
      mech.forEach((m, j) => { V[m.na] += m.kA * x[N + j] / cap; if (m.nb >= 0) V[m.nb] -= m.kB * x[N + j] / cap; });
      for (let i = 0; i < N; i++) {
        const R = J[i];
        if (this.kind[i] === 'air') {
          R[U] += ((x[i] + 1) * V[i] - (p0[i] + 1) * V0[i]) * cap; R[i] += V[i] * cap;
        } else {
          R[U] += V0[i] / BULK * (x[i] - p0[i]) * cap; R[i] += V0[i] / BULK * cap;
          if (x[i] < -0.6) { R[U] += 60 * (x[i] + 0.6); R[i] += 60; }      // 공동현상: 더 낮은 압력은 버티지 못함
        }
      }
      for (const f of flows) {
        const a = f.a < 0 ? 0 : x[f.a], b = f.b < 0 ? 0 : x[f.b];
        const q = f.fn(a, b), da = (f.fn(a + H, b) - q) / H, db = (f.fn(a, b + H) - q) / H;
        if (f.a >= 0) { J[f.a][U] += q; J[f.a][f.a] += da; if (f.b >= 0) J[f.a][f.b] += db; }
        if (f.b >= 0) { J[f.b][U] -= q; J[f.b][f.b] -= db; if (f.a >= 0) J[f.b][f.a] -= da; }
      }
      mech.forEach((m, j) => {
        const k = N + j, v = x[k], R = J[k];
        const dens = (n) => (this.kind[n] === 'air' ? x[n] + 1 : 1);
        if (this.kind[m.na] === 'oil') J[m.na][U] += m.kA * v;
        J[m.na][k] += m.kA * dens(m.na);
        if (m.nb >= 0) { if (this.kind[m.nb] === 'oil') J[m.nb][U] -= m.kB * v; J[m.nb][k] -= m.kB * dens(m.nb); }
        const pb = m.nb >= 0 ? x[m.nb] : 0, s = Math.sqrt(v * v + m.vs * m.vs);
        let F = m.mass * (v - m.v0) / dt - m.fA * x[m.na] + m.fB * pb + m.load + m.fric * v / s + m.visc * v;
        let dF = m.mass / dt + m.fric * m.vs * m.vs / (s * s * s) + m.visc;
        const xn = m.x + v * dt;
        if (m.spring) { F += m.spring[0] + m.spring[1] * xn; dF += m.spring[1] * dt; }
        if (m.max !== undefined) {
          const ks = 2e8;                    // 끝단은 아주 딱딱한 스프링: 닿으면 속도가 0이 된다
          if (xn < 0) { F += ks * xn; dF += ks * dt; } else if (xn > m.max) { F += ks * (xn - m.max); dF += ks * dt; }
        }
        R[U] += F; R[k] += dF; R[m.na] -= m.fA; if (m.nb >= 0) R[m.nb] += m.fB;
      });
      solve(J, U);
      const damp = it < 8 ? 1 : it < 16 ? 0.5 : 0.25;
      let err = 0;
      for (let i = 0; i < U; i++) {
        const d = J[i][U];
        err = Math.max(err, i < N ? Math.abs(d) : Math.abs(d) * 10);
        x[i] -= d * damp;
        if (i < N && x[i] < -0.98) x[i] = -0.98;
      }
      if (err < 1e-4) break;
    }
    for (let i = 0; i < N; i++) this.pNode[i] = Number.isFinite(x[i]) ? x[i] : 0;
    this.pf = new Map();
    const add = (k, q) => { if (k) this.pf.set(k, (this.pf.get(k) || 0) + q); };
    for (const f of flows) {
      const q = f.fn(f.a < 0 ? 0 : x[f.a], f.b < 0 ? 0 : x[f.b]);
      add(f.ka, q); add(f.kb, -q);
    }
    mech.forEach((m, j) => {
      const v = x[N + j], st = this.st[m.id];
      st.x = m.x + v * dt; this.v[m.id] = v; st.v = v;
      const dens = (n) => (this.kind[n] === 'air' ? x[n] + 1 : 1);
      add(m.id + '.' + m.pa, m.kA * v * dens(m.na)); if (m.pb) add(m.id + '.' + m.pb, -m.kB * v * dens(m.nb));
    });
  }

  wired(key) {
    if (this._wc !== this.edges) { this._wc = this.edges; this._w = new Set(this.c.wires.flatMap((w) => [w.a, w.b])); }
    return this._w.has(key);
  }

  // 화면 표시용: 호스마다 a→b 방향 유량
  flowsByWire() {
    const s = new Map(), out = {};
    for (let i = this.tree.length - 1; i >= 0; i--) {
      const { parent, child, e } = this.tree[i];
      const q = (s.get(child) || 0) + (this.pf.get(child) || 0);
      s.set(parent, (s.get(parent) || 0) + q);
      const ed = this.edges[e];
      if (ed.id) out[ed.id] = ed.a === parent ? q : -q;
    }
    return out;
  }

  run(sec, each) { const n = Math.round(sec / DT); for (let i = 0; i < n; i++) { this.step(); if (each && each(this) === false) return false; } return true; }

  // 운전 중에 보이는 위험·실수
  warnings() {
    const w = [];
    if (this.short) w.push({ level: 'bad', text: tr('전기 합선: +24 V와 0 V가 부하 없이 바로 이어졌습니다. 전원이 차단되었습니다.') });
    for (const p of this.c.parts) {
      if (p.type === 'pump' && this.p(p.id, 'P') > 100) w.push({ level: 'bad', text: tr`압력 과다: ${p.label} 토출 압력 ${this.p(p.id, 'P').toFixed(0)} bar. 릴리프 밸브가 P와 T 사이에 있는지 확인하세요.` });
    }
    return w;
  }
}

function solve(A, n) {
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    if (m !== i) { const t = A[i]; A[i] = A[m]; A[m] = t; }
    const R = A[i], d = R[i] || 1e-12;
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / d; if (!f) continue;
      const Q = A[r]; for (let k = i; k <= n; k++) Q[k] -= f * R[k];
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    let s = A[i][n]; for (let k = i + 1; k < n; k++) s -= A[i][k] * A[k][n];
    A[i][n] = s / (A[i][i] || 1e-12);
  }
}

// 전원을 켜기 전에 볼 수 있는 배선 점검
export function diagnose(c) {
  const out = [], used = new Set(c.wires.flatMap((w) => [w.a, w.b]));
  for (const p of c.parts) {
    const d = PARTS[p.type], miss = Object.entries(d.ports).filter(([k, po]) => !po.vent && !po.optional && !used.has(p.id + '.' + k)).map(([k]) => k);
    if (miss.length === Object.keys(d.ports).filter((k) => !d.ports[k].vent && !d.ports[k].optional).length && miss.length) out.push({ id: p.id, text: tr`${p.label} ${tr(d.name)}: 아무것도 연결되지 않았습니다.` });
    else if (miss.length) out.push({ id: p.id, text: tr`${p.label} ${tr(d.name)}: ${miss.join(', ')} 포트가 비어 있습니다.` });
  }
  const has = (t) => c.parts.some((p) => p.type === t);
  if (has('pump') && !has('relief')) out.unshift({ text: tr('유압 펌프가 있는데 릴리프 밸브가 없습니다. 압력이 위험하게 올라갈 수 있습니다.') });
  return out;
}
