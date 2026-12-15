import test from 'node:test';
import assert from 'node:assert/strict';
import { LABS, measure } from '../src/labs.js';
import { PARTS } from '../src/parts.js';
import { Sim } from '../src/sim.js';
import { cutaway } from '../src/cutaway.js';

// 사람이 하는 조작을 흉내 내 '해 보기'가 순서대로 끝까지 되는지 확인한다
const ACT = {
  airsrc: [['p', 't', 'p', 4], ['p', 't', 'p', 8]], frl: [['p', 't', 'set', 4], ['p', 's', 'p', 10], ['p', 's', 'p', 3]], manifold: [0, ['p', 's', 'p', 4]],
  v32push: [['o', 't', 1], ['o', 't', 0]], v32roller: [['o', 'v', 1], ['o', 'v', 0]], v32sol: [['o', 'b', 1], ['o', 'b', 0]], v52lever: [['o', 't', 1], ['o', 't', 0]],
  v52pilot: [['o', 'b', 1], ['o', 'b', 0]], v52pilot2: [['tap', 'b'], ['tap', 'b2']], v52sol: [['o', 'b', 1], ['o', 'b', 0]], v52sol2: [['tap', 'b'], ['tap', 'b2']],
  thrair: [['o', 'v', 1], ['o', 'v', 0], [['p', 't', 'open', 15], ['o', 'v', 1]]], or: [['o', 'x', 1], [['o', 'x', 0], ['o', 'y', 1]]], and: [['o', 'x', 1], ['o', 'y', 1]], qexh: [['o', 'v', 1], ['o', 'v', 0]],
  gaugeair: [['p', 'z', 'set', 3], ['p', 'z', 'set', 5]], cylsair: [['o', 'v', 1], ['o', 'v', 0], [['p', 't', 'load', 400], ['o', 'v', 1]]], cyldair: [['o', 'v', 1], ['o', 'v', 0], [['p', 't', 'bore', 50], ['o', 'v', 1]]],
  pump: [['p', 't', 'q', 15], ['p', 'r', 'set', 60]], relief: [['p', 't', 'set', 30], ['p', 't', 'set', 70], ['p', 'u', 'q', 16]], v43lever: [['o', 't', -1], ['o', 't', 0], ['o', 't', 1], [['p', 't', 'center', 'tandem'], ['o', 't', 0]]],
  v43sol: [['o', 'b', 1], ['o', 'b', 0], ['o', 'b2', 1]], throil: [['o', 'v', -1], ['o', 'v', 1], [['p', 't', 'open', 25], ['o', 'v', -1]]], check: [['o', 'v', -1], ['o', 'v', 1]], pocheck: [['o', 'v', -1], ['o', 'v', 0], ['o', 'v', 1]],
  cyldoil: [['o', 'v', -1], 0, ['o', 'v', 1]], motoroil: [['o', 'v', -1], ['o', 'v', 1], ['p', 't', 'load', 20]], gaugeoil: [['p', 'r', 'set', 20], ['p', 'r', 'set', 80]], flowoil: [['p', 'u', 'q', 5], ['p', 'u', 'q', 12]],
  power24: [['o', 'b', 1], ['o', 'b', 0]], btnno: [['o', 't', 1], ['o', 't', 0]], btnnc: [0, ['o', 't', 1]], switch: [['o', 't', 1], ['o', 't', 0]], estop: [['o', 't', 1], ['o', 't', 0]],
  limit: [['o', 'v', 1], ['o', 'v', 0], ['p', 't', 'at', 'in']], relay: [0, ['o', 'b', 1]], timer: [['o', 'b', 1], ['o', 'b', 0], [['p', 't', 'sec', 4], ['o', 'b', 1]]], lamp: [['o', 'b', 1], ['o', 'b', 0]],
};
test('모든 부품에 실습이 있다', () => assert.deepEqual(Object.keys(PARTS).filter((t) => !LABS[t]), []));
for (const [type, lab] of Object.entries(LABS)) test(`부품 실습 ${type}`, () => {
  const c = lab.rig(), s = new Sim(c); s.run(0.3);
  assert.equal(ACT[type].length, lab.tasks.length);
  lab.tasks.forEach(([name, ok], i) => {
    let acts = ACT[type][i]; if (acts) {
      if (!Array.isArray(acts[0])) acts = [acts]; assert.ok(!ok(s), `조작 전에 이미 완료됨: ${name}`);
      for (const [k, id, a, b] of acts) { if (k === 'p') c.parts.find((p) => p.id === id).params[a] = b; else if (k === 'o') s.st[id].man = a; else { s.st[id].man = 1; s.run(0.15); s.st[id].man = 0; } }
    }
    const done = !s.run(12, () => { const k = cutaway(c.parts.find((p) => p.id === 't'), s.st.t, s); if (k) assert.ok(!/NaN|undefined/.test(k.svg + k.note), type); return !ok(s); });
    assert.ok(done, `완료되지 않음: ${name}`);
  });
  if (lab.curve) { const pts = measure(type, lab.rig()); assert.ok(pts.length >= lab.curve.xs.length - 2, JSON.stringify(pts)); }
});
