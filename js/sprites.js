// 1ドットずつ描く人物。まわりへ濃い縁取りを自動でつける。体の大きさ5段階 × しぐさ × 2こま
import { tone } from './paint.js'; import { LOOKS } from './face.js';
const SK = '#ffd3a6', SH = '#eeb07f', HR = '#2a2230';
export const GW = 44, GH = 46, CX = 22, BASE = 43;
const grid = () => new Array(GW * GH).fill(null);
const P = (g, x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < GW && y < GH) g[y * GW + x] = c; };
const R = (g, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(g, x + i, y + j, c); };
const B = (g, x, y, w, h, c, k = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j) >= k) P(g, x + i, y + j, c); };
// 左上から光を当てる。輪郭の近くを、その色のまま明るく／暗くし、まわりは濃い同系色でふちどる
const FACE = new Set([HR]);
function outline(g) {
  const at = (x, y) => x < 0 || y < 0 || x >= GW || y >= GH ? null : g[y * GW + x], o = g.slice(), big = c => c && !FACE.has(c);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const c = at(x, y); if (!c) { for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const n = at(x + a, y + b); if (n) { o[y * GW + x] = tone(n === HR ? '#3a2c44' : n, n === HR ? -.5 : -.68); break; } } continue; }
    if (c === HR) { const U = at(x, y - 1), run = at(x - 1, y) === HR && at(x + 1, y) === HR; if (run && at(x, y + 1) === HR && U !== HR) o[y * GW + x] = '#5a5478'; else if (run && at(x, y - 2) === null) o[y * GW + x] = x % 5 < 2 ? '#7a749c' : '#4a4464'; continue; }
    if (c === SH) continue; const L = at(x - 1, y), T = at(x, y - 1), Rr = at(x + 1, y), D = at(x, y + 1), R2 = at(x + 2, y), D2 = at(x, y + 2);
    if (!Rr || !D) o[y * GW + x] = tone(c, -.2); else if (!R2 || !D2) o[y * GW + x] = tone(c, -.1); else if (!L || !T) o[y * GW + x] = tone(c, .3); else if (c !== SK && T !== c && big(T)) o[y * GW + x] = tone(c, .18);
  }
  return o;
}
export const BODY = [[8, 7], [10, 8], [13, 9], [17, 11], [21, 13], [25, 16]];

