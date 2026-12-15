// 3D 부품 모형. 좌표는 2D와 같은 값을 1/100로 줄여 쓴다 (판에서 튀어나오는 쪽이 +z)
import { tr } from './i18n.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PARTS } from './parts.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const MAT = {
  plate: std({ color: 0x2b3238, roughness: 0.75 }), alu: std({ color: 0xc9cfd3, metalness: 0.75, roughness: 0.38 }), dark: std({ color: 0x1c2125, roughness: 0.55 }),
  steel: std({ color: 0xe3e7ea, metalness: 0.95, roughness: 0.18 }), brass: std({ color: 0xc59a3d, metalness: 0.85, roughness: 0.32 }), blue: std({ color: 0x1566ad, roughness: 0.45 }),
  oil: std({ color: 0xb4471b, roughness: 0.45 }), glass: std({ color: 0xcfe6f2, transparent: true, opacity: 0.28, roughness: 0.08, depthWrite: false }), white: std({ color: 0xf3f4f2, roughness: 0.5 }),
  green: std({ color: 0x1f9d55, roughness: 0.4 }), red: std({ color: 0xcc2a26, roughness: 0.4 }), yellow: std({ color: 0xf0b000, roughness: 0.5 }),
  portAir: std({ color: 0x2b7fd0, roughness: 0.35 }), portOil: std({ color: 0x9aa3a8, metalness: 0.9, roughness: 0.25 }), portElec: std({ color: 0x4d3a78, roughness: 0.4 }), portPlus: std({ color: 0xc02342, roughness: 0.4 }),
};
const RING = new THREE.MeshBasicMaterial({ color: 0xf2a900 }), HIT = new THREE.MeshBasicMaterial();
const PT = 0.1;                     // 바닥판 두께
const FONT = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

const box = (w, h, d, m, x, y, z) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.03, w / 2.1, h / 2.1, d / 2.1)), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
};
const cyl = (r, len, axis, m, x, y, z, r2 = r, seg = 28) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, len, seg), m);
  if (axis === 'x') o.rotation.z = -Math.PI / 2; if (axis === 'z') o.rotation.x = Math.PI / 2;
  o.position.set(x, y, z); o.castShadow = true; return o;
};
// 글자판. draw는 1단위 = 100px 좌표로 그린다. (x, y)는 가운데 위치
function text(w, h, x, y, z, draw) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * 200); cv.height = Math.round(h * 200);
  const g = cv.getContext('2d'); g.scale(2, 2); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.position.set(x, y, z); m.userData.own = true; return m;
}
const word = (w, h, x, y, z, s, color, px) => text(w, h, x, y, z, (g) => { g.fillStyle = color; g.font = `700 ${px}px ${FONT}`; g.fillText(s, w * 50, h * 52); });
function led(color, x, y, z) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), std({ color: 0x3a3030, emissive: color, emissiveIntensity: 0 }));
  o.position.set(x, y, z); o.userData.own = true; o.set = (v) => { o.material.emissiveIntensity = v ? 2.4 : 0; }; return o;
}
const A0 = 2.36, A1 = 4.71;         // 압력계 눈금 시작각과 범위
function dial(x, y, z, r, max) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(text(2 * r, 2 * r, 0, 0, 0, (c) => {
    const R = r * 100; c.translate(R, R); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, R - 0.5, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#20282d'; c.font = `${R * 0.27}px sans-serif`;
    for (let i = 0; i <= 10; i++) {
      const a = A0 + i / 10 * A1; c.lineWidth = i % 2 ? 0.7 : 1.4; c.beginPath(); c.moveTo(R * 0.9 * Math.cos(a), R * 0.9 * Math.sin(a)); c.lineTo(R * 0.76 * Math.cos(a), R * 0.76 * Math.sin(a)); c.stroke();
      if (i % 2 === 0) c.fillText(max * i / 10, R * 0.54 * Math.cos(a), R * 0.54 * Math.sin(a));
    }
    c.fillText('bar', 0, R * 0.62);
  }));
  const nd = new THREE.Group(), n = new THREE.Mesh(new THREE.BoxGeometry(r * 0.85, 0.016, 0.01), MAT.red); n.position.x = r * 0.3; nd.add(n); nd.position.z = 0.01; g.add(nd);
  g.set = (p) => { nd.rotation.z = -(A0 + Math.max(0, Math.min(1.05, p / max)) * A1); }; return g;
}

