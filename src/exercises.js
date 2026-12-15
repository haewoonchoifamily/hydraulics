// 과제: 배치나 배선 모양이 아니라 실제로 돌려 본 동작으로 확인한다
import { tr } from './i18n.js';
import { PARTS, build, sanitize } from './parts.js';
import { Sim } from './sim.js';

const pneuBase = [['s', 'airsrc', 60, 700], ['z', 'frl', 180, 640]];

export class Tester {
  constructor(c) {
    this.c = sanitize(JSON.parse(JSON.stringify(c)));
    this.sim = new Sim(this.c); this.out = []; this.maxP = 0;
  }
  all(...types) { return this.c.parts.filter((p) => types.includes(p.type)); }
  one(...types) { return this.all(...types)[0]; }
  need(list) {      // [[개수, 유형들, 이름]]
    for (const [n, types, name] of list) {
      const k = this.all(...types).length;
      if (k < n) return this.bad(tr`${tr(name || PARTS[types[0]].name)} ${n}개가 필요합니다. 지금은 ${k}개입니다.`);
    }
    return this.ok(tr('필요한 부품이 모두 있습니다.'));
  }
  ok(text) { this.out.push({ ok: true, text }); return true; }
  bad(text) { this.out.push({ ok: false, text }); return false; }
  test(cond, good, bad) { return cond ? this.ok(good) : this.bad(bad); }
  op(p, v) { this.sim.st[p.id].man = v; }
  pct(p) { return this.sim.st[p.id].x / (p.params.stroke / 1000) * 100; }
  run(s, each) {
    const pump = this.one('pump');
    return this.sim.run(s, (m) => { if (pump) this.maxP = Math.max(this.maxP, m.p(pump.id, 'P')); return each ? each(m) : true; });
  }
  // 조건이 될 때까지 실행. 걸린 시간 또는 null
  until(cond, max) { const t0 = this.sim.t; const done = !this.run(max, () => !cond()); return done ? this.sim.t - t0 : null; }
}

