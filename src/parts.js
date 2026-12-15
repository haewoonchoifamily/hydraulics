// 부품 정의: 포트, 설정값, 동작, 2D 기호(ISO 1219 방식)
import { tr } from './i18n.js';
import { orifice, oilOrifice, airOrifice } from './sim.js';

export const PARTS = {};
export const CATS = { air: '공압', oil: '유압', elec: '전기 제어' };
const KV = { air: 70, oil: 4 };          // 밸브 유량 계수
const approach = (v, to, d) => (v < to ? Math.min(to, v + d) : Math.max(to, v - d));
const L = (x1, y1, x2, y2, c = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const T = (x, y, s, c = '') => `<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const R = (x, y, w, h, c = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const P = (d, c = '') => `<path d="${d}" class="${c}"/>`;
const hit = (x, y, w, h, op, val) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="hit" data-op="${op}"${val === undefined ? '' : ` data-val="${val}"`}/>`;
const po = (x, y, dir, kind, desc, extra) => ({ x, y, dir, kind, desc, ...extra });
const add = (type, d) => { PARTS[type] = { type, init: () => ({}), params: {}, ops: [], tag: 'X', ...d }; };
function arrow(x1, y1, x2, y2) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 9;
  const q = (t) => `${(x2 - s * Math.cos(a + t)).toFixed(1)} ${(y2 - s * Math.sin(a + t)).toFixed(1)}`;
  return L(x1, y1, x2, y2) + P(`M${x2} ${y2}L${q(0.35)}L${q(-0.35)}Z`, 'fill');
}
const zig = (x, y, w, h, n = 5) => { let d = `M${x} ${y}`; for (let i = 1; i <= n; i++) d += `L${(x + w * i / n).toFixed(1)} ${i % 2 ? y - h : y + h}`; return P(d); };

