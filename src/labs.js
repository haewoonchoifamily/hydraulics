// 개별 부품 실습: 시험 회로, 해 보기(순서대로 확인), 특성 곡선
// 시험 회로에서 실습 대상 부품의 id는 항상 't'
import { build } from './parts.js';
import { Sim } from './sim.js';

const pct = (s, id = 'a') => { const p = s.byId.get(id); return s.st[id].x / (p.params.stroke / 1000) * 100; };
const G = (s, id = 'g') => s.p(id, '1');
const near = (a, b, d) => Math.abs(a - b) <= d;
const until = (s, f, max) => { const t = s.t; return s.run(max, () => !f()) ? null : s.t - t; };

// ---- 시험 회로 틀 ----
const toGauge = (type, pr) => () => build([['s', 'airsrc', 0, 200, { p: 6 }], ['t', type, 60, 60, pr], ['g', 'gaugeair', 250, -60]], ['s.1>t.1', 't.2>g.1']);
const toCyl = (type) => () => build([['s', 'airsrc', 20, 340, { p: 6 }], ['t', type, 60, 180], ['a', 'cyldair', 130, 0, { load: 0 }]], ['s.1>t.1', 't.4>a.A', 't.2>a.B']);
const twoIn = (type) => () => build([['s', 'airsrc', 190, 360, { p: 6 }], ['x', 'v32push', 0, 210], ['y', 'v32push', 290, 210], ['t', type, 180, 80], ['g', 'gaugeair', 330, 0]], ['s.1>x.1', 's.1>y.1', 'x.2>t.X', 'y.2>t.Y', 't.A>g.1']);
const hyd = (extra, wires, o = {}) => build([['u', 'pump', 0, 380], ['r', 'relief', 40, 250, { set: 50 }], ['v', 'v43lever', -60, 120, { center: o.center || 'closed' }], ...extra], ['u.P>v.P', 'v.T>u.T', 'r.P>u.P', 'r.T>u.T', ...wires]);
const lampRig = (type, a, b) => () => build([['e', 'power24', 0, 60], ['t', type, 130, 30], ['h', 'lamp', 140, 150]], [`e.+>t.${a}`, `t.${b}>h.X1`, 'h.X2>e.-']);
const lit = (s) => !!s.st.h.lit;