export const EXERCISES = [
  {
    id: 'e1', kind: 'air', title: '단동 실린더 직접 조작', goal: '버튼을 누르면 실린더가 나오고, 놓으면 스프링 힘으로 돌아오게 하세요.',
    parts: ['압축공기원', '서비스 유닛', '3/2 누름 버튼 밸브', '공압 단동 실린더'],
    steps: ['압축공기원 1번을 서비스 유닛 in에 연결합니다.', '서비스 유닛 out을 밸브 1번(공급)에 연결합니다.', '밸브 2번(작업)을 실린더 A에 연결합니다.', '운전을 켜고 버튼을 눌렀다 놓아 봅니다.'],
    learn: '밸브 3번은 배기 포트입니다. 버튼을 놓으면 실린더의 공기가 이곳으로 빠져나가야 로드가 돌아올 수 있습니다.',
    solution: () => build([...pneuBase, ['v', 'v32push', 360, 460], ['a', 'cylsair', 440, 240]], ['s.1>z.in', 'z.out>v.1', 'v.2>a.A']),
    check(t) {
      if (!t.need([[1, ['airsrc']], [1, ['v32push']], [1, ['cylsair']]])) return;
      const cyl = t.one('cylsair'), b = t.one('v32push'); t.run(2);
      if (!t.test(t.pct(cyl) < 5, tr('버튼을 누르기 전에는 후진해 있습니다.'), tr('버튼을 누르지 않았는데 실린더가 나와 있습니다. 1번과 2번 포트를 확인하세요.'))) return;
      t.op(b, 1); t.run(3);
      if (!t.test(t.pct(cyl) > 95, tr('버튼을 누르면 끝까지 전진합니다.'), tr('버튼을 눌러도 실린더가 끝까지 전진하지 않습니다. 공기가 밸브 1번까지 오는지 확인하세요.'))) return;
      t.op(b, 0); t.run(3);
      t.test(t.pct(cyl) < 5, tr('버튼을 놓으면 스프링으로 돌아옵니다.'), tr('버튼을 놓아도 돌아오지 않습니다. 실린더의 공기가 3번으로 빠져야 합니다.'));
    },
  },
  {
    id: 'e2', kind: 'air', title: '복동 실린더 속도 조절', goal: '레버로 전진·후진을 바꾸고, 빠져나가는 공기를 조여(미터 아웃) 전진에 1초 이상 걸리게 하세요.',
    parts: ['압축공기원', '서비스 유닛', '5/2 레버 밸브', '한방향 유량조절밸브 2개', '공압 복동 실린더'],
    steps: ['5/2 밸브 4번은 실린더 A 쪽, 2번은 실린더 B 쪽으로 보냅니다.', '그 사이에 유량조절밸브를 넣습니다. 2번이 실린더 쪽, 1번이 밸브 쪽입니다.', '조리개 열림을 줄이며 속도가 어떻게 달라지는지 봅니다.'],
    learn: '공급 공기를 조이면 실린더가 덜컥거리기 쉽습니다. 배기를 조이면 반대쪽에 남은 압력이 받쳐 주어 부드럽게 움직입니다.',
    solution: () => build([...pneuBase, ['v', 'v52lever', 360, 560], ['f1', 'thrair', 440, 380, { open: 20 }], ['f2', 'thrair', 540, 380, { open: 20 }], ['a', 'cyldair', 450, 220]],
      ['s.1>z.in', 'z.out>v.1', 'v.4>f1.1', 'f1.2>a.A', 'v.2>f2.1', 'f2.2>a.B']),
    check(t) {
      if (!t.need([[1, ['airsrc']], [1, ['v52lever']], [1, ['thrair']], [1, ['cyldair']]])) return;
      const cyl = t.one('cyldair'), v = t.one('v52lever'); t.run(4);
      if (!t.test(t.pct(cyl) < 5, tr('레버를 움직이기 전에는 후진해 있습니다.'), tr('처음부터 전진해 있습니다. 4번과 2번의 호스가 서로 바뀌었는지 확인하세요.'))) return;
      t.op(v, 1); let back = 0;
      const time = t.until(() => { if (t.pct(cyl) > 30 && t.pct(cyl) < 70) back = Math.max(back, t.sim.p(cyl.id, 'B')); return t.pct(cyl) > 98; }, 20);
      if (!t.test(time, tr`레버를 움직이면 끝까지 전진합니다(${(time || 0).toFixed(1)}초).`, tr('레버를 움직여도 20초 안에 끝까지 전진하지 않습니다. 연결과 조리개 열림을 확인하세요.'))) return;
      if (!t.test(time >= 1, tr('전진 시간이 1초 이상입니다.'), tr`전진이 ${time.toFixed(1)}초로 너무 빠릅니다. 조리개를 더 조이세요.`)) return;
      if (!t.test(back > 1, tr('배기 쪽 압력이 남아 있어 미터 아웃 방식이 맞습니다.'), tr('공급 쪽을 조이고 있습니다. 유량조절밸브 2번이 실린더 쪽을 향하게 하고, 실린더 B 쪽 배기를 조이세요.'))) return;
      t.op(v, 0);
      t.test(t.until(() => t.pct(cyl) < 2, 20), tr('레버를 되돌리면 후진합니다.'), tr('레버를 되돌려도 후진하지 않습니다.'));
    },
  },
  {
    id: 'e3', kind: 'air', title: '양손 안전 조작', goal: '버튼 두 개를 모두 눌러야만 프레스 실린더가 나오게 하세요. 하나라도 놓으면 바로 돌아와야 합니다.',
    parts: ['압축공기원', '서비스 유닛', '3/2 누름 버튼 밸브 2개', '이압 밸브(AND)', '5/2 싱글 파일럿 밸브', '공압 복동 실린더'],
    steps: ['버튼 밸브 두 개의 1번에 공기를 공급합니다.', '두 밸브의 2번을 이압 밸브 X, Y에 각각 연결합니다.', '이압 밸브 A를 5/2 밸브 14번(파일럿)에 연결합니다.', '5/2 밸브 1번에 공기를 공급하고 4번, 2번을 실린더 A, B에 연결합니다.', '버튼을 동시에 누르려면 조작판의 "누른 채 고정"을 씁니다.'],
    learn: '이압 밸브는 두 신호가 모두 있을 때만 통과시킵니다. 작은 신호 공기로 큰 밸브를 움직이는 것이 파일럿 조작입니다.',
    solution: () => build([['s', 'airsrc', 60, 780], ['z', 'frl', 180, 720], ['b1', 'v32push', 340, 620], ['b2', 'v32push', 640, 620], ['l', 'and', 490, 480], ['v', 'v52pilot', 620, 320], ['a', 'cyldair', 700, 120]],
      ['s.1>z.in', 'z.out>b1.1', 'z.out>b2.1', 'b1.2>l.X', 'b2.2>l.Y', 'l.A>v.14', 'z.out>v.1', 'v.4>a.A', 'v.2>a.B']),
    check(t) {
      if (!t.need([[1, ['airsrc']], [2, ['v32push']], [1, ['cyldair', 'cylsair'], '공압 실린더']])) return;
      const cyl = t.one('cyldair', 'cylsair'), [a, b] = t.all('v32push'); t.run(2);
      if (!t.test(t.pct(cyl) < 5, tr('처음에는 후진해 있습니다.'), tr('버튼을 누르기 전에 실린더가 나와 있습니다.'))) return;
      for (const [x, n] of [[a, a.label], [b, b.label]]) { t.op(x, 1); t.run(2.5); if (!t.test(t.pct(cyl) < 5, tr`${n} 하나만 누르면 움직이지 않습니다.`, tr`${n} 하나만 눌렀는데 실린더가 나옵니다. 위험합니다! 이압 밸브를 확인하세요.`)) return; t.op(x, 0); t.run(1); }
      t.op(a, 1); t.op(b, 1); t.run(3);
      if (!t.test(t.pct(cyl) > 95, tr('둘 다 누르면 전진합니다.'), tr('둘 다 눌러도 전진하지 않습니다. 이압 밸브 A에서 나온 신호가 14번에 오는지 확인하세요.'))) return;
      t.op(b, 0); t.run(3);
      t.test(t.pct(cyl) < 5, tr('하나를 놓으면 돌아옵니다.'), tr('하나를 놓아도 돌아오지 않습니다.'));
    },
  },
  {
    id: 'e4', kind: 'air', title: '공압 자동 복귀', goal: '시작 버튼을 짧게 누르면 실린더가 끝까지 나갔다가 스스로 돌아오게 하세요.',
    parts: ['압축공기원', '서비스 유닛', '3/2 누름 버튼 밸브', '3/2 롤러 밸브(전진 끝)', '5/2 더블 파일럿 밸브', '공압 복동 실린더'],
    steps: ['누름 버튼 밸브 2번을 5/2 밸브 14번에 연결합니다.', '롤러 밸브 2번을 5/2 밸브 12번에 연결합니다.', '롤러 밸브 설정에서 감지 위치를 "전진 끝"으로 둡니다.', '세 밸브의 1번에 모두 공기를 공급합니다.'],
    learn: '더블 파일럿 밸브는 마지막 신호를 기억합니다. 그래서 버튼을 바로 놓아도 실린더는 끝까지 갑니다.',
    solution: () => build([['s', 'airsrc', 60, 780], ['z', 'frl', 180, 720], ['b', 'v32push', 340, 600], ['r', 'v32roller', 760, 600, { cyl: 'A', at: 'out' }], ['v', 'v52pilot2', 560, 380], ['a', 'cyldair', 650, 160]],
      ['s.1>z.in', 'z.out>b.1', 'z.out>r.1', 'z.out>v.1', 'b.2>v.14', 'r.2>v.12', 'v.4>a.A', 'v.2>a.B']),
    check(t) {
      if (!t.need([[1, ['airsrc']], [1, ['v32push']], [1, ['v32roller']], [1, ['v52pilot2']], [1, ['cyldair']]])) return;
      const cyl = t.one('cyldair'), b = t.one('v32push'); t.run(2);
      if (!t.test(t.pct(cyl) < 5, tr('처음에는 후진해 있습니다.'), tr('시작 전에 실린더가 나와 있습니다.'))) return;
      for (const k of [tr('첫 번째'), tr('두 번째')]) {
        t.op(b, 1); t.run(0.2); t.op(b, 0);
        if (!t.test(t.until(() => t.pct(cyl) > 97, 5), tr`${k}: 짧게 눌러도 끝까지 전진합니다.`, tr('짧게 누르면 끝까지 가지 못합니다. 버튼 신호가 14번으로 가는지 확인하세요.'))) return;
        if (!t.test(t.until(() => t.pct(cyl) < 3, 5), tr`${k}: 전진 끝에서 스스로 돌아옵니다.`, tr('전진 끝에서 돌아오지 않습니다. 롤러 밸브 신호가 12번으로 가는지, 감지 위치가 전진 끝인지 확인하세요.'))) return;
        t.run(1);
      }
      t.test(t.pct(cyl) < 5, tr('한 번 왕복한 뒤 멈춥니다.'), tr('버튼을 누르지 않아도 계속 움직입니다. 한 번만 왕복해야 합니다.'));
    },
  },
  {
    id: 'e5', kind: 'oil', title: '유압 기본 회로', goal: '레버로 유압 실린더를 전진·정지·후진시키고, 릴리프 밸브로 최고 압력을 60 bar 아래로 막으세요.',
    parts: ['유압 파워 유닛', '릴리프 밸브', '4/3 레버 밸브', '유압 복동 실린더', '압력계'],
    steps: ['펌프 P를 4/3 밸브 P에, 밸브 T를 탱크 T에 연결합니다.', '릴리프 밸브를 펌프 P와 탱크 T 사이에 연결합니다. 가장 먼저 해야 할 안전 장치입니다.', '밸브 A, B를 실린더 A, B에 연결합니다.', '압력계를 펌프 P 쪽에 연결하고, 실린더가 끝에 닿았을 때 압력을 봅니다.'],
    learn: '펌프는 압력이 아니라 유량을 만듭니다. 압력은 막히거나 부하가 걸릴 때 생깁니다. 그래서 릴리프 밸브 없이 막히면 위험합니다.',
    solution: () => build([['u', 'pump', 340, 720], ['r', 'relief', 380, 540, { set: 50 }], ['g', 'gaugeoil', 240, 480], ['v', 'v43lever', 330, 340], ['a', 'cyldoil', 420, 120]],
      ['u.P>v.P', 'v.T>u.T', 'r.P>u.P', 'r.T>u.T', 'g.1>u.P', 'v.A>a.A', 'v.B>a.B']),
    check(t) {
      if (!t.need([[1, ['pump']], [1, ['relief']], [1, ['v43lever']], [1, ['cyldoil']]])) return;
      const cyl = t.one('cyldoil'), v = t.one('v43lever'); t.run(1);
      const over = () => t.test(t.maxP < 62, tr`최고 압력이 ${t.maxP.toFixed(0)} bar로 안전합니다.`, tr`펌프 압력이 ${t.maxP.toFixed(0)} bar까지 올라갑니다. 릴리프 밸브 연결과 설정 압력을 확인하세요.`);
      if (t.maxP > 62) { over(); return; }
      t.op(v, -1); if (!t.test(t.until(() => t.pct(cyl) > 45, 8), tr('레버를 왼쪽으로 밀면 전진합니다.'), tr('레버를 왼쪽으로 밀어도 전진하지 않습니다. 밸브 A가 실린더 A에 연결되었는지 확인하세요.'))) return;
      t.op(v, 0); t.run(0.3); const x = t.pct(cyl); t.run(2);
      if (!t.test(Math.abs(t.pct(cyl) - x) < 3 && x < 90, tr('중립에 두면 그 자리에 멈춥니다.'), tr('중립에 두어도 멈추지 않습니다. 중립 위치를 "올포트 블록"으로 해 보세요.'))) return;
      t.op(v, -1); t.run(6); t.op(v, 1);
      if (!t.test(t.until(() => t.pct(cyl) < 2, 10), tr('레버를 오른쪽으로 밀면 후진합니다.'), tr('레버를 오른쪽으로 밀어도 후진하지 않습니다. B와 T의 연결을 확인하세요.'))) return;
      t.run(1); over();
    },
  },
  {
    id: 'e6', kind: 'oil', title: '부하 붙잡기', goal: '3000 N 이상의 짐을 든 채 중립에 두어도 5초 동안 처지지 않게 하세요.',
    parts: ['유압 파워 유닛', '릴리프 밸브', '4/3 레버 밸브(중립 A·B–T 연결)', '파일럿 체크 밸브', '유압 복동 실린더'],
    steps: ['과제 5의 회로에서 밸브 A와 실린더 A 사이에 파일럿 체크 밸브를 넣습니다(A가 밸브 쪽, B가 실린더 쪽).', '파일럿 X를 밸브 B 쪽 호스에 연결합니다.', '실린더 부하를 3000 N 이상으로 둡니다.', '4/3 밸브의 중립 위치를 "A·B–T 연결"로 바꿔 파일럿 압력이 빠지게 합니다.'],
    learn: '스풀 밸브는 틈새로 기름이 조금씩 샙니다. 짐을 오래 붙잡으려면 볼이 자리를 완전히 막는 체크 밸브가 필요합니다.',
    solution: () => build([['u', 'pump', 340, 770], ['r', 'relief', 380, 620, { set: 60 }], ['v', 'v43lever', 330, 440, { center: 'float' }], ['c', 'pocheck', 420, 270], ['a', 'cyldoil', 420, 100, { load: 4000 }]],
      ['u.P>v.P', 'v.T>u.T', 'r.P>u.P', 'r.T>u.T', 'v.A>c.A', 'c.B>a.A', 'v.B>a.B', 'c.X>v.B']),
    check(t) {
      if (!t.need([[1, ['pump']], [1, ['relief']], [1, ['v43lever']], [1, ['pocheck']], [1, ['cyldoil']]])) return;
      const cyl = t.one('cyldoil'), v = t.one('v43lever');
      if (!t.test(cyl.params.load >= 3000, tr`부하가 ${cyl.params.load} N입니다.`, tr`실린더 부하가 ${cyl.params.load} N입니다. 3000 N 이상으로 올리세요.`)) return;
      t.run(0.5); t.op(v, -1);
      if (!t.test(t.until(() => t.pct(cyl) > 60, 10), tr('짐을 들고 전진합니다.'), tr('짐을 들고 60% 위치까지 올라가지 못합니다. 릴리프 설정 압력과 배선을 확인하세요.'))) return;
      t.op(v, 0); t.run(0.5); const x = t.pct(cyl); t.run(5); const d = x - t.pct(cyl);
      if (!t.test(Math.abs(d) < 0.5 && x < 98, tr('5초 동안 처지지 않습니다.'), tr`5초 동안 ${Math.abs(d).toFixed(1)}% 움직였습니다. 파일럿 체크 밸브 방향과, 중립에서 X의 압력이 빠지는지 확인하세요.`)) return;
      t.op(v, 1);
      if (!t.test(t.until(() => t.pct(cyl) < 3, 15), tr('내릴 때는 파일럿 신호로 열려 내려옵니다.'), tr('내려오지 않습니다. 파일럿 X를 밸브 B 쪽에 연결하세요.'))) return;
      t.test(t.maxP < 100, tr('압력이 안전한 범위입니다.'), tr`펌프 압력이 ${t.maxP.toFixed(0)} bar까지 올라갑니다. 릴리프 밸브를 확인하세요.`);
    },
  },
  {
    id: 'e7', kind: 'elec', title: '전기 자기 유지 회로', goal: '시작 버튼을 짧게 누르면 실린더가 나온 채 유지되고, 정지 버튼을 누르면 돌아오게 하세요.',
    parts: ['24 V 전원', '누름 버튼 a접점(시작)', '누름 버튼 b접점(정지)', '릴레이', '5/2 싱글 솔레노이드 밸브', '공압 복동 실린더', '압축공기원', '서비스 유닛'],
    steps: ['+24 V → 정지(1–2) → 시작(3–4) → 릴레이 A1, 릴레이 A2 → 0 V 순서로 잇습니다.', '릴레이 11을 정지 버튼 2번에, 14를 A1에 이어 시작 버튼과 나란히 만듭니다. 이것이 자기 유지입니다.', '+24 V → 릴레이 21–24 → 솔레노이드 a+, a− → 0 V로 잇습니다.', '공압 쪽은 5/2 밸브로 실린더를 연결합니다.'],
    learn: '릴레이가 자기 접점으로 스스로 전기를 이어 받아, 버튼을 놓아도 켜져 있습니다. 정전되면 꺼지므로 다시 켜져도 갑자기 움직이지 않습니다.',
    solution: () => build([['e', 'power24', 60, 80], ['x', 'btnnc', 260, 120], ['b', 'btnno', 260, 260], ['k', 'relay', 400, 400], ['s', 'airsrc', 800, 780], ['z', 'frl', 920, 700], ['v', 'v52sol', 1060, 480], ['a', 'cyldair', 1150, 240]],
      ['e.+>x.1', 'x.2>b.3', 'b.4>k.A1', 'k.A2>e.-', 'k.11>x.2', 'k.14>k.A1', 'e.+>k.21', 'k.24>v.a+', 'v.a->e.-', 's.1>z.in', 'z.out>v.1', 'v.4>a.A', 'v.2>a.B']),
    check(t) {
      if (!t.need([[1, ['power24']], [1, ['btnno']], [1, ['btnnc']], [1, ['relay']], [1, ['v52sol', 'v32sol'], '솔레노이드 밸브'], [1, ['cyldair', 'cylsair'], '공압 실린더'], [1, ['airsrc']]])) return;
      const cyl = t.one('cyldair', 'cylsair'), on = t.one('btnno'), off = t.one('btnnc'); t.run(2);
      if (!t.test(!t.sim.short, tr('합선이 없습니다.'), tr('+24 V와 0 V가 합선되었습니다. 전기는 반드시 코일이나 표시등을 거쳐야 합니다.'))) return;
      if (!t.test(t.pct(cyl) < 5, tr('시작 전에는 후진해 있습니다.'), tr('시작 버튼을 누르기 전에 실린더가 나와 있습니다.'))) return;
      t.op(on, 1); t.run(0.3); if (!t.test(!t.sim.short, tr('시작 버튼을 눌러도 합선이 없습니다.'), tr('시작 버튼을 누르면 합선됩니다.'))) return;
      t.op(on, 0); t.run(3);
      if (!t.test(t.pct(cyl) > 95, tr('버튼을 놓아도 전진 상태를 유지합니다.'), tr('버튼을 놓으면 유지되지 않습니다. 릴레이 11–14 접점을 시작 버튼과 나란히 연결하세요.'))) return;
      t.op(off, 1); t.run(0.3); t.op(off, 0); t.run(3);
      t.test(t.pct(cyl) < 5, tr('정지 버튼을 누르면 돌아와 멈춰 있습니다.'), tr('정지 버튼을 눌러도 돌아오지 않습니다. 정지 버튼이 유지 회로까지 끊어야 합니다.'));
    },
  },
  {
    id: 'e8', kind: 'elec', title: '전기 연속 왕복', goal: '스위치를 켜면 실린더가 계속 왕복하고, 끄면 후진해서 멈추게 하세요.',
    parts: ['24 V 전원', '유지형 스위치', '리밋 스위치 2개(후진 끝·전진 끝)', '5/2 더블 솔레노이드 밸브', '공압 복동 실린더', '한방향 유량조절밸브(선택)', '압축공기원', '서비스 유닛'],
    steps: ['+24 V → 스위치 → 후진 끝 리밋 1–4 → 솔레노이드 a+ 로 잇습니다.', '+24 V → 전진 끝 리밋 1–4 → 솔레노이드 b+ 로 잇습니다.', 'a−와 b−는 0 V에 잇습니다.', '스위치를 켜 왕복을 확인하고, 유량조절밸브로 속도를 맞춥니다.'],
    learn: '끝에 도착했다는 신호가 다음 동작을 시작시킵니다. 이것이 시퀀스 제어의 기본입니다. 시간이 아니라 위치로 이어지므로 부하가 바뀌어도 순서가 어긋나지 않습니다.',
    solution: () => build([['e', 'power24', 60, 80], ['w', 'switch', 240, 140], ['l1', 'limit', 250, 300, { cyl: 'A', at: 'in' }], ['l2', 'limit', 420, 300, { cyl: 'A', at: 'out' }], ['s', 'airsrc', 620, 800], ['z', 'frl', 740, 740], ['v', 'v52sol2', 820, 560], ['f1', 'thrair', 900, 390, { open: 40 }], ['f2', 'thrair', 1010, 390, { open: 40 }], ['a', 'cyldair', 920, 200]],
      ['e.+>w.3', 'w.4>l1.1', 'l1.4>v.a+', 'e.+>l2.1', 'l2.4>v.b+', 'v.a->e.-', 'v.b->e.-', 's.1>z.in', 'z.out>v.1', 'v.4>f1.1', 'f1.2>a.A', 'v.2>f2.1', 'f2.2>a.B']),
    check(t) {
      if (!t.need([[1, ['power24']], [1, ['switch']], [2, ['limit']], [1, ['v52sol2', 'v52sol'], '5/2 솔레노이드 밸브'], [1, ['cyldair']], [1, ['airsrc']]])) return;
      const cyl = t.one('cyldair'), w = t.one('switch'); t.run(3);
      if (!t.test(!t.sim.short, tr('합선이 없습니다.'), tr('+24 V와 0 V가 합선되었습니다.'))) return;
      if (!t.test(t.pct(cyl) < 5, tr('스위치를 켜기 전에는 멈춰 있습니다.'), tr('스위치를 켜기 전에 실린더가 움직입니다.'))) return;
      t.op(w, 1);
      for (let i = 1; i <= 3; i++) {
        if (!t.test(t.until(() => t.pct(cyl) > 97, 10), tr`${i}번째 전진.`, tr`${i}번째 전진을 하지 않습니다. 후진 끝 리밋과 a 솔레노이드를 확인하세요.`)) return;
        if (!t.test(t.until(() => t.pct(cyl) < 3, 10), tr`${i}번째 후진.`, tr`${i}번째 후진을 하지 않습니다. 전진 끝 리밋과 b 솔레노이드를 확인하세요.`)) return;
      }
      t.op(w, 0); t.run(10); const x = t.pct(cyl); t.run(3);
      t.test(x < 5 && t.pct(cyl) < 5, tr('스위치를 끄면 후진해서 멈춥니다.'), tr('스위치를 꺼도 후진 위치에서 멈추지 않습니다.'));
    },
  },
];
export function checkExercise(ex, c) { const t = new Tester(c); ex.check(t); return { pass: t.out.length > 1 && t.out.every((o) => o.ok), items: t.out }; }
