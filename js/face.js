// 顔の違い。肌・まゆ・目・ひげ・髪。大きな力士、会話の人物、小さい人物が同じ表を使う
import { tone } from './paint.js';
const K = '#241a28', HR = '#2e2638';
// brow: [太さ, かたむき, 長さ]  eye: dot/round/line/sharp/droop  hair: mage/short/side/band
export const LOOKS = [
  { sk: '#ffcf9e', brow: [1, 0, 2], eye: 'round' },                         // 0 豆の海
  { sk: '#f2b98a', brow: [3, 0, 3], eye: 'dot', jaw: 2, beard: 1 },         // 1 岩ごろう
  { bd: [.92, .95], sk: '#ffdab4', brow: [1, -1, 2], eye: 'line' },                         // 2 小まわり
  { bd: [.9, 1.05], sk: '#f7c08e', brow: [2, 1, 3], eye: 'sharp', plaster: 1 },             // 3 はやぶさ
  { bd: [1.08, 1], sk: '#ffd3aa', brow: [2, -1, 2], eye: 'dot', jaw: 4, blush: 1 },        // 4 大なべ
  { bd: [.97, 1.05], sk: '#eab183', brow: [2, 1, 3], eye: 'line', beard: 1 },
  { bd: [1.06, .97], sk: '#ffd6ae', brow: [1, -1, 3], eye: 'droop', mole: 1 },
  { sk: '#f0b588', brow: [3, 1, 3], eye: 'dot', jaw: 2 },
  { bd: [.9, 1.03], sk: '#fccb9c', brow: [1, 0, 3], eye: 'sharp', freckle: 1 },
  { sk: '#d99a6c', brow: [4, 1, 4], eye: 'sharp', jaw: 3, beard: 1, scar: 1 }, // 9 鬼がわら
  { sk: '#f7c293', brow: [2, 0, 3], eye: 'line', hair: 'band', beard: 1 },   // 10 八百屋の大将
  { sk: '#eab183', brow: [3, 1, 3], eye: 'dot', hair: 'short', jaw: 2 },     // 11 消防団長
  { sk: '#ffd0a4', brow: [2, -1, 3], eye: 'line', hair: 'side', hc: '#c9c3ba', must: 1 }, // 12 商店街の会長
  { bd: [.98, 1.02], sk: '#e2aa80', brow: [3, -1, 4], eye: 'droop', beard: 1, mole: 1, hc: '#4a4452' }, // 13 古時計
  { bd: [1, 1.04], sk: '#ffc890', brow: [4, 1, 3], eye: 'round', blush: 1 },             // 14 雷太鼓
  { bd: [.94, .96], sk: '#ffe0b8', brow: [1, 1, 2], eye: 'round', freckle: 1 },             // 15 まめ電球
  { bd: [1.07, .96], sk: '#e8b084', brow: [3, -1, 4], eye: 'line', jaw: 4 },                 // 16 たぬき寝・山ひとつ
  { bd: [.88, 1.12], sk: '#f8cc9e', brow: [2, 0, 3], eye: 'sharp', mole: 1 },                // 17 高げた・いろは坂
  { sk: '#d8986a', brow: [2, 1, 3], eye: 'dot', plaster: 1 },               // 18 波のり
  { bd: [1.03, 1.06], sk: '#f0ba8c', brow: [4, 0, 4], eye: 'dot', jaw: 3 },                   // 19 大黒柱
  { bd: [.9, 1.06], sk: '#ffe4c8', brow: [1, -1, 3], eye: 'line', mole: 1 },                // 20 月見草
  { bd: [1.06, 1.1], sk: '#ffdcc0', brow: [4, 0, 4], eye: 'dot', jaw: 4, hc: '#b0602c', full: 1, blush: 1 },   // 21 大汽船（海の向こうの大男）
  { bd: [.86, 1.05], sk: '#f2c79c', brow: [2, 1, 3], eye: 'sharp', mask: '#34345a' },                          // 22 かげろう（忍者）
  { bd: [1.1, 1.06], sk: '#8f5e38', brow: [3, 0, 2], eye: 'dot', kind: 'bear', hc: '#3a2416', pale: '#ecd2a4' },   // 23 はちみつ山（熊）
  { bd: [.95, .97], sk: '#86c65c', brow: [2, 0, 2], eye: 'round', kind: 'kappa', hc: '#2c5a34', pale: '#f0e6a2' }, // 24 きゅうり丸（カッパ）
  { bd: [1.06, 1], sk: '#f1f7ff', brow: [2, 0, 2], eye: 'coal', kind: 'snow', hc: '#3a3a48', pale: '#ffffff' },    // 25 根雪丸（雪だるま）
  { bd: [.98, 1.05], sk: '#efbd90', jaw: 2, brow: [2, 0, 3], up: 1, eye: 'round', smile: 1, hair: 'spike', hc: '#1c1a22', mole: 1, mole2: 1, wrinkle: 1, shirt: '#33333d', watch: 1 }, // 26 まさきさん
  { bd: [1.04, 1.03], sk: '#e6b78c', brow: [4, -1, 4], eye: 'line', jaw: 3, hc: '#e6e2d8', full: 1 },            // 27 大いちょう（町の ぬし）
  { bd: [1.12, 1], sk: '#c79c74', brow: [4, 1, 4], eye: 'sharp', jaw: 4, hc: '#2c5a50', must: 1, mole: 1 },       // 28 沼の主（県の ぬし）
  { bd: [1.04, 1.1], sk: '#f7e2d4', brow: [3, 1, 4], eye: 'sharp', jaw: 3, hc: '#b8cfe4', full: 1 },              // 29 白夜王（世界の宿敵）
  { bd: [1.08, 1.04], sk: '#58ab58', brow: [3, 1, 3], eye: 'dot', jaw: 3, kind: 'cactus', hc: '#2f6a38', spine: '#eef6c8' }, // 30 サボテン大王（世界の ぬし）
  { bd: [1.06, 1.04], sk: '#dba27a', brow: [4, 1, 4], eye: 'sharp', jaw: 3, hc: '#5a5460', must: 1, wrinkle: 1 },    // 31 黒雲親方（まわし姿）
  { bd: [.98, 1], sk: '#6b4a36', brow: [2, 0, 3], eye: 'round', kind: 'chimp', hc: '#38261c', pale: '#ecc8a0' },      // 32 バナナ山（チンパンジー）
  { bd: [1.03, 1], sk: '#aebccb', brow: [0, 0, 0], eye: 'lamp', kind: 'robo', hc: '#4c5a6c', pale: '#d6dfe8', cheek: 0 },                    // 33 ねじまき丸（ロボ力士）
  { bd: [.95, 1.02], sk: '#74d4b4', brow: [0, 0, 0], eye: 'round', kind: 'alien', hc: '#3a7a6a', pale: '#c8f4e0', blush: 1 },               // 34 三つ星（宇宙人）
  { bd: [.97, 1.04], sk: '#ffd6aa', brow: [2, 0, 3], eye: 'round', smile: 1, hachi: '#e8432e', hc: '#5a3222', blush: 1, freckle: 1 },       // 35 ハル（手紙の子）
  { bd: [1.12, 1.08], sk: '#5a4796', brow: [0, 0, 0], eye: 'glow', kind: 'hole', hc: '#ffab4a', cheek: 0, star: '#cfc4ff' },                 // 36 大黒星（宇宙の宿敵）
  { bd: [.98, 1], sk: '#f7f1ee', brow: [0, 0, 0], eye: 'red', kind: 'rabbit', hc: '#e8dcd8', pale: '#ffffff', blush: 1 },                    // 37 月うさぎ
  { bd: [1.06, .98], sk: '#e4553c', brow: [2, 1, 3], eye: 'round', kind: 'tako', hc: '#8a2a20', pale: '#f49a80' },                          // 38 火星だこ
];
export function drawFace({ dot, ell, limb, R }, hx, hy, m, L, mood = 'calm', shift = 0) {
  const ring = s => { /* 頭のまわりの 光の輪。s=-1 が奥、1が手前 */ for (let k = 0; k <= 90; k++) { const a = k / 90 * Math.PI + (s > 0 ? 0 : Math.PI), X = Math.cos(a) * 25 * m, Y = Math.sin(a) * 7 * m; for (let e = 0; e < 3.4 * m; e++) dot(Math.round(hx + X), Math.round(hy - 1 * m + Y - X * .22 + e), e < 1 ? '#fff0b0' : e < 2 * m ? '#ffb347' : '#e8652a'); } };
  const hr = 14 * m, sk = L.sk, r = n => Math.max(1, Math.round(n * m)), hc = L.hc ?? HR, hi = L.hc ? tone(L.hc, .4) : '#7f78a4', px = (x, y, w, h, c) => R(Math.round(x), Math.round(y), r(w), r(h), c);
  if (L.kind === 'bear') for (const s of [-1, 1]) { ell(hx + s * 10 * m, hy - 10.5 * m, 5.4 * m, 5.2 * m, sk); ell(hx + s * 10 * m, hy - 10 * m, 2.8 * m, 2.8 * m, '#d99a72'); }
  if (L.kind === 'hole') ring(-1); if (L.kind === 'rabbit') for (const s of [-1, 1]) { limb(hx + s * 5 * m, hy - 9 * m, hx + s * 7.4 * m, hy - 24 * m, 3.4 * m, 3 * m, sk); limb(hx + s * 5.4 * m, hy - 12 * m, hx + s * 7.2 * m, hy - 23 * m, 1.6 * m, 1.3 * m, '#f7a8b4'); } if (L.kind === 'tako') ell(hx + 1 * m, hy - 7 * m, hr + 1.6 * m, 13 * m, sk);
  ell(hx, hy, hr, hr - 1.5 * m, sk); if (L.jaw) ell(hx, hy + 5 * m, hr + (L.jaw - 2) * .5 * m, 8 * m, sk, 0, (p, q, X, Y, k) => q < -.1 ? sk : k); if (!L.kind) for (const s of [-1, 1]) ell(hx + s * (hr - .5), hy + 2 * m, 2.6 * m, 3.6 * m, sk);
  if (L.full) ell(hx - shift * m * .6, hy + 9 * m, 11.5 * m, 7.5 * m, hc);
  if (L.mask) for (let Y = Math.round(4 * m); Y < hr; Y++) for (let X = Math.floor(-hr); X <= hr; X++) if (Math.hypot(X / (hr + .6), Y / (hr - .6)) <= 1) dot(Math.round(hx + X), Math.round(hy + Y), Y < 5 * m ? tone(L.mask, .35) : (X + Y + 90) % r(6) === 0 ? tone(L.mask, -.25) : L.mask);
  const kind = L.kind ?? L.hair ?? 'mage', cap = (line, col = hc) => { for (let Y = Math.floor(-hr - 3); Y < 3 * m; Y++) for (let X = Math.floor(-hr - 1); X <= hr + 1; X++) { const d = Math.hypot(X / (hr + .8), (Y + 1) / (hr + .4)), a = X / m; if (d <= 1 && Y / m < line(a)) dot(Math.round(hx + X), Math.round(hy + Y), d > .92 ? tone(col, -.45) : (X + 60) % r(5) === 0 ? tone(col, .12) : d < .78 && d > .6 && a < 3 ? hi : col); } };
  if (kind === 'bear') { ell(hx + m, hy - hr + .6 * m, 5 * m, 3.4 * m, hc); px(hx + m, hy - hr - .4 * m, 2, 3, '#f2ead8'); limb(hx + 3 * m, hy - hr - 1.2 * m, hx - 5 * m, hy - hr - 2.8 * m, 1.8 * m, 2 * m, hc); ell(hx - shift * m, hy + 7 * m, 7.4 * m, 5.6 * m, L.pale); ell(hx - shift * m, hy + 4.2 * m, 2.8 * m, 2 * m, '#241a28', 0, () => '#241a28'); px(hx - (shift + 1) * m, hy + 3.4 * m, 1.4, 1, '#8a7a90'); }
  else if (kind === 'kappa') { for (let k = -6; k <= 6; k++) { const a = k / 6 * 1.5, X = hx + Math.sin(a) * hr * .98, Y = hy - 5 * m - Math.cos(a) * hr * .5; limb(X, Y, X + Math.sin(a) * 4 * m, Y + 5 * m, 2.6 * m, 1 * m, hc); } ell(hx, hy - 12.5 * m, 12 * m, 5 * m, '#f6f0dc'); ell(hx, hy - 13.2 * m, 9 * m, 3 * m, '#6cc4ee', 0, (p, q) => q < -.2 && p < .1 ? '#d8f4ff' : null); ell(hx - shift * m, hy + 7 * m, 5.6 * m, 3.4 * m, '#f2b632'); px(hx - (shift + 4.4) * m, hy + 7 * m, 9, 1, '#a8641c'); }
  else if (kind === 'snow') { limb(hx + m, hy - 13 * m, hx + 2.4 * m, hy - 21 * m, 9.4 * m, 7 * m, '#3f7fc8'); limb(hx - 9 * m, hy - 11 * m, hx + 11 * m, hy - 9.4 * m, 1.9 * m, 1.9 * m, '#2f62a8'); px(hx - 2 * m, hy - 17 * m, 8, 2, '#f5c542'); limb(hx - shift * m, hy + 4 * m, hx - (shift + 8) * m, hy + 5.5 * m, 2.4 * m, .9 * m, '#f08a2a'); }
  else if (kind === 'chimp') { for (const s of [-1, 1]) { ell(hx + s * (hr + 1 * m), hy + 1 * m, 4.6 * m, 5.4 * m, sk); ell(hx + s * (hr + 1.2 * m), hy + 1 * m, 2.6 * m, 3.4 * m, L.pale); } for (const s of [-1, 1]) ell(hx - shift * m + s * 4.6 * m, hy + .4 * m, 5.4 * m, 5.6 * m, L.pale); ell(hx - shift * m, hy + 7.4 * m, 9 * m, 6 * m, L.pale); for (const s of [-1, 1]) px(hx + (s * 1.4 - shift - .5) * m, hy + 5 * m, 1, 1, '#7a4a34'); for (const [a, b] of [[-3, -17], [0, -18], [3, -17]]) limb(hx + a * .6 * m, hy - 12 * m, hx + a * m, hy + b * m, 2.2 * m, .7 * m, hc); }
  else if (kind === 'cactus') { for (let y = -11; y < 12; y += 4) for (let X = -10; X <= 10; X += 5) { const a = X + (y / 4 % 2 ? 2 : 0); if (Math.hypot(a / 13, y / 12) < .9 && !(y > -6 && y < 9 && Math.abs(a) < 8)) { px(hx + a * m, hy + y * m, 1, 2, L.spine); } } for (const a of [-2, -1, 0, 1, 2]) ell(hx + a * 3.4 * m, hy - hr - (1.6 - Math.abs(a) * .7) * m, 2.8 * m, 3.4 * m, a % 2 ? '#f07aa8' : '#ff9cc4'); ell(hx, hy - hr + .6 * m, 2.6 * m, 1.8 * m, '#ffd84a'); }
  else if (kind === 'robo') { for (const s of [-1, 1]) ell(hx + s * (hr + .5 * m), hy + 1 * m, 3 * m, 4 * m, '#e0483a'); limb(hx, hy - hr, hx, hy - hr - 7 * m, 1.2 * m, 1 * m, '#5a6470'); ell(hx, hy - hr - 9 * m, 3.2 * m, 3.2 * m, '#ff5a48'); for (let X = -11; X <= 11; X++) px(hx + X * m, hy - 6 * m, 1, 1, tone(sk, -.4)); for (const X of [-9, 9]) px(hx + X * m, hy - 9 * m, 1.6, 1.6, tone(sk, -.4)); }
  else if (kind === 'alien') { for (const s of [-1, 1]) { limb(hx + s * 5 * m, hy - 11 * m, hx + s * 10 * m, hy - 20 * m, 1.5 * m, 1.1 * m, hc); ell(hx + s * 10.6 * m, hy - 21.4 * m, 3 * m, 3 * m, '#ffe04a'); } ell(hx - shift * m, hy - 6.4 * m, 3.4 * m, 3.6 * m, '#fff'); px(hx - (shift + 1.4) * m, hy - 8 * m, 3, 4, K); px(hx - (shift + 1.4) * m, hy - 8 * m, 1, 1, '#fff'); }
  else if (kind === 'hole') { for (const [a, q] of [[-7, -7], [4, -9], [8, -4], [-2, -11]]) px(hx + a * m, hy + q * m, 1, 1, '#fff'); ell(hx + 1 * m, hy - hr - .6 * m, 6 * m, 3.4 * m, '#2a1c50'); limb(hx + 4 * m, hy - hr - 2.6 * m, hx - 6 * m, hy - hr - 4.6 * m, 2.4 * m, 2.6 * m, '#2a1c50'); }
  else if (kind === 'rabbit') { px(hx - (shift + 1) * m, hy + 4 * m, 2, 1.4, '#e8788c'); }
  else if (kind === 'tako') { for (const [a, q, r2] of [[-6, -14, 1.6], [5, -16, 2], [9, -9, 1.4], [-10, -8, 1.3]]) ell(hx + a * m, hy + q * m, r2 * m, r2 * m, L.pale); for (let X = Math.floor(-hr); X <= hr; X++) for (let j = 0; j < r(4); j++) dot(Math.round(hx + X), Math.round(hy - 9 * m + X * X * .012 / m + j), j === 0 ? '#fff' : (X + 90) % r(6) < r(2) ? '#3a6fd0' : '#f1ece2'); }
  else if (kind === 'mage') { cap(a => -6 + a * a * .035); ell(hx + m, hy - hr - m, 6 * m, 3.6 * m, L.hc ?? HR); px(hx - 4 * m, hy - hr - 3 * m, 6, 1, '#7f78a4'); px(hx + m, hy - hr - m, 2, 3, '#f2ead8'); limb(hx + 4 * m, hy - hr - 3 * m, hx - 6 * m, hy - hr - 5 * m, 2.4 * m, 2.6 * m, L.hc ?? HR); if (L.hachi) { for (let X = Math.floor(-hr); X <= hr; X++) for (let j = 0; j < r(4); j++) dot(Math.round(hx + X), Math.round(hy - 9 * m + X * X * .012 / m + j), j === 0 ? tone(L.hachi, .4) : L.hachi); ell(hx - shift * m, hy - 7.4 * m, 2.2 * m, 2.2 * m, '#fff', 0, () => '#fff'); ell(hx + hr - m, hy - 9 * m, 3 * m, 3 * m, L.hachi); } if (L.mask) { for (let X = Math.floor(-hr); X <= hr; X++) for (let j = 0; j < r(4); j++) dot(Math.round(hx + X), Math.round(hy - 9 * m + X * X * .012 / m + j), j === 0 ? tone(L.mask, .3) : L.mask); px(hx - (shift + 5) * m, hy - 9 * m, 10, 4, '#c8d0da'); px(hx - (shift + 5) * m, hy - 9 * m, 10, 1, '#fff'); px(hx - (shift + .5) * m, hy - 8 * m, 1, 2, '#6a7484'); } }
  else if (kind === 'side') for (const s of [-1, 1]) { ell(hx + s * (hr - 2 * m), hy - 3 * m, 4 * m, 6 * m, hc); ell(hx + s * (hr - 4 * m), hy - 8 * m, 3.4 * m, 3 * m, hc); }
  else if (kind === 'spike') { for (let k = -6; k <= 6; k++) { const a = k / 6 * 1.12, X = hx + Math.sin(a) * (hr - 2 * m), Y = hy - Math.cos(a) * (hr - 2 * m), l = (k % 2 ? 6.4 : 5) * m; limb(X, Y, X + Math.sin(a * .8) * l, Y - Math.cos(a * .8) * l, 2.4 * m, .7 * m, hc); } cap(a => -9.6 + a * a * .062); }
  else if (kind !== 'none') { cap(a => -6 + a * a * .02); if (kind === 'band') { for (let X = Math.floor(-hr); X <= hr; X++) for (let j = 0; j < r(4); j++) dot(Math.round(hx + X), Math.round(hy - 9 * m + X * X * .012 / m + j), j === 0 ? '#fff' : (X + 90) % r(6) < r(2) ? '#d8402e' : '#f1ece2'); ell(hx + hr - m, hy - 10 * m, 3 * m, 3 * m, '#f4f0e6'); } }
  const ex = hx - shift * m, ey = hy + m, force = mood === 'force', [bt, bs, bl] = L.brow;
  for (const s of [-1, 1]) { const X = ex + s * 5 * m;
    if (mood === 'lose') { for (let k = -2 * m; k <= 2 * m; k++) { px(X + k, ey + k, 1, 1, K); px(X + k, ey - k, 1, 1, K); } }
    else if (mood === 'win') for (const [a, b] of [[-2, 1], [-1, 0], [0, 0], [1, 1]]) px(X + a * m, ey + b * m, 1, 2, K);
    else if (L.eye === 'lamp') { ell(X, ey - .5 * m, 3.6 * m, 3.4 * m, '#3a4654', 0, () => '#3a4654'); ell(X, ey - .5 * m, 2.5 * m, 2.3 * m, '#ffe45a', 0, () => force ? '#ff8a3a' : '#ffe45a'); px(X - 1.6 * m, ey - 2 * m, 1.4, 1.4, '#fff'); }
    else if (L.eye === 'glow') { px(X - 3 * m, ey - 1.4 * m, 6, 3, '#ffe9a0'); px(X - 2 * m, ey - 1 * m, 4, 2, '#fff'); px(X + s * 2.4 * m, ey - 2.4 * m, 1.4, 1.2, '#ffe9a0'); }
    else if (L.eye === 'red') { px(X - 1.5 * m, ey - 2 * m, 3, 5, '#c8283c'); px(X - 1.5 * m, ey - 2 * m, 1, 2, '#fff'); }
    else if (L.eye === 'coal') { ell(X, ey - .5 * m, 2.3 * m, 2.6 * m, '#2a2632', 0, () => '#2a2632'); px(X - m, ey - 2 * m, 1, 1, '#fff'); }
    else if (L.eye === 'line') { px(X - 2.5 * m, ey, 5, 1.4, K); px(X + s * 2 * m, ey + m, 1, 1, K); }
    else if (L.eye === 'sharp') { px(X - 2 * m, ey - m, 4, 1, K); px(X - m, ey - m, 2.4, 3.6, K); px(X - m, ey - m, 1, 1, '#fff'); }
    else if (L.eye === 'droop') { px(X - m, ey - m, 2, 4, K); px(X + (s > 0 ? 1 : -3) * m, ey - m, 2, 1, K); px(X - m, ey - m, 1, 1, '#fff'); }
    else { const w = L.eye === 'round' ? 3 : 2; px(X - w / 2 * m, ey - 2 * m, w, 5, K); px(X - w / 2 * m, ey - 2 * m, 1, L.eye === 'round' ? 2 : 1, '#fff'); }
    const slope = force ? 1 : bs, th = force ? Math.max(2, bt) : bt; for (let k = -bl; k < bl; k += 1 / m) px(X + k * m, ey - (5 + (L.up && !force ? 1 : 0) + th * .5) * m - Math.round(slope * s * k * .35 * m), 1, th, tone(hc, -.2));
    if (L.cheek !== 0) ell(ex + s * 9 * m, ey + 5 * m, (L.blush ? 3.4 : 2.6) * m, 1.8 * m, '#ff9f86', 0, () => L.blush ? '#ff8a74' : '#ff9f86'); }
  if (L.beard) for (let k = -7; k <= 7; k += .9) for (const j of [8.4, 10]) if ((Math.round(k + j)) % 2) px(ex + k * m, ey + (j - Math.abs(k) * .3) * m, .8, .8, tone(sk, -.32));
  const q = L.kind; if (L.mask) { /* 口は 布の下 */ } else if (q === 'bear') { if (mood === 'win' || mood === 'talk') ell(ex, ey + 9 * m, 3 * m, 2.2 * m, '#a83a34', 0, () => '#a83a34'); else if (mood === 'force') { px(ex - 3 * m, ey + 8 * m, 6, 2.4, '#fff'); px(ex - 3 * m, ey + 7.4 * m, 6, 1, K); } else { px(ex - .5 * m, ey + 5.6 * m, 1, 2, '#6a4028'); px(ex - 2.5 * m, ey + 8 * m, 5, 1, '#6a4028'); } } else if (q === 'kappa') { if (mood === 'win' || mood === 'talk') ell(ex, ey + 7 * m, 3.6 * m, 2 * m, '#a83a34', 0, () => '#a83a34'); } else if (q === 'snow') { for (let k = -2; k <= 2; k++) px(ex + (k * 2.4 - .6) * m, ey + (9.4 - k * k * .5 * (mood === 'lose' ? -1 : 1)) * m, 1.4, 1.4, '#3a3440'); }
  else if (q === 'robo') { px(ex - 5 * m, ey + 6 * m, 10, 4, '#3a4654'); for (let k = -4; k <= 4; k += 2) px(ex + k * m, ey + 6 * m, 1, 4, mood === 'win' || mood === 'talk' ? '#ffe45a' : '#8a98a8'); }
  else if (q === 'hole') { if (mood === 'win' || mood === 'talk' || force) { px(ex - 4 * m, ey + 6 * m, 8, 3, '#ffb347'); px(ex - 3 * m, ey + 7 * m, 6, 1, '#fff0b0'); } else px(ex - 3 * m, ey + 7 * m, 6, 1.2, '#ffb347'); }
  else if (q === 'rabbit') { px(ex - 3 * m, ey + 6 * m, 6, 1, '#a08a88'); px(ex - 1.5 * m, ey + 7 * m, 3, mood === 'win' || mood === 'talk' ? 4 : 3, '#fff'); px(ex, ey + 7 * m, .7, 3, '#b8a8a8'); }
  else if (q === 'tako') { limb(ex, ey + 6 * m, ex - (shift ? 6 : 1) * m, ey + 7.6 * m, 3 * m, 3.4 * m, '#f0a060'); ell(ex - (shift ? 7 : 1) * m, ey + 7.8 * m, 1.8 * m, 1.8 * m, '#7a2a20', 0, () => '#7a2a20'); }
  else if (L.smile && mood === 'calm') { ell(ex, ey + 7 * m, 3.6 * m, 2.2 * m, '#a83a34', 0, () => '#a83a34'); px(ex - 2.6 * m, ey + 5.6 * m, 5, 1.4, '#fff'); }
  else if (mood === 'win') { ell(ex, ey + 7 * m, 4 * m, 3 * m, '#a83a34', 0, () => '#a83a34'); px(ex - 2 * m, ey + 5 * m, 4, 1, '#fff'); } else if (force) { px(ex - 3 * m, ey + 6 * m, 7, 3, '#fff'); px(ex - 3 * m, ey + 5 * m, 7, 1, K); px(ex - 3 * m, ey + 9 * m, 7, 1, K); px(ex, ey + 6 * m, 1, 3, K); } else if (mood === 'lose') ell(ex, ey + 8 * m, 3 * m, 2 * m, '#7a3a34'); else if (mood === 'talk') { ell(ex, ey + 7 * m, 3 * m, 2 * m, '#a83a34', 0, () => '#a83a34'); } else px(ex - (bs > 0 ? 3 : 2) * m, ey + 7 * m, bs > 0 ? 6 : 5, 1, '#a05a48');
  if (L.wrinkle && !force) for (const j of [-9]) px(ex - 2.5 * m, ey + j * m, 5, .8, tone(sk, -.2));
  if (L.must) { for (const s of [-1, 1]) ell(ex + s * 3 * m, ey + 4.6 * m, 3.6 * m, 1.6 * m, hc); }
  if (L.mole2) px(ex - 8 * m, ey + 4 * m, 1.2, 1.2, '#6a3a2a'); if (L.mole) px(ex + 7 * m, ey + 7 * m, 1.6, 1.6, '#6a3a2a'); if (L.freckle) for (const [a, b] of [[-8, 3], [-6, 4], [-10, 4], [8, 3], [6, 4], [10, 4]]) px(ex + a * m, ey + b * m, 1, 1, '#c98050'); if (L.scar) for (let k = -4; k < 3; k++) px(ex - 8 * m, ey + k * m, 1, 1, '#8a4a34'); if (L.plaster) { px(ex + 5 * m, ey + 4 * m, 5, 2, '#fff4dc'); px(ex + 6.6 * m, ey + 4 * m, 1.6, 2, '#e8c79a'); }
  if (L.glass) for (const s of [-1, 1]) { const X = ex + s * 5.5 * m; for (let a = 0; a < 6.28; a += .12 / m) dot(Math.round(X + Math.cos(a) * 4.6 * m), Math.round(ey + Math.sin(a) * 4 * m), '#4a4450'); px(ex - m, ey, 2, 1, '#4a4450'); }
  if (L.kind === 'hole') ring(1);
}