// ============ 방향 제어 밸브 공통 ============
const bodyY = 20, boxH = 60, boxW = 60;
function actuator(kind, x, dir, on, letter) {
  // x: 밸브 몸체에 닿는 쪽, dir: 바깥 방향(-1 왼쪽, +1 오른쪽). 폭 40
  const y = 50, e = x + dir * 40, b = Math.min(x, e);
  if (kind === 'spring') return zig(x, y, dir * 36, 10, 6);
  if (kind === 'push') return L(x, y - 8, x + dir * 28, y - 8) + L(x, y + 8, x + dir * 28, y + 8) + P(`M${x + dir * 28} 32Q${x + dir * 44} 50 ${x + dir * 28} 68Z`, on ? 'act' : 'body');
  if (kind === 'lever') return L(x, y, x + dir * 22, y) + R(x + dir * 22 - 6, y - 8, 12, 16, 'body') + L(x + dir * 22, y - 8, x + dir * (on ? 10 : 36), 14, 'thick') + `<circle cx="${x + dir * (on ? 10 : 36)}" cy="12" r="5" class="${on ? 'act' : 'fill'}"/>`;
  if (kind === 'roller') return L(x, y - 6, x + dir * 22, y - 6) + L(x, y + 6, x + dir * 22, y + 6) + `<circle cx="${x + dir * 31}" cy="${y}" r="9" class="${on ? 'act' : 'body'}"/><circle cx="${x + dir * 31}" cy="${y}" r="2" class="fill"/>`;
  if (kind === 'sol') return R(b + (dir < 0 ? 8 : 0), 34, 32, 32, on ? 'act' : 'body') + L(b + (dir < 0 ? 8 : 0), 66, b + (dir < 0 ? 40 : 32), 34) + T(b + (dir < 0 ? 15 : 8), 30, letter, 'tiny');
  if (kind === 'pilot') return P(`M${x + dir * 16} 42L${x} 50L${x + dir * 16} 58Z`, on ? 'act' : 'fill') + L(x + dir * 16, 50, e, 50, 'dash');
  return '';
}
function valve(type, o) {
  const three = o.pos.length === 3, rest = 1, X0 = 100;
  const w = three || o.right === 'pilot' || o.right === 'sol' ? 260 : 200, ports = {};
  o.top.forEach(([n, x, desc]) => { ports[n] = po(X0 + x, 0, 'u', o.kind, desc); });
  o.bottom.forEach(([n, x, desc, ex]) => { ports[n] = po(X0 + x, 100, 'd', o.kind, desc, ex); });
  const at = {}; o.top.forEach(([n, x]) => { at[n] = [x, bodyY]; }); o.bottom.forEach(([n, x]) => { at[n] = [x, bodyY + boxH]; });
  const loads = [];
  if (o.left === 'sol') { ports['a+'] = po(10, 100, 'd', 'elec', '왼쪽 솔레노이드 +'); ports['a-'] = po(30, 100, 'd', 'elec', '왼쪽 솔레노이드 −'); loads.push(['solL', 'a+', 'a-']); }
  if (o.right === 'sol') { ports['b+'] = po(w - 30, 100, 'd', 'elec', '오른쪽 솔레노이드 +'); ports['b-'] = po(w - 10, 100, 'd', 'elec', '오른쪽 솔레노이드 −'); loads.push(['solR', 'b+', 'b-']); }
  if (o.left === 'pilot') ports['14'] = po(0, 50, 'l', 'air', '왼쪽 파일럿(누르면 1→4)', {});
  if (o.right === 'pilot') ports['12'] = po(w, 50, 'r', 'air', '오른쪽 파일럿(누르면 1→2)', {});
  const ops = [];
  if (o.left === 'push') ops.push({ key: 'man', type: 'hold', label: '누름 버튼' });
  if (o.left === 'lever') ops.push(three ? { key: 'man', type: 'select', label: '레버', values: [[-1, '왼쪽'], [0, '중립'], [1, '오른쪽']] } : { key: 'man', type: 'toggle', label: '레버' });
  const params = { ...(o.params || {}) };
  if (o.left === 'roller') Object.assign(params, SENSE);
  const posOf = (p, i) => {
    const q = o.pos[i];
    if (q !== 'center') return q;
    return CENTER[p.params.center || 'closed'];
  };
  add(type, {
    name: o.name, cat: o.kind, w, h: 100, ports, params, ops, loads, tag: 'V', shape: 'valve', desc: o.desc, tip: o.tip,
    valve: { ...o, posOf, at, X0 },
    init: () => ({ pos: rest, vis: rest, tm: 0, man: 0 }),
    update(p, s, sim, dt) {
      const Lact = o.left === 'push' || (o.left === 'lever' && !three) ? !!s.man : o.left === 'lever' ? s.man < 0
        : o.left === 'roller' ? sim.sensed(p) : o.left === 'sol' ? s.solL : sim.p(p.id, '14') > (s.pos === 0 ? 1.2 : 1.8);
      const Ract = o.left === 'lever' && three ? s.man > 0 : o.right === 'sol' ? s.solR : o.right === 'pilot' ? sim.p(p.id, '12') > (s.pos !== 0 ? 1.2 : 1.8) : false;
      s.La = Lact; s.Ra = Ract;
      let want = s.pos;
      if (three) want = Lact && !Ract ? 0 : Ract && !Lact ? 2 : 1;
      else if (o.right === 'spring' || o.left === 'lever') want = Lact ? 0 : 1;
      else if (Lact && !Ract) want = 0; else if (Ract && !Lact) want = 1;
      s.tm = want === s.pos ? 0 : s.tm + dt;
      if (s.tm > 0.015) { s.pos = want; s.tm = 0; }
      s.vis = approach(s.vis, s.pos, dt * 14);
    },
    fluid(p, s, x) {
      for (const [a, b] of posOf(p, s.pos).c) x.flow(a, b, orifice(o.kind, KV[o.kind]));
      if (o.kind === 'air') { for (const [n, po] of Object.entries(ports)) if (po.vent && !x.wired(n)) x.flow(n, null, airOrifice(KV.air)); }
      else for (const [a, b] of [['P', 'A'], ['P', 'B'], ['A', 'T'], ['B', 'T']]) x.flow(a, b, (m, n) => 0.0025 * (m - n));   // 스풀 틈새 누설
    },
    sym(p, s) {
      const off = X0 - s.vis * boxW; let g = '';
      o.pos.forEach((_, i) => {
        const bx = off + i * boxW, q = posOf(p, i);
        g += R(bx.toFixed(1), bodyY, boxW, boxH, i === s.pos ? 'body on' : 'body') + `<g transform="translate(${bx.toFixed(1)} 0)">`;
        if (q.svg) g += q.svg; else for (const [a, b] of q.c) g += arrow(...at[a], ...at[b]);
        for (const b of q.b) { const [ax, ay] = at[b], d = ay > 50 ? -1 : 1; g += L(ax, ay, ax, ay + 12 * d) + L(ax - 6, ay + 12 * d, ax + 6, ay + 12 * d); }
        g += '</g>';
      });
      const xl = off, xr = off + o.pos.length * boxW;
      g += actuator(o.left, xl, -1, three && o.left === 'lever' ? s.man !== 0 : s.La, 'a');
      if (three) g += zig(xr, 28, 30, 6, 6) + zig(xl, 28, -30, 6, 6);
      if (o.right !== 'spring' || !three) g += actuator(o.right, xr, 1, s.Ra, 'b');
      for (const [n, q] of Object.entries(ports)) {
        if (q.kind === 'elec') { const tx = n[0] === 'a' ? xl - 16 : xr + 16; g += P(`M${q.x} ${q.y}V86H${tx.toFixed(1)}V66`, 'thin'); continue; }
        if (n === '14') { g += L(0, 50, xl - 40, 50, 'dash'); continue; }
        if (n === '12') { g += L(w, 50, xr + 40, 50, 'dash'); continue; }
        g += L(q.x, q.y, q.x, q.y ? bodyY + boxH : bodyY);
        if (q.vent) g += P(`M${q.x - 6} 90L${q.x + 6} 90L${q.x} 99Z`, 'body');
        g += T(q.x + (q.vent ? 8 : 4), q.y ? 97 : 12, n, 'tiny');
      }
      if (o.left === 'roller') g += T(X0 + 70, 98, senseText(p), 'tiny');
      if (ops.length) g += three ? hit(X0 - 100, 10, 100, 80, 'man', -1) + hit(X0 + 60, 10, 100, 80, 'man', 1) + hit(X0, 10, 60, 80, 'man', 0) : hit(X0 - 110, 10, 170, 80, 'man');
      return g;
    },
  });
}
const CENTER = {
  closed: { c: [], b: ['P', 'T', 'A', 'B'] },
  tandem: { c: [['P', 'T']], b: ['A', 'B'], svg: P('M10 80V58H50V80') },
  float: { c: [['A', 'T'], ['B', 'T']], b: ['P'], svg: P('M10 20V40H50M50 20V80') },
  open: { c: [['P', 'T'], ['A', 'T'], ['B', 'T'], ['P', 'A'], ['P', 'B']], b: [], svg: P('M10 20V80M50 20V80M10 50H50') },
};
const SENSE = {
  cyl: { label: '감지할 실린더', type: 'cyl', def: 'A' },
  at: { label: '감지 위치', def: 'out', options: [['in', '후진 끝'], ['out', '전진 끝']] },
};
const senseText = (p) => `${p.params.cyl} ${tr(p.params.at === 'in' ? '후진 끝' : '전진 끝')}`;

const P32 = { pos: [{ c: [['1', '2']], b: ['3'] }, { c: [['2', '3']], b: ['1'] }], top: [['2', 10, '작업 포트']], bottom: [['1', 10, '공급 포트'], ['3', 50, '배기 포트', { vent: 1 }]], kind: 'air' };
const P52 = { pos: [{ c: [['1', '4'], ['2', '3']], b: ['5'] }, { c: [['1', '2'], ['4', '5']], b: ['3'] }], top: [['4', 10, '작업 포트 4'], ['2', 50, '작업 포트 2']], bottom: [['5', 10, '배기 포트', { vent: 1 }], ['1', 30, '공급 포트'], ['3', 50, '배기 포트', { vent: 1 }]], kind: 'air' };
const P43 = { pos: [{ c: [['P', 'A'], ['B', 'T']], b: [] }, 'center', { c: [['P', 'B'], ['A', 'T']], b: [] }], top: [['A', 10, '작업 포트 A'], ['B', 50, '작업 포트 B']], bottom: [['P', 10, '펌프 포트'], ['T', 50, '탱크 포트']], kind: 'oil', params: { center: { label: '중립 위치', def: 'closed', options: [['closed', '올포트 블록'], ['tandem', 'P–T 연결(탠덤)'], ['float', 'A·B–T 연결'], ['open', '올포트 오픈']] } } };

