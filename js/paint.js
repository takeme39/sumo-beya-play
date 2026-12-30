// ドット絵の画材。影・ざらつき・瓦・木目・葉っぱを、1ドットずつ計算して置く。光は左上から
export const TX = 12, TY = 6, iso = (i, j, z = 0) => [(i - j) * TX, (i + j) * TY - z];
export const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const cloud = (x, y, s) => { const i = Math.floor(x / s), j = Math.floor(y / s), a = x / s - i, b = y / s - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const memo = new Map(), num = c => parseInt(c.slice(1), 16);
// k<0 で暗く（青紫へ）、k>0 で明るく（黄色へ）
export function tone(c, k) { if (!k || c[0] !== '#') return c; if (c.length === 4) c = '#' + [...c.slice(1)].map(q => q + q).join(''); k = Math.round(k * 20) / 20; const key = c + k; let v = memo.get(key); if (v) return v; const n = num(c), t = k < 0 ? [38, 20, 52] : [255, 250, 205], a = Math.abs(k), f = (s, i) => Math.round(((n >> s) & 255) * (1 - a) + t[i] * a); v = '#' + ((f(16, 0) << 16) | (f(8, 1) << 8) | f(0, 2)).toString(16).padStart(6, '0'); memo.set(key, v); return v; }
export function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; }

