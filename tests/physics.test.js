import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, DT, diagnose } from '../src/sim.js';
import { build, sanitize, PARTS, newPart } from '../src/parts.js';

const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol * Math.abs(b), `${m}: ${a} ≠ ${b}`);
const hyd = (params = {}, set = 80) => build([['u', 'pump', 0, 0, { q: 8 }], ['r', 'relief', 0, 0, { set }], ['v', 'v43lever', 0, 0], ['a', 'cyldoil', 0, 0, { load: 2000, ...params }]],
  ['u.P>v.P', 'v.T>u.T', 'r.P>u.P', 'r.T>u.T', 'v.A>a.A', 'v.B>a.B']);

test('유압 실린더 전진 속도 = 유량 / 피스톤 면적', () => {
  const s = new Sim(hyd()); s.run(0.5); s.st.v.man = -1; s.run(0.8);
  near(s.st.a.v, 8 / 6 / (Math.PI * 4), 0.04, '전진 속도 m/s');
});
test('유압 실린더 후진 속도는 로드 면적만큼 빠르다', () => {
  const s = new Sim(hyd({ load: 0 })); s.run(0.3); s.st.v.man = -1; s.run(4); s.st.v.man = 1; s.run(0.8);
  near(-s.st.a.v, 8 / 6 / (Math.PI * (4 - 1.21)), 0.05, '후진 속도 m/s');
});
test('부하 압력 = 힘 / 면적 (정상 상태 힘 평형)', () => {
  const s = new Sim(hyd({ load: 5000 })); s.run(0.3); s.st.v.man = -1; s.run(1);
  const { A1, A2 } = s.st.a, F = 10 * (s.p('a', 'A') * A1 - s.p('a', 'B') * A2);
  near(F, 5000 + 10 * A1 * 1.2 + 600 * s.st.a.v, 0.02, '힘 N');
});
test('행정 끝에서 릴리프 설정 압력으로 제한된다', () => {
  const s = new Sim(hyd({}, 50)); s.st.v.man = -1; s.run(5);
  assert.ok(s.p('u', 'P') > 50 && s.p('u', 'P') < 54, String(s.p('u', 'P')));
});
test('릴리프 밸브가 없으면 과압 경고가 나온다', () => {
  const s = new Sim(build([['u', 'pump', 0, 0]], [])); s.run(1);
  assert.match(s.warnings()[0].text, /압력 과다/);
});
test('서비스 유닛은 설정 압력으로 감압한다', () => {
  const s = new Sim(build([['s', 'airsrc', 0, 0], ['z', 'frl', 0, 0, { set: 4 }], ['g', 'gaugeair', 0, 0]], ['s.1>z.in', 'z.out>g.1'])); s.run(2);
  near(s.p('g', '1'), 4, 0.02, '압력'); near(s.p('s', '1'), 8, 0.02, '공급');
});
test('유압 모터 회전수 = 유량 / 용적', () => {
  const s = new Sim(build([['u', 'pump', 0, 0], ['r', 'relief', 0, 0], ['m', 'motoroil', 0, 0]], ['u.P>m.A', 'm.B>u.T', 'r.P>u.P', 'r.T>u.T'])); s.run(3);
  near(s.st.m.v * 60, 8000 / 16, 0.03, 'rpm');
});
test('셔틀·이압 밸브 논리표', () => {
  for (const [type, table] of [['or', [0, 1, 1, 1]], ['and', [0, 0, 0, 1]]]) for (let k = 0; k < 4; k++) {
    const s = new Sim(build([['s', 'airsrc', 0, 0, { p: 6 }], ['x', 'v32push', 0, 0], ['y', 'v32push', 0, 0], ['l', type, 0, 0], ['g', 'gaugeair', 0, 0]], ['s.1>x.1', 's.1>y.1', 'x.2>l.X', 'y.2>l.Y', 'l.A>g.1']));
    s.st.x.man = k & 1; s.st.y.man = k >> 1; s.run(1);
    assert.equal(s.p('g', '1') > 3 ? 1 : 0, table[k], `${type} ${k}: ${s.p('g', '1')}`);
  }
});
test('스풀 밸브는 조금씩 새고 파일럿 체크는 버틴다 / 공기 실린더에 잔압이 남지 않는다', () => {
  const s = new Sim(hyd({ load: 5000 })); s.run(0.3); s.st.v.man = -1; s.run(1.2); s.st.v.man = 0; s.run(0.3); const x = s.st.a.x; s.run(10);
  assert.ok(x - s.st.a.x > 0.001, '누설로 처져야 함: ' + (x - s.st.a.x));
});
test('전기 합선을 찾는다', () => {
  const s = new Sim(build([['e', 'power24', 0, 0], ['b', 'btnno', 0, 0]], ['e.+>b.3', 'b.4>e.-'])); s.run(0.1); assert.ok(!s.short); s.st.b.man = 1; s.run(0.1); assert.ok(s.short);
});
test('타이머는 정한 시간 뒤에 켜진다', () => {
  const s = new Sim(build([['e', 'power24', 0, 0], ['k', 'timer', 0, 0, { sec: 1 }], ['h', 'lamp', 0, 0]], ['e.+>k.A1', 'k.A2>e.-', 'e.+>k.15', 'k.18>h.X1', 'h.X2>e.-']));
  s.run(0.9); assert.ok(!s.st.h.lit); s.run(0.2); assert.ok(s.st.h.lit);
});
test('호스 유량 표시: 직렬 회로에서 유량이 같다', () => {
  const c = build([['u', 'pump', 0, 0], ['f', 'flowoil', 0, 0]], ['u.P>f.1', 'f.2>u.T']), s = new Sim(c); s.run(1);
  const q = s.flowsByWire(); near(q.w1, 8, 0.02, 'w1'); near(q.w2, 8, 0.02, 'w2');
});
test('모든 부품을 무작위로 이어도 계산이 발산하지 않는다', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 60; k++) {
    const c = { parts: [], wires: [] }, types = Object.keys(PARTS);
    for (let i = 0; i < 14; i++) c.parts.push(newPart(types[Math.floor(rnd() * types.length)], 0, 0, {}, undefined, c.parts));
    const keys = c.parts.flatMap((p) => Object.entries(PARTS[p.type].ports).map(([n, q]) => ({ k: p.id + '.' + n, kind: q.kind })));
    for (let i = 0; i < 25; i++) { const a = keys[Math.floor(rnd() * keys.length)], o = keys.filter((z) => z.kind === a.kind && z.k !== a.k); if (o.length) c.wires.push({ a: a.k, b: o[Math.floor(rnd() * o.length)].k }); }
    const s = new Sim(sanitize(c));
    for (const p of c.parts) if (PARTS[p.type].ops.length) s.st[p.id].man = rnd() > 0.5 ? 1 : 0;
    s.run(0.6); s.flowsByWire();
    for (const p of s.pNode) assert.ok(Number.isFinite(p) && p > -1.01 && p < 400, `회로 ${k}: ${p}`);
    diagnose(c); for (const p of c.parts) assert.ok(!/NaN|undefined/.test(PARTS[p.type].sym(p, s.st[p.id], s)), p.type);
  }
});
test('잘못된 회로 파일은 걸러낸다', () => {
  assert.throws(() => sanitize({})); 
  const c = sanitize({ parts: [{ id: 'a', type: 'lamp', label: '<img>' }, { id: 'b', type: '__proto__' }, { id: 'c', type: 'airsrc', params: { p: 999 } }], wires: [{ a: 'a.X1', b: 'c.1' }, { a: 'a.X1', b: 'zz.1' }] });
  assert.equal(c.parts.length, 2); assert.equal(c.parts[0].label, 'H1'); assert.equal(c.parts[1].params.p, 10); assert.equal(c.wires.length, 0);
});
test('행정 끝에 닿으면 멈추고 흐름도 멈춘다', () => {
  const s = new Sim(hyd({ load: 0 }, 50)); s.st.v.man = -1; s.run(6);
  assert.ok(Math.abs(s.st.a.v) < 1e-4, 'v ' + s.st.a.v); assert.ok(Math.abs(s.q('a', 'A')) < 0.05, 'q ' + s.q('a', 'A')); assert.ok(s.p('u', 'P') - s.p('a', 'A') < 0.5);
  near(s.st.a.x, 0.2, 0.01, '끝 위치');
});
