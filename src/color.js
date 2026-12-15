import { PARTS } from './parts.js';

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const REST = [150, 162, 170], AIR = [0, 112, 214], OIL = [214, 58, 12];

// 호스·전선 색: 압력이 높을수록 진해진다
export function wireColor(session, w) {
  const i = w.a.indexOf('.'), id = w.a.slice(0, i), port = w.a.slice(i + 1), part = session.part(id);
  const kind = part ? PARTS[part.type].ports[port].kind : 'air', sim = session.sim;
  if (kind === 'elec') {
    const v = session.running ? sim.live(id, port) : 0;
    return { kind, p: v, rgb: v > 0 ? [208, 32, 70] : v < 0 ? [40, 62, 120] : [128, 120, 140] };
  }
  const p = session.running ? sim.p(id, port) : 0, t = Math.min(1, Math.max(0, p / (kind === 'air' ? 5 : 35)));
  return { kind, p, rgb: mix(REST, kind === 'air' ? AIR : OIL, Math.sqrt(t)) };
}
export const css = (c) => `rgb(${c.join(',')})`;
