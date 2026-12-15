// 3D 실습대와 부품 모형 보기
import { tr } from './i18n.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PARTS, portOf } from './parts.js';
import { BOARD } from './session.js';
import { buildModel } from './models.js';
import { wireColor } from './color.js';
import { drag } from './view2d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FOV = 38, HALF = Math.tan(FOV / 2 * Math.PI / 180);

function stage(host, bg) {
  const r = new THREE.WebGLRenderer({ antialias: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.82;
  host.appendChild(r.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200), ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.dampingFactor = 0.12;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(host); size();
  return { r, scene, cam, ctl };
}

export class View3D {
  constructor(host, session) {
    Object.assign(this, { s: session, host, models: {}, hoses: {}, rev: -1, ray: new THREE.Raycaster() }, stage(host, 0xdfe5e8));
    const dom = this.r.domElement; dom.tabIndex = 0; dom.setAttribute('aria-label', tr('3D 실습대'));
    const W = BOARD.w / 100, H = BOARD.h / 100, sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.set(-6, 12, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, far: 40 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    this.tilt = new THREE.Group(); this.tilt.rotation.x = -0.32; this.board = new THREE.Group(); this.board.position.set(-W / 2, H / 2, 0); this.tilt.add(this.board); this.scene.add(sun, this.tilt);
    const m = (color, metalness, roughness) => new THREE.MeshStandardMaterial({ color, metalness, roughness }), steel = m(0x3a444b, 0, 0.6), slot = m(0x7c868c, 0.4, 0.7);
    const slab = (w, h, d, mt, x, y, z, p = this.board) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); o.receiveShadow = true; o.castShadow = d > 0.1; p.add(o); };
    slab(W + 0.4, H + 0.4, 0.24, m(0xb9c1c6, 0.55, 0.5), W / 2, -H / 2, -0.125);
    for (let y = 0.3; y < H; y += 0.5) slab(W + 0.3, 0.06, 0.012, slot, W / 2, -y, 0);
    for (const x of [-0.35, W + 0.35]) slab(0.3, H + 0.8, 0.4, steel, x, -H / 2, -0.15);
    slab(W + 2, 0.3, 4.4, m(0x8a6f4d, 0, 0.7), 0, -H / 2 - 0.75, 0.9, this.scene);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), m(0xcdd5d9, 0, 0.95)); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - 1.4; floor.receiveShadow = true; this.scene.add(floor);
    this.line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xd08700 })); this.line.raycast = () => {}; this.line.frustumCulled = false; this.line.visible = false; this.board.add(this.line);
    Object.assign(this.ctl, { maxDistance: 34, minDistance: 2, maxPolarAngle: Math.PI * 0.62 });
    this.events();
  }
  fit() {
    let b = [4, 2, 12, 7]; const c = this.s.c.parts;
    if (c.length) { b = [1e9, 1e9, -1e9, -1e9]; for (const p of c) { const d = PARTS[p.type]; b = [Math.min(b[0], p.x / 100), Math.min(b[1], p.y / 100), Math.max(b[2], (p.x + d.w) / 100), Math.max(b[3], (p.y + d.h) / 100)]; } }
    this.tilt.updateMatrixWorld(true);
    const t = this.board.localToWorld(V((b[0] + b[2]) / 2, -(b[1] + b[3]) / 2, 0)), h = Math.max(b[3] - b[1] + 1.4, (b[2] - b[0] + 1.8) / this.cam.aspect, 4);
    this.ctl.target.copy(t); this.cam.position.copy(t).add(V(-0.12, 0.3, 1).normalize().multiplyScalar(h / 2 / HALF * 1.05)); this.ctl.update();
  }
  zoom(f) { this.cam.position.sub(this.ctl.target).multiplyScalar(f).add(this.ctl.target); }
  cast(x, y) { const r = this.r.domElement.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), this.cam); }
  toBoard(x, y, z = 0) {
    this.cast(x, y); this.tilt.updateMatrixWorld(true);
    const n = V(0, 0, 1).applyQuaternion(this.tilt.quaternion), hit = this.ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, this.board.localToWorld(V(0, 0, z))), V());
    if (!hit) return null; const l = this.board.worldToLocal(hit); return [l.x * 100, -l.y * 100];
  }
  pick(e) {
    this.cast(e.clientX, e.clientY); let first = null;
    for (const h of this.ray.intersectObject(this.board, true)) {
      const r = { d: h.distance };
      for (let o = h.object; o && o !== this.board; o = o.parent) { const u = o.userData; r.port ||= u.port; r.op ||= u.op; r.part ||= u.part; r.wire ||= u.wire; }
      if (r.port && (!first || r.d < first.d + 0.6)) return r;       // 포트는 앞의 호스에 조금 가려도 잡힌다
      if (!first && h.object.visible && (r.part || r.wire)) first = r;
    }
    return first || {};
  }
  events() {
    const S = this.s, dom = this.r.domElement;
    const hold = (move, up) => { this.ctl.enabled = false; drag(move, (e) => { this.ctl.enabled = true; if (up) up(e); }); };
    dom.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      dom.focus({ preventScroll: true });
      const h = this.pick(e), part = h.part && S.part(h.part), far = (ev) => Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 6;
      if (h.port) {
        const first = !S.pending; S.clickPort(h.port); this.cursor = null;
        hold((ev) => { this.cursor = this.toBoard(ev.clientX, ev.clientY, 0.6); }, (ev) => {
          if (!first || !far(ev)) return;
          const k = this.pick(ev).port; if (k && k !== h.port) S.clickPort(k); else { S.pending = null; S.onChange('sel'); }
        });
      } else if (h.op && S.running) { const rel = S.press(h.part, h.op.key, h.op.val); S.select({ part: h.part }); hold(null, rel); } else if (part) {
        S.pending = null; S.select({ part: part.id });
        const a = this.toBoard(e.clientX, e.clientY, 0.3), ox = part.x, oy = part.y; let moved = false;
        hold((ev) => {
          const q = this.toBoard(ev.clientX, ev.clientY, 0.3); if (!q || !a || (!moved && !far(ev))) return;
          if (!moved) { S.snap(); moved = true; }
          part.x = ox + q[0] - a[0]; part.y = oy + q[1] - a[1]; S.clamp(part); S.rev++;
        }, () => moved && S.touch('move'));
      } else if (h.wire) { S.pending = null; S.select({ wire: h.wire }); hold(); } else if (S.pending || S.sel) { S.pending = null; S.select(null); }
    }, true);
    dom.addEventListener('pointermove', (e) => {
      if (e.buttons) return;
      const h = this.pick(e), q = h.port && portOf(S.c, h.port);
      dom.style.cursor = h.port ? 'crosshair' : h.op && S.running ? 'pointer' : h.part ? 'grab' : 'default';
      dom.title = q ? `${q.part.label}.${q.name} ${tr(q.desc)}` : ''; this.hover = h.port; if (S.pending) this.cursor = this.toBoard(e.clientX, e.clientY, 0.6);
    });
  }
  drop(map, id, key) { const o = map[id]; this.board.remove(o[key]); if (o.dispose) o.dispose(); else { o[key].geometry.dispose(); o[key].material.dispose(); } delete map[id]; }
  relabel() { this.r.domElement.setAttribute('aria-label', tr('3D 실습대')); this.rebuild(); }
  rebuild() {
    const c = this.s.c, parts = new Set(c.parts), live = new Set(c.wires.map((w) => w.id)); this.rev = this.s.rev;
    for (const id of Object.keys(this.models)) if (!parts.has(this.models[id].part)) this.drop(this.models, id, 'group');
    for (const p of c.parts) {
      let m = this.models[p.id];
      if (!m) {
        m = this.models[p.id] = buildModel(p); m.part = p; const d = PARTS[p.type];
        m.sel = new THREE.Mesh(new THREE.PlaneGeometry(d.w / 100 + 0.26, d.h / 100 + 0.26), new THREE.MeshBasicMaterial({ color: 0xf2a900 })); m.sel.position.set(d.w / 200, -d.h / 200, 0.015); m.group.add(m.sel); this.board.add(m.group);
      }
      m.group.position.set(p.x / 100, -p.y / 100, 0);
    }
    for (const id of Object.keys(this.hoses)) if (!live.has(id)) this.drop(this.hoses, id, 'mesh');
    c.wires.forEach((w, i) => {
      const A = portOf(c, w.a), B = portOf(c, w.b); if (!A || !B) return;
      const ax = (A.part.x + A.x) / 100, ay = -(A.part.y + A.y) / 100, bx = (B.part.x + B.x) / 100, by = -(B.part.y + B.y) / 100, sig = [ax, ay, bx, by, A.kind].join();
      if (this.hoses[w.id]?.sig === sig) return; if (this.hoses[w.id]) this.drop(this.hoses, w.id, 'mesh');
      const L = Math.hypot(ax - bx, ay - by), e = A.kind === 'elec', z0 = e ? 0.18 : 0.26, zt = 0.62 + (i % 5) * 0.07 + Math.min(0.5, L * 0.06), sag = Math.min(0.5, L * 0.1);
      const mid = (t) => V(ax + (bx - ax) * t, ay + (by - ay) * t - sag * 4 * t * (1 - t), zt);
      const cv = new THREE.CatmullRomCurve3([V(ax, ay, z0), V(ax, ay, z0 + 0.2), mid(0.2), mid(0.5), mid(0.8), V(bx, by, z0 + 0.2), V(bx, by, z0)], false, 'catmullrom', 0.5);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(cv, 56, e ? 0.02 : A.kind === 'oil' ? 0.06 : 0.042, 10), new THREE.MeshStandardMaterial({ roughness: 0.45 })); mesh.castShadow = true; mesh.userData.wire = w.id; this.board.add(mesh); this.hoses[w.id] = { mesh, sig };
    });
  }
  frame(dt) {
    const S = this.s; if (this.rev !== S.rev) this.rebuild();
    const from = S.pending && portOf(S.c, S.pending);
    for (const p of S.c.parts) {
      const m = this.models[p.id]; m.update(S.sim.st[p.id], S.sim, dt, S.running); m.sel.visible = S.sel?.part === p.id;
      for (const [n, { ring }] of Object.entries(m.ports)) { const k = p.id + '.' + n, hot = k === S.pending || k === this.hover; ring.visible = hot || !!from && from.kind === PARTS[p.type].ports[n].kind; ring.scale.setScalar(hot ? 1.35 : 1); }
    }
    for (const w of S.c.wires) {
      const mt = this.hoses[w.id]?.mesh.material; if (!mt) continue; const sel = S.sel?.wire === w.id;
      mt.color.setRGB(...wireColor(S, w).rgb.map((v) => v / 255), THREE.SRGBColorSpace); mt.emissive.setHex(sel ? 0xf2a900 : 0); mt.emissiveIntensity = sel ? 0.7 : 0;
    }
    this.line.visible = !!(from && this.cursor);
    if (this.line.visible) this.line.geometry.setFromPoints([V((from.part.x + from.x) / 100, -(from.part.y + from.y) / 100, 0.35), V(this.cursor[0] / 100, -this.cursor[1] / 100, 0.6)]);
    this.ctl.update(); this.r.render(this.scene, this.cam);
  }
}

