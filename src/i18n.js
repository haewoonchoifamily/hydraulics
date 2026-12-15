// 화면 언어. 코드에는 한국어 원문을 쓰고, 영어일 때만 en.js에서 찾아 바꾼다
//   tr('저장')               → 'Save'
//   tr`실린더 ${x} 위치`      → 사전의 '실린더 {0} 위치'를 찾아 값을 끼운다
import { EN } from './en.js';

const read = () => {
  if (typeof location === 'undefined') return 'ko';
  const q = new URLSearchParams(location.search).get('lang'); if (q === 'ko' || q === 'en') return q;
  try { return JSON.parse(localStorage.getItem('hydlab.lang')) === 'en' ? 'en' : 'ko'; } catch { return 'ko'; }
};
let lang = read();
export const getLang = () => lang;
export const setLang = (v) => { lang = v; };

export function tr(s, ...args) {
  const key = Array.isArray(s) ? s.reduce((a, b, i) => `${a}{${i - 1}}${b}`) : s;
  const out = lang === 'en' ? EN[key] ?? key : key;
  return Array.isArray(s) ? out.replace(/\{(\d+)\}/g, (_, i) => args[i]) : out;
}

// index.html에 적힌 글자를 모아 두고, 부를 때마다 지금 언어로 바꾸는 함수를 돌려준다
export function trPage(doc) {
  const KO = /[가-힣]/, w = doc.createTreeWalker(doc.body, 4), set = [], title = doc.title;
  while (w.nextNode()) { const n = w.currentNode, k = n.data.trim(), raw = n.data; if (KO.test(k) && !n.parentNode.lang) set.push(() => { n.data = raw.replace(k, () => tr(k)); }); }
  for (const e of doc.querySelectorAll('[title], [aria-label]')) for (const a of ['title', 'aria-label']) { const k = e.getAttribute(a); if (k && KO.test(k)) set.push(() => e.setAttribute(a, tr(k))); }
  return () => { doc.documentElement.lang = lang; doc.title = tr(title); set.forEach((f) => f()); };
}