const SHAPES = {
  valve(c) {
    const { d, part, W, add, op, anim, body } = c, v = d.valve, three = v.pos.length === 3, xl = 0.46, xr = W - 0.46, cx = W / 2;
    add(box(xr - xl, 0.5, 0.42, body, cx, -0.5, PT + 0.21), box(0.06, 0.52, 0.44, MAT.dark, xl, -0.5, PT + 0.22), box(0.06, 0.52, 0.44, MAT.dark, xr, -0.5, PT + 0.22));
    const end = (kind, x, side) => {
      if (kind === 'sol') {
        const l = led(0xff3020, x, -0.38, PT + 0.41); add(box(0.34, 0.5, 0.4, MAT.dark, x, -0.5, PT + 0.2), l);
        anim.push((s) => l.set(side < 0 ? s.solL : s.solR));
      } else if (kind === 'push') {
        add(box(0.34, 0.46, 0.2, MAT.dark, x, -0.5, PT + 0.1));
        const b = add(op(cyl(0.16, 0.16, 'z', MAT.green, x, -0.5, PT + 0.34), 'man')); anim.push((s) => { b.position.z = PT + (s.man ? 0.24 : 0.34); });
      } else if (kind === 'lever') {
        add(box(0.3, 0.4, 0.3, MAT.dark, x, -0.5, PT + 0.15));
        const L = new THREE.Group(), k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), MAT.red); k.position.z = 0.52; k.castShadow = true;
        L.position.set(x, -0.5, PT + 0.28); L.add(cyl(0.035, 0.5, 'z', MAT.steel, 0, 0, 0.25), k); add(op(L, 'man'));
        anim.push((s) => { const t = three ? s.man * 0.5 : s.man ? 0.45 : -0.45; L.rotation.y += (t - L.rotation.y) * 0.3; });
        if (three) for (const [dx, t, val] of [[-0.36, '◀', -1], [0.36, '▶', 1]]) { const g = op(new THREE.Group(), 'man', val); g.add(box(0.28, 0.28, 0.06, MAT.yellow, cx + dx, -0.44, PT + 0.45), word(0.28, 0.28, cx + dx, -0.44, PT + 0.485, t, '#1c2125', 15)); add(g); }
      } else if (kind === 'roller') {
        add(box(0.26, 0.34, 0.26, MAT.dark, x, -0.5, PT + 0.13)); const r = add(cyl(0.11, 0.1, 'y', MAT.white, x - 0.05, -0.5, PT + 0.44)); anim.push((s) => { r.position.z = PT + (s.La ? 0.32 : 0.44); });
      } else add(box(0.24, 0.42, 0.36, kind === 'pilot' ? MAT.blue : MAT.dark, x - side * 0.06, -0.5, PT + 0.18));
    };
    end(v.left, 0.26, -1); end(v.right, W - 0.26, 1);
    // 스풀 위치 표시창
    add(box(0.52, 0.12, 0.02, MAT.white, cx, -0.68, PT + 0.425)); const sp = add(box(0.13, 0.1, 0.02, MAT.yellow, cx, -0.68, PT + 0.437));
    anim.push((s) => { sp.position.x = cx + (three ? (1 - s.vis) * 0.17 : (0.5 - s.vis) * 0.34); });
    add(word(0.6, 0.2, cx, -0.4, PT + 0.425, part.label, d.cat === 'oil' ? '#fff' : '#1c2125', 15));
  },
  cylinder({ d, part, add, anim, body }) {
    const z = PT + 0.34, y = -0.5, oil = d.cat === 'oil', R = oil ? 0.27 : 0.23;
    add(box(0.16, 0.6, 0.62, body, 0.08, y, z - 0.03), box(0.16, 0.6, 0.62, body, 1.32, y, z - 0.03));
    const tube = add(cyl(R, 1.1, 'x', MAT.glass, 0.7, y, z)); tube.castShadow = false; tube.renderOrder = 2;
    for (const a of [1, -1]) for (const b of [1, -1]) add(cyl(0.022, 1.2, 'x', MAT.steel, 0.7, y + a * 0.25, z + b * 0.25));
    const mv = new THREE.Group(), load = box(0.16, 0.5, 0.5, MAT.yellow, 1.49, 0, 0); mv.position.set(0.16, y, z);
    mv.add(cyl(R - 0.02, 0.1, 'x', MAT.dark, 0.05, 0, 0), cyl(oil ? 0.1 : 0.06, 1.24, 'x', MAT.steel, 0.72, 0, 0), cyl(0.1, 0.1, 'x', MAT.dark, 1.36, 0, 0), load); add(mv);
    anim.push((s) => { mv.position.x = 0.16 + s.x / (part.params.stroke / 1000) * 0.98; load.visible = part.params.load > 0; });
    if (d.single) {
      const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 16 * Math.PI * 2; pts.push(new THREE.Vector3(i / 128, Math.cos(a) * 0.15, Math.sin(a) * 0.15)); }
      const sg = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.014, 6), MAT.steel)); sg.position.set(0, y, z);
      anim.push(() => { sg.position.x = mv.position.x + 0.1; sg.scale.x = Math.max(0.05, 1.24 - sg.position.x); });
    }
  },
  gauge({ d, part, add, anim }) { const f = dial(0.3, -0.32, PT + 0.302, 0.27, d.max); add(cyl(0.29, 0.2, 'z', MAT.steel, 0.3, -0.32, PT + 0.2), f); anim.push((s, sim) => f.set(sim.p(part.id, '1'))); },
  supply({ add }) {
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.25, 28, 12, 0, 7, 0, Math.PI / 2), MAT.blue); top.position.set(0.3, -0.26, PT + 0.26); top.scale.y = 0.35; top.castShadow = true;
    add(cyl(0.25, 0.42, 'y', MAT.blue, 0.3, -0.47, PT + 0.26), top, box(0.5, 0.06, 0.4, MAT.dark, 0.3, -0.7, PT + 0.2));
  },
  frl({ part, add, anim }) {
    const f = dial(0.64, -0.42, PT + 0.39, 0.16, 10), bowl = cyl(0.12, 0.26, 'y', MAT.glass, 0.34, -0.63, PT + 0.2, 0.09); bowl.castShadow = false;
    add(box(0.72, 0.22, 0.36, MAT.alu, 0.5, -0.4, PT + 0.19), bowl, cyl(0.11, 0.2, 'y', MAT.dark, 0.64, -0.2, PT + 0.2), f); anim.push((s, sim) => f.set(sim.p(part.id, 'out')));
  },
  manifold({ add }) { add(box(1.2, 0.2, 0.26, MAT.alu, 0.7, -0.3, PT + 0.13)); },
  pump({ add, anim }) {
    const z = PT + 0.36; add(box(1.5, 0.48, 0.6, MAT.plate, 0.8, -0.82, PT + 0.3), cyl(0.2, 0.6, 'x', MAT.oil, 1.0, -0.38, z), cyl(0.14, 0.22, 'x', MAT.steel, 0.56, -0.38, z));
    for (let i = 0; i < 6; i++) add(cyl(0.215, 0.025, 'x', MAT.dark, 0.78 + i * 0.09, -0.38, z));
    const fan = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.06), MAT.yellow); b.rotation.x = i * Math.PI / 4; fan.add(b); }
    fan.position.set(1.34, -0.38, z); add(fan, word(1.2, 0.2, 0.8, -0.82, PT + 0.605, tr('유압 파워 유닛'), '#f0b000', 13)); anim.push((s) => { fan.rotation.x = s.ang * 1.5; });
  },
  block({ part, add, anim }) {
    const k = cyl(0.13, 0.1, 'y', MAT.yellow, 0.4, -0.08, PT + 0.2); add(box(0.46, 0.44, 0.4, MAT.oil, 0.4, -0.5, PT + 0.2), cyl(0.08, 0.2, 'y', MAT.steel, 0.4, -0.2, PT + 0.2), k);
    anim.push(() => { k.position.y = -0.07 - part.params.set / 90 * 0.07; });
  },
  throttle({ part, add, anim, body }) {
    const kg = new THREE.Group(), mark = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.01), MAT.dark); mark.position.set(0, 0.06, 0.085); kg.add(cyl(0.12, 0.16, 'z', MAT.yellow, 0, 0, 0), mark);
    add(box(0.36, 0.46, 0.34, body, 0.3, -0.5, PT + 0.17), kg); anim.push(() => { kg.position.set(0.3, -0.5, PT + 0.4 + part.params.open / 2500); kg.rotation.z = -part.params.open / 100 * 5; });
  },
  check({ W, Hh, add }) { add(box(W * 0.6, Hh * 0.45, 0.34, MAT.oil, W / 2, -Hh / 2, PT + 0.17), cyl(0.1, 0.06, 'z', MAT.steel, W / 2, -Hh / 2, PT + 0.36)); },
  logic({ Hh, add }) { add(box(0.56, Hh * 0.45, 0.3, MAT.alu, 0.5, -Hh / 2, PT + 0.15)); },
  flow({ add, anim }) {
    const f = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.02), MAT.red); b.rotation.z = i * Math.PI / 3; f.add(b); }
    f.position.set(0.3, -0.5, PT + 0.33); add(box(0.4, 0.44, 0.3, MAT.alu, 0.3, -0.5, PT + 0.15), cyl(0.17, 0.02, 'z', MAT.white, 0.3, -0.5, PT + 0.31), f); anim.push((s, sim, dt) => { f.rotation.z -= (s.q || 0) * dt * 1.2; });
  },
  motor({ add, anim }) {
    const w = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.03), MAT.yellow); m.position.set(0, 0.11, 0.035); w.add(cyl(0.24, 0.06, 'z', MAT.alu, 0, 0, 0), m); w.position.set(0.5, -0.42, PT + 0.5);
    add(cyl(0.3, 0.34, 'z', MAT.oil, 0.5, -0.42, PT + 0.17), cyl(0.07, 0.2, 'z', MAT.steel, 0.5, -0.42, PT + 0.42), w); anim.push((s) => { w.rotation.z = -s.x * Math.PI * 2; });
  },
  power({ add, anim }) { const l = led(0x30ff70, 0.16, -0.18, PT + 0.37); add(box(0.6, 0.7, 0.36, MAT.white, 0.36, -0.4, PT + 0.18), l, word(0.6, 0.2, 0.36, -0.45, PT + 0.365, '24 V DC', '#20282d', 12)); anim.push((s, sim, dt, run) => l.set(run && !sim.short)); },
  button({ d, add, op, anim }) {
    const rocker = d.latch && !d.estop, m = d.estop || d.nc ? MAT.red : rocker ? MAT.dark : MAT.green; add(box(0.46, 0.44, 0.16, d.estop ? MAT.yellow : MAT.white, 0.25, -0.4, PT + 0.08));
    const b = add(op(rocker ? box(0.12, 0.28, 0.1, m, 0.25, -0.4, PT + 0.22) : cyl(d.estop ? 0.19 : 0.14, 0.14, 'z', m, 0.25, -0.4, PT + 0.24), 'man'));
    anim.push((s) => { if (rocker) b.rotation.z = s.man ? -0.8 : 0.8; else b.position.z = PT + (s.man ? 0.17 : 0.24); });
  },
  limit({ add, anim }) {
    const l = led(0xffc020, 0.3, -0.28, PT + 0.27), r = cyl(0.07, 0.06, 'y', MAT.white, 0.1, -0.4, PT + 0.36); add(box(0.36, 0.4, 0.26, MAT.dark, 0.3, -0.4, PT + 0.13), l, r); anim.push((s) => { l.set(s.on); r.position.z = PT + (s.on ? 0.26 : 0.36); });
  },
  relay({ W, add, anim }) {
    const bw = W - 0.2, cover = box(bw, 0.46, 0.4, MAT.glass, W / 2, -0.5, PT + 0.24), arm = box(bw - 0.5, 0.06, 0.05, MAT.steel, W / 2 + 0.2, -0.5, PT + 0.3), l = led(0xff3020, W - 0.22, -0.36, PT + 0.45); cover.castShadow = false;
    add(box(bw, 0.5, 0.08, MAT.white, W / 2, -0.5, PT + 0.04), cyl(0.12, 0.32, 'y', MAT.brass, 0.28, -0.5, PT + 0.22), arm, cover, l); anim.push((s) => { arm.position.y = s.on ? -0.58 : -0.44; l.set(s.coil); });
  },
  lamp({ add, anim }) {
    const m = std({ color: 0xd9a11c, emissive: 0xffb300, emissiveIntensity: 0, roughness: 0.3 }), b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 14, 0, 7, 0, Math.PI / 2), m); b.userData.own = true;
    b.rotation.x = Math.PI / 2; b.position.set(0.3, -0.4, PT + 0.12); add(cyl(0.2, 0.12, 'z', MAT.dark, 0.3, -0.4, PT + 0.06), b); anim.push((s) => { m.emissiveIntensity = s.lit ? 1.8 : 0; });
  },
};