// ============ 공압 ============
add('airsrc', {
  name: '압축공기원', cat: 'air', w: 60, h: 80, tag: 'P', shape: 'supply', desc: '컴프레서와 공기탱크를 나타냅니다. 설정한 압력의 공기를 계속 보내 줍니다.',
  ports: { 1: po(30, 0, 'u', 'air', '공기 출구') },
  params: { p: { label: '공급 압력', unit: 'bar', min: 3, max: 10, step: 0.5, def: 8 } },
  fluid(p, s, x) { if (x.on) x.flow('1', null, (a) => -airOrifice(200)(p.params.p, a)); },
  sym: (p) => L(30, 0, 30, 28) + `<circle cx="30" cy="48" r="20" class="body"/>` + P('M30 30L38 44H22Z', 'body') + T(52, 22, p.params.p + ' bar', 'tiny'),
});
add('frl', {
  name: '서비스 유닛', cat: 'air', w: 100, h: 80, tag: 'Z', shape: 'frl', desc: '필터로 물과 먼지를 거르고, 감압 밸브로 압력을 일정하게 맞춥니다.',
  ports: { in: po(0, 40, 'l', 'air', '공기 입구'), out: po(100, 40, 'r', 'air', '조절된 출구') },
  params: { set: { label: '설정 압력', unit: 'bar', min: 0, max: 8, step: 0.5, def: 6 } },
  fluid(p, s, x) {
    const K = airOrifice(120), set = p.params.set;
    x.flow('in', 'out', (a, b) => (a > b ? (b >= set ? 0 : Math.min(K(a, b), 400 * (set - b))) : K(a, b)));
    x.flow('out', null, (a) => (a > set + 0.05 ? 60 * (a - set - 0.05) : 0));
  },
  sym(p, s, sim) { const v = sim ? sim.p(p.id, 'out') : 0; return L(0, 40, 10, 40) + L(90, 40, 100, 40) + R(10, 18, 80, 44, 'body') + P('M14 40L28 26L42 40L28 54Z', 'body') + L(28, 28, 28, 52, 'dash') + `<circle cx="66" cy="40" r="14" class="body"/>` + arrow(66, 40, 66 + 11 * Math.cos(2.4 + v / 10 * 4.6), 40 + 11 * Math.sin(2.4 + v / 10 * 4.6)) + T(14, 76, tr('설정') + ' ' + p.params.set + ' bar', 'tiny'); },
});
add('manifold', {
  name: '분배기', cat: 'air', w: 140, h: 60, tag: 'D', shape: 'manifold', desc: '한 줄기 공기를 여러 곳으로 나눕니다. 안에서 모두 이어져 있어 압력이 같습니다.',
  ports: { P: po(0, 30, 'l', 'air', '입구'), 1: po(20, 0, 'u', 'air', '출구 1', { optional: 1 }), 2: po(50, 0, 'u', 'air', '출구 2', { optional: 1 }), 3: po(80, 0, 'u', 'air', '출구 3', { optional: 1 }), 4: po(110, 0, 'u', 'air', '출구 4', { optional: 1 }) },
  joins: [['P', '1'], ['P', '2'], ['P', '3'], ['P', '4']],
  sym: () => R(10, 20, 120, 20, 'body') + L(0, 30, 120, 30) + [20, 50, 80, 110].map((x) => L(x, 0, x, 30) + `<circle cx="${x}" cy="30" r="3" class="fill"/>`).join(''),
});
valve('v32push', { ...P32, name: '3/2 누름 버튼 밸브', left: 'push', right: 'spring', desc: '누르는 동안만 공기가 1에서 2로 흐릅니다. 놓으면 스프링으로 돌아오고 2의 공기는 3으로 빠집니다.' });
valve('v32roller', { ...P32, name: '3/2 롤러 밸브', left: 'roller', right: 'spring', desc: '실린더 로드가 롤러를 누르면 열립니다. 실린더가 끝까지 왔는지 공기 신호로 알려 줍니다.' });
valve('v32sol', { ...P32, name: '3/2 솔레노이드 밸브', left: 'sol', right: 'spring', desc: '코일에 24 V가 걸리면 1에서 2로 열리고, 전기가 끊기면 스프링으로 돌아옵니다.' });
valve('v52lever', { ...P52, name: '5/2 레버 밸브', left: 'lever', right: 'spring', desc: '레버를 움직이면 그 자리에 멈춰 있습니다. 복동 실린더의 전진과 후진을 바꿉니다.' });
valve('v52pilot', { ...P52, name: '5/2 싱글 파일럿 밸브', left: 'pilot', right: 'spring', desc: '14번에 공기 신호가 있는 동안만 전환됩니다. 신호가 사라지면 스프링으로 돌아옵니다.' });
valve('v52pilot2', { ...P52, name: '5/2 더블 파일럿 밸브', left: 'pilot', right: 'pilot', desc: '짧은 신호만 줘도 전환되고, 반대쪽 신호가 올 때까지 위치를 기억합니다.' });
valve('v52sol', { ...P52, name: '5/2 싱글 솔레노이드 밸브', left: 'sol', right: 'spring', desc: '코일에 전기가 있는 동안 전환됩니다. 정전되면 스프링으로 원래 위치가 됩니다.' });
valve('v52sol2', { ...P52, name: '5/2 더블 솔레노이드 밸브', left: 'sol', right: 'sol', desc: '양쪽 코일로 전환하며, 전기가 끊겨도 마지막 위치를 유지합니다.' });