export function pen(x, ox, oy) {
  const px = (X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(X + ox), Math.round(Y + oy), Math.round(w), Math.round(h)); };
  const dot = (X, Y, c) => { x.fillStyle = c; x.fillRect(X + ox, Y + oy, 1, 1); };
  // 平行四辺形 A-B-D を、fn(u,v,x,y) の色で1ドットずつ埋める
  const quad = (A, B, D, fn) => { const ux = B[0] - A[0], uy = B[1] - A[1], vx = D[0] - A[0], vy = D[1] - A[1], det = ux * vy - uy * vx, xs = [A[0], B[0], D[0], B[0] + vx], ys = [A[1], B[1], D[1], B[1] + vy]; if (!det) return; for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let X = Math.floor(Math.min(...xs)); X <= Math.max(...xs); X++) { const a = X + .5 - A[0], b = y + .5 - A[1], u = (a * vy - b * vx) / det, v = (b * ux - a * uy) / det; if (u >= 0 && u < 1 && v >= 0 && v < 1) { const c = typeof fn === 'string' ? fn : fn(u, v, X, y); if (c) dot(X, y, c); } } };
  const poly = (pts, fn) => { const ys = pts.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const s = Math.round(xs[i]), e = Math.round(xs[i + 1]); if (typeof fn === 'string') px(s, y, e - s, 1, fn); else for (let X = s; X < e; X++) dot(X, y, fn(X, y)); } } };
  const line = (a, b, c, t = 1) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1)); for (let i = 0; i <= n; i++) px(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), t, t, c); };
  const disc = (cx, cy, rx, ry, c) => { cx = Math.round(cx); cy = Math.round(cy); for (let j = -Math.floor(ry); j <= ry; j++) { const k = Math.round(rx * Math.sqrt(Math.max(0, 1 - j * j / ry / ry))); if (typeof c === 'string') px(cx - k, cy + j, 2 * k + 1, 1, c); else for (let i = -k; i <= k; i++) { const q = c(i / rx, j / ry, cx + i, cy + j); if (q) dot(cx + i, cy + j, q); } } };
  // 玉。左上が明るく、右下が暗い。rough でざらつく
  const ball = (cx, cy, rx, ry, c, rough = .25, leaf = 0) => disc(cx, cy, rx, ry, (u, v, X, Y) => { const r = u * u + v * v, l = -u * .5 - v * .75 + .1 - (r > .72 ? .3 : 0) + (hash(X >> (leaf ? 1 : 0), Y) - .5) * rough * 2 + (leaf ? ((X + (Y >> 1) * 3) % 4 === 0 ? -.16 : 0) : 0); return tone(c, l > .55 ? .4 : l > .25 ? .2 : l > -.1 ? 0 : l > -.4 ? -.2 : -.38); });
  const top = (i0, j0, i1, j1, z, fn) => quad(iso(i0, j0, z), iso(i1, j0, z), iso(i0, j1, z), fn);
  const left = (i0, i1, j, z0, z1, fn) => quad(iso(i0, j, z1), iso(i1, j, z1), iso(i0, j, z0), fn); // 左下を向く面（手前）
  const right = (i, j0, j1, z0, z1, fn) => quad(iso(i, j1, z1), iso(i, j0, z1), iso(i, j1, z0), fn); // 右下を向く面（陰）
  const box = (i0, j0, i1, j1, z0, z1, c, m = wood) => { left(i0, i1, j1, z0, z1, m(tone(c, -.12), Math.max(1, Math.round((z1 - z0) / 5)))); right(i1, j0, j1, z0, z1, m(tone(c, -.32), Math.max(1, Math.round((z1 - z0) / 5)))); top(i0, j0, i1, j1, z1, m(tone(c, .1), Math.max(2, Math.round((j1 - j0) * 3)))); line(iso(i0, j1, z1), iso(i1, j1, z1), tone(c, .4)); line(iso(i1, j1, z1), iso(i1, j0, z1), tone(c, .2)); };
  return { px, dot, quad, poly, line, disc, ball, top, left, right, box, x };
}
// 材質。どれも (u,v,x,y) → 色
export const wood = (c, n) => (u, v, x, y) => { const p = v * n, f = p - Math.floor(p), r = Math.floor(p); return tone(c, (f * 5 < 1 ? -.3 : 0) + (hash(Math.floor(u * 9) + r * 31, r) - .5) * .22 + (hash(x >> 2, y) > .8 ? -.12 : 0)); };
export const upright = (c, n) => (u, v, x, y) => { const p = u * n, f = p - Math.floor(p), r = Math.floor(p); return tone(c, (f * 5 < 1 ? -.32 : f > .75 ? -.08 : .08) + (hash(r, 7) - .5) * .2 + (hash(x, y >> 2) > .85 ? -.12 : 0)); };
export const plaster = c => (u, v, x, y) => tone(c, (v < .16 ? -.22 : v > .88 ? -.12 : 0) + (hash(x, y) > .93 ? -.08 : 0) + (cloud(x, y, 6) > .72 ? -.05 : 0));
export const clay = c => (u, v, x, y) => { const h = hash(x, y), n = cloud(x, y, 9); return tone(c, (n > .62 ? .1 : n < .32 ? -.08 : 0) + (h > .95 ? -.2 : h > .9 ? .16 : h < .05 ? -.1 : 0)); };
// 瓦: 段ごとに半分ずらした うろこ形
export const tiles = (c, cols, rows) => (u, v, x, y) => { const R = v * rows, r = Math.floor(R), fv = R - r, C = u * cols + (r % 2) * .5, k = Math.floor(C), fu = C - k, e = Math.abs(fu - .5) * 2; if (fv > .98 - e * e * .34) return tone(c, -.42); return tone(c, (fv < .2 ? -.18 : fu < .34 ? .24 : fu > .74 ? -.14 : .05) + (hash(k, r) - .5) * .2); };
export const straw = c => (u, v, x, y) => tone(c, (hash(x, y >> 2) - .5) * .5 + ((v * 5) % 1 < .16 ? -.3 : 0) - .04);
// できた絵のまわりに、となりの色を濃くした縁をつける
export function edge(c, x, k = -.62) { const { width: w, height: h } = c, im = x.getImageData(0, 0, w, h), d = im.data, A = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : d[(j * w + i) * 4 + 3], put = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (A(i, j)) continue; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (A(i + a, j + b) === 255) { const q = ((j + b) * w + i + a) * 4; put.push([i, j, d[q], d[q + 1], d[q + 2]]); break; } } for (const [i, j, r, g, b] of put) { x.fillStyle = tone('#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0'), k); x.fillRect(i, j, 1, 1); } }