function riki({ lv = 0, maw = '#fff', pose = 'stand', f = 0, gold = false, look = 0, rope = false }) {
  const L = LOOKS[look] ?? LOOKS[0], SK = L.sk;
  const g = grid(), bd = L.bd ?? [1, 1], bw = Math.min(27, Math.round(BODY[lv][0] * bd[0])), bh = Math.round(BODY[lv][1] * bd[1]), hc = L.hc ?? HR, hw = 11, hh = 9, low = pose === 'sit' || pose === 'eat' ? 2 : 0, bob = (pose === 'walk' || pose === 'push') && f ? 1 : 0;
  const base = BASE, lh = 3, lw = Math.max(3, Math.round(bw * .36)), by = base - lh - bh + 1 + low + bob, bx = CX - (bw >> 1), lean = pose === 'push' ? 2 : 0;
  if (pose === 'shiko' && !f) { R(g, bx, base - lh, lw, lh + 1, SK); R(g, bx + bw - 1, by + bh - 4, 5, lw > 4 ? 4 : 3, SK); R(g, bx + bw + 3, by + bh - 6, 3, 4, SK); }
  else if (pose === 'shiko') { R(g, bx - 2, base - lh, lw + 1, lh + 1, SK); R(g, bx + bw - lw + 1, base - lh, lw + 1, lh + 1, SK); }
  else if (pose === 'walk') { R(g, bx, base - lh, lw, lh + (f ? 1 : 0), SK); R(g, bx + bw - lw, base - lh, lw, lh + (f ? 0 : 1), SK); }
  else if (low) B(g, bx - 2, base - 3, bw + 4, 4, SK);
  else if (pose === 'push') { R(g, bx + 1, base - lh, lw, lh + 1, SK); R(g, bx + bw - lw + 1 + f, base - lh, lw, lh + 1, SK); }
  else { R(g, bx, base - lh, lw, lh + 1, SK); R(g, bx + bw - lw, base - lh, lw, lh + 1, SK); }
  if (L.kind === 'kappa') B(g, bx + 1, by - 1, bw + 2, bh, '#6a7a34', 3);
  B(g, bx, by, bw, bh, SK, lv > 2 ? 3 : 2); if (L.shirt) { B(g, bx, by, bw, bh, L.shirt, lv > 2 ? 3 : 2); } if (L.pale) B(g, bx + 3, by + 2, bw - 6, bh - 3, L.pale, 2); R(g, bx + bw - 2, by + 2, 1 + (lv > 2), bh - 4, L.shirt ? tone(L.shirt, -.2) : L.kind ? tone(SK, -.2) : SH); if (lv > 1 && !L.kind && !L.shirt) { R(g, CX - 3, by + bh - 5, 6, 1, SH); P(g, CX - 4, by + bh - 6, SH); P(g, CX + 3, by + bh - 6, SH); } if (lv > 0 && pose !== 'eat' && !L.kind && !L.shirt) { P(g, CX, by + bh - 5 - (lv > 2), '#c98a5c'); }
  const my = by + bh - 3 - (lv > 3); R(g, bx, my, bw, 2 + (lv > 2), maw); R(g, CX - 1 - (lv > 2), my + 1, 3 + (lv > 2) * 2, 4 + (lv > 2) - low, maw);
  if (rope) { R(g, bx, my - 2, bw, 3, '#ffffff'); for (let i = bx + 1; i < bx + bw; i += 3) P(g, i, my - 1, '#cfc4a8'); for (let i = bx + 2; i < bx + bw - 1; i += 5) R(g, i, my + 1, 2, 4, '#ffffff'); }
  else if (gold && !L.kind && !L.shirt) { R(g, bx, my - 1, bw, 2, '#fff6df'); for (let i = bx + 1; i < bx + bw; i += 4) R(g, i, my + 1, 2, 3, '#fff'); }
  const aw = lv > 2 ? 4 : 3, ah = Math.max(4, bh - 3);
  if (pose === 'push') { const ex = f ? 1 : 0; R(g, bx - 5 - ex, by + 1, 7 + ex, aw, SK); R(g, bx - 6 - ex, by, 2, aw, SK); }
  else if (pose === 'eat') { R(g, bx - 1, by + 2, aw, 4, SK); R(g, bx + bw - aw + 1, by + 2, aw, 4, SK); const u = f ? 1 : 0; R(g, CX - 4, by + 3 - u, 8, 3, '#c23b2e'); R(g, CX - 3, by + 2 - u, 6, 1, '#fff'); }
  else if (pose === 'sit') { R(g, bx - 1, by + 2, aw, 4, SK); R(g, bx + bw - aw + 1, by + 2, aw, 4, SK); R(g, CX - 3, by + 5, 6, 2, SK); R(g, CX - 1, by + 5, 2, 1, SH); }
  else if (pose === 'win') { const u = f ? 1 : 0; R(g, bx - 3, by - 5 - u, 3, 7 + u, SK); R(g, bx + bw, by - 5 - u, 3, 7 + u, SK); }
  else { R(g, bx - aw + 1, by + 1, aw, ah, SK); R(g, bx + bw - 1, by + 1, aw, ah, SK); R(g, bx + bw + aw - 2, by + 2, 1, ah - 1, SH); }
  if (L.shirt && !['push', 'win', 'eat', 'sit'].includes(pose)) { R(g, bx - aw + 1, by + 1, aw, Math.ceil(ah * .5), L.shirt); R(g, bx + bw - 1, by + 1, aw, Math.ceil(ah * .5), L.shirt); }
  const hx = CX - (hw >> 1) - lean, hy = by - hh + 1, tx = CX - lean;
  B(g, hx, hy, hw, hh, SK, 2); R(g, hx - 1, hy + hh - 5, 1, 2, SK); R(g, hx + hw, hy + hh - 5, 1, 2, SK);
  if (L.kind === 'bear') { for (const q of [hx - 1, hx + hw - 3]) { R(g, q, hy - 2, 4, 3, SK); P(g, q + 1, hy - 1, '#d99a72'); P(g, q + 2, hy - 1, '#d99a72'); } R(g, tx - 1, hy - 2, 3, 2, hc); R(g, tx - 3, hy + 4, 6, 4, L.pale); }
  else if (L.kind === 'kappa') { R(g, hx - 1, hy + 1, hw + 2, 2, hc); for (let i = hx - 1; i < hx + hw + 1; i += 2) P(g, i, hy + 3, hc); R(g, hx + 1, hy - 1, hw - 2, 2, '#f6f0dc'); R(g, hx + 2, hy - 1, hw - 4, 1, '#6cc4ee'); }
  else if (L.kind === 'chimp') { for (const q of [hx - 2, hx + hw - 1]) { R(g, q, hy + 4, 3, 4, SK); P(g, q + 1, hy + 5, L.pale); P(g, q + 1, hy + 6, L.pale); } R(g, hx + 1, hy + 4, hw - 3, 5, L.pale); R(g, tx - 1, hy - 1, 3, 1, hc); }
  else if (L.kind === 'cactus') { for (const [a, b] of [[2, 1], [hw - 3, 2], [hw - 2, 6], [5, 1]]) P(g, hx + a, hy + b, L.spine); R(g, tx - 2, hy - 2, 5, 2, '#ff9cc4'); P(g, tx, hy - 2, '#ffd84a'); }
  else if (L.kind === 'robo') { R(g, tx, hy - 4, 1, 4, '#5a6470'); R(g, tx - 1, hy - 6, 3, 3, '#ff5a48'); R(g, hx - 2, hy + 4, 2, 3, '#e0483a'); R(g, hx + hw, hy + 4, 2, 3, '#e0483a'); R(g, CX - 3, by + 3, 2, 2, '#ff5a48'); R(g, CX, by + 3, 2, 2, '#ffe45a'); R(g, CX + 3, by + 3, 2, 2, '#5ad08a'); R(g, bx + bw + 2, by + 1, 3, 2, '#f0b838'); R(g, bx + bw + 2, by + 5, 3, 2, '#f0b838'); R(g, bx + bw + 1, by + 3, 2, 2, '#7a6a3a'); }
  else if (L.kind === 'alien') { for (const q of [hx + 1, hx + hw - 2]) { R(g, q, hy - 4, 1, 5, hc); R(g, q - 1, hy - 6, 3, 2, '#ffe04a'); } R(g, tx - 1, hy + 1, 3, 2, '#fff'); R(g, tx, hy + 1, 1, 2, HR); }
  else if (L.kind === 'hole') { R(g, tx - 3, hy - 1, 6, 2, '#2a1c50'); R(g, hx - 5, hy + 5, 5, 2, '#ffb347'); R(g, hx + hw, hy + 3, 5, 2, '#ffb347'); for (const [a, q] of [[3, 2], [7, 4], [bw - 5, 3], [5, 6]]) P(g, bx + a, by + q, '#fff'); }
  else if (L.kind === 'rabbit') { for (const q of [hx + 1, hx + hw - 4]) { R(g, q, hy - 8, 3, 9, SK); R(g, q + 1, hy - 7, 1, 7, '#f7a8b4'); } }
  else if (L.kind === 'tako') { B(g, hx - 1, hy - 5, hw + 2, 8, SK, 2); R(g, hx, hy + 1, hw, 2, '#f1ece2'); for (let i = hx + 1; i < hx + hw; i += 3) P(g, i, hy + 1, '#3a6fd0'); for (const s of [bx - 5, bx + bw + 2]) { R(g, s, by + bh - 3, 4, 2, SK); R(g, s + (s < bx ? 0 : 2), by + bh - 6, 2, 3, SK); } }
  else if (L.kind === 'snow') { R(g, hx + 1, hy - 5, hw - 2, 5, '#3f7fc8'); R(g, hx - 1, hy, hw + 2, 1, '#2f62a8'); R(g, hx + 1, hy - 3, hw - 2, 1, '#f5c542'); }
  else { B(g, hx, hy - 1, hw, 4, hc, 1); R(g, hx, hy + 2, 1, 2, hc); R(g, hx + hw - 1, hy + 2, 1, 2, hc);
  if (L.hair === 'spike') { for (let i = hx + 1; i < hx + hw - 1; i += 2) R(g, i, hy - 2 - (i % 4 ? 0 : 1), 1, 3, hc); } else { R(g, tx - 1, hy - 3, 3, 1, hc); R(g, tx - 1, hy - 2, 3, 1, hc); P(g, tx, hy - 2, '#e8e0d0'); } if (L.hachi) R(g, hx, hy + 2, hw, 2, L.hachi); if (L.mask) { R(g, hx, hy + 2, hw, 1, '#c8d0da'); R(g, hx, hy + 6, hw, 3, L.mask); } }
  R(g, hx + 2, hy + hh - 1, hw - 4, 1, SK); R(g, hx + 1, hy + hh, hw - 2, 1, SH); if (lv > 2) for (const q of [bx + 1, bx + bw - 3]) R(g, q, by + 3, 2, 1, SH);
  const ex = hx + 3, e2 = hx + hw - 4, ey = hy + hh - 5;
  if (pose === 'sit' || pose === 'lose') { R(g, ex - 1, ey + 1, 2, 1, HR); R(g, e2, ey + 1, 2, 1, HR); } else { const E = { lamp: '#ffe45a', glow: '#fff0b0', red: '#c8283c' }[L.eye] ?? HR; R(g, ex, ey, 1, 2, E); R(g, e2, ey, 1, 2, E); if (L.eye === 'glow' || L.eye === 'lamp') { P(g, ex - 1, ey, E); P(g, e2 + 1, ey, E); } }
  if (L.kind === 'snow') R(g, ex - 1, ey + 2, 5, 1, '#f08a2a'); else if (L.kind === 'kappa') R(g, ex + 1, ey + 2, 5, 2, '#f2b632'); else if (L.kind === 'bear') R(g, ex + 2, ey + 1, 2, 1, HR); if (!L.kind && !L.mask) { P(g, ex - 1, ey + 2, '#ff9f8a'); P(g, e2 + 1, ey + 2, '#ff9f8a'); } if (L.kind || L.mask) { /* 口は 上で描いた */ } else if (pose === 'win' || (pose === 'eat' && f)) R(g, (ex + e2) / 2, ey + 2, 2, 2, '#b0402e'); else R(g, (ex + e2) / 2, ey + 2, 2, 1, '#c07850');
  if (pose === 'push') { P(g, ex - 1, ey - 1, HR); P(g, e2 + 1, ey - 1, HR); } else if (L.brow[0] > 1) { const t = L.brow[1]; R(g, ex - 1, ey - 2 + (t < 0), 2, 1, HR); R(g, e2, ey - 2 + (t < 0), 2, 1, HR); } if (L.beard) for (let i = ex + 1; i < e2; i += 2) P(g, i, ey + 3, tone(SK, -.3)); if (L.jaw) { R(g, hx, hy + hh - 3, 1, 2, SK); R(g, hx + hw - 1, hy + hh - 3, 1, 2, SK); }
  if (pose === 'lose') { // 横だおし
    const o = grid(); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = g[y * GW + x]; if (c) P(o, CX + (BASE - y) - 14, BASE - (bw >> 1) - 2 + (x - CX), c); } return outline(o);
  }
  return outline(g);
}
function oyakata({ f = 0 }) { const g = grid(); R(g, 18 + f, 39, 8, 4, '#2c3f63'); B(g, 16, 28, 12, 13, '#3c5588', 2); R(g, 16, 34, 12, 2, '#d9c08a'); R(g, 21, 29, 2, 5, '#fff'); R(g, 14, 30, 3, 7, '#3c5588'); R(g, 27, 30, 3, 7, '#3c5588'); B(g, 17, 20, 11, 9, SK, 2); B(g, 17, 19, 11, 3, '#b9b4ae', 1); R(g, 17, 21, 1, 3, '#b9b4ae'); R(g, 27, 21, 1, 3, '#b9b4ae'); R(g, 20, 24, 1, 2, HR); R(g, 24, 24, 1, 2, HR); R(g, 19, 22, 3, 1, '#8b8680'); R(g, 23, 22, 3, 1, '#8b8680'); return outline(g); }
function okami({ f = 0 }) { const g = grid(); R(g, 19, 40, 7, 3, '#c85b7c'); B(g, 17, 29, 11, 13, '#e88aa6', 2); R(g, 17, 34, 11, 3, '#fff1c9'); R(g, 15, 31, 3, 6, '#e88aa6'); R(g, 27, 31, 3, 6, '#e88aa6'); R(g, 22, 30, 1, 4, '#fff'); B(g, 17, 20, 11, 10, SK, 2); B(g, 16, 18, 13, 5, HR, 2); R(g, 16, 21, 2, 4, HR); R(g, 27, 21, 2, 4, HR); B(g, 19, 15, 7, 4, HR, 1); P(g, 26, 17, '#f3c33c'); R(g, 20, 24, 1, 2, HR); R(g, 24, 24, 1, 2, HR); P(g, 19, 26, '#ff9f8a'); P(g, 25, 26, '#ff9f8a'); R(g, 22, 27, 1, 1, '#c23b2e'); if (f) R(g, 28, 29, 3, 3, SK); return outline(g); }
const LOOK = [['#e2574c', '#5a3820'], ['#3f8fd0', '#2a2230'], ['#f0b93a', '#7a4a28'], ['#5fae5b', '#2a2230'], ['#a06ac0', '#5a3820'], ['#f2f2f2', '#8b8680']];
// 宇宙の観客。6=宇宙人 7=うさぎ 8=ロボ 9=たこ
const ALIEN = [['#8a5af0', '#74d4b4'], ['#e88aa6', '#f7f1ee'], ['#5a6a7c', '#b8c4d0'], ['#3a6fd0', '#e4553c']];
function alien(look, f, up, fan) { const g = grid(), k = (look - 6) % 4, [c, s] = ALIEN[k]; if (k === 3) for (const x of [18, 21, 24, 27]) R(g, x - (f && x % 2 ? 1 : 0), 38, 2, 5, s); else { R(g, 20, 40, 2, f ? 2 : 3, '#454052'); R(g, 23, 40, 2, f ? 3 : 2, '#454052'); } B(g, 19, 33, 7, 7, c, 1); if (up) { R(g, 17, 29, 2, 6, s); R(g, 26, 29, 2, 6, s); } B(g, 18, 25, 9, 8, s, 2);
  if (k === 0) { R(g, 19, 21, 1, 4, s); R(g, 25, 21, 1, 4, s); R(g, 18, 20, 2, 2, '#ffe04a'); R(g, 25, 20, 2, 2, '#ffe04a'); R(g, 22, 27, 1, 1, HR); } else if (k === 1) { R(g, 19, 18, 2, 8, s); R(g, 24, 18, 2, 8, s); P(g, 20, 20, '#f7a8b4'); P(g, 24, 20, '#f7a8b4'); } else if (k === 2) { R(g, 22, 21, 1, 4, '#5a6470'); R(g, 21, 20, 3, 2, '#ff5a48'); } else { B(g, 17, 21, 11, 9, s, 2); R(g, 22, 31, 2, 2, '#f0a060'); }
  const e = k === 1 ? '#c8283c' : k === 2 ? '#ffe45a' : HR; R(g, 20, 29, 1, 2, e); R(g, 24, 29, 1, 2, e); if (fan) { const y = up ? 17 : 19; R(g, 28, y, 1, 14, '#8a5a30'); const o = outline(g); R(o, 29, y, 7, 6, fan); R(o, 29, y, 7, 1, '#ff8a6a'); R(o, 31, y + 2, 3, 2, '#fff'); return o; } return outline(g); }