function throttle(type, kind, K) {
  add(type, {
    name: '한방향 유량조절밸브', cat: kind, w: 60, h: 100, tag: 'F', shape: 'throttle', desc: '2에서 1로 갈 때만 조리개로 유량을 줄이고, 1에서 2로는 체크 밸브가 열려 자유롭게 흐릅니다.',
    ports: { 2: po(30, 0, 'u', kind, '조절되는 쪽 입구(실린더 쪽)'), 1: po(30, 100, 'd', kind, '자유 흐름 입구(밸브 쪽)') },
    params: { open: { label: '조리개 열림', unit: '%', min: 0, max: 100, step: 5, def: 30 } },
    fluid(p, s, x) {
      const k = K * (p.params.open / 100) ** 2, f = orifice(kind, k), c = orifice(kind, KV[kind]);
      if (k > 0) x.flow('2', '1', f);
      x.flow('1', '2', (a, b) => (a > b + 0.05 ? c(a - 0.05, b) : 0));
    },
    sym: (p) => L(30, 0, 30, 100) + P('M22 34Q30 50 22 66M38 34Q30 50 38 66') + arrow(14, 68, 46, 32) + P('M30 12H54V42M54 58V88H30') + `<circle cx="54" cy="50" r="4" class="body"/>` + P('M47 57L54 45L61 57') + T(34, 10, '2', 'tiny') + T(34, 98, '1', 'tiny') + T(-6, 54, p.params.open + '%', 'tiny'),
  });
}
throttle('thrair', 'air', 160);
const logic = (type, name, desc, pick) => add(type, {
  name, cat: 'air', w: 100, h: 60, tag: 'L', shape: 'logic', desc, and: type === 'and',
  ports: { X: po(0, 30, 'l', 'air', '입력 X'), Y: po(100, 30, 'r', 'air', '입력 Y'), A: po(50, 0, 'u', 'air', '출력 A') },
  init: () => ({ side: 'X', vis: 0 }),
  update(p, s, sim, dt) { const x = sim.p(p.id, 'X'), y = sim.p(p.id, 'Y'); if (Math.abs(x - y) > 0.1) s.side = pick(x, y); s.vis = approach(s.vis, s.side === 'X' ? 1 : -1, dt * 20); },
  fluid(p, s, x) { x.flow(s.side, 'A', airOrifice(KV.air)); },
  sym: (p, s) => R(15, 14, 70, 32, 'body') + L(0, 30, 15, 30) + L(85, 30, 100, 30) + L(50, 0, 50, 14)
    + (type === 'or' ? `<circle cx="${50 + s.vis * 20}" cy="30" r="9" class="fill"/>` + P('M15 20L24 30L15 40M85 20L76 30L85 40')
      : `<g transform="translate(${-s.vis * 8} 0)">${L(32, 30, 68, 30, 'thick') + L(32, 20, 32, 40, 'thick') + L(68, 20, 68, 40, 'thick')}</g>`)
    + T(54, 10, 'A', 'tiny') + T(2, 26, 'X', 'tiny') + T(90, 26, 'Y', 'tiny'),
});
logic('or', '셔틀 밸브 (OR)', 'X나 Y 중 하나만 들어와도 A로 공기가 나갑니다. 두 곳에서 조작할 때 씁니다.', (x, y) => (x > y ? 'X' : 'Y'));
logic('and', '이압 밸브 (AND)', 'X와 Y가 모두 들어와야 A로 공기가 나갑니다. 양손 안전 조작에 씁니다.', (x, y) => (x > y ? 'Y' : 'X'));
add('qexh', {
  name: '급속 배기 밸브', cat: 'air', w: 100, h: 80, tag: 'Q', shape: 'logic', desc: '실린더 공기를 긴 호스로 돌려보내지 않고 바로 밖으로 빼서 속도를 높입니다.',
  ports: { P: po(0, 40, 'l', 'air', '공급'), A: po(50, 0, 'u', 'air', '실린더 쪽'), R: po(50, 80, 'd', 'air', '배기', { vent: 1 }) },
  init: () => ({ ex: false }),
  update(p, s, sim) { const d = sim.p(p.id, 'A') - sim.p(p.id, 'P'); if (d > 0.3) s.ex = true; else if (d < 0.05) s.ex = false; },
  fluid(p, s, x) { if (s.ex) x.flow('A', 'R', airOrifice(160)); else x.flow('P', 'A', airOrifice(KV.air)); if (!x.wired('R')) x.flow('R', null, airOrifice(200)); },
  sym: (p, s) => R(15, 18, 70, 44, 'body') + L(0, 40, 15, 40) + L(50, 0, 50, 18) + L(50, 62, 50, 72) + P('M44 72H56L50 80Z', 'body') + `<circle cx="${s.ex ? 26 : 50}" cy="${s.ex ? 40 : 52}" r="8" class="fill"/>` + T(54, 12, 'A', 'tiny') + T(2, 34, 'P', 'tiny') + T(60, 78, 'R', 'tiny'),
});
const gauge = (type, kind, max) => add(type, {
  name: '압력계', cat: kind, w: 60, h: 80, tag: 'G', shape: 'gauge', max, desc: '연결된 곳의 압력을 보여 줍니다. 흐름을 막지 않습니다.',
  ports: { 1: po(30, 80, 'd', kind, '측정 포트') },
  sym(p, s, sim) { const v = sim ? sim.p(p.id, '1') : 0, a = 2.36 + Math.max(0, Math.min(1.05, v / max)) * 4.71; return L(30, 80, 30, 56) + `<circle cx="30" cy="32" r="24" class="body"/>` + arrow(30, 32, 30 + 19 * Math.cos(a), 32 + 19 * Math.sin(a)) + T(58, 52, (Math.abs(v) < 0.05 ? 0 : v).toFixed(1) + ' bar', 'val'); },
});
gauge('gaugeair', 'air', 10);

