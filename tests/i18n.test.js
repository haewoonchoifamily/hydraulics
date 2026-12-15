import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DICT, tr, setLang } from '../src/i18n.js';
import { PARTS } from '../src/parts.js';
import { EXERCISES, checkExercise } from '../src/exercises.js';
import { LABS } from '../src/labs.js';
import { Sim, diagnose } from '../src/sim.js';
import { cutaway } from '../src/cutaway.js';
import { Session } from '../src/session.js';

const KO = /[가-힣]/, root = new URL('..', import.meta.url);
const INTERNAL = /^(부품 없음|배선 표기 오류|포트 없음|회로 파일이 아닙니다)/;        // 화면에 나오지 않는 오류
// 소스에 적힌 한국어 문자열을 모두 모은다. 템플릿의 ${...}는 {0}, {1}…로 바꾼다
function literals(file) {
  const s = readFileSync(new URL(file, root), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1'), out = [];
  for (const [m] of s.matchAll(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g)) { let i = 0; const k = m.slice(1, -1).replace(/\$\{[^}]*\}/g, () => `{${i++}}`); if (KO.test(k) && !INTERNAL.test(k)) out.push(k); }
  return out;
}
const html = () => { const s = readFileSync(new URL('index.html', root), 'utf8'); return [...s.matchAll(/>([^<>]+)</g), ...s.matchAll(/(?:title|aria-label)="([^"]+)"/g)].map((m) => m[1].trim()).filter((k) => KO.test(k) && k !== '한국어'); };
const used = new Set([...readdirSync(new URL('src', root)).filter((f) => !/^(en|uz|i18n)\.js$/.test(f)).flatMap((f) => literals('src/' + f)), ...html()]);

for (const [code, D] of Object.entries(DICT)) {
test(`${code}: 화면에 나오는 모든 문구에 번역이 있다`, () => assert.deepEqual([...used].filter((k) => !(k in D)), []));
test(`${code}: 쓰지 않는 번역이 없다`, () => assert.deepEqual(Object.keys(D).filter((k) => !used.has(k)), []));
test(`${code}: 번역에 한국어가 없고 끼울 값이 맞다`, () => {
  const ph = (s) => [...new Set(s.match(/\{\d+\}/g) || [])].sort();
  for (const [k, v] of Object.entries(D)) { assert.ok(!KO.test(v), v); assert.deepEqual(ph(k), ph(v), k); }
});
test(`${code}: 돌린 결과에 한국어가 섞이지 않는다`, () => {
  setLang(code);
  try {
    const clean = (s, at) => assert.ok(!KO.test(s), `${at}: ${s}`);
    assert.equal(tr`실린더 ${'B'} 위치`, D['실린더 {0} 위치'].replace('{0}', 'B'));
    for (const ex of EXERCISES) {
      const r = checkExercise(ex, ex.solution()); assert.ok(r.pass); r.items.forEach((i) => clean(i.text, ex.id));
      for (let k = 0; k < ex.solution().parts.length; k++) { const c = ex.solution(), id = c.parts[k].id; c.parts.splice(k, 1); c.wires = c.wires.filter((w) => !w.a.startsWith(id + '.') && !w.b.startsWith(id + '.')); checkExercise(ex, c).items.forEach((i) => clean(i.text, ex.id)); diagnose(c).forEach((d) => clean(d.text, ex.id)); }
      for (let k = 0; k < ex.solution().wires.length; k++) { const c = ex.solution(); c.wires.splice(k, 1); checkExercise(ex, c).items.forEach((i) => clean(i.text, ex.id)); }
    }
    for (const [type, l] of Object.entries(LABS)) {
      const S = new Session({ locked: true, toast() {}, onChange() {} }); S.load(l.rig()); S.start(); S.signals().forEach((q) => clean(q.name, type));
      const c = l.rig(), s = new Sim(c); s.run(0.5); const k = cutaway(c.parts.find((p) => p.id === 't'), s.st.t, s); if (k) clean(k.svg + k.note, type);
      for (const p of c.parts) clean(PARTS[p.type].sym(p, s.st[p.id], s), p.type);
    }
  } finally { setLang('ko'); }
});
}