function guest({ look = 0, f = 0, up = false, fan = '' }) { if (look > 5) return alien(look, f, up, fan); const g = grid(), [c, h] = LOOK[look % 6]; R(g, 20, 40, 2, f ? 2 : 3, '#454052'); R(g, 23, 40, 2, f ? 3 : 2, '#454052'); B(g, 19, 33, 7, 8, c, 1); if (up) { R(g, 17, 29, 2, 6, c); R(g, 26, 29, 2, 6, c); } B(g, 18, 25, 9, 8, SK, 2); B(g, 18, 24, 9, 4, h, 2); R(g, 18, 27, 1, 2, h); R(g, 26, 27, 1, 2, h); R(g, 20, 29, 1, 2, HR); R(g, 24, 29, 1, 2, HR); if (look % 6 === 2 || look % 6 === 4) { R(g, 17, 27, 1, 5, h); R(g, 27, 27, 1, 5, h); } if (fan) { const y = up ? 17 : 19; R(g, 18, 26, 9, 1, fan); /* はちまき */ R(g, 28, y, 1, 14, '#8a5a30'); const o = outline(g); R(o, 29, y, 7, 6, fan); R(o, 29, y, 7, 1, '#ff8a6a'); R(o, 31, y + 2, 3, 2, '#fff'); return o; } return outline(g); }
function man({ kind }) { // 話し手: 会長・大工・黒雲親方・行司
  const g = grid(), t = { kaicho: ['#7a9a4a', '#d8d2c8', '#fff'], maker: ['#d98a3a', '#3a2a22', '#f2d24a'], rival: ['#2a2a34', '#2a2230', '#8a2a2a'], gyoji: ['#3f8a5a', '#1c1a22', '#f3d36a'] }[kind];
  R(g, 19, 39, 3, 4, kind === 'gyoji' ? t[0] : '#4a4450'); R(g, 23, 39, 3, 4, kind === 'gyoji' ? t[0] : '#4a4450'); B(g, 16, 28, 13, 12, t[0], 2); R(g, 21, 29, 2, 6, t[2]); R(g, 14, 30, 3, 7, t[0]); R(g, 28, 30, 3, 7, t[0]); B(g, 17, 20, 11, 9, SK, 2); B(g, 17, 18, 11, 4, t[1], 1); R(g, 17, 21, 1, 3, t[1]); R(g, 27, 21, 1, 3, t[1]); R(g, 20, 24, 1, 2, HR); R(g, 24, 24, 1, 2, HR);
  if (kind === 'maker') { B(g, 16, 17, 13, 4, '#f2d24a', 1); } if (kind === 'rival') { P(g, 19, 23, HR); P(g, 25, 23, HR); R(g, 21, 27, 4, 1, '#7a3a2a'); } if (kind === 'gyoji') { B(g, 18, 14, 9, 5, '#1c1a22', 1); R(g, 30, 25, 4, 5, '#c98a4a'); R(g, 31, 30, 1, 5, '#8a5a2a'); } if (kind === 'kaicho') { R(g, 19, 23, 3, 1, '#8b8680'); R(g, 23, 23, 3, 1, '#8b8680'); R(g, 20, 27, 5, 1, '#b8b2a8'); }
  return outline(g);
}
const MAKE = { riki, oyakata, okami, guest, man }, cache = new Map();
export function sprite(kind, o = {}, flip = false) {
  const key = kind + JSON.stringify(o) + flip; let c = cache.get(key); if (c) return c;
  const g = MAKE[kind](o); c = document.createElement('canvas'); c.width = GW; c.height = GH; const x = c.getContext('2d');
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const q = g[j * GW + (flip ? GW - 1 - i : i)]; if (q) { x.fillStyle = q; x.fillRect(i, j, 1, 1); } }
  cache.set(key, c); return c;
}
// 札や表に置く大きな絵。k 倍で描いた canvas を返す
export function portrait(kind, o, k = 3, crop = [6, 8, 32, 38], flip = false) { const c = document.createElement('canvas'), [x, y, w, h] = crop; c.width = w * k; c.height = h * k; c.className = 'pix'; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(sprite(kind, o, flip), x, y, w, h, 0, 0, w * k, h * k); return c; }
export const whoSprite = w => w === 'okami' ? ['okami', {}] : w === 'oyakata' ? ['oyakata', {}] : w === 'fan' ? ['guest', { look: 1 }] : ['man', { kind: w }];