// ============ 실린더 ============
function cylinder(type, kind, o) {
  const single = !!o.single;
  add(type, {
    name: o.name, cat: kind, w: 260, h: 100, tag: 'CYL', isCyl: true, single, shape: 'cylinder', desc: o.desc,
    ports: { A: po(20, 100, 'd', kind, '피스톤 쪽(들어가면 전진)'), ...(single ? {} : { B: po(120, 100, 'd', kind, '로드 쪽(들어가면 후진)') }) },
    params: {
      bore: { label: '안지름', unit: 'mm', min: 20, max: 80, step: 1, def: o.bore }, rod: { label: '로드 지름', unit: 'mm', min: 8, max: 45, step: 1, def: o.rod },
      stroke: { label: '행정', unit: 'mm', min: 50, max: 500, step: 10, def: 200 }, load: { label: '부하(전진을 막는 힘)', unit: 'N', min: 0, max: o.maxLoad, step: o.maxLoad / 100, def: o.load },
    },
    init: () => ({ x: 0, v: 0 }),
    fluid(p, s, x) {
      const q = p.params, A1 = Math.PI * (q.bore / 20) ** 2, rod = Math.min(q.rod, q.bore - 4), A2 = A1 - Math.PI * (rod / 20) ** 2, st = q.stroke / 1000;
      s.A1 = A1; s.A2 = A2;
      x.mech({
        pa: 'A', pb: single ? null : 'B', kA: 6 * A1, kB: 6 * A2, fA: 10 * A1, fB: 10 * A2, x: s.x, max: st,
        volA: Math.max(0, 0.1 * A1 * s.x) + 0.003, volB: Math.max(0, 0.1 * A2 * (st - s.x)) + 0.003,
        mass: kind === 'air' ? 3 : 30, load: q.load, fric: kind === 'air' ? 10 * A1 * 0.15 : 10 * A1 * 1.2, vs: 0.0005, visc: kind === 'air' ? 120 : 600,
        spring: single ? [10 * A1 * 0.6, 10 * A1 * 0.7 / st] : null,
      });
    },
    sym(p, s) {
      const f = s.x / (p.params.stroke / 1000), px = 14 + f * 104;
      let g = R(0, 22, 140, 56, 'body') + R(px.toFixed(1), 22, 10, 56, 'piston') + R((px + 10).toFixed(1), 45, 124, 10, 'body') + L(20, 78, 20, 100) + T(24, 96, 'A', 'tiny');
      if (single) g += zig(px + 12, 64, 138 - px - 12, 8, 8) + P('M128 78V86M122 86H134L128 94Z', 'body'); else g += L(120, 78, 120, 100) + T(124, 96, 'B', 'tiny');
      if (p.params.load > 0) g += R((px + 132).toFixed(1), 30, 12, 40, 'fill');
      return g;
    },
  });
}
cylinder('cylsair', 'air', { single: true, name: '공압 단동 실린더', bore: 32, rod: 12, load: 0, maxLoad: 500, desc: '공기로 전진하고 안에 든 스프링으로 돌아옵니다. 포트가 하나뿐입니다.' });
cylinder('cyldair', 'air', { name: '공압 복동 실린더', bore: 32, rod: 12, load: 50, maxLoad: 500, desc: 'A에 공기를 넣으면 전진, B에 넣으면 후진합니다. 반대쪽 공기는 빠져나가야 움직입니다.' });