// 부품 하나를 돌려 보는 작은 화면
export class PartView {
  constructor(host) {
    Object.assign(this, stage(host, 0xe9edef)); const l = new THREE.DirectionalLight(0xffffff, 2); l.position.set(-3, 5, 6); this.scene.add(l);
    Object.assign(this.ctl, { enablePan: false, minDistance: 1.5, maxDistance: 12 }); this.r.domElement.setAttribute('aria-label', tr('3D 부품 모형'));
    new ResizeObserver(() => this.fit && host.clientWidth && this.frameCam()).observe(host);
  }
  relabel(part) { this.r.domElement.setAttribute('aria-label', tr('3D 부품 모형')); this.show(part); }
  show(part) {
    if (this.m) { this.scene.remove(this.m.group); this.m.dispose(); }
    const d = PARTS[part.type], w = d.w / 100 + (d.isCyl ? 0.8 : 0); this.part = part; this.m = buildModel(part); this.m.group.position.set(-w / 2, d.h / 200, -0.2); this.scene.add(this.m.group); this.fit = [w, d.h / 100]; this.frameCam();
  }
  frameCam() { const z = Math.max(this.fit[1] + 0.7, (this.fit[0] + 0.5) / this.cam.aspect) / 2 / HALF + 0.3; this.ctl.target.set(0, 0, 0); this.cam.position.set(-z * 0.3, -z * 0.38, z * 0.87); this.ctl.update(); }
  frame(session, dt) { if (!this.m) return; this.m.update(session.sim.st[this.part.id], session.sim, dt, session.running); this.ctl.update(); this.r.render(this.scene, this.cam); }
}
