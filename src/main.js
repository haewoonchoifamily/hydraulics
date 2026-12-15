import { tr, trPage, getLang, setLang } from './i18n.js';
import { PARTS, CATS, newPart, sanitize } from './parts.js';
import { Sim, diagnose } from './sim.js';
import { Session } from './session.js';
import { View2D, drag } from './view2d.js';
import { View3D, PartView } from './view3d.js';
import { EXERCISES, checkExercise } from './exercises.js';
import { LABS, measure } from './labs.js';
import { cutaway } from './cutaway.js';

const page = trPage(document);
const $ = (id) => document.getElementById(id);
const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k.includes('-') || k === 'for') e.setAttribute(k, v); else e[k] = v; } e.append(...kids.filter((x) => x !== null && x !== undefined && x !== false)); return e; };
const fill = (box, ...kids) => box.replaceChildren(...kids.filter((x) => x !== null && x !== undefined && x !== false));
let toastT; const toast = (s) => { $('toast').textContent = s; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), 2600); };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('hydlab.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('hydlab.' + k, JSON.stringify(v)); } catch { /* 저장소를 못 쓰는 환경 */ } } };

function icon(type, pad = 6) {
  const d = PARTS[type], p = newPart(type, 0, 0), s = new Sim({ parts: [p], wires: [] });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `${-pad} ${-pad} ${d.w + 2 * pad} ${d.h + 2 * pad}`); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<g class="sym">${d.sym(p, s.st[p.id])}</g>`; return svg;
}

// ============ 공통 조작판·그래프·설정 ============
function renderOps(S, box) {
  box.replaceChildren(); let n = 0;
  for (const p of S.c.parts) for (const o of PARTS[p.type].ops) {
    n++; const row = h('div', { class: 'op' }, h('span', {}, p.label)), st = () => S.sim.st[p.id] || {};
    const btn = (label, on, props) => { const b = h('button', { disabled: !S.running, ...props }, label); b.sync = () => b.setAttribute('aria-pressed', !!on()); b.sync(); row.append(b); return b; };
    if (o.type === 'hold') {
      const down = () => S.op(p.id, o.key, 1), up = () => { if (!st().lock) S.op(p.id, o.key, 0); };
      btn(tr('누르기'), () => st().man, {
        title: tr(PARTS[p.type].name), onpointerdown: (e) => { e.preventDefault(); e.target.focus(); down(); drag(null, up); },
        onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } }, onkeyup: (e) => { if (e.key === ' ' || e.key === 'Enter') up(); }, onblur: up,
      });
      const c = h('input', { type: 'checkbox', disabled: !S.running, onchange: () => { st().lock = c.checked; S.op(p.id, o.key, c.checked ? 1 : 0); } }); c.sync = () => { c.checked = !!st().lock; }; c.sync();
      row.append(h('label', {}, c, tr('누른 채 고정')));
    } else if (o.type === 'toggle') btn(o.label.includes('레버') ? tr('레버 전환') : tr('전환'), () => st().man, { title: tr(PARTS[p.type].name), onclick: () => S.press(p.id, o.key) });
    else for (const [v, label] of o.values) btn(tr(label), () => (st().man || 0) === v, { onclick: () => S.op(p.id, o.key, v) });
    box.append(row);
  }
  if (!n) box.append(h('p', { class: 'muted' }, S.locked ? tr('이 시험 회로에는 버튼이 없습니다. 오른쪽 설정을 움직여 보세요.') : tr('버튼이나 레버가 있는 부품을 놓으면 여기서 조작할 수 있습니다.')));
  else if (!S.running) box.prepend(h('p', { class: 'muted' }, tr('운전을 시작하면 조작할 수 있습니다.')));
}
const syncOps = (box) => box.querySelectorAll('button, input').forEach((e) => e.sync && e.sync());

function fitCanvas(cv) { const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, hh = cv.clientHeight; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(hh * r)) { cv.width = Math.round(w * r); cv.height = Math.round(hh * r); } const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, hh); g.font = '12px "Malgun Gothic", sans-serif'; return [g, w, hh]; }
const SPAN = 10;
function drawChart(S, cv, empty) {
  const sig = S.signals(); empty.hidden = sig.length > 0; const [g, w, H] = fitCanvas(cv); if (!sig.length || !w) return;
  const x0 = 158, x1 = w - 12, row = (H - 18) / sig.length, t1 = Math.max(SPAN, S.sim.t), X = (t) => x0 + (t - t1 + SPAN) / SPAN * (x1 - x0);
  g.strokeStyle = '#dde4e8'; g.fillStyle = '#566772'; g.lineWidth = 1; g.textAlign = 'center';
  for (let t = Math.ceil((t1 - SPAN) / 2) * 2; t <= t1; t += 2) { const x = Math.round(X(t)) + 0.5; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, H - 16); g.stroke(); g.fillText(t + tr('초'), Math.min(x, w - 14), H - 4); }
  sig.forEach((s, i) => {
    const top = i * row + 6, bot = (i + 1) * row - 3; let lo = s.min, hi = s.max; for (const q of S.history) { const v = q.v[s.id]; if (v > hi) hi = v; if (v < lo) lo = v; }
    const Y = (v) => bot - (v - lo) / (hi - lo) * (bot - top), now = s.get(); g.strokeStyle = '#c9d2d8'; g.beginPath(); g.moveTo(x0, Math.round(bot) + 0.5); g.lineTo(x1, Math.round(bot) + 0.5); g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#566772'; const mid = (top + bot) / 2, tall = row > 32; g.fillText(s.name, 10, tall ? mid - 5 : mid + 4); g.fillStyle = '#16242e'; g.font = '700 13px "Malgun Gothic", sans-serif';
    const val = `${(Math.abs(now) < 0.05 ? 0 : now).toFixed(s.unit === '%' || s.unit === 'rpm' ? 0 : 1)} ${s.unit}`; if (tall) g.fillText(val, 10, mid + 12); else { g.textAlign = 'right'; g.fillText(val, x0 - 6, mid + 4); } g.font = '12px "Malgun Gothic", sans-serif';
    g.strokeStyle = s.unit === 'bar' ? '#c8370c' : s.unit === '%' ? '#16242e' : '#0070d6'; g.lineWidth = 1.8; g.beginPath(); let on = false; for (const q of S.history) { if (q.t < t1 - SPAN || q.v[s.id] === undefined) continue; const x = X(q.t), y = Y(q.v[s.id]); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } g.stroke(); g.lineWidth = 1;
  });
}

function paramRows(S, p, only, onEdit) {
  const rows = []; let snapped = false;
  for (const [k, q] of Object.entries(PARTS[p.type].params)) {
    if (only && !only.includes(k)) continue;
    const set = (v) => { if (!snapped) { S.snap(); snapped = true; } S.setParam(p, k, v); if (onEdit) onEdit(); };
    if (q.options || q.type === 'cyl') {
      const opts = q.options || (() => { const l = S.c.parts.filter((x) => PARTS[x.type].isCyl).map((x) => x.label); if (!l.includes(p.params[k])) l.push(p.params[k]); return l.map((x) => [x, tr`실린더 ${x}`]); })();
      const e = h('select', { 'aria-label': tr(q.label), onchange: () => { set(e.value); snapped = false; } }, ...opts.map(([v, t]) => h('option', { value: v }, q.options ? tr(t) : t))); e.value = p.params[k]; rows.push(h('div', { class: 'prow' }, h('span', {}, tr(q.label)), e));
    } else {
      const out = h('output', {}, `${p.params[k]} ${tr(q.unit)}`), e = h('input', { type: 'range', min: q.min, max: q.max, step: q.step, 'aria-label': `${tr(q.label)} (${tr(q.unit)})`, oninput: () => { set(+e.value); out.textContent = `${p.params[k]} ${tr(q.unit)}`; }, onchange: () => { snapped = false; } }); e.value = p.params[k];
      rows.push(h('div', { class: 'prow' }, h('span', {}, tr(q.label)), out, e));
    }
  }
  return rows;
}
const portTable = (d) => h('table', {}, h('tbody', {}, ...Object.entries(d.ports).map(([n, q]) => h('tr', {}, h('td', {}, n), h('td', {}, tr(q.desc))))));

// ============ 회로 실습 (2D·3D) ============
const bench = new Session({ toast, onChange: benchChange });
const ui = { mode: null, cat: 'air', ex: store.get('ex', 'free'), done: store.get('done', {}), result: null, v2: null, v3: null };
function benchChange(what) {
  if (what === 'op') { syncOps($('ops')); return; }
  if (what === 'run') { $('run').textContent = bench.running ? tr('■ 운전 정지') : tr('▶ 운전 시작'); $('run').classList.toggle('on', bench.running); renderOps(bench, $('ops')); }
  if (what === 'circuit') { renderOps(bench, $('ops')); ui.result = null; renderTask(); }
  if (what === 'param') { if (ui.result) { ui.result = null; renderTask(); } } else renderProps();
  if (what !== 'sel' && what !== 'run') { $('undo').disabled = !bench.undoStack.length; $('redo').disabled = !bench.redoStack.length; clearTimeout(ui.st); ui.st = setTimeout(() => store.set('circuit', bench.c), 300); }
  hint();
}
function hint() {
  const s = bench; $('hint').textContent = s.pending ? tr('이을 포트를 누르세요. 같은 종류의 포트가 노랗게 표시됩니다. Esc를 누르면 취소합니다.')
    : !s.c.parts.length ? tr('왼쪽 부품을 끌어다 놓거나 눌러서 시작하세요.') : s.running ? tr('버튼과 레버는 그림에서 바로 누를 수 있습니다. 선이 진할수록 압력이 높습니다.')
      : tr('포트 두 곳을 차례로 누르면 연결됩니다. Delete 키로 지웁니다.') + (ui.mode === '3d' ? ' ' + tr('빈 곳을 끌면 돌아가고, 휠로 확대합니다.') : ' ' + tr('빈 곳을 끌면 움직이고, 휠로 확대합니다.'));
}
function renderPalette() {
  $('cats').replaceChildren(...Object.entries(CATS).map(([k, n]) => h('button', { 'aria-pressed': ui.cat === k, onclick: () => { ui.cat = k; renderPalette(); } }, k === 'elec' ? tr('전기') : tr(n))));
  $('palette').replaceChildren(...Object.values(PARTS).filter((d) => d.cat === ui.cat).map((d) => h('button', {
    class: 'item', title: tr(d.desc), onclick: (e) => { if (e.detail === 0) bench.addPart(d.type); },     // 키보드로 추가
    onpointerdown: (e) => {
      if (e.button) return; const g = h('div', { class: 'ghost' }, icon(d.type)); let moved = false;
      drag((ev) => { if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return; if (!moved) { document.body.append(g); moved = true; } g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; }, (ev) => {
        g.remove(); if (ev.type === 'pointercancel') return; if (!moved) { bench.addPart(d.type); return; }
        const r = $('stage').getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
        const q = view().toBoard(ev.clientX, ev.clientY); if (q) bench.addPart(d.type, q[0] - d.w / 2, q[1] - d.h / 2);
      });
    },
  }, icon(d.type), tr(d.name))));
}
function renderTask() {
  const box = $('task'), ex = EXERCISES.find((e) => e.id === ui.ex);
  const sel = h('select', { 'aria-label': tr('과제 선택'), onchange: () => { ui.ex = sel.value; ui.result = null; store.set('ex', ui.ex); renderTask(); } }, h('option', { value: 'free' }, tr('자유 실습')), ...EXERCISES.map((e, i) => h('option', { value: e.id }, tr`과제 ${i + 1}. ${tr(e.title)}` + (ui.done[e.id] ? ') ✓' : '')))); sel.value = ui.ex;
  if (!ex) {
    const list = diagnose(bench.c);
    fill(box, sel, h('h2', {}, tr('자유 실습')), h('p', { class: 'goal' }, tr('원하는 회로를 마음대로 꾸며 보세요. 처음이라면 위에서 과제 1을 고르는 것이 좋습니다.')), h('h3', {}, tr('배선 점검')),
      !bench.c.parts.length ? h('p', { class: 'muted' }, tr('아직 부품이 없습니다.')) : list.length ? h('ul', {}, ...list.map((d) => h('li', {}, d.text))) : h('p', {}, tr('비어 있는 포트가 없습니다.'))); return;
  }
  const r = ui.result, list = r ? null : diagnose(bench.c);
  fill(box, sel, h('h2', {}, tr(ex.title)), h('p', { class: 'goal' }, tr(ex.goal)),
    h('div', { class: 'acts' }, h('button', { class: 'primary', onclick: () => { ui.result = checkExercise(ex, bench.c); if (ui.result.pass) { ui.done[ex.id] = 1; store.set('done', ui.done); } renderTask(); $('task').querySelector('.result')?.scrollIntoView({ block: 'nearest' }); } }, tr('완성 확인')),
      h('button', { onclick: () => { bench.snap(); bench.load(ex.solution(), true); view()?.fit(); toast(tr('정답 회로를 불러왔습니다. 되돌리기로 내 회로를 되살릴 수 있습니다.')); } }, tr('정답 회로 보기'))),
    r && h('div', {}, r.pass && h('p', { class: 'pass' }, tr('완성했습니다!')), h('ul', { class: 'result' }, ...r.items.map((i) => h('li', { class: i.ok ? 'ok' : 'no' }, i.text)))),
    h('h3', {}, tr('필요한 부품')), h('p', {}, ex.parts.map((s) => tr(s)).join(', ')), h('h3', {}, tr('순서')), h('ol', {}, ...ex.steps.map((s) => h('li', {}, tr(s)))),
    list && list.length > 0 && bench.c.parts.length > 0 && h('div', {}, h('h3', {}, tr('배선 점검')), h('ul', {}, ...list.map((d) => h('li', {}, d.text)))),
    h('div', { class: 'learn' }, h('h3', {}, tr('알아 두기')), h('p', {}, tr(ex.learn))));
}
function renderProps() {
  const box = $('props'), s = bench.sel;
  if (!s) { box.replaceChildren(h('h2', {}, tr('선택한 부품')), h('p', { class: 'muted' }, tr('부품이나 호스를 누르면 설정이 나옵니다.'))); return; }
  const del = h('button', { onclick: () => bench.remove() }, tr('지우기'));
  if (s.wire) { const w = bench.c.wires.find((x) => x.id === s.wire), n = (k) => { const i = k.indexOf('.'); return tr`${bench.part(k.slice(0, i)).label}의 ${k.slice(i + 1)}`; }; box.replaceChildren(h('h2', {}, tr('연결')), h('p', {}, `${n(w.a)} ↔ ${n(w.b)}`), h('div', { class: 'acts' }, del)); return; }
  const p = bench.part(s.part), d = PARTS[p.type];
  box.replaceChildren(h('h2', {}, `${p.label} ${tr(d.name)}`), h('p', {}, tr(d.desc)), ...paramRows(bench, p), h('details', {}, h('summary', {}, tr('포트 설명')), portTable(d)), h('div', { class: 'acts' }, del, h('button', { onclick: () => { location.hash = 'lab/' + p.type; } }, tr('이 부품 실습하기'))));
}
const view = () => (ui.mode === '3d' ? ui.v3 : ui.v2);

// ============ 부품 실습 ============
const lab = new Session({ locked: true, toast, onChange: labChange });
const L = { type: null, step: 0, done: store.get('lab', {}), v2: null, v3: null, curve: null };
function labChange(what) {
  if (what === 'op') syncOps($('labOps'));
  if (what === 'circuit' || what === 'run') renderOps(lab, $('labOps'));
}
function openLab(type) {
  if (!LABS[type]) type = L.type || 'v32push';
  L.v2 ||= new View2D($('labRig'), lab, { fixed: true }); if (!L.v3) try { L.v3 = new PartView($('part3d')); } catch { $('part3d').textContent = tr('이 브라우저에서는 3D를 볼 수 없습니다.'); }
  if (L.type === type) return;
  L.type = type; L.step = 0; L.curve = null; lab.load(LABS[type].rig()); lab.start(); L.v2.rebuild(); L.v2.fit(); L.v3?.show(lab.part('t')); renderLabList(); renderLabSide();
}
function renderLabList() {
  const kids = []; for (const [c, n] of Object.entries(CATS)) { kids.push(h('h3', {}, tr(n))); for (const d of Object.values(PARTS).filter((x) => x.cat === c)) kids.push(h('button', { class: 'item', ...(d.type === L.type ? { 'aria-current': 'true' } : {}), onclick: () => { location.hash = 'lab/' + d.type; } }, icon(d.type), tr(d.name), L.done[d.type] ? h('span', { class: 'done' }, tr('완료')) : null)); }
  const y = $('labList').scrollTop; $('labList').replaceChildren(...kids); $('labList').scrollTop = y;
}
function renderTasks() {
  const ts = LABS[L.type].tasks; return h('ul', { class: 'result', id: 'labTasks' }, ...ts.map(([t], i) => h('li', { class: i < L.step ? 'ok' : i === L.step ? 'next' : '' }, tr(t))));
}
function renderLabSide() {
  const d = PARTS[L.type], k = LABS[L.type], p = lab.part('t'), own = paramRows(lab, p, null, staleCurve), more = (k.knobs || []).flatMap(([id, key]) => { const q = lab.part(id); return [h('p', { class: 'muted' }, `${q.label} ${tr(PARTS[q.type].name)}`), ...paramRows(lab, q, [key], staleCurve)]; });
  fill($('labSide'), h('h2', {}, tr(d.name)), h('p', { class: 'goal' }, tr(d.desc)), h('h3', {}, tr('해 보기')), renderTasks(), h('div', { class: 'acts' }, h('button', { onclick: () => { const t = L.type; L.type = null; openLab(t); } }, tr('처음부터 다시'))),
    own.length > 0 && h('h3', {}, tr('이 부품 설정')), ...own, more.length > 0 && h('h3', {}, tr('시험 회로 설정')), ...more,
    k.curve && h('div', { id: 'curveBox' }, h('h3', {}, tr('특성 곡선')), h('button', { onclick: () => { L.curve = measure(L.type, lab.c); drawCurve(); } }, tr('측정하기')), h('p', { class: 'muted', id: 'curveNote' }, tr`${tr(k.curve.xl)}을 바꿔 가며 ${tr(k.curve.yl)}을 잽니다.`), h('canvas', { class: 'curve', hidden: true, 'aria-label': tr`${tr(k.curve.yl)} 곡선` })),
    h('h3', {}, tr('포트')), portTable(d));
  if (L.curve) drawCurve();
}
function staleCurve() { if (L.curve && $('curveNote')) $('curveNote').textContent = tr('설정이 바뀌었습니다. 다시 측정하면 곡선이 갱신됩니다.'); }
function drawCurve() {
  const cv = document.querySelector('#curveBox canvas'), k = LABS[L.type].curve, pts = L.curve; if (!cv) return; cv.hidden = false; const [g, w, H] = fitCanvas(cv), ys = pts.map((p) => p[1]), xs = k.xs;
  const nice = (v) => { const e = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 4, 5, 10].map((m) => m * e).find((m) => m >= v); }, hi = nice(Math.max(...ys) * 1.02), x0 = 46, x1 = w - 10, y0 = H - 36, y1 = 22, X = (v) => x0 + (v - xs[0]) / (xs[xs.length - 1] - xs[0]) * (x1 - x0), Y = (v) => y0 - v / hi * (y0 - y1);
  g.fillStyle = '#566772'; g.strokeStyle = '#dde4e8'; for (let i = 0; i <= 4; i++) { const v = hi * i / 4; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(+v.toFixed(hi < 4 ? 2 : hi < 40 ? 1 : 0), x0 - 6, Y(v) + 4); }
  g.textAlign = 'center'; let last = -99; for (const v of xs) if (X(v) - last > 30) { last = X(v); g.fillText(v, last, y0 + 15); } g.fillText(tr(k.xl), (x0 + x1) / 2, H - 4); g.textAlign = 'left'; g.fillText(tr(k.yl), 4, 12);
  g.strokeStyle = g.fillStyle = '#c8370c'; g.lineWidth = 2; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); for (const [x, y] of pts) { g.beginPath(); g.arc(X(x), Y(y), 3, 0, 7); g.fill(); }
  $('curveNote').textContent = tr('점 하나하나가 시험 회로를 실제로 돌려 얻은 값입니다.');
}
function labFrame() {
  const ts = LABS[L.type].tasks;
  if (L.step < ts.length && lab.sim.t > 0.3 && ts[L.step][1](lab.sim)) {
    if (!L.hold) L.hold = lab.sim.t; if (lab.sim.t - L.hold > 0.25) { L.hold = 0; L.step++; $('labTasks').replaceWith(renderTasks()); if (L.step === ts.length) { L.done[L.type] = 1; store.set('lab', L.done); renderLabList(); toast(tr('이 부품의 해 보기를 모두 마쳤습니다.')); } }
  } else L.hold = 0;
  const k = cutaway(lab.part('t'), lab.sim.st.t, lab.sim), f = $('cut'); f.hidden = !k;
  if (k) { if (L.cut !== k.svg) { L.cut = k.svg; let s = f.querySelector('svg'); if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 360 200'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', tr('부품 단면')); f.prepend(s); } s.innerHTML = k.svg; } const c = f.querySelector('figcaption'); if (c.textContent !== k.note) c.textContent = k.note; }
}

// ============ 화면 전환 ============
function route() {
  const [m, arg] = (location.hash.slice(1) || 'home').split('/'); ui.mode = ['lab', '2d', '3d'].includes(m) ? m : 'home'; const b = ui.mode === '2d' || ui.mode === '3d';
  $('home').hidden = ui.mode !== 'home'; $('bench').hidden = !b; $('lab').hidden = ui.mode !== 'lab'; $('benchBar').hidden = !b;
  document.querySelectorAll('nav a').forEach((a) => (a.getAttribute('href') === '#' + ui.mode ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  if (ui.mode === 'lab') openLab(arg || L.type);
  if (b) {
    $('host2d').hidden = ui.mode !== '2d'; $('host3d').hidden = ui.mode !== '3d';
    if (ui.mode === '2d' && !ui.v2) { ui.v2 = new View2D($('host2d'), bench); ui.v2.fit(); }
    if (ui.mode === '3d' && !ui.v3) { try { ui.v3 = new View3D($('host3d'), bench); requestAnimationFrame(() => ui.v3.fit()); } catch (e) { console.error(e); $('host3d').textContent = tr('이 브라우저에서는 3D를 볼 수 없습니다. 2D 회로도를 이용해 주세요.'); } }
    bench.pending = null; hint();
  }
}
addEventListener('hashchange', route);
// 언어를 바꾸면 회로와 진행 상황은 그대로 두고 글자만 다시 그린다
function setLanguage(v) {
  setLang(v); store.set('lang', v); page(); for (const b of $('lang').children) b.setAttribute('aria-pressed', b.lang === v);
  renderPalette(); ui.result = null; renderTask(); renderProps(); benchChange('run'); ui.v2?.relabel(); ui.v3?.relabel();
  if (L.type) { renderLabList(); renderLabSide(); renderOps(lab, $('labOps')); L.cut = null; $('cut').querySelector('svg')?.setAttribute('aria-label', tr('부품 단면')); L.v2.relabel(); L.v3?.relabel(lab.part('t')); }
}
for (const b of $('lang').children) b.onclick = () => setLanguage(b.lang);
$('run').onclick = () => (bench.running ? bench.stop() : bench.start());
$('speed').onchange = (e) => { bench.speed = +e.target.value; };
$('zin').onclick = () => view()?.zoom(1 / 1.25); $('zout').onclick = () => view()?.zoom(1.25); $('fit').onclick = () => view()?.fit();
$('undo').onclick = () => bench.undo(); $('redo').onclick = () => bench.redo();
$('clear').onclick = () => { if (!bench.c.parts.length) return; bench.snap(); bench.load({ parts: [], wires: [] }, true); toast(tr('비웠습니다. 되돌리기로 되살릴 수 있습니다.')); };
$('save').onclick = () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'hydraulics-lab', version: 1, exercise: ui.ex, ...bench.c }, null, 1)], { type: 'application/json' })), download: tr('유공압회로.json') }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
$('open').onclick = () => $('file').click();
$('file').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const c = sanitize(JSON.parse(await f.text())); bench.snap(); bench.load(c, true); view()?.fit(); toast(tr('회로를 불러왔습니다.')); } catch { toast(tr('이 파일은 회로 파일이 아니어서 열 수 없습니다.')); } };
addEventListener('keydown', (e) => {
  if ((ui.mode !== '2d' && ui.mode !== '3d') || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
  if (k === 'delete' || k === 'backspace') { e.preventDefault(); bench.remove(); } else if (k === 'escape') { bench.pending = null; bench.select(null); } else if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) bench.redo(); else bench.undo(); } else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); bench.redo(); }
});

let last = performance.now(), n = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; n++;
  if (ui.mode === 'lab' && L.type) { lab.tick(dt); L.v2.frame(dt); L.v3?.frame(lab, dt); labFrame(); if (n % 3 === 0) drawChart(lab, $('labChart'), $('labNo')); }
  if (ui.mode === '2d' || ui.mode === '3d') { bench.tick(dt); view()?.frame(dt); if (n % 3 === 0) { drawChart(bench, $('chart'), $('nochart')); const w = bench.running ? bench.sim.warnings().map((x) => x.text).join(' ') : ''; if ($('warn').textContent !== w) $('warn').textContent = w; } }
}

$('pic1').append(icon('cyldair')); $('pic2').append(icon('v43lever'));
$('pic3').innerHTML = '<svg viewBox="0 0 220 130" aria-hidden="true"><path d="M30 12H190L210 112H10Z" fill="#b9c1c6" stroke="#16242e" stroke-width="2"/><path d="M27 32H193M23 52H197M19 72H201M15 92H205" stroke="#7c868c" stroke-width="3"/><path d="M62 78C60 40 100 110 112 50" fill="none" stroke="#0070d6" stroke-width="5"/><path d="M82 80C90 120 160 100 150 50" fill="none" stroke="#96a2aa" stroke-width="5"/><rect x="48" y="66" width="48" height="20" rx="3" fill="#2b3238"/><circle cx="56" cy="76" r="7" fill="#1f9d55"/><rect x="98" y="32" width="58" height="20" rx="3" fill="#e3e7ea" stroke="#16242e" stroke-width="2"/><path d="M156 42H188" stroke="#16242e" stroke-width="5"/></svg>';
try { bench.load(sanitize(store.get('circuit', { parts: [], wires: [] }))); } catch { bench.load({ parts: [], wires: [] }); } setLanguage(getLang());
window.__lab = { bench, lab, ui, L };          // 시험용
route(); requestAnimationFrame(frame);