// ============ 유압 ============
add('pump', {
  name: '유압 파워 유닛', cat: 'oil', w: 160, h: 110, tag: 'PU', shape: 'pump', desc: '전동기가 펌프를 돌려 탱크의 기름을 일정한 유량으로 보냅니다. 막히면 압력이 계속 오르므로 릴리프 밸브가 꼭 필요합니다.',
  ports: { P: po(40, 0, 'u', 'oil', '펌프 토출'), T: po(120, 0, 'u', 'oil', '탱크로 돌아오는 곳') },
  params: { q: { label: '토출 유량', unit: 'L/min', min: 2, max: 20, step: 1, def: 8 } },
  init: () => ({ ang: 0 }),
  update(p, s, sim, dt) { if (sim.on) s.ang += dt * 12; },
  fluid(p, s, x) {
    x.flow('P', null, (a) => (x.on ? -p.params.q : 0) + 0.004 * Math.max(a, 0) + (a > 160 ? 5 * (a - 160) : 0));
    x.flow('T', null, (a) => 40 * a);
  },
  sym: (p) => L(40, 0, 40, 30) + `<circle cx="40" cy="50" r="20" class="body"/>` + P('M40 30L48 44H32Z', 'fill') + L(40, 70, 40, 92) + L(60, 46, 78, 46) + L(60, 54, 78, 54) + `<circle cx="94" cy="50" r="16" class="body"/>` + T(88, 55, 'M', '') + P('M120 0V92') + P('M16 80V102H140V80') + T(80, 84, p.params.q + ' L/min', 'tiny') + T(44, 12, 'P', 'tiny') + T(124, 12, 'T', 'tiny'),
});
add('relief', {
  name: '릴리프 밸브', cat: 'oil', w: 80, h: 100, tag: 'R', shape: 'block', desc: '압력이 설정값을 넘으면 열려서 남는 기름을 탱크로 보냅니다. 회로의 최고 압력을 정합니다.',
  ports: { P: po(0, 50, 'l', 'oil', '압력 쪽'), T: po(80, 50, 'r', 'oil', '탱크 쪽') },
  params: { set: { label: '설정 압력', unit: 'bar', min: 5, max: 90, step: 1, def: 50 } },
  update(p, s, sim) { s.q = Math.max(0, sim.q(p.id, 'P')); },
  fluid(p, s, x) { const set = p.params.set; x.flow('P', 'T', (a, b) => (a - b > set ? 4 * (a - b - set) : 0)); },
  sym: (p, s) => L(0, 50, 18, 50) + L(62, 50, 80, 50) + R(18, 28, 44, 44, (s.q || 0) > 0.2 ? 'body on' : 'body') + ((s.q || 0) > 0.2 ? arrow(18, 50, 62, 50) : arrow(20, 40, 60, 40)) + `<g transform="translate(40 28) rotate(-90)">${zig(0, 0, 22, 8, 6)}</g>` + arrow(26, 22, 54, 10) + P('M10 50V82H40V72', 'dash') + T(44, 96, p.params.set + ' bar', 'tiny') + T(2, 44, 'P', 'tiny') + T(68, 44, 'T', 'tiny'),
});
valve('v43lever', { ...P43, name: '4/3 레버 밸브', left: 'lever', right: 'spring', desc: '레버를 왼쪽·오른쪽으로 밀면 전진·후진, 놓으면 중립입니다. 중립 위치의 형태는 설정에서 바꿀 수 있습니다.' });
valve('v43sol', { ...P43, name: '4/3 솔레노이드 밸브', left: 'sol', right: 'sol', desc: '양쪽 코일로 전진·후진을 바꾸고, 둘 다 꺼지면 스프링으로 중립에 옵니다.' });
throttle('throil', 'oil', 4);
add('check', {
  name: '체크 밸브', cat: 'oil', w: 60, h: 80, tag: 'C', shape: 'check', desc: '1에서 2로만 흐릅니다. 거꾸로 흐르려 하면 볼이 자리를 막습니다.',
  ports: { 2: po(30, 0, 'u', 'oil', '출구'), 1: po(30, 80, 'd', 'oil', '입구') },
  fluid(p, s, x) { const f = oilOrifice(5); x.flow('1', '2', (a, b) => (a > b + 0.3 ? f(a - 0.3, b) : 0)); },
  sym: () => L(30, 0, 30, 30) + L(30, 52, 30, 80) + `<circle cx="30" cy="38" r="8" class="body"/>` + P('M18 56L30 42L42 56') + T(36, 10, '2', 'tiny') + T(36, 78, '1', 'tiny'),
});
add('pocheck', {
  name: '파일럿 체크 밸브', cat: 'oil', w: 80, h: 100, tag: 'C', shape: 'check', desc: '평소에는 체크 밸브처럼 부하를 붙잡고, X에 압력이 걸리면 반대 방향도 열립니다.',
  ports: { B: po(20, 0, 'u', 'oil', '실린더 쪽'), A: po(20, 100, 'd', 'oil', '밸브 쪽'), X: po(60, 100, 'd', 'oil', '파일럿(여는 신호)') },
  init: () => ({ open: false }),
  update(p, s, sim) { const pb = sim.p(p.id, 'B'), px = sim.p(p.id, 'X'), pa = sim.p(p.id, 'A'); s.open = px - pa > Math.max(s.open ? 1 : 2, (pb - pa) / (s.open ? 6 : 3)); },
  fluid(p, s, x) { const f = oilOrifice(5), g = oilOrifice(1.5); x.flow('A', 'B', (a, b) => (a > b + 0.3 ? f(a - 0.3, b) : 0)); if (s.open) x.flow('B', 'A', (a, b) => (a > b ? g(a, b) : 0)); },
  sym: (p, s) => R(4, 22, 44, 56, s.open ? 'body on' : 'body') + L(20, 0, 20, 34) + L(20, 60, 20, 100) + `<circle cx="20" cy="${s.open ? 38 : 44}" r="8" class="body"/>` + P('M8 62L20 48L32 62') + P('M60 100V70H48', 'dash') + T(26, 12, 'B', 'tiny') + T(26, 96, 'A', 'tiny') + T(64, 96, 'X', 'tiny'),
});
cylinder('cyldoil', 'oil', { name: '유압 복동 실린더', bore: 40, rod: 22, load: 2000, maxLoad: 10000, desc: '압력과 면적을 곱한 만큼 큰 힘을 냅니다. 로드가 있는 쪽은 면적이 작아 후진이 더 빠릅니다.' });
add('motoroil', {
  name: '유압 모터', cat: 'oil', w: 100, h: 100, tag: 'M', shape: 'motor', desc: '기름의 흐름을 회전으로 바꿉니다. 유량이 회전수를, 압력이 토크를 정합니다.',
  ports: { A: po(30, 100, 'd', 'oil', '포트 A'), B: po(70, 100, 'd', 'oil', '포트 B') },
  params: { disp: { label: '1회전 배제 용적', unit: 'cc', min: 5, max: 50, step: 1, def: 16 }, load: { label: '부하 토크', unit: 'Nm', min: 0, max: 30, step: 1, def: 5 } },
  init: () => ({ x: 0, v: 0 }),
  fluid(p, s, x) { const D = p.params.disp, k = 0.06 * D, f = D / 62.83; x.mech({ pa: 'A', pb: 'B', kA: k, kB: k, fA: f, fB: f, x: s.x, volA: 0.02, volB: 0.02, mass: 0.12, load: 0, fric: p.params.load + 0.5, vs: 0.02, visc: 0.05 }); },
  sym: (p, s) => `<circle cx="50" cy="42" r="30" class="body"/>` + P('M28 63V100M72 63V100').replace(/28/g, '30').replace(/72/g, '70') + P('M30 64L28 50L40 56ZM70 64L72 50L60 56Z', 'fill') + `<g transform="rotate(${(s.x * 360 % 360).toFixed(0)} 50 42)">${L(50, 42, 50, 20, 'thick')}</g>` + T(34, 98, 'A', 'tiny') + T(74, 98, 'B', 'tiny') + T(84, 40, Math.round(s.v * 60) + ' rpm', 'val'),
});
gauge('gaugeoil', 'oil', 100);
add('flowoil', {
  name: '유량계', cat: 'oil', w: 60, h: 100, tag: 'FM', shape: 'flow', desc: '지나가는 기름의 양을 L/min으로 보여 줍니다.',
  ports: { 2: po(30, 0, 'u', 'oil', '출구'), 1: po(30, 100, 'd', 'oil', '입구') },
  init: () => ({ q: 0 }),
  update(p, s, sim, dt) { s.q += (sim.q(p.id, '1') - s.q) * Math.min(1, dt * 20); },
  fluid(p, s, x) { x.flow('1', '2', (a, b) => 30 * (a - b)); },
  sym: (p, s) => L(30, 0, 30, 100) + `<circle cx="30" cy="50" r="20" class="body"/>` + P('M24 34Q32 50 24 66M36 34Q28 50 36 66') + T(54, 54, (Math.abs(s.q) < 0.05 ? 0 : s.q).toFixed(1), 'val') + T(54, 66, 'L/min', 'tiny'),
});