export const LABS = {
  // ===== 공압 =====
  airsrc: {
    rig: () => build([['t', 'airsrc', 40, 130], ['g', 'gaugeair', 180, 20]], ['t.1>g.1']),
    tasks: [['공급 압력을 4 bar로 낮추기', (s) => near(G(s), 4, 0.1)], ['다시 8 bar까지 올리기', (s) => G(s) > 7.9]],
  },
  frl: {
    rig: () => build([['s', 'airsrc', 0, 130, { p: 8 }], ['t', 'frl', 100, 70], ['g', 'gaugeair', 250, 0], ['g2', 'gaugeair', 0, 0]], ['s.1>t.in', 't.out>g.1', 'g2.1>s.1']), knobs: [['s', 'p']],
    tasks: [['설정 압력을 4 bar로 맞추기', (s) => near(G(s), 4, 0.15)], ['공급 압력을 10 bar로 올려도 출구가 4 bar인지 보기', (s) => s.p('s', '1') > 9.8 && near(G(s), 4, 0.15)], ['공급을 3 bar로 낮춰, 공급보다 높게는 못 만드는 것 보기', (s) => s.p('s', '1') < 3.1 && G(s) < 3.1]],
    curve: { x: ['s', 'p'], xs: [3, 4, 5, 6, 7, 8, 9, 10], xl: '공급 압력 (bar)', yl: '출구 압력 (bar)', run: (s) => { s.run(2); return G(s); } },
  },
  manifold: {
    rig: () => build([['s', 'airsrc', 0, 130, { p: 6 }], ['t', 'manifold', 110, 130], ['g', 'gaugeair', 100, 0], ['g2', 'gaugeair', 190, 0]], ['s.1>t.P', 't.1>g.1', 't.4>g2.1']), knobs: [['s', 'p']],
    tasks: [['두 압력계가 같은 값인지 보기', (s) => G(s) > 5 && near(G(s), G(s, 'g2'), 0.01)], ['공급 압력을 바꿔 둘이 함께 변하는지 보기', (s) => Math.abs(G(s) - 6) > 0.9 && near(G(s), G(s, 'g2'), 0.01)]],
  },
  v32push: { rig: toGauge('v32push'), tasks: [['버튼을 눌러 2번 포트에 압력 보내기', (s) => G(s) > 5], ['버튼을 놓아 3번으로 배기시키기', (s) => G(s) < 0.2]] },
  v32roller: {
    rig: () => build([['s', 'airsrc', 0, 360, { p: 6 }], ['v', 'v52lever', 60, 180], ['a', 'cyldair', 130, 0, { load: 0 }], ['t', 'v32roller', 330, 180, { cyl: 'A', at: 'out' }], ['g', 'gaugeair', 520, 60]], ['s.1>v.1', 'v.4>a.A', 'v.2>a.B', 's.1>t.1', 't.2>g.1']),
    tasks: [['레버를 움직여 실린더가 롤러를 누르게 하기', (s) => G(s) > 5], ['후진시켜 신호가 사라지는 것 보기', (s) => G(s) < 0.2 && pct(s) < 90]],
  },
  v32sol: {
    rig: () => build([['e', 'power24', -20, 0], ['b', 'btnno', 100, 10], ['s', 'airsrc', 190, 340, { p: 6 }], ['t', 'v32sol', 120, 180], ['g', 'gaugeair', 330, 60]], ['e.+>b.3', 'b.4>t.a+', 't.a->e.-', 's.1>t.1', 't.2>g.1']),
    tasks: [['전기 버튼을 눌러 밸브 열기', (s) => G(s) > 5], ['놓아서 닫기', (s) => G(s) < 0.2]],
  },
  v52lever: { rig: toCyl('v52lever'), tasks: [['레버를 움직여 전진시키기', (s) => pct(s) > 98], ['레버를 되돌려 후진시키기', (s) => pct(s) < 2]] },
  v52pilot: {
    rig: () => build([['s', 'airsrc', 60, 380, { p: 6 }], ['b', 'v32push', -100, 220], ['t', 'v52pilot', 160, 180], ['a', 'cyldair', 230, 0, { load: 0 }]], ['s.1>b.1', 's.1>t.1', 'b.2>t.14', 't.4>a.A', 't.2>a.B']),
    tasks: [['버튼을 누르고 있어 전진시키기', (s) => pct(s) > 98], ['버튼을 놓으면 스스로 돌아오는지 보기', (s) => pct(s) < 2]],
  },
  v52pilot2: {
    rig: () => build([['s', 'airsrc', 60, 400, { p: 6 }], ['b', 'v32push', -120, 220], ['t', 'v52pilot2', 150, 180], ['b2', 'v32push', 500, 220], ['a', 'cyldair', 220, 0, { load: 0 }]], ['s.1>b.1', 's.1>t.1', 's.1>b2.1', 'b.2>t.14', 'b2.2>t.12', 't.4>a.A', 't.2>a.B']),
    tasks: [['왼쪽 버튼을 짧게 눌렀다 놓고, 놓아도 끝까지 가는지 보기', (s) => pct(s) > 98 && !s.st.b.man], ['오른쪽 버튼을 짧게 눌러 돌아오게 하기', (s) => pct(s) < 2 && !s.st.b2.man]],
  },
  v52sol: {
    rig: () => build([['e', 'power24', -60, 0], ['b', 'btnno', 60, 10], ['s', 'airsrc', 130, 360, { p: 6 }], ['t', 'v52sol', 150, 190], ['a', 'cyldair', 220, 0, { load: 0 }]], ['e.+>b.3', 'b.4>t.a+', 't.a->e.-', 's.1>t.1', 't.4>a.A', 't.2>a.B']),
    tasks: [['버튼을 누르고 있어 전진시키기', (s) => pct(s) > 98], ['놓으면 돌아오는지 보기', (s) => pct(s) < 2]],
  },
  v52sol2: {
    rig: () => build([['e', 'power24', -80, 0], ['b', 'btnno', 40, 10], ['b2', 'btnno', 520, 10], ['s', 'airsrc', 130, 360, { p: 6 }], ['t', 'v52sol2', 150, 190], ['a', 'cyldair', 220, 0, { load: 0 }]], ['e.+>b.3', 'e.+>b2.3', 'b.4>t.a+', 'b2.4>t.b+', 't.a->e.-', 't.b->e.-', 's.1>t.1', 't.4>a.A', 't.2>a.B']),
    tasks: [['왼쪽 버튼을 짧게 눌러 전진시키기', (s) => pct(s) > 98 && !s.st.b.man], ['오른쪽 버튼을 짧게 눌러 후진시키기', (s) => pct(s) < 2 && !s.st.b2.man]],
  },
  thrair: {
    rig: () => build([['s', 'airsrc', 0, 460, { p: 6 }], ['v', 'v52lever', 40, 310], ['t', 'thrair', 230, 160, { open: 30 }], ['a', 'cyldair', 130, 0, { load: 0 }]], ['s.1>v.1', 'v.4>a.A', 'v.2>t.1', 't.2>a.B']),
    tasks: [['레버로 전진시켜 속도 보기', (s) => pct(s) > 98], ['후진은 조절되지 않고 빠른지 보기', (s) => pct(s) < 2], ['열림을 15% 아래로 줄이고 다시 전진시키기', (s) => s.byId.get('t').params.open <= 15 && pct(s) > 98]],
    curve: { x: ['t', 'open'], xs: [10, 15, 20, 25, 30, 40, 50, 70, 100], xl: '조리개 열림 (%)', yl: '전진 시간 (초)', run: (s) => { s.run(1); s.st.v.man = 1; return until(s, () => pct(s) > 98, 30); } },
  },
  or: { rig: twoIn('or'), tasks: [['왼쪽 버튼만 눌러 보기', (s) => s.st.x.man && !s.st.y.man && G(s) > 5], ['오른쪽 버튼만 눌러 보기', (s) => s.st.y.man && !s.st.x.man && G(s) > 5]] },
  and: { rig: twoIn('and'), tasks: [['하나만 누르면 출력이 없는지 보기', (s) => !!s.st.x.man !== !!s.st.y.man && G(s) < 0.3], ['"누른 채 고정"을 써서 둘 다 누르기', (s) => s.st.x.man && s.st.y.man && G(s) > 5]] },
  qexh: {
    rig: () => build([['s', 'airsrc', 0, 460, { p: 6 }], ['v', 'v52lever', 40, 310], ['t', 'qexh', 200, 160], ['a', 'cyldair', 130, 0, { load: 0 }]], ['s.1>v.1', 'v.4>a.A', 'v.2>t.P', 't.A>a.B']),
    tasks: [['전진시킬 때 R로 바로 배기되는지 보기', (s) => s.st.t.ex], ['후진시킬 때는 P에서 A로 흐르는지 보기', (s) => !s.st.t.ex && pct(s) < 2]],
  },
  gaugeair: {
    rig: () => build([['s', 'airsrc', 0, 220, { p: 8 }], ['z', 'frl', 100, 160, { set: 6 }], ['t', 'gaugeair', 250, 60]], ['s.1>z.in', 'z.out>t.1']), knobs: [['z', 'set']],
    tasks: [['서비스 유닛으로 3 bar 맞추기', (s) => near(G(s, 't'), 3, 0.1)], ['5 bar 맞추기', (s) => near(G(s, 't'), 5, 0.1)]],
  },
  cylsair: {
    rig: () => build([['s', 'airsrc', 0, 320, { p: 6 }], ['v', 'v32push', 40, 170], ['t', 'cylsair', 130, 0]], ['s.1>v.1', 'v.2>t.A']), knobs: [['s', 'p']],
    tasks: [['버튼을 눌러 끝까지 전진시키기', (s) => pct(s, 't') > 98], ['놓아서 스프링으로 복귀시키기', (s) => pct(s, 't') < 2], ['부하를 400 N 이상 걸어, 나오지 못하는 것 보기', (s) => s.byId.get('t').params.load >= 400 && s.st.v.man && s.p('t', 'A') > 5 && pct(s, 't') < 20]],
    curve: { x: ['t', 'load'], xs: [0, 50, 100, 150, 200, 250, 300, 350, 400], xl: '부하 (N)', yl: '나온 위치 (%)', run: (s) => { s.run(0.5); s.st.v.man = 1; s.run(4); return pct(s, 't'); } },
  },
  cyldair: {
    rig: () => build([['s', 'airsrc', 0, 320, { p: 6 }], ['v', 'v52lever', 40, 170], ['t', 'cyldair', 130, 0]], ['s.1>v.1', 'v.4>t.A', 'v.2>t.B']), knobs: [['s', 'p']],
    tasks: [['레버로 전진시키기', (s) => pct(s, 't') > 98], ['후진시키기', (s) => pct(s, 't') < 2], ['안지름을 50 mm 이상으로 키워 다시 전진시키기', (s) => s.byId.get('t').params.bore >= 50 && pct(s, 't') > 98]],
    curve: { x: ['t', 'bore'], xs: [20, 25, 32, 40, 50, 63, 80], xl: '안지름 (mm)', yl: '6 bar에서 미는 힘 (N)', run: (s) => { s.run(0.5); s.st.v.man = 1; s.run(6); return 10 * s.p('t', 'A') * s.st.t.A1; } },
  },
  // ===== 유압 =====
  pump: {
    rig: () => build([['t', 'pump', 0, 280], ['f', 'flowoil', 10, 120], ['r', 'relief', 90, 60, { set: 30 }], ['g', 'gaugeoil', -100, 20]], ['t.P>f.1', 'f.2>r.P', 'r.T>t.T', 'g.1>f.2']), knobs: [['r', 'set']],
    tasks: [['토출 유량을 15 L/min으로 올리기', (s) => near(s.st.f.q, 15, 0.5)], ['릴리프 설정을 60 bar로 올려도 유량이 거의 같은지 보기', (s) => G(s) > 58 && s.st.f.q > 13]],
    curve: { x: ['r', 'set'], xs: [10, 20, 30, 40, 50, 60, 70, 80, 90], xl: '압력 (bar)', yl: '토출 유량 (L/min)', y0: 0, run: (s) => { s.run(1); return s.st.f.q; } },
  },
  relief: {
    rig: () => build([['u', 'pump', 0, 220], ['t', 'relief', 40, 60], ['g', 'gaugeoil', -90, -40]], ['t.P>u.P', 't.T>u.T', 'g.1>u.P']), knobs: [['u', 'q']],
    tasks: [['설정을 30 bar로 낮추기', (s) => near(G(s), 31, 3)], ['70 bar로 올리기', (s) => near(G(s), 71, 4)], ['펌프 유량을 16 L/min 이상으로 올려 압력이 조금 더 오르는지 보기', (s) => s.byId.get('u').params.q >= 16 && G(s) > 72]],
    curve: { x: ['t', 'set'], xs: [10, 20, 30, 40, 50, 60, 70, 80, 90], xl: '설정 압력 (bar)', yl: '실제 압력 (bar)', run: (s) => { s.run(1); return G(s); } },
  },
  v43lever: {
    rig: () => { const c = build([['u', 'pump', 30, 420], ['r', 'relief', 70, 300, { set: 50 }], ['t', 'v43lever', 0, 170], ['a', 'cyldoil', 100, 0]], ['u.P>t.P', 't.T>u.T', 'r.P>u.P', 'r.T>u.T', 't.A>a.A', 't.B>a.B']); return c; },
    tasks: [['왼쪽으로 밀어 전진시키기', (s) => pct(s) > 60], ['중립에 두어 중간에서 멈추기', (s) => s.st.t.pos === 1 && pct(s) > 20 && pct(s) < 95 && Math.abs(s.st.a.v) < 0.002], ['오른쪽으로 밀어 후진시키기', (s) => pct(s) < 2], ['중립 위치를 "P–T 연결(탠덤)"로 바꿔 펌프 압력이 떨어지는지 보기', (s) => s.byId.get('t').params.center === 'tandem' && s.st.t.pos === 1 && s.p('u', 'P') < 12]],
  },
  v43sol: {
    rig: () => build([['e', 'power24', -180, 0], ['b', 'btnno', -60, 10], ['b2', 'btnno', 420, 10], ['u', 'pump', 30, 450], ['r', 'relief', 70, 320, { set: 50 }], ['t', 'v43sol', 0, 180], ['a', 'cyldoil', 100, 0]], ['e.+>b.3', 'e.+>b2.3', 'b.4>t.a+', 'b2.4>t.b+', 't.a->e.-', 't.b->e.-', 'u.P>t.P', 't.T>u.T', 'r.P>u.P', 'r.T>u.T', 't.A>a.A', 't.B>a.B']),
    tasks: [['왼쪽 버튼을 누르는 동안 전진하는지 보기', (s) => pct(s) > 40], ['버튼을 놓아 멈추기', (s) => s.st.t.pos === 1 && pct(s) > 5 && Math.abs(s.st.a.v) < 0.002], ['오른쪽 버튼으로 후진시키기', (s) => pct(s) < 2]],
  },
  throil: {
    rig: () => hyd([['t', 'throil', 40, -30, { open: 40 }], ['a', 'cyldoil', 30, -200, { load: 500 }]], ['v.A>t.2', 't.1>a.A', 'v.B>a.B']),
    tasks: [['전진시켜 속도 보기', (s) => pct(s) > 98], ['후진은 빠른지 보기', (s) => pct(s) < 2], ['열림을 25% 아래로 줄이고 다시 전진시키기', (s) => s.byId.get('t').params.open <= 25 && pct(s) > 60 && s.st.v.man < 0]],
    curve: { x: ['t', 'open'], xs: [10, 20, 30, 40, 50, 60, 80, 100], xl: '조리개 열림 (%)', yl: '전진 속도 (mm/s)', run: (s) => { s.run(0.3); s.st.v.man = -1; s.run(0.9); return s.st.a.v * 1000; } },
  },
  check: {
    rig: () => hyd([['t', 'check', 40, -20], ['a', 'cyldoil', 30, -190, { load: 1000 }]], ['v.A>t.1', 't.2>a.A', 'v.B>a.B']),
    tasks: [['레버로 전진시키기(1에서 2로 흐름)', (s) => pct(s) > 60], ['후진시키려 해도 체크 밸브가 막는지 보기', (s) => s.st.v.man > 0 && pct(s) > 50 && s.p('a', 'A') > 5]],
  },
  pocheck: {
    rig: () => hyd([['t', 'pocheck', 40, -60], ['a', 'cyldoil', 30, -240, { load: 4000 }]], ['v.A>t.A', 't.B>a.A', 'v.B>a.B', 't.X>v.B'], { center: 'float' }),
    tasks: [['짐을 들고 전진시키기', (s) => pct(s) > 50], ['중립에 두고 처지지 않는지 보기', (s) => s.st.v.pos === 1 && pct(s) > 40 && Math.abs(s.st.a.v) < 0.001 && s.p('a', 'A') > 25], ['후진시켜 파일럿 신호로 열리는지 보기', (s) => s.st.t.open && s.st.v.man > 0]],
  },
  cyldoil: {
    rig: () => { const c = hyd([['t', 'cyldoil', 30, -60], ['g', 'gaugeoil', -120, -20]], ['v.A>t.A', 'v.B>t.B', 'g.1>t.A']); return c; },
    tasks: [['전진시키며 압력계 보기', (s) => pct(s, 't') > 50 && G(s) > 5], ['행정 끝에서 압력이 릴리프 설정까지 오르는지 보기', (s) => pct(s, 't') > 99 && G(s) > 48], ['후진시키기(전진보다 빠름)', (s) => pct(s, 't') < 2]],
    curve: { x: ['t', 'load'], xs: [0, 1000, 2000, 3000, 4000, 5000], xl: '부하 (N)', yl: '움직일 때 A 압력 (bar)', run: (s) => { s.run(0.3); s.st.v.man = -1; s.run(0.8); return s.p('t', 'A'); } },
  },
  motoroil: {
    rig: () => hyd([['t', 'motoroil', 20, -30]], ['v.A>t.A', 'v.B>t.B']), knobs: [['u', 'q']],
    tasks: [['레버를 밀어 회전시키기', (s) => s.st.t.v * 60 > 300], ['반대로 밀어 거꾸로 돌리기', (s) => s.st.t.v * 60 < -300], ['부하 토크를 20 Nm 이상으로 올려 멈추는 것 보기', (s) => s.byId.get('t').params.load >= 14 && s.st.v.man && Math.abs(s.st.t.v) < 0.05]],
    curve: { x: ['u', 'q'], xs: [2, 4, 6, 8, 10, 12, 14, 16], xl: '펌프 유량 (L/min)', yl: '회전수 (rpm)', run: (s) => { s.run(0.3); s.st.v.man = -1; s.run(2.5); return s.st.t.v * 60; } },
  },
  gaugeoil: {
    rig: () => build([['u', 'pump', 0, 220], ['r', 'relief', 40, 60, { set: 50 }], ['t', 'gaugeoil', -90, -40]], ['r.P>u.P', 'r.T>u.T', 't.1>u.P']), knobs: [['r', 'set']],
    tasks: [['릴리프 밸브로 20 bar 부근 맞추기', (s) => near(G(s, 't'), 21, 4)], ['80 bar 부근 맞추기', (s) => near(G(s, 't'), 81, 4)]],
  },
  flowoil: {
    rig: () => build([['u', 'pump', 0, 180], ['t', 'flowoil', 60, 0]], ['u.P>t.1', 't.2>u.T']), knobs: [['u', 'q']],
    tasks: [['펌프 유량을 5 L/min으로 맞추기', (s) => near(s.st.t.q, 5, 0.2)], ['12 L/min으로 맞추기', (s) => near(s.st.t.q, 12, 0.3)]],
  },
  // ===== 전기 =====
  power24: { rig: () => build([['t', 'power24', 0, 60], ['b', 'switch', 130, 30], ['h', 'lamp', 140, 150]], ['t.+>b.3', 'b.4>h.X1', 'h.X2>t.-']), tasks: [['스위치를 켜 전기가 한 바퀴 돌게 하기', lit], ['스위치를 끄기', (s) => !lit(s)]] },
  btnno: { rig: lampRig('btnno', '3', '4'), tasks: [['눌러서 표시등 켜기', lit], ['놓아서 끄기', (s) => !lit(s)]] },
  btnnc: { rig: lampRig('btnnc', '1', '2'), tasks: [['누르지 않아도 켜져 있는지 보기', (s) => lit(s) && s.t > 0.5], ['눌러서 끄기', (s) => !lit(s)]] },
  switch: { rig: lampRig('switch', '3', '4'), tasks: [['한 번 눌러 켜기', lit], ['다시 눌러 끄기', (s) => !lit(s)]] },
  estop: { rig: lampRig('estop', '1', '2'), tasks: [['비상 정지를 눌러 전기 끊기', (s) => !lit(s) && s.t > 0.2], ['다시 눌러 잠금 풀기', lit]] },
  limit: {
    rig: () => build([['e', 'power24', -140, 60], ['t', 'limit', 0, 40, { cyl: 'A', at: 'out' }], ['h', 'lamp', -10, 170], ['s', 'airsrc', 130, 340, { p: 6 }], ['v', 'v52lever', 170, 190], ['a', 'cyldair', 240, 0, { load: 0 }]], ['e.+>t.1', 't.4>h.X1', 'h.X2>e.-', 's.1>v.1', 'v.4>a.A', 'v.2>a.B']),
    tasks: [['실린더를 전진시켜 표시등 켜기', lit], ['후진시켜 끄기', (s) => !lit(s)], ['감지 위치를 "후진 끝"으로 바꿔 후진 상태에서 켜기', (s) => s.byId.get('t').params.at === 'in' && lit(s)]],
  },
  relay: {
    rig: () => build([['e', 'power24', -140, 60], ['b', 'btnno', -20, -40], ['t', 'relay', 100, 60], ['h', 'lamp', 130, 210], ['h2', 'lamp', 210, 210]], ['e.+>b.3', 'b.4>t.A1', 't.A2>e.-', 'e.+>t.11', 't.14>h.X1', 't.12>h2.X1', 'h.X2>e.-', 'h2.X2>e.-']),
    tasks: [['누르기 전에 12번 쪽 표시등이 켜져 있는지 보기', (s) => s.st.h2.lit && !lit(s) && s.t > 0.5], ['버튼을 눌러 14번 쪽으로 바꾸기', (s) => lit(s) && !s.st.h2.lit]],
  },
  timer: {
    rig: () => build([['e', 'power24', -140, 60], ['b', 'switch', -20, -40], ['t', 'timer', 100, 60, { sec: 2 }], ['h', 'lamp', 130, 210]], ['e.+>b.3', 'b.4>t.A1', 't.A2>e.-', 'e.+>t.15', 't.18>h.X1', 'h.X2>e.-']),
    tasks: [['스위치를 켜고 2초 뒤 켜지는지 보기', lit], ['스위치를 끄면 바로 꺼지는지 보기', (s) => !lit(s)], ['지연 시간을 4초 이상으로 바꿔 다시 켜기', (s) => s.byId.get('t').params.sec >= 4 && lit(s)]],
  },
  lamp: { rig: () => build([['e', 'power24', 0, 60], ['b', 'switch', 130, 30], ['t', 'lamp', 140, 150]], ['e.+>b.3', 'b.4>t.X1', 't.X2>e.-']), tasks: [['스위치로 표시등 켜기', (s) => s.st.t.lit], ['끄기', (s) => !s.st.t.lit]] },
};

// 특성 곡선: 설정값을 바꿔 가며 같은 실험을 되풀이한다
export function measure(type, current) {
  const k = LABS[type].curve; if (!k) return null;
  const pts = [];
  for (const x of k.xs) {
    const c = JSON.parse(JSON.stringify(current)), [id, key] = k.x;
    c.parts.find((p) => p.id === id).params[key] = x;
    const y = k.run(new Sim(c)); if (y !== null && Number.isFinite(y)) pts.push([x, y]);
  }
  return pts;
}
