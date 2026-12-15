// 부품 속을 잘라 본 그림. 실제 계산 상태(스풀 위치, 압력)에 따라 움직인다. 크기 360×200
import { tr } from './i18n.js';
import { PARTS } from './parts.js';

const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
const tint = (kind, p) => { const t = Math.sqrt(Math.min(1, Math.max(0, p / (kind === 'air' ? 6 : 50)))); return kind === 'air' ? mix([228, 236, 242], [70, 160, 235], t) : mix([246, 232, 220], [235, 110, 50], t); };
const rect = (x, y, w, h, f, c = '') => `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(0, w).toFixed(1)}" height="${h}" style="fill:${f}" class="${c}"/>`;
const txt = (x, y, s, c = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="${c}">${s}</text>`;
const spring = (x1, x2, y, h, n = 8) => { let d = `M${x1.toFixed(1)} ${y}`; for (let i = 1; i <= n; i++) d += `L${(x1 + (x2 - x1) * i / n).toFixed(1)} ${i === n ? y : i % 2 ? y - h : y + h}`; return `<path d="${d}" class="spring"/>`; };
const springV = (y1, y2, x, h, n = 7) => { let d = `M${x} ${y1.toFixed(1)}`; for (let i = 1; i <= n; i++) d += `L${i === n ? x : i % 2 ? x - h : x + h} ${(y1 + (y2 - y1) * i / n).toFixed(1)}`; return `<path d="${d}" class="spring"/>`; };

// 스풀 밸브: 둥근 막대(스풀)의 굵은 부분(랜드)이 움직이며 이웃한 방을 잇거나 막는다
function spool(p, s, sim) {
  const v = PARTS[p.type].valve, kind = v.kind, n2 = v.top.length === 1;
  if ((p.params.center || 'closed') !== 'closed' && v.pos.length === 3) return null;     // 중립 형태마다 스풀 모양이 다르므로 기본형만 그린다
  const order = n2 ? ['1', '2', '3'] : v.kind === 'air' ? ['5', '4', '1', '2', '3'] : ['T', 'A', 'P', 'B', 'T'];
  const n = order.length, gap = n2 ? 70 : 48, x0 = 180 - (n - 1) * gap / 2, X = (i) => x0 + i * gap, top = new Set(v.top.map((t) => t[0]));
  const col = (i) => tint(kind, sim.p(p.id, order[i]));
  let g = rect(X(0) - 44, 62, (n - 1) * gap + 88, 76, '#c3ccd2', 'ln') + rect(X(0) - 34, 82, (n - 1) * gap + 68, 36, '#fff', 'ln');
  // 랜드 중심(칸 단위). 5포트: 전환되면 한 칸의 절반씩 이동, 3포트: 1|2 또는 2|3 사이를 막는다
  const t = v.pos.length === 3 ? s.vis - 1 : s.vis * 2 - 1;        // -1 = 왼쪽 작동, +1 = 오른쪽
  const lands = n2 ? [1.0 - t * 0.5 * 1] : [1 - t * -0.5, 3 - t * -0.5];
  // 공기·기름이 찬 구간: 랜드로 나뉜 방마다 이어진 포트의 압력 색
  const half = n2 ? 0.34 : 0.36, cuts = [-0.7, ...lands.flatMap((l) => [l - half, l + half]), n - 1 + 0.7];
  for (let k = 0; k < cuts.length; k += 2) {
    const a = cuts[k], b = cuts[k + 1], inside = order.map((_, i) => i).filter((i) => i > a - 0.12 && i < b + 0.12);
    const best = inside.sort((i, j) => sim.p(p.id, order[j]) - sim.p(p.id, order[i]))[0];
    if (b > a) g += rect(X(a), 82, (b - a) * gap, 36, best === undefined ? '#eef1f3' : col(best));
  }
  order.forEach((o, i) => { const up = top.has(o); g += rect(X(i) - 8, up ? 36 : 118, 16, up ? 46 : 46, col(i), 'ln') + txt(X(i), up ? 28 : 180, o, 'b'); });
  g += rect(X(-0.7) - 26, 95, (n - 1 + 1.4) * gap + 52, 10, '#7d8890', 'ln');
  for (const l of lands) g += rect(X(l - half), 83, 2 * half * gap, 34, '#56626b', 'ln');
  const L = X(-0.7), R = X(n - 0.3);
  if (v.right === 'spring') g += spring(R + 2, 350, 100, 11);
  if (v.pos.length === 3) g += spring(10, L - 2, 100, 11) + (v.right === 'spring' ? '' : spring(R + 2, 350, 100, 11));
  const side = (x, s, a) => `<text x="${x}" y="148" text-anchor="${a}">${s}</text>`;
  const act = (on, x, w) => `<rect x="${x}" y="78" width="${w}" height="44" class="${on ? 'act' : 'cap'}"/>`;
  if (v.pos.length === 2) g += act(s.La, 6, L - 34) + side(4, { push: tr('버튼'), lever: tr('레버'), roller: tr('롤러'), pilot: tr('파일럿'), sol: tr('코일') }[v.left], 'start');
  if (v.right === 'pilot' || (v.right === 'sol' && v.pos.length === 2)) g += act(s.Ra, R + 28, 354 - R - 28) + side(356, v.right === 'sol' ? tr('코일') : tr('파일럿'), 'end');
  return { svg: g, note: n2 ? tr('굵은 부분(랜드)이 1번과 2번 사이를 막으면 닫힘, 2번과 3번 사이를 막으면 열림입니다.') : tr('가운데 막대(스풀)가 좌우로 움직이며 어느 방끼리 이어질지 바꿉니다.') };
}

const CUT = {
  valve: spool,
  cylinder(p, s, sim) {
    const d = PARTS[p.type], k = d.cat, f = s.x / (p.params.stroke / 1000), px = 34 + f * 150, A = tint(k, sim.p(p.id, 'A')), B = d.single ? '#eef2f4' : tint(k, sim.p(p.id, 'B'));
    const h = 30 + p.params.bore * 0.75, y = 92 - h / 2, rh = Math.max(5, p.params.rod * 0.75);
    let g = rect(20, y - 8, 200, h + 16, '#c3ccd2', 'ln') + rect(32, y, px - 32, h, A) + rect(px + 14, y, 208 - px - 14, h, B) + rect(px + 14, 92 - rh / 2, 170, rh, '#8d98a0', 'ln') + rect(px, y, 14, h, '#56626b', 'ln');
    if (d.single) g += spring(px + 14, 208, 92 - h * 0.3, 7, 12) + spring(px + 14, 208, 92 + h * 0.3, 7, 12);
    g += rect(36, y + h + 8, 14, 22, A, 'ln') + txt(43, y + h + 46, 'A', 'b'); if (!d.single) g += rect(190, y + h + 8, 14, 22, B, 'ln') + txt(197, y + h + 46, 'B', 'b');
    const F = 10 * (sim.p(p.id, 'A') * (s.A1 || 0) - (d.single ? 0 : sim.p(p.id, 'B') * (s.A2 || 0)));
    return { svg: g, note: d.single ? tr`피스톤 면적 ${(s.A1 || 0).toFixed(1)} cm². 지금 유체가 미는 힘은 ${Math.round(F)} N입니다.` : tr`피스톤 면적 ${(s.A1 || 0).toFixed(1)} cm², 로드 쪽 ${(s.A2 || 0).toFixed(1)} cm². 지금 유체가 미는 힘은 ${Math.round(F)} N입니다.` };
  },
  throttle(p, s, sim) {
    const k = PARTS[p.type].cat, a = tint(k, sim.p(p.id, '2')), b = tint(k, sim.p(p.id, '1')), gap = p.params.open / 100 * 22, free = sim.p(p.id, '1') > sim.p(p.id, '2') + 0.06;
    const ny = 92 - 22 + 22 - gap;
    return { svg: rect(60, 40, 240, 120, '#c3ccd2', 'ln') + rect(20, 92, 160, 20, a) + rect(180, 92, 160, 20, b) + rect(100, 112, 24, 34, a) + rect(236, 112, 24, 34, b) + rect(100, 132, 80, 20, a) + rect(180, 132, 80, 20, b)
      + `<path d="M168 ${ny - 46}H192V${ny + 2}L180 ${ny + 20}L168 ${ny + 2}Z" class="cap"/>` + rect(174, 12, 12, Math.max(0, ny - 58), '#7d8890', 'ln') + rect(158, 8, 44, 12, '#f0b000', 'ln')
      + `<circle cx="${free ? 160 : 176}" cy="142" r="9" class="cap"/><path d="M190 132L182 138M190 152L182 146" class="spring"/>` + txt(34, 86, '2', 'b') + txt(326, 86, '1', 'b') + txt(180, 176, free ? tr('체크 열림: 자유 흐름') : tr('체크 닫힘: 조리개로만 흐름')), note: tr('나사를 돌리면 바늘이 오르내리며 틈이 달라집니다. 아래쪽 볼은 1에서 2로 흐를 때만 열립니다.') };
  },
  block(p, s, sim) {
    const q = s.q || 0, up = Math.min(16, q * 1.6), a = tint('oil', sim.p(p.id, 'P')), b = tint('oil', sim.p(p.id, 'T'));
    return { svg: rect(110, 20, 140, 160, '#c3ccd2', 'ln') + rect(160, 30, 40, 92, b, 'ln') + rect(30, 142, 150, 20, a) + rect(166, 118, 28, 44, a) + rect(200, 92, 130, 20, b) + `<path d="M162 ${104 - up}H198V${112 - up}L182 ${128 - up}H178L162 ${112 - up}Z" class="cap"/>` + springV(44 + p.params.set / 8, 104 - up, 180, 12) + rect(162, 36, 36, 8 + p.params.set / 8, '#f0b000', 'ln') + txt(40, 136, 'P', 'b') + txt(320, 86, 'T', 'b') + txt(180, 196, q > 0.2 ? tr`열림: ${q.toFixed(1)} L/min을 탱크로 보내는 중` : tr('닫힘')), note: tr('기름이 미는 힘이 스프링보다 커지면 마개가 들려 탱크 쪽으로 빠집니다. 나사를 조이면 스프링이 눌려 설정 압력이 올라갑니다.') };
  },
  check(p, s, sim) {
    const po = p.type === 'pocheck', i = po ? 'A' : '1', o = po ? 'B' : '2', a = tint('oil', sim.p(p.id, i)), b = tint('oil', sim.p(p.id, o)), open = s.open || Math.abs(sim.q(p.id, i)) > 0.1, dx = open ? 22 : 0;
    let g = rect(90, 50, 190, 84, '#c3ccd2', 'ln') + rect(20, 82, 130, 20, a) + rect(150, 64, 100, 56, b, 'ln') + rect(250, 82, 90, 20, b) + `<path d="M140 64L156 82V102L140 120" class="spring"/><circle cx="${168 + dx}" cy="92" r="17" class="cap"/>` + spring(185 + dx, 250, 92, 8) + txt(32, 76, i, 'b') + txt(328, 76, o, 'b');
    if (po) { const c = tint('oil', sim.p(p.id, 'X')); g += rect(96, 112, 40, 20, c, 'ln') + rect(106, 132, 14, 34, c) + `<path d="M${s.open ? 124 : 104} 88H${s.open ? 172 : 140}V96H${s.open ? 124 : 104}Z" class="act"/>` + txt(113, 182, 'X', 'b'); }
    return { svg: g + txt(220, 160, open ? tr('열림') : tr('닫힘')), note: po ? tr('X에 압력이 오면 작은 피스톤이 볼을 밀어 반대 방향도 열어 줍니다.') : tr('앞에서 밀면 볼이 물러나 열리고, 뒤에서 밀면 볼이 자리에 눌려 더 단단히 막힙니다.') };
  },
  logic(p, s, sim) {
    if (p.type === 'qexh') return null; const c = (n) => tint('air', sim.p(p.id, n)), and = p.type === 'and', x = and ? -s.vis * 14 : s.vis * 46;
    let g = rect(90, 60, 180, 70, '#c3ccd2', 'ln') + rect(30, 84, 100, 22, c('X')) + rect(230, 84, 100, 22, c('Y')) + rect(120, 76, 120, 38, c('A'), 'ln') + rect(170, 30, 20, 46, c('A'));
    g += and ? rect(148 + x, 92, 64, 6, '#7d8890', 'ln') + rect(140 + x, 78, 12, 34, '#56626b', 'ln') + rect(208 + x, 78, 12, 34, '#56626b', 'ln') : `<circle cx="${180 + x}" cy="95" r="16" class="cap"/>`;
    return { svg: g + txt(40, 76, 'X', 'b') + txt(320, 76, 'Y', 'b') + txt(204, 44, 'A', 'b'), note: and ? tr('압력이 센 쪽이 자기 길을 막고 약한 쪽 길을 엽니다. 그래서 둘 다 있어야 A로 나갑니다.') : tr('들어온 공기가 볼을 반대쪽으로 밀어 막고 A로 나갑니다.') };
  },
};
export function cutaway(p, s, sim) { const f = CUT[PARTS[p.type].shape]; return f ? f(p, s, sim) : null; }