// ============ 전기 ============
add('power24', {
  name: '24 V 전원', cat: 'elec', w: 80, h: 80, tag: 'E', shape: 'power', desc: '제어 회로에 24 V 직류를 보냅니다. 전류는 +에서 나와 부하를 거쳐 0 V로 돌아옵니다.',
  ports: { '+': po(80, 20, 'r', 'elec', '+24 V'), '-': po(80, 60, 'r', 'elec', '0 V') },
  sym: () => R(6, 6, 60, 68, 'body') + L(66, 20, 80, 20) + L(66, 60, 80, 60) + T(12, 26, '+24 V', 'tiny') + T(12, 66, '0 V', 'tiny') + P('M30 38H48M34 46H44'),
});
const ST = (x, y, n) => T(x + 4, y ? y - 2 : 10, n, 'tiny');
const contactNO = (x, y1, y2, on) => L(x, y1, x, y1 + (y2 - y1) * 0.33) + L(x, y2, x, y1 + (y2 - y1) * 0.67) + L(x, y1 + (y2 - y1) * 0.67, on ? x : x - 13, y1 + (y2 - y1) * (on ? 0.33 : 0.36), on ? 'thick live' : 'thick');
const contactNC = (x, y1, y2, open) => L(x, y1, x, y1 + (y2 - y1) * 0.33) + L(x, y1 + (y2 - y1) * 0.33, x + 12, y1 + (y2 - y1) * 0.33) + L(x, y2, x, y1 + (y2 - y1) * 0.67) + L(x, y1 + (y2 - y1) * 0.67, x + (open ? 20 : 10), y1 + (y2 - y1) * 0.3, open ? 'thick' : 'thick live');
const sw = (type, name, desc, nc, opType, mark) => {
  const [a, b] = nc ? ['1', '2'] : ['3', '4'];
  add(type, {
    name, cat: 'elec', w: 60, h: 80, tag: 'S', shape: 'button', nc, desc, estop: type === 'estop', latch: opType === 'toggle',
    ports: { [a]: po(40, 0, 'u', 'elec', '입력'), [b]: po(40, 80, 'd', 'elec', '출력') },
    ops: [{ key: 'man', type: opType, label: name }],
    init: () => ({ man: 0 }),
    contacts: (p, s) => (!!s.man !== nc ? [[a, b]] : []),
    sym: (p, s) => (nc ? contactNC(40, 0, 80, !!s.man) : contactNO(40, 0, 80, !!s.man)) + L(8, 42, nc ? 46 : s.man ? 40 : 33, 42, 'dash') + P(mark, s.man ? 'act' : 'body') + ST(40, 0, a) + ST(40, 80, b) + hit(0, 14, 60, 52, 'man'),
  });
};
sw('btnno', '누름 버튼 (a접점)', '누르는 동안만 이어집니다. 시작 버튼으로 씁니다.', false, 'hold', 'M8 32V52H2V32Z');
sw('btnnc', '누름 버튼 (b접점)', '평소에 이어져 있고 누르면 끊어집니다. 정지 버튼으로 씁니다.', true, 'hold', 'M8 32V52H2V32Z');
sw('switch', '유지형 스위치', '한 번 누르면 켜진 채로 있고 다시 누르면 꺼집니다.', false, 'toggle', 'M8 34L14 42L8 50L2 42Z');
sw('estop', '비상 정지 스위치', '누르면 잠기며 회로를 끊습니다. 다시 눌러 풀어야 이어집니다.', true, 'toggle', 'M8 30Q-4 42 8 54Z');
add('limit', {
  name: '리밋 스위치', cat: 'elec', w: 60, h: 80, tag: 'B', shape: 'limit', desc: '실린더가 정한 위치에 오면 접점이 바뀝니다. 1–4는 평소 열림, 1–2는 평소 닫힘입니다.',
  ports: { 1: po(30, 0, 'u', 'elec', '공통'), 4: po(20, 80, 'd', 'elec', '평소 열림(a)', { optional: 1 }), 2: po(50, 80, 'd', 'elec', '평소 닫힘(b)', { optional: 1 }) },
  params: SENSE,
  update(p, s, sim) { s.on = sim.sensed(p); },
  contacts: (p, s) => [['1', s.on ? '4' : '2']],
  sym: (p, s) => L(30, 0, 30, 26) + L(20, 80, 20, 56) + L(50, 80, 50, 56) + L(30, 26, s.on ? 20 : 50, 56, 'thick live') + `<circle cx="8" cy="38" r="6" class="${s.on ? 'act' : 'body'}"/>` + L(14, 38, s.on ? 26 : 36, 38, 'dash') + ST(30, 0, '1') + T(8, 78, '4', 'tiny') + T(54, 78, '2', 'tiny') + T(58, 40, senseText(p), 'tiny'),
});
const changeover = (x, on) => L(x, 0, x, 30) + L(x - 10, 100, x - 10, 66) + L(x + 20, 100, x + 20, 66) + L(x, 30, on ? x - 10 : x + 20, 66, 'thick live');
add('relay', {
  name: '릴레이', cat: 'elec', w: 180, h: 100, tag: 'K', shape: 'relay', desc: '코일에 전기가 흐르면 접점 두 쌍이 함께 바뀝니다. 신호 기억(자기 유지)에 씁니다.',
  ports: {
    A1: po(20, 0, 'u', 'elec', '코일 +'), A2: po(20, 100, 'd', 'elec', '코일 −'),
    11: po(80, 0, 'u', 'elec', '접점1 공통', { optional: 1 }), 14: po(70, 100, 'd', 'elec', '접점1 평소 열림', { optional: 1 }), 12: po(100, 100, 'd', 'elec', '접점1 평소 닫힘', { optional: 1 }),
    21: po(140, 0, 'u', 'elec', '접점2 공통', { optional: 1 }), 24: po(130, 100, 'd', 'elec', '접점2 평소 열림', { optional: 1 }), 22: po(160, 100, 'd', 'elec', '접점2 평소 닫힘', { optional: 1 }),
  },
  loads: [['coil', 'A1', 'A2']],
  init: () => ({ on: false, tm: 0 }),
  update(p, s, sim, dt) { s.tm = s.coil === s.on ? 0 : s.tm + dt; if (s.tm > 0.01) { s.on = s.coil; s.tm = 0; } },
  contacts: (p, s) => [['11', s.on ? '14' : '12'], ['21', s.on ? '24' : '22']],
  sym: (p, s) => L(20, 0, 20, 36) + L(20, 64, 20, 100) + R(4, 36, 32, 28, s.coil ? 'act' : 'body') + L(36, 50, s.on ? 135 : 150, 50, 'dash') + changeover(80, s.on) + changeover(140, s.on)
    + ST(20, 0, 'A1') + ST(20, 100, 'A2') + ST(80, 0, '11') + ST(140, 0, '21') + T(54, 98, '14', 'tiny') + T(104, 98, '12', 'tiny') + T(114, 98, '24', 'tiny') + T(164, 98, '22', 'tiny'),
});
add('timer', {
  name: '타이머 릴레이', cat: 'elec', w: 120, h: 100, tag: 'KT', shape: 'relay', desc: '코일에 전기가 들어온 뒤 정한 시간이 지나야 접점이 바뀝니다(한시 동작).',
  ports: { A1: po(20, 0, 'u', 'elec', '코일 +'), A2: po(20, 100, 'd', 'elec', '코일 −'), 15: po(80, 0, 'u', 'elec', '공통', { optional: 1 }), 18: po(70, 100, 'd', 'elec', '평소 열림', { optional: 1 }), 16: po(100, 100, 'd', 'elec', '평소 닫힘', { optional: 1 }) },
  params: { sec: { label: '지연 시간', unit: '초', min: 0.5, max: 10, step: 0.5, def: 2 } },
  loads: [['coil', 'A1', 'A2']],
  init: () => ({ on: false, tm: 0 }),
  update(p, s, sim, dt) { if (!s.coil) { s.tm = 0; s.on = false; } else { s.tm += dt; s.on = s.tm >= p.params.sec; } },
  contacts: (p, s) => [['15', s.on ? '18' : '16']],
  sym: (p, s) => L(20, 0, 20, 36) + L(20, 64, 20, 100) + R(4, 36, 32, 28, s.coil ? 'act' : 'body') + P('M4 36L14 64M14 36L4 64', 'thin') + L(36, 50, s.on ? 75 : 90, 50, 'dash') + changeover(80, s.on)
    + ST(20, 0, 'A1') + ST(20, 100, 'A2') + ST(80, 0, '15') + T(54, 98, '18', 'tiny') + T(104, 98, '16', 'tiny') + T(26, 80, `${Math.min(s.tm, p.params.sec).toFixed(1)}/${p.params.sec} ${tr('초')}`, 'tiny'),
});
add('lamp', {
  name: '표시등', cat: 'elec', w: 60, h: 80, tag: 'H', shape: 'lamp', desc: '전기가 흐르면 켜집니다. 회로 상태를 눈으로 확인할 때 씁니다.',
  ports: { X1: po(30, 0, 'u', 'elec', '+'), X2: po(30, 80, 'd', 'elec', '−') },
  loads: [['lit', 'X1', 'X2']],
  sym: (p, s) => L(30, 0, 30, 24) + L(30, 56, 30, 80) + `<circle cx="30" cy="40" r="16" class="${s.lit ? 'lit' : 'body'}"/>` + P('M19 29L41 51M41 29L19 51') + ST(30, 0, 'X1') + ST(30, 80, 'X2'),
});

