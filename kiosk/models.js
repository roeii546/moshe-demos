// Simplified, unbranded machines built to the manufacturers' stated sizes. Units: metres. Origin: centre of the base.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const MACHINES = [
  { id: 'black', name: 'השחורה עם המסך', size: '23.8 × 22 × 30.8 ס"מ', note: 'הגובה לא כולל את המסך המורם' },
  { id: 'wood', name: 'מכונת העץ', size: '24.5 × 20 × 52 ס"מ', note: '' },
  { id: 'white', name: 'הלבנה הקומפקטית', size: '24.5 × 18.5 × 32.5 ס"מ', note: '' },
];

const mat = (color, roughness = 0.5, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

const cache = new Map();
function geo(w, h, d, r) {
  const k = [w, h, d, r].join();
  if (!cache.has(k)) cache.set(k, new RoundedBoxGeometry(w, h, d, r > .01 ? 5 : 2, r));
  return cache.get(k);
}
function box(w, h, d, r, m, x, y, z) {
  const o = new THREE.Mesh(geo(w, h, d, r), m);
  o.position.set(x, y, z); return o;
}
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function screenArt(bg, fg, accent, wide) {
  return (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, bg[0]); s.addColorStop(1, bg[1]);
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    const u = Math.min(w, h), cx = wide ? w * 0.22 : w / 2, cy = wide ? h * 0.5 : h * 0.3;
    // charger: a rounded battery with a bolt
    g.fillStyle = accent; g.beginPath(); g.roundRect(cx - u * .15, cy - u * .27, u * .3, u * .54, u * .06); g.fill();
    g.fillStyle = bg[1]; g.beginPath();
    [[.03, -.17], [-.08, .03], [-.005, .03], [-.03, .17], [.08, -.04], [.005, -.04]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](cx + a * u, cy + b * u));
    g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.direction = 'rtl';
    const tx = wide ? w * 0.67 : w / 2, ty = wide ? h * 0.42 : h * 0.66;
    g.font = `700 ${u * .17}px "Secular One","Open Sans",Arial,sans-serif`;
    g.fillText('מטען נייד', tx, ty); g.fillText('להשכרה', tx, ty + u * .2);
    g.font = `600 ${u * .075}px "Open Sans",Arial,sans-serif`;
    g.fillText('משלמים, לוקחים, מטעינים', tx, ty + u * .36);
  };
}
function panel(w, h, t, glow) {
  const m = new THREE.MeshStandardMaterial({ color: 0x4a4a4a, map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glow, roughness: 0.55 });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
// 12 chargers: 2 columns by 6 rows on the front face
function slots(g, { x, y0, step, w, h, z, dark, cap, light, pairs }) {
  for (let r = 0; r < 6; r++) for (const s of [-1, 1]) {
    const y = y0 + r * step + (pairs ? Math.floor(r / 2) * pairs : 0);
    g.add(box(w, h, 0.006, 0.0028, dark, s * x, y, z));
    g.add(box(w * .86, h * .66, 0.016, 0.0045, cap, s * x, y, z + 0.004));
    g.add(box(w * .16, h * .14, 0.002, 0.0006, light, s * x, y, z + 0.0125));
  }
}
const feet = (g, w, d, m) => { for (const a of [-1, 1]) for (const b of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .005, 20), m); f.position.set(a * (w / 2 - .03), .0025, b * (d / 2 - .03)); g.add(f); } };

