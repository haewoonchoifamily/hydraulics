import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, checkExercise } from '../src/exercises.js';

for (const ex of EXERCISES) {
  test(`${ex.id} 정답 회로는 통과한다`, () => {
    const r = checkExercise(ex, ex.solution());
    assert.ok(r.pass, JSON.stringify(r.items, null, 1));
  });
  test(`${ex.id} 빈 회로는 통과하지 못한다`, () => assert.ok(!checkExercise(ex, { parts: [], wires: [] }).pass));
  // 필수 배선을 하나씩 빼면 통과하면 안 된다 (측정용 배선 제외)
  test(`${ex.id} 배선이 하나 빠지면 통과하지 못한다`, () => {
    const s = ex.solution(), passed = [];
    s.wires.forEach((w, i) => {
      const c = { parts: s.parts, wires: s.wires.filter((_, j) => j !== i) };
      if (checkExercise(ex, c).pass) passed.push(w.a + '>' + w.b);
    });
    assert.deepEqual(passed.filter((w) => !w.startsWith('g.')), []);
  });
}