// ---- 회로 만들기 ----
export function newPart(type, x, y, params = {}, id, parts = []) {
  const d = PARTS[type], pr = {};
  for (const [k, q] of Object.entries(d.params)) pr[k] = params[k] ?? q.def;
  let n = 1, label;
  const name = (i) => (d.isCyl ? String.fromCharCode(64 + i) : d.tag + i);
  do label = name(n++); while (parts.some((p) => p.label === label));
  if (!id) { let i = 1; while (parts.some((p) => p.id === 'p' + i)) i++; id = 'p' + i; }
  return { id, type, x, y, label, params: pr };
}
// parts: [[id, type, x, y, params]], wires: 'a.1-b.2'
export function build(parts, wires) {
  const c = { parts: [], wires: [] };
  for (const [id, type, x, y, pr] of parts) { if (!PARTS[type]) throw new Error('부품 없음: ' + type); c.parts.push(newPart(type, x, y, pr, id, c.parts)); }
  wires.forEach((s, i) => {
    const m = /^(\w+)\.([^.]+)>(\w+)\.([^.]+)$/.exec(s); if (!m) throw new Error('배선 표기 오류: ' + s);
    for (const [id, q] of [[m[1], m[2]], [m[3], m[4]]]) { const p = c.parts.find((z) => z.id === id); if (!p || !PARTS[p.type].ports[q]) throw new Error('포트 없음: ' + id + '.' + q + ' (' + s + ')'); }
    c.wires.push({ id: 'w' + (i + 1), a: m[1] + '.' + m[2], b: m[3] + '.' + m[4] });
  });
  return c;
}
export const portOf = (c, key) => { const i = key.indexOf('.'), p = c.parts.find((z) => z.id === key.slice(0, i)); return p && { part: p, name: key.slice(i + 1), ...PARTS[p.type].ports[key.slice(i + 1)] }; };
// 파일에서 읽은 회로가 올바른지 확인하고 빠진 값은 채운다
export function sanitize(raw) {
  const c = { parts: [], wires: [] };
  if (!raw || !Array.isArray(raw.parts) || !Array.isArray(raw.wires)) throw new Error('회로 파일이 아닙니다.');
  for (const p of raw.parts) {
    const d = Object.hasOwn(PARTS, p.type) && PARTS[p.type]; if (!d || !/^\w{1,20}$/.test(p.id) || c.parts.some((q) => q.id === p.id)) continue;
    const n = newPart(p.type, +p.x || 0, +p.y || 0, {}, p.id, c.parts);
    if (typeof p.label === 'string' && /^[\w가-힣-]{1,12}$/.test(p.label)) n.label = p.label;
    for (const [k, q] of Object.entries(d.params)) {
      const v = p.params && p.params[k];
      if (q.options) { if (q.options.some((o) => o[0] === v)) n.params[k] = v; } else if (q.type === 'cyl') { if (typeof v === 'string' && /^[\w가-힣-]{1,12}$/.test(v)) n.params[k] = v; } else if (Number.isFinite(v)) n.params[k] = Math.min(q.max, Math.max(q.min, v));
    }
    c.parts.push(n);
  }
  for (const w of raw.wires) {
    const a = typeof w.a === 'string' && portOf(c, w.a), b = typeof w.b === 'string' && portOf(c, w.b);
    if (a && b && a.kind && a.kind === b.kind && w.a !== w.b) c.wires.push({ id: 'w' + (c.wires.length + 1), a: w.a, b: w.b });
  }
  return c;
}