function black() {
  const g = new THREE.Group(), W = .238, D = .22, H = .308, z = D / 2;
  const body = mat(0x17191c, .38, .25), trim = mat(0x2a2e33, .3, .4), dark = mat(0x050607, .8), light = mat(0x2fd3e6, .4, 0, { emissive: 0x2fd3e6, emissiveIntensity: .9 });
  feet(g, W, D, dark);
  g.add(box(W, H - .005, D, .02, body, 0, .005 + (H - .005) / 2, 0));
  slots(g, { x: .054, y0: .036, step: .029, w: .088, h: .02, z: z - .001, dark, cap: trim, light, pairs: .008 });
  g.add(box(W * .8, .044, .004, .0018, mat(0x0a0c0e, .12, .3), 0, .263, z + .0005));
  const label = panel(W * .7, .032, tex(900, 170, (c, w, h) => { c.fillStyle = '#0a0c0e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.direction = 'rtl'; c.font = '700 96px "Secular One","Open Sans",Arial'; c.fillText('מצמידים כרטיס כאן', w / 2, h * .68); }), .6);
  label.position.set(0, .263, z + .003); g.add(label);
  const head = new THREE.Group(); // 10.1 inch landscape screen, tilted back
  head.add(box(.245, .158, .014, .006, trim, 0, .079, 0));
  const s = panel(.217, .136, tex(1280, 800, screenArt(['#0b4a63', '#06202c'], '#ffffff', '#2fd3e6', true)), .85); s.position.set(0, .079, .0076); head.add(s);
  head.position.set(0, H + .004, -.01); head.rotation.x = -.35; g.add(head);
  g.add(box(.07, .03, .05, .006, trim, 0, H + .006, -.02));
  return g;
}
function wood() {
  const g = new THREE.Group(), W = .245, D = .2, H = .52, z = D / 2;
  const grain = tex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#c08a4e'; c.fillRect(0, 0, w, h);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { const x = rnd() * w, a = 6 + rnd() * 16, p = rnd() * 6; c.strokeStyle = rnd() > .5 ? `rgba(112,66,26,${.05 + rnd() * .2})` : `rgba(238,194,132,${.05 + rnd() * .16})`; c.lineWidth = .6 + rnd() * 3; c.beginPath(); for (let y = 0; y <= h; y += 32) c[y ? 'lineTo' : 'moveTo'](x + Math.sin(y / 210 + p) * a, y); c.stroke(); }
  });
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  const body = new THREE.MeshStandardMaterial({ map: grain, roughness: .62 }), dark = mat(0x3a2412, .8), cap = mat(0xf2ede4, .4), light = mat(0x19b7a6, .4, 0, { emissive: 0x19b7a6, emissiveIntensity: .7 });
  feet(g, W, D, mat(0x111111));
  g.add(box(W, H - .005, D, .022, body, 0, .005 + (H - .005) / 2, 0));
  slots(g, { x: .056, y0: .034, step: .03, w: .082, h: .019, z: z - .001, dark, cap, light, pairs: .012 });
  for (const y of [.082, .154, .232]) {
    for (const k of [-1, 1]) { g.add(box(W - .046, .0014, .001, .0004, dark, 0, y - .005, k * D / 2)); g.add(box(.001, .0014, D - .046, .0004, dark, k * W / 2, y - .005, 0)); }
  }
  g.add(box(.156, .238, .006, .0028, mat(0x0c0d0f, .15, .3), 0, .374, z));
  const s = panel(.136, .217, tex(800, 1280, screenArt(['#fff3d6', '#ffd98a'], '#063b52', '#f0503c', false)), .55); s.position.set(0, .374, z + .0036); g.add(s);
  const r = new THREE.Group(), w = mat(0xf4f4f2, .4); // card reader on the side
  r.add(box(.062, .1, .024, .008, w, 0, 0, 0)); r.add(box(.046, .028, .002, .0008, mat(0x16323d, .2), 0, .027, .0125));
  for (let i = 0; i < 12; i++) r.add(box(.011, .008, .003, .001, mat(0x23272b, .6), (i % 3 - 1) * .0155, -.002 - Math.floor(i / 3) * .0115, .0125));
  r.position.set(W / 2 + .029, .39, z - .03); r.rotation.y = .12; g.add(r);
  return g;
}
function white() {
  const g = new THREE.Group(), W = .245, D = .185, H = .325, z = D / 2;
  const body = mat(0xf3f4f4, .42, .1), dark = mat(0x55595c, .8), cap = mat(0xffffff, .35), light = mat(0xf0503c, .4, 0, { emissive: 0xf0503c, emissiveIntensity: .7 });
  feet(g, W, D, mat(0x222222));
  g.add(box(W, H - .005, D, .012, body, 0, .005 + (H - .005) / 2, 0));
  slots(g, { x: .055, y0: .03, step: .0245, w: .086, h: .016, z: z - .001, dark, cap, light, pairs: 0 });
  g.add(box(.214, .122, .004, .0018, mat(0xffffff, .3), 0, .25, z));
  const s = panel(.206, .114, tex(1240, 686, screenArt(['#ff7a63', '#e8452f'], '#ffffff', '#ffe3a6', true)), .6); s.position.set(0, .25, z + .0026); g.add(s);
  return g;
}
export function build(id) { const g = { black, wood, white }[id](); g.name = id; return g; }