export function buildModel(part) {
  const d = PARTS[part.type], group = new THREE.Group(), W = d.w / 100, Hh = d.h / 100, anim = [], ports = {};
  group.userData.part = part.id;
  const add = (...o) => { group.add(...o); return o[0]; };
  const op = (o, key, val) => { o.userData.op = { key, val }; return o; };
  add(box(W + 0.1, Hh + 0.1, PT, MAT.plate, W / 2, -Hh / 2, PT / 2));
  add(text(W, Hh, W / 2, -Hh / 2, PT + 0.006, (g) => {          // 포트 이름
    g.fillStyle = '#e9edef'; g.font = `600 11px ${FONT}`;
    for (const [n, q] of Object.entries(d.ports)) {
      const x = q.dir === 'l' ? q.x + 20 : q.dir === 'r' ? q.x - 20 : q.x + (q.x > d.w - 16 ? -15 : 14), y = q.dir === 'u' ? 11 : q.dir === 'd' ? d.h - 9 : q.y - 15;
      g.fillText(n, Math.min(d.w - 7, Math.max(7, x)), y);
    }
    if (d.shape === 'cylinder') { g.font = `700 15px ${FONT}`; g.fillText(part.label, 238, 88); }
  }));
  SHAPES[d.shape]({ d, part, W, Hh, add, op, anim, body: d.cat === 'oil' ? MAT.oil : MAT.alu });
  if (d.shape !== 'valve' && d.shape !== 'cylinder') {
    const w = part.label.length * 0.085 + 0.1;
    add(text(w, 0.17, w / 2 - 0.05, 0.14, PT, (g) => { g.fillStyle = '#16242e'; g.fillRect(0, 0, 200, 40); g.fillStyle = '#fff'; g.font = `700 11px ${FONT}`; g.fillText(part.label, w * 50, 9); }));
  }
  for (const [n, q] of Object.entries(d.ports)) {
    const g = new THREE.Group(), oil = q.kind === 'oil'; g.position.set(q.x / 100, -q.y / 100, PT); g.userData.port = part.id + '.' + n;
    if (q.kind === 'elec') g.add(cyl(0.065, 0.1, 'z', /\+|A1/.test(n) ? MAT.portPlus : MAT.portElec, 0, 0, 0.05, 0.065, 18));
    else g.add(cyl(0.085, 0.12, 'z', oil ? MAT.portOil : MAT.brass, 0, 0, 0.06, 0.085, oil ? 6 : 18), cyl(0.07, 0.08, 'z', oil ? MAT.dark : MAT.portAir, 0, 0, 0.15, 0.07, 18));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 28), RING), hit = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), HIT);
    ring.position.z = hit.position.z = 0.1; ring.visible = hit.visible = false; g.add(ring, hit); ports[n] = { group: g, ring }; add(g);
  }
  return {
    group, ports, update: (s, sim, dt = 0.016, run = true) => { for (const f of anim) f(s, sim, dt, run); },
    dispose: () => group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }),
  };
}
