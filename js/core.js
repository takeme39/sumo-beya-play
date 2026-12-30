// 相撲部屋の仕組み。画面を知らない。step() で1こま進め、起きた事を返す。
// 話やカードは g.queue に積む。queue が空でない間・場所の間は時間が止まる。
import { makeRng } from './rng.js';
import { BIG, TRIP, AB, AK, TPM, DAY0, NIGHT, TUNE, RANKS, sizeOf, rankName, divOf, divStart, STANCE, BEATS, HIT, CLUE, CAMP, DESHI, TRAIT, STARTER, EATER, SKILL, JUNKAI, JOB, SHITAKU, HOUSES, ageOf, FAC, COMBO, DRILL, STUDY, NAMES, RIVAL, TOWN, STAGE, stageOf, RIV, GUEST, WORLD, WRIV, WTEAM, TOUR, FAN, PACE, STARUP, WAS, STEPS, LETTER, SPACE, AREA, areaOf, URIV, KID, num, NEXTGEN } from './data.js';

export const stageNow = g => stageOf(g.top ?? 0);
// いまの会場。商店街の大会だけは いつもの空き地
export const venueOf = g => g.basho?.kind === 'town' && g.basho.yr < 2 ? 'shoten' : stageNow(g) >= 3 ? cityOf(g) : VENUE[stageNow(g)];
// 世界場所の町は、2か月ごとに めぐる。6月の世界大会は 相手の町、決勝は 摩天楼
export const cityOf = g => g.basho?.ti != null ? ['sand', 'ice', 'city', 'city', 'moon', 'mars', 'hole', 'hole'][g.basho.ti] : areaNow(g) >= 0 ? AREA[areaNow(g)].k : TOUR[((g.basho?.m ?? monthOf(g) + monthOf(g) % 2) / 2 | 0) % TOUR.length];
// いちばん上の弟子が いる 宇宙の場所。まだ 行っていなければ -1
export const areaNow = g => Math.max(-1, ...(g.basho?.kind === 'basho' ? g.basho.rows : g.riki).map(r => areaOf(r.pos)));
const VENUE = ['jinja', 'gym', 'koku', 'city', 'moon']; export const venueAt = s => VENUE[s];
export const LAND = [[12, 12], [12, 17], [17, 17]];
export const monthOf = g => Math.floor(g.t / TPM), tickOf = g => g.t % TPM, calMonth = g => monthOf(g) % 12 + 1, yearOf = g => Math.floor(monthOf(g) / 12) + 1;
export const isBasho = m => m % 2 === 0 && m > 0; // 1月始まりの 3,5,7,9,11,1月…
export const land = g => LAND[g.land];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const total = r => AK.reduce((n, k) => n + r.ab[k], 0);

// この部屋に来る その人。同じ記録なら いつ見ても同じ、別の記録なら 能力も 持ち味も ちがう。role: start=最初の弟子、third=1年目の3人目
export function person(g, key, role) {
  const d = DESHI[key], nth = role ? 0 : g.again?.[key] ?? 0; let s = ((g.sd ?? 0) + nth * 7919) >>> 0; for (const c of key) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0; const R = makeRng(s); R.next();
  const tr = R.weighted(Object.keys(TRAIT).map(k => [k, TRAIT[k].w])), T = TRAIT[tr], sum = o => AK.reduce((n, k) => n + o[k], 0), low = STARTER.indexOf(key) < 4 && STARTER.includes(key) || key === 'third';
  const want = role === 'start' ? 37 : role === 'third' ? 96 : low ? 178 : sum(d.ab), up = want / sum(d.ab) * (T.ab ?? 1), gs = role ? (role === 'third' ? 4.3 : 3.95) / sum(d.gift) : low ? 4.2 / sum(d.gift) : .96, top = AK.reduce((a, b) => d.gift[b] > d.gift[a] ? b : a);
  const ab = {}, gift = {}; for (const k of AK) { ab[k] = Math.max(3, Math.round(d.ab[k] * up * (.88 + R.next() * .24))); gift[k] = Math.round(d.gift[k] * gs * (T.gift ?? 1) * (k === top ? T.best ?? 1 : 1) * (.9 + R.next() * .2) * 100) / 100; }
  const kg = Math.round((role === 'start' ? 74 + (d.kg - 74) * .3 : role === 'third' ? 118 : low && key !== 'third' ? d.kg + 22 : d.kg) * (.95 + R.next() * .1));
  return { ...d, ab, gift, kg, tr, eat: Math.min(1.55, Math.round((role === 'start' ? 1 + (d.eat - 1) * .6 : d.eat) * (T.eat ?? 1) * 100) / 100), age: d.by || (key === 'vet' && !nth) ? d.age : Math.max(18, (nth ? 19 : d.age) + R.int(-1, 1)), ...(nth ? kin(g, key, nth) : {}) };
}
const trOf = r => TRAIT[r.tr] ?? {};
export function newRiki(g, key, role) {
  const d = person(g, key, role);
  return { id: ++g.uid, key, name: d.name, age: d.age, maw: d.maw, look: d.look, mon: {}, sk: null, ab: { ...d.ab }, frac: { p: 0, w: 0, a: 0, k: 0, kg: 0 }, gift: { ...d.gift }, tr: d.tr, kg: d.kg, eat: d.eat, like: d.like, st: d.like, ki: 12, tired: 0, pos: 0, w: 0, l: 0, win: 0, best: 0, hist: [], x: 6.5, y: 5.6, path: [], act: 'idle', until: 0, fac: 0, born: { ab: { ...d.ab }, kg: d.kg, month: monthOf(g) } };
}
export function newGame(seed) {
  const g = { v: 2, sd: seed >>> 0, hot: 'shiko100', dn: {}, rs: seed >>> 0, uid: 0, t: 0, heya: '', money: 48000, star: 0, land: 0, fame: 0, fans: false, riki: [], fac: [], open: { fac: ['shiko', 'matsu'], drill: Object.keys(DRILL).filter(k => DRILL[k].open), study: [] }, mod: {}, guests: [], queue: [], basho: null, log: [], done: {}, champ: 0, earn: 0, old: [], teach: { p: 0, w: 0, a: 0, k: 0 } };
  put(g, 'house', 0, 0); put(g, 'dohyo', 6, 6);
  const [one, ...rest] = withRng(g, R => R.shuffle(STARTER)), cand = ['o', 'y', 'h'].map(l => rest.find(k => DESHI[k].like === l)); // 候補は 得意な形が ちがう3人
  g.riki.push(newRiki(g, one, 'start'));
  g.queue.push({ t: 'title' });
  talk(g, 'okami', '親方、ここが わたしたちの部屋です。', '母屋と土俵のほかは、ぜんぶ空き地ですけど…。');
  talk(g, 'oyakata', '日本一の部屋にするぞ。まずは弟子集めだ！');
  g.queue.push({ t: 'pick', keys: cand });
  return fixup(g); // 項目の入れ忘れを防ぐ。開き直した時と同じ中身にする
}
// 前の版の記録に、足りない項目をおぎなう
export function fixup(g) { g.house ??= 1; if (g.met && !g.done.young) for (const r of g.riki) { const y = g.met[r.key], n = y == null ? 0 : Math.floor(r.born.month / 12) + 1 - y - 1; if (n > 0) r.age -= n; } g.done.young = 1; /* 7.2版までは、待つあいだに 年を取りすぎていた */ makeup(g); wasted(g); g.sd ??= (g.rs ^ 0x5bd1e995) >>> 0; g.found ??= {}; g.top ??= Math.max(0, ...g.riki.map(r => divOf(r.best ?? r.pos))); if (!g.lv) { g.lv = {}; for (const f of g.fac) g.lv[f.type] = Math.max(g.lv[f.type] ?? 1, f.lv ?? 1); for (const f of g.fac) f.lv = g.lv[f.type]; } /* 別々に上げていた記録は、高いほうにそろえる */ g.old ??= []; g.teach ??= { p: 0, w: 0, a: 0, k: 0 }; g.queue = g.queue.filter(q => q.t !== 'shadow'); for (const q of g.queue) if (q.t === 'scout') q.keys = q.keys.filter(k => !known(g, k)); g.queue = g.queue.filter(q => q.t !== 'scout' || q.keys.length); g.wait ??= g.open.scout ? [...(g.last ?? ['n1', 'n2', 'vet']), ...Object.keys(DESHI).filter(k => DESHI[k].by && g.done['gift' + k])].filter((k, i, a) => a.indexOf(k) === i && !known(g, k)) : []; for (const o of g.old) o.lv ??= 1; g.big ??= {}; g.done.teamWin ??= g.done.team ? 1 : 0; for (const r of g.riki) { r.sk ??= null; r.mon ??= {}; } return g; }
// 8版までは 上の段の★が 少なすぎた。前の記録には 1回だけ 足りなかった分と、高く買った研究の 差額を とどける
function makeup(g) { if (g.done.star81) return; g.done.star81 = 1; const top = g.top ?? Math.max(0, ...g.riki.map(r => divOf(r.best ?? r.pos))), n = (top >= 10 ? 1500 : top >= 9 ? 1000 : top >= 6 ? 500 : top >= 4 ? 150 : 0) + g.open.study.reduce((s, k) => s + (WAS[k] ? WAS[k] - STUDY[k].star : 0), 0); if (!n) return; g.star += n; talk(g, 'okami', 'これまでの 場所の ごほうびが、まとめて とどきましたよ！', `★ +${n.toLocaleString()}。研究に 使ってくださいね。`, 'これからは、上の段で 勝つほど ★が たくさん もらえるそうです。'); }
// 8.1版までは、上の研究のあとに 下の研究も 取れてしまった。その★を 1回だけ もどす
function wasted(g) { if (g.done.step82) return; g.done.step82 = 1; const l = g.open.study, n = STEPS.flatMap(s => s.filter((k, i) => l.includes(k) && s.slice(i + 1).some(x => l.includes(x) && l.indexOf(x) < l.indexOf(k)))).reduce((a, k) => a + STUDY[k].star, 0); if (!n) return; g.star += n; talk(g, 'okami', '取らなくて よかった 研究の ★が、もどってきましたよ。', `★ +${n.toLocaleString()}です。`); }
// 卒業した弟子たちの手助け
export const helpOf = (g, k) => (g.old ?? []).reduce((n, o) => n + (o.job === k ? o.v * (1 + ((o.lv ?? 1) - 1) * .5) : 0), 0);
export const kiMax = g => 24 + ((g.house ?? 1) - 1) * 10 + (g.big?.onsen ? 10 : 0), menMax = g => 3 + (g.house ?? 1);
const rngOf = g => { const r = makeRng(0); const s = makeRng(g.rs); return { ...s, done() { g.rs = s.state(); } }; };
const withRng = (g, f) => { const r = rngOf(g), v = f(r); r.done(); return v; };
const talk = (g, who, ...lines) => g.queue.push({ t: 'talk', who, lines });

// ── 敷地
export function put(g, type, x, y) { const f = { id: ++g.uid, type, x, y, n: 0, lv: g.lv?.[type] ?? 1, got: {}, last: null }; g.fac.push(f); g.grid = null; return f; }
export function canPut(g, type, x, y, skip = 0) {
  const { w, d } = FAC[type], [W, D] = land(g);
  if (x < 0 || y < 0 || x + w > W || y + d > D) return false;
  return !g.fac.some(f => f.id !== skip && x < f.x + FAC[f.type].w && f.x < x + w && y < f.y + FAC[f.type].d && f.y < y + d);
}
export function freeSpot(g, type) { // 空いている所を、土俵の近くから探す
  const [W, D] = land(g); let best = null, bd = 1e9;
  for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (canPut(g, type, x, y)) { const c = Math.abs(x - 7) + Math.abs(y - 7); if (c < bd) { bd = c; best = [x, y]; } }
  return best;
}
export function build(g, type, x, y) {
  const F = FAC[type]; if (!g.open.fac.includes(type) || g.money < F.cost || !canPut(g, type, x, y)) return false;
  g.money -= F.cost; const f = put(g, type, x, y); g.built = (g.built ?? 0) + 1;
  // 建てた所にいた人は外へ出す
  for (const r of g.riki) if (r.x >= x && r.x < x + F.w && r.y >= y && r.y < y + F.d) { [r.x, r.y] = door(g, f); r.path = []; r.act = 'idle'; r.until = g.t; }
  findCombo(g); return f;
}
export function move(g, id, x, y) { const f = g.fac.find(q => q.id === id); if (!f || !canPut(g, f.type, x, y, id)) return false; f.x = x; f.y = y; g.grid = null; for (const r of g.riki) if (r.fac === id) { r.act = 'idle'; r.until = g.t; r.path = []; } findCombo(g); return true; }
// ── 組み合わせ
const near = (p, q) => { const a = FAC[p.type], b = FAC[q.type]; return p.x <= q.x + b.w && q.x <= p.x + a.w && p.y <= q.y + b.d && q.y <= p.y + a.d; };
const pair = (c, p, q) => (c.a === p.type && c.b === q.type) || (c.b === p.type && c.a === q.type);
export const combos = (g, skip = 0) => COMBO.filter(c => g.fac.some(p => p.id !== skip && p.type === c.a && g.fac.some(q => q.id !== skip && q.type === c.b && near(p, q))));
export const combosOf = (g, f) => COMBO.filter(c => (c.a === f.type || c.b === f.type) && g.fac.some(q => q !== f && pair(c, f, q) && near(f, q)));
// ここに置いたら新しく成り立つ組。もう成り立っている組は数えない
export const comboAt = (g, type, x, y, id = 0) => { const l = COMBO.filter(c => c.a === type || c.b === type); if (!l.length) return l; const on = combos(g, id), me = { type, x, y }; return l.filter(c => !on.includes(c) && g.fac.some(q => q.id !== id && pair(c, me, q) && near(me, q))); };
export function comboSpots(g, type, id = 0) { const [W, D] = land(g), out = []; if (!COMBO.some(c => c.a === type || c.b === type)) return out; for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (canPut(g, type, x, y, id) && comboAt(g, type, x, y, id).length) out.push([x, y]); return out; }
function findCombo(g) { g.found ??= {}; for (const c of combos(g)) if (!g.found[c.k]) { g.found[c.k] = 1; g.queue.push({ t: 'combo', key: c.k }); } }
const boost = (g, f, k) => combosOf(g, f).reduce((n, c) => n * (c.up[k] ?? 1), 1);
export const sellable = f => f.type !== 'house' && f.type !== 'dohyo';
export function remove(g, id) { const i = g.fac.findIndex(q => q.id === id); if (i < 0 || !sellable(g.fac[i])) return false; const f = g.fac[i]; g.money += Math.round(FAC[f.type].cost / 2); g.fac.splice(i, 1); g.grid = null; for (const r of g.riki) if (r.fac === id) { r.act = 'idle'; r.until = g.t; r.path = []; } return true; }
export const fameOf = g => g.fame + helpOf(g, 'k') * 8 + (g.mod.noren ? 30 : 0) + g.fac.reduce((n, f) => n + (FAC[f.type].fame ?? 0), 0);
// ファンの人数。人気が高いほど、ふえ方も 大きくなる
export const fansOf = g => { const f = fameOf(g); const k = [1, ...TUNE.yell][g.uf ?? 0]; return Math.round((f * 2 + f ** 2.5 * .0012) * k); };
// 客席で うちの旗を ふる人の割合
export const cheerOf = g => clamp((Math.log10(Math.max(1, fansOf(g))) - 2) / 4.2, 0, .95);

// 目安より おくれている部屋は、よく伸びる（9年目から。いちばん大きくて 2.2倍）
export const lag = g => { const m = g.t / TPM; if (g.done.um != null) return clamp(((12.6 + .5 * Math.min(48, m - g.done.um)) ** 5 / total(best(g))) ** .9, 1, 2.4); /* 宇宙では、行ってからの 月数で くらべる */ if (m < PACE[0][0]) return 1; const i = PACE.findLastIndex(p => p[0] <= m), [a, u] = PACE[i], [b, v] = PACE[i + 1] ?? [a + 1, u], t = Math.min(1, (m - a) / (b - a)); return clamp((u * (v / u) ** t / (total(best(g)) / 4)) ** 1.3, 1, 2.2); };
// 宇宙では 体が軽い。強いほど、もっと 大きく伸びる（毎月 1割あまり）。p: .8=ひとりでの稽古、.3=特別稽古（元から 強いほど 濃いので）
export const zero = (g, r, p = .8) => g.done.um == null ? 1 : TUNE.zero * Math.max(1, total(r) / 320000) ** p;
// 同じ子からの手紙。まとめて なしとげた時は、いちばん新しい1通だけ
const LETCOND = { kachi: g => g.done.kachi, yusho: g => g.done.yusho, juryo: g => (g.top ?? 0) >= 4, makuyu: g => g.done.makuyu, tuna: g => g.done.tuna, wm: g => g.done.wm != null, wm10: g => g.done.w10, world: g => g.done.world };
function letter(g) { if (known(g, 'haru')) return; /* もう 弟子になった */ const l = Object.keys(LETTER).filter(k => !g.done['lt' + k] && LETCOND[k]?.(g)); if (!l.length) return; for (const k of l) g.done['lt' + k] = 1; g.queue.push({ t: 'letter', k: l.at(-1), id: [...g.riki].sort((a, b) => b.pos - a.pos)[0].id }); }

function solid(g) { // 歩けないます
  if (g.grid) return g.grid; const [W, D] = land(g), a = Array.from({ length: D + 2 }, () => new Array(W).fill(0));
  for (const f of g.fac) if (!FAC[f.type].flat && !FAC[f.type].thru) for (let j = 0; j < FAC[f.type].d; j++) for (let i = 0; i < FAC[f.type].w; i++) a[f.y + j][f.x + i] = 1;
  Object.defineProperty(g, 'grid', { value: a, writable: true, enumerable: false, configurable: true }); return a;
}
// 施設のまわりで立てる ます
function door(g, f) {
  const { w, d } = FAC[f.type], [W, D] = land(g), s = solid(g), list = [];
  for (let i = -1; i <= w; i++) list.push([f.x + i, f.y + d], [f.x + i, f.y - 1]); for (let j = 0; j < d; j++) list.push([f.x + w, f.y + j], [f.x - 1, f.y + j]);
  // 手前（下）を先に
  list.sort((a, b) => (b[0] + b[1]) - (a[0] + a[1]) || Math.abs(a[0] - f.x - w / 2) - Math.abs(b[0] - f.x - w / 2));
  const front = list.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < D + 1 && !s[y]?.[x]);
  const c = front.find(([x, y]) => y === f.y + d && x === f.x + (w >> 1)) ?? front[0] ?? [f.x, f.y + d];
  return [c[0] + .5, c[1] + .5];
}
const NB = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
// goals=[[ます,ます]…] のうち、いちばん早く着く所までの道。角は切らない
function search(g, x0, y0, goals) {
  const s = solid(g), W = land(g)[0], D = s.length, k = (x, y) => y * W + x, a = clamp(Math.floor(x0), 0, W - 1), b = clamp(Math.floor(y0), 0, D - 1), end = new Set(goals.map(([x, y]) => k(x, y))), cost = new Map([[k(a, b), 0]]), from = new Map(), open = [[0, a, b]], shut = new Set();
  while (open.length) { let n = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[n][0]) n = i; const [c, x, y] = open.splice(n, 1)[0], q = k(x, y); if (shut.has(q)) continue; shut.add(q); if (end.has(q)) { const p = []; for (let u = q; u !== k(a, b); u = from.get(u)) p.unshift([u % W + .5, Math.floor(u / W) + .5]); return { to: [x + .5, y + .5], p }; }
    for (const [i, j, w] of NB) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= D || s[Y][X] || (i && j && (s[y][X] || s[Y][x]))) continue; const v = c + w, u = k(X, Y); if (v < (cost.get(u) ?? 1e9)) { cost.set(u, v); from.set(u, q); open.push([v, X, Y]); } } }
  return null;
}
export function route(g, x0, y0, x1, y1) { // 見つからなければまっすぐ
  const W = land(g)[0], D = solid(g).length, r = search(g, x0, y0, [[clamp(Math.floor(x1), 0, W - 1), clamp(Math.floor(y1), 0, D - 1)]]); if (!r) return [[x1, y1]]; r.p.pop(); r.p.push([x1, y1]); return r.p;
}
function toFac(g, o, f) { // 建物の手前か右の、近い所へ
  const { w, d } = FAC[f.type], [W, D] = land(g), s = solid(g), l = []; for (let i = 0; i < w; i++) l.push([f.x + i, f.y + d]); for (let j = 0; j < d; j++) l.push([f.x + w, f.y + j]);
  const r = search(g, o.x, o.y, l.filter(([x, y]) => x < W && y < D + 1 && !s[y]?.[x])); if (r) return r.p.length ? r.p : [r.to]; const t = door(g, f); return route(g, o.x, o.y, ...t);
}

// ── 1こま
const SPEED = 1.35; // 1こまで進むます
function walk(o) { let left = SPEED * (o.fast ?? 1); while (left > 0 && o.path.length) { const [x, y] = o.path[0], dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d <= left) { o.x = x; o.y = y; left -= d; o.path.shift(); } else { o.x += dx / d * left; o.y += dy / d * left; left = 0; } } return !o.path.length; }

const BASHO_T = 30; // 場所のある月は、昼前に始まる
export function step(g) {
  const ev = []; if (g.queue.length || g.basho || g.over) return ev;
  g.t++; const m = monthOf(g), tk = tickOf(g);
  withRng(g, R => {
    if (tk === 0) newMonth(g, m, ev, R);
    if (tk === 4) story(g, m, R);
    // 朝、まだ帰り道の人は もう起きたことにする
    if (tk === DAY0) for (const r of g.riki) if (r.next === 'sleep' && r.path.length) { r.path = []; r.act = 'sleep'; }
    for (const r of g.riki) live(g, r, tk, ev, R);
    guests(g, tk, ev, R);
    if (tk === BASHO_T && isBasho(m)) startBasho(g, m, R);
    if (tk === BASHO_T && m % 12 === 5) (m >= 48 ? startTeam : startTown)(g, R); else if (tk === BASHO_T && cupMonth(g, m)) startWorld(g, R);
  });
  return ev;
}
function newMonth(g, m, ev, R) {
  const food = g.riki.reduce((n, r) => n + TUNE.food * r.eat * Math.max(1, r.kg / 105), 0) * Math.max(.4, 1 - helpOf(g, 'a') * .06), keep = g.fac.reduce((n, f) => n + (FAC[f.type].keep ?? 0), 0), out = Math.round((food + keep) / 100) * 100; g.money -= out;
  if (m && m % 12 === 0) for (const r of g.riki) r.age++;
  // 先月、放っておいて伸びた分をまとめる
  const rep = g.riki.map(r => ({ id: r.id, got: r.mon })), shop = g.fac.reduce((n, f) => n + (f.got.yen ?? 0), 0); for (const r of g.riki) r.mon = {}; for (const f of g.fac) { f.last = f.got; f.got = {}; }
  const l = g.open.drill.filter(k => k !== g.hot); g.hot = R.pick(l);
  const fan = fansOf(g), mon = { k: 'month', m, out, rep, shop, inn: 0, fan, fanUp: fan - (g.fan0 ?? fan) }, cash = g.money; g.fan0 = fan; ev.push(mon); ev.push({ k: 'note', s: `食費と手入れ −${out.toLocaleString()}円` });
  for (const r of g.riki) r.ki = Math.min(kiMax(g), r.ki + TUNE.kiMonth + (trOf(r).ki ?? 0) + ((g.house ?? 1) - 1) * 3 + Math.floor(r.ab.k / 20));
  { const v = Math.round(helpOf(g, 'p') * 1200), s = Math.round(helpOf(g, 'w')); if (v) { g.money += v; ev.push({ k: 'note', s: `引っこし屋から +${v.toLocaleString()}円` }); } if (s) { g.star += s; ev.push({ k: 'note', s: `相撲教室から ★+${s}` }); } }
  g.money += TUNE.aid; ev.push({ k: 'note', s: `協会から +${TUNE.aid.toLocaleString()}円` });
  if (g.done.koen) { const v = Math.round((TUNE.koen[0] + g.fame * TUNE.koen[1]) / 100) * 100; g.money += v; ev.push({ k: 'note', s: `後援会から +${v.toLocaleString()}円` }); }
  if (g.big?.jinja) { const v = Math.round((8000 + fameOf(g) * 10) / 100) * 100; g.money += v; ev.push({ k: 'note', s: `神社の おさいせん +${v.toLocaleString()}円` }); }
  mon.inn = g.money - cash; { const o = autoDrill(g, R, Math.max(20000, (shop + mon.inn) * .5)); mon.auto = o.n; mon.autoYen = o.yen; if (o.n) ev.push({ k: 'note', s: `おまかせ稽古 ${o.n}回 −${o.yen.toLocaleString()}円` }); }
  if (g.money < 0 && !g.done['help' + m]) { g.done['help' + m] = 1; const v = Math.ceil(-g.money / 1000) * 1000 + 8000; g.money += v; talk(g, 'okami', 'お金が なくなってしまいました…。', `へそくりを ${v.toLocaleString()}円 出しますね。大事に使ってください。`); }
}
const once = (g, k) => g.done[k] ? false : (g.done[k] = 1);
function openFac(g, ...ks) { for (const k of ks) if (!g.open.fac.includes(k)) { g.open.fac.push(k); g.queue.push({ t: 'new', kind: 'fac', key: k }); } }

// 飛行機を買った次の月から、横綱は 世界番付の いちばん下に のる
function goWorld(g, m) { if (!g.big?.plane || m < g.big.plane) return; for (const r of g.riki) if (r.pos === WORLD - 1) { r.pos = WORLD; r.best = Math.max(r.best, WORLD); if (g.done.wm != null) talk(g, 'okami', `${r.name}の 名前が、世界番付に のりましたよ！`); } if (g.done.wm == null && g.riki.some(r => r.pos >= WORLD)) { g.done.wm = m; g.top = 10; } }
// ロケットを買った次の月から。はじめは いちばん上の1人、あとは 世界1位に なった弟子が 宇宙へ
function goSpace(g, m) { if (!g.big?.rocket || m < g.big.rocket) return; const first = g.done.um == null, top = [...g.riki].filter(r => r.pos >= WORLD && r.pos < SPACE).sort((a, b) => b.pos - a.pos || total(b) - total(a))[0]; for (const r of g.riki) if (r.pos === SPACE - 1 || (first && r === top)) { r.pos = SPACE; r.best = Math.max(r.best, SPACE); if (!first) talk(g, 'okami', `${r.name}も、宇宙番付に のりましたよ！`); } if (first && g.riki.some(r => r.pos >= SPACE)) { g.done.um = m; g.top = 11; g.uf = 1; } }
function story(g, m, R) {
  goWorld(g, m); goSpace(g, m); if (!g.done.oku && g.riki.some(r => total(r) >= 1e8)) { g.done.oku = 1; g.queue.push({ t: 'oku', id: g.riki.find(r => total(r) >= 1e8).id }); } const fan = m > 0 ? FAN.filter(([n]) => fansOf(g) >= n && !g.done['fan' + n]) : []; if (fan.length) { for (const [n] of fan) g.done['fan' + n] = 1; const [n, s] = fan.at(-1); g.star += s; g.queue.push({ t: 'fans', n, star: s }); } if (m > 3) letter(g);
    if (stageNow(g) && !g.done['st' + stageNow(g)]) newStage(g); /* 前の版の記録 */ findCombo(g); if (m > 0 && m % 12 === 0 && once(g, 'y' + m)) g.queue.push(m === 240 ? { t: 'ending' } : { t: 'year', y: m / 12 }); if (m > 240 && once(g, 'y240')) g.queue.push({ t: 'ending' }); if (m >= 12) year2(g, m, R);
  if (m === 0 && once(g, 's0')) talk(g, 'okami', '弟子たちは、放っておいても 自分で稽古します。', '「特別稽古」を使うと、その場で ぐんとのびますよ。', '毎月、「今月の稽古」だけは 効きめが1.5倍です。');
  if (m === 1 && once(g, 's1')) { const has = g.fac.some(f => f.type === 'shiko'); talk(g, 'maker', has ? '大工の源です。四股の広場、いい出来だろう。' : '大工の源です。空き地がもったいないねえ。', has ? '来月は 初めての場所だってな。がんばれよ！' : '「建てる」から、四股の広場を 作ってみなよ。足腰がのびるぜ。'); }
  if (m >= 1 && once(g, 'comb')) talk(g, 'maker', 'いいこと 教えよう。となりに置くと 息が合う 施設があるんだ。', '建てる時や 動かす時に、光った所が ねらい目だぜ。');
  if (m === 2 && once(g, 's2')) talk(g, 'okami', 'いよいよ今月は、初めての場所です！ 11日に、神社の土俵で 始まります。', '相手は みんな先輩。まずは 1勝が目標ですね。');
  if (m === 3 && once(g, 's3')) { talk(g, 'okami', '先輩たちと くらべて、体が細すぎるんです。', 'ちゃんこ場を建てて、たくさん食べさせましょう！'); openFac(g, 'chanko'); }
  if (m === 5 && once(g, 's5')) { talk(g, 'kaicho', '商店街の会長です。商店街の 相撲大会に 出てくれんかね。', '賞金も出るよ。今月の昼に始めるからね。'); }
  if (m === 6 && once(g, 's6')) { talk(g, 'okami', g.done.kachi ? 'みんな、前の場所より 強くなりました。' : '前の場所より、ずっと強くなりました。', g.done.kachi ? 'この調子で、もういちど 勝ち越しましょう！' : '先輩たちとの差も、ちぢまっていますよ。'); }
  if (m > 24 && m % 12 === 7 && once(g, 'camp' + m)) { talk(g, 'okami', '今年も 夏の合宿の季節ですね。'); g.queue.push({ t: 'camp', keys: Object.keys(CAMP) }); }
  if (m === 7 && once(g, 's7')) { talk(g, 'okami', '暑いですねえ。今月は 場所がありません。', 'どこかで 夏の合宿をしましょうか。'); g.queue.push({ t: 'camp', keys: Object.keys(CAMP) }); }
  if (m === 8 && once(g, 's8')) { talk(g, 'rival', `${RIVAL.heya}の者だ。うちの「${RIVAL.name}」が 相手をしてやろう。`, 'ちいさな部屋には、まだ早いかな。わっはっは。'); }
  if (m === 9 && once(g, 's9')) { talk(g, 'maker', '親方、となりの土地が 売りに出たよ。', `${LANDCOST.toLocaleString()}円で、敷地がぐんと広がるぜ。`); g.open.land = true; openFac(g, 'furo'); }
  if (m === 10 && once(g, 's10')) talk(g, 'okami', '今年最後の場所です。', g.done.kachi ? `勝ち越して、${RIVAL.name}にも 勝ちましょう！` : '勝ち越して、笑って 年をこしましょう！');
  if (m === 11 && once(g, 's11')) { talk(g, 'okami', '今日は、年の終わりの もちつきです。', '見物のみなさんも、来てくれましたよ。'); for (const r of g.riki) { r.kg += 1; r.tired = 0; } }
}
// ── 2年目。must は、途中の記録から始めても1か月に1つずつ追いつく
const best = g => [...g.riki].sort((a, b) => total(b) - total(a))[0];
const MUST = [
  [12, 'banzuke', g => { g.queue.push({ t: 'banzuke' }); talk(g, 'okami', '年が明けて、みんな 1つ年を とりました。', '勝ち越して 番付の段が上がると、新しい研究が 開きますよ。'); if (!stageNow(g)) talk(g, 'kaicho', `この町には 土俵の ぬしが いる。神社の「${STAGE[0].boss.name}」だ。`, '序二段に上がると、場所の最後の日に 出てくるぞ。もう10年 負けなしだ。'); }],
  [14, 'skill', g => { talk(g, 'oyakata', '稽古場から すごい音がしたぞ！'); learn(g, best(g)); }],
  [15, 'scout', (g, R) => { g.open.scout = 1; talk(g, 'oyakata', '弟子を さがしに、旅に出るか。', 'うわさの若者が 3人いるらしい。これからは 毎年4月に、新しい若者が やってくるぞ。'); g.queue.push({ t: 'scout', keys: [...R.shuffle(['n1', 'n2', 'n4', 'n5', 'n8', 'n9'].filter(k => !known(g, k))).slice(0, 2), 'vet'], free: 1 }); }],
  [16, 'house', g => { g.open.house = 1; talk(g, 'maker', '親方、母屋が せまくなってきたねえ。', `${HOUSES[1].toLocaleString()}円で 2階建てにするぜ。気力が たくさんたまるし、弟子も 5人までいける。`); }],
  [19, 'peek', g => { talk(g, 'rival', '黒雲部屋へ ようこそ。', '出げいこか。いくらでも かかってこい。'); const out = []; for (const r of g.riki) { const o = {}; for (const k of AK) { o[k] = 3 + Math.round(r.gift[k] * 2); r.ab[k] += o[k]; } out.push({ id: r.id, o }); } g.queue.push({ t: 'camped', n: '黒雲部屋で 出げいこ', out, ok: 'いい汗かいた！' }); g.queue.push({ t: 'peek' }); }],
  [21, 'junkai', g => { g.open.land2 = 1; talk(g, 'okami', '地方の町から、来てほしいと お手紙が 3通も！'); g.queue.push({ t: 'junkai', keys: Object.keys(JUNKAI) }); talk(g, 'maker', `そうそう、${g.land ? '東の土地も' : '土地が まだ'} 空いてるぜ。${(g.land ? LAND2COST : LANDCOST).toLocaleString()}円だ。`); }],
  [23, 'kuma', g => { talk(g, 'okami', '今年の もちつきも、にぎやかですね。', '来年は どんな年に なるでしょう。'); for (const r of g.riki) r.tired = 0; }],
];
function learn(g, r) { if (!r || r.sk) return; r.sk = { lv: 1, n: 0 }; g.done.sk = monthOf(g); g.queue.push({ t: 'skill', id: r.id }); }
function year2(g, m, R) {
  const due = MUST.find(([q, k]) => m >= q && !g.done['2' + k]); if (due) { g.done['2' + due[1]] = 1; due[2](g, R); }
  if (m > 14 && g.done['2skill'] && g.done.sk !== m) { const r = g.riki.filter(r => !r.sk && total(r) >= 300).sort((a, b) => total(b) - total(a))[0]; if (r) learn(g, r); }
  if (m > 15 && m % 12 === 3 && g.done['2scout'] && once(g, 'sc' + m)) { const keys = scoutKeys(g, R); g.wait = g.wait.filter(k => DESHI[k].by); /* 去年の候補は 帰る。ごほうびの弟子は 待ちつづける */ if (keys.length) { g.queue.push({ t: 'scout', keys }); for (const k of keys) (g.met ??= {})[k] ??= yearOf(g); } }
  const only = (q, k, f) => { if (m === q && once(g, '2' + k)) f(); };
  only(13, 'mame', () => { g.done.kanban = 1; talk(g, 'okami', '今日は 豆まきです。看板も 新しくしましたよ。', '見物の人が、いつもより たくさん来ます！'); });
  only(17, 'town', () => talk(g, 'kaicho', '今年も 商店街の大会をやるよ。', '去年より 強い人が集まるぞ。いいところまで勝てば、商店街が みやげ屋を出そう。'));
  only(18, 'riv', () => talk(g, 'rival', g.done.beat ? '去年の借りを 返しに来たぞ。' : '一年ぶりだな。まだ 相撲をやっていたのか。', `${RIVAL.name}は、くらべものに ならんほど強くなった。`));
  only(20, 'riv2', () => talk(g, 'oyakata', `今月は ${RIVAL.name}と当たる。`, '出げいこで見た 弱い所を、思い出せ。'));
  if (m >= 24) later3(g, m);
  only(22, 'last', () => talk(g, 'okami', '今年最後の場所です。', '番付の上の段が、見えてきましたね。'));
}
// ── 3年目から先。新しいものは年に1つまで。あとは 同じ行事が毎年めぐる
function later3(g, m) {
  const y = m / 12 | 0, on = (q, k, ...l) => { if (m === q && once(g, k)) talk(g, ...l); };
  const late = LATE.find(([k, ok]) => !g.done['L' + k] && ok(g, m)); if (late) { g.done['L' + late[0]] = 1; late[2](g); } // なしとげた事への反応は、1か月に1つずつ
  if (m % 12 === 0 && once(g, 'bz' + m)) g.queue.push({ t: 'banzuke' });
  if (m >= 24 && once(g, '3po')) talk(g, 'oyakata', '今年こそ 優勝をねらうぞ。', '7番 ぜんぶ勝つと、最後に「優勝決定戦」だ。もう1番 勝てば 優勝だ！');
  if (m % 12 === 1 && once(g, 'mame' + m)) talk(g, 'okami', ...[['今年も 豆まきです。見物の人が たくさん来ますよ。'], ['豆まきの 豆が、去年の倍 いるそうです。', 'ファンが ふえましたねえ。'], ['今年の豆まきは、弟子たちが 主役ですよ。', '子どもたちが、名前を 呼んでくれます！']][y % 3]);
  if (m % 12 === 9 && once(g, 'jun' + m)) { talk(g, 'okami', '秋の巡業に、また 呼ばれましたよ。'); g.queue.push({ t: 'junkai', keys: Object.keys(JUNKAI) }); }
  if (m % 12 === 11 && once(g, 'mochi' + m)) { talk(g, 'okami', g.old.length ? '今日は もちつき。町の 卒業生から、もち米が 山ほど とどきましたよ。' : '今日は 年の終わりの もちつきです。'); for (const r of g.riki) r.tired = 0; }
  on(30, '3riv', 'rival', `うちの${RIVAL.name}は、春に 優勝したぞ。`, '全勝してから 出直してこい。');
  if (m >= 33 && (g.house ?? 1) === 2 && once(g, '3annex')) { g.open.annex = 1; talk(g, 'maker', '親方、りっぱな部屋に なったねえ。', `${HOUSES[2].toLocaleString()}円で 3階建てにすれば、弟子が 6人になるぜ。`); }
  on(38, '4a', 'okami', '長くいる子も、来たばかりの子も いますね。', 'だれを のばして、だれを 送り出すか…。親方の 考えどころですね。');
  if (m % 12 === 5 && y < 4 && once(g, 'guest' + m)) talk(g, 'kaicho', stageNow(g) ? `${STAGE[stageNow(g)].n}の 招待大会から 手紙が 来たぞ！` : '今年も 商店街の大会をやるよ。', stageNow(g) ? '商店街の みんなで、応援に 行くからな。' : '3回 勝てば 優勝だ。');
  on(42, '4b', 'fan', '毎場所 見に来ています！', '番付表で、この部屋の名前を さがすのが 楽しみなんです。');
  if (cupMonth(g, m) && once(g, 'team' + m)) { const t = WTEAM[wtOf(g)]; talk(g, 'kaicho', ...[['6月は「部屋べつ 世界大会」だ。5人ずつ出て、3勝した方の勝ち！', `1回戦の 相手は、${t.from}の「${t.heya}」だぞ。`], ['世界大会、つぎは 準決勝だ。', `${t.from}の「${t.heya}」。大将は あの 白夜王だ！`], ['いよいよ 世界一を きめる 決勝だ！', '相手は…なんと となり町の 黒雲部屋だ！'], ['世界一の部屋に、世界選抜が いどんで来たぞ。', '町の みんなで 応援に 行くからな！'], ['世界一の部屋に、宇宙から 招待状だ！', '「部屋べつ 宇宙大会」。1回戦は、月の「もちつき部屋」だぞ。'], ['宇宙大会、つぎは 準決勝だ。', '火星の「たこ足部屋」。大将の足は 8本。組まれたら ほどけんぞ！'], ['とうとう 宇宙一を きめる 決勝だ！', '相手は「銀河部屋」。大将は、あの 大黒星だ！'], ['宇宙一の部屋に、全宇宙の 選抜が いどんで来たぞ。', '勝っても 負けても、お祭りだ！']][wtOf(g)]); if (wtOf(g) === 2) talk(g, 'rival', 'わっはっは。まさか 世界の決勝で 会うとはな。', '大将は わしが つとめる。…この綱を しめるのは、30年ぶりだ。'); }
  if (m % 12 === 5 && y >= 4 && stageNow(g) < 3 && once(g, 'team' + m)) talk(g, 'kaicho', ...(y === 4 ? ['今年から、6月は「部屋対抗戦」に 出ることに なったよ。', '相手は 黒雲部屋。5人ずつ出て、3勝した方の勝ちだ。'] : ['今年も 部屋対抗戦だ。', '出る順番が ものを言うぞ。']));
  // クリアのごほうび。年数ではなく、何かをなしとげた次の月に 特別な若者が来る
  for (const k in DESHI) { const by = DESHI[k].by; if (!by || !cleared(g, by) || g.done['gift' + k] || g.riki.some(r => r.key === k) || g.old.some(o => o.key === k) || (g.riki.length >= menMax(g) && !g.riki.some(r => canLeave(g, r)))) continue; g.done['gift' + k] = 1; talk(g, 'okami', ...(GIFTSAY[by + (m % 12 >= 3 && m % 12 <= 9 ? 'N' : '')] ?? GIFTSAY[by])); if (k === 'haru') talk(g, 'haru', '6歳のときから 手紙を 書いていた、ハルです。', 'ずっと、この部屋の 土俵に 上がりたかった。…弟子に してください！'); if (k === 'dk') talk(g, 'rival', '…笑うなよ。', '宇宙一の 稽古を、わしも してみたくなった。', '…弟子に、してくれんか。'); g.queue.push({ t: 'scout', keys: [k], free: 1, gift: 1 }); break; }
  on(54, '5a', 'oyakata', ...((g.top ?? 0) < 4 ? ['幕下の上には、十両がある。', 'そこから先は、一人前の関取だ。'] : ['うちの部屋から 関取が出るとはなあ。', '…目に ごみが入っただけだ。']));
}
// クリアしたかどうか
const CLEAR = { juryo: g => (g.top ?? 0) >= 4, maku: g => (g.top ?? 0) >= 5, team3: g => (g.done.teamWin ?? 0) >= 3, jinja: g => !!g.big?.jinja && g.big.jinja <= monthOf(g) }, cleared = (g, by) => !!(CLEAR[by] ? CLEAR[by](g) : g.done[by]);
const GIFTSAY = {
  yusho: ['親方、門の前に すごい若者が…！', '「優勝を 見ました。ここで 強くなりたいんです！」と。'], team: ['親方、門の前に すごい若者が…！', '「黒雲部屋に 勝った部屋は、ここですか？」と。'],
  juryo: ['親方、港から 大きな人が 歩いてきます！', '「関取の いる部屋で、相撲を おぼえたい」と。'], maku: ['親方、さっきから 天井に だれか います…。', '「前頭の相撲、見せてもらった。弟子にしてくれ」と。'],
  makuyu: ['親方！ 門の前に、く、熊が すわっています！', '…まわしを しめて、おじぎをしていますよ？'], tuna: ['親方、川から だれか 上がってきました。', '「横綱の いる部屋なら、皿を あずけられる」と。'],
  um: ['親方、門の前に、見おぼえのある 若者が…。', '手に、ぼろぼろの 観戦チケットを にぎっています。'],
  u75: ['親方、火星から とどいた 岩が、動いています！', '…岩では ありません。まわしを しめた ロボットです！'],
  u25: ['親方、ちゃんこの なべが 1つ 足りません。', '…だれか いますよ？ 目が 3つ あります！'],
  uni: ['親方、門の前に…黒雲親方が 立っています。', 'まわしを しめて、荷物を 1つだけ 持って。'],
  world: ['親方、飛行機の 荷物室に だれか います！', '…チンパンジーです。まわしを しめて、四股を ふんでいます！'],
  jinja: ['親方、神社に お参りに来た人が、', '「いい部屋ですね。ぼくも 入っていいですか？」と。'],
  team3: ['親方、門の前の 雪だるまが…動いています。', '「対抗戦、毎年 ここから 見ていました」と。'],
  team3N: ['親方、門の前に 雪だるまが…。この暑いのに、とけません！', '「対抗戦、3回目の 勝ち、見ました。弟子にしてください」と。'],
};
// 番付が上がるたびの 町の反応と、新しくできること
const LATE = [
  ['auto', g => (g.top ?? 0) >= 4, g => { g.open.auto = 1; talk(g, 'oyakata', '関取が出た部屋には、手伝いの者が つく。', '「特別稽古」で「おまかせ」を決めておけば、毎月 ひとりでに 稽古をするぞ。'); }],
  ['bus', g => (g.top ?? 0) >= 2, g => talk(g, 'kaicho', '県の 会場は 遠いねえ。応援に 行きたいんだが…。', `商店街で「応援バス」を 買わないか。${BIG.bus.yen.toLocaleString()}円だ。「建てる」に のせておくよ。`)],
  ['jinja', (g, m) => (g.top ?? 0) >= 3 && m >= 42, g => talk(g, 'maker', '親方、部屋のうしろに 相撲の神社を 建てないか。', `${BIG.jinja.yen.toLocaleString()}円の 大仕事だ。「建てる」に のせておくぜ。`)],
  ['tv', g => (g.top ?? 0) >= 5, g => { g.fame += 20; talk(g, 'fan', 'テレビで 見ました！ 前頭ですよ、前頭！', '学校で みんなが、この部屋の 話をしています。'); }],
  ['san', g => (g.top ?? 0) >= 6, g => { g.fame += 20; talk(g, 'kaicho', '町から 三役が出るとは！', '商店街に 大きな幕を はったよ。子どもたちは みんな 相撲ごっこだ。'); }],
  ['onsen', (g, m) => (g.top ?? 0) >= 6 || ((g.top ?? 0) >= 5 && !!g.big?.jinja && m >= g.big.jinja + 5), g => talk(g, 'maker', '町の裏で、お湯が わいたんだ！', `${BIG.onsen.yen.toLocaleString()}円で 大温泉にできる。町じゅうが よろこぶぜ。`)],
  ['ozeki', g => (g.top ?? 0) >= 8, g => talk(g, 'oyakata', '大関か…。ここから先は、1度の優勝では 足りん。', '大関で 2場所つづけて 優勝する。そうすれば 横綱だ！')],
  ['tuna', g => !!g.done.tuna, g => talk(g, 'rival', '…とうとう 横綱を 出したか。', 'わしも 昔は 綱を しめていた。', 'いつか その横綱と、まわしを しめて 向き合いたいものだ。')],
  ['plane', g => !!g.done.tuna && !!g.done.Ltuna, g => { talk(g, 'okami', '親方、海の向こうから お手紙です！', '「横綱の いる部屋を、世界場所に おまねきします」ですって！'); talk(g, 'maker', `行くなら「飛行機」が いるねえ。${BIG.plane.yen.toLocaleString()}円だ。「建てる」に のせておくぜ。`); }],
  ['bokin', (g, m) => !!g.done.Lrocket && !g.big?.rocket && m >= (g.done.rkm ??= m) + 12, g => { talk(g, 'kaicho', '親方、ロケットの話を 町で したらな…', '商店街も、卒業生も、見物の人も、みんなで お金を 出してくれた！', `あと ${bigCost(g, 'rocket').yen.toLocaleString()}円で いい。★も いらん。さあ、宇宙へ 行ってこい！`); }],
  ['rocket', (g, m) => g.done.wm != null && (!!g.done.w1 || !!g.done.world || (!!g.done.w10 && m >= g.done.wm + 24) || m >= g.done.wm + 30), g => { talk(g, 'okami', '親方！ 空から 手紙が 落ちてきました。', '「月にも 土俵が あります。いちど 来ませんか」…差出人は「うさぎ」です。'); talk(g, 'maker', `ロケットだな！ 作ったことは ないが、${BIG.rocket.yen.toLocaleString()}円で やってみるぜ。`, '「建てる」に のせておくよ。'); }],
  ['kuro', (g, m) => g.done.um != null && m > g.done.um, g => talk(g, 'kuro', '…わたしは 大黒星。銀河の まん中に いる。', '光も、力士も、わたしの前では みんな 消える。', '小さな 青い星の 部屋よ。ここまで 来られるかな？')],
  ['zou', g => !!g.done.u50, g => talk(g, 'kaicho', '町の みんなで 話したんだがね。', `部屋の いちばん弟子の「黄金の像」を 建てようじゃないか。${BIG.zou.yen.toLocaleString()}円だ。`)],
  ['byaku', (g, m) => g.done.wm != null && m > g.done.wm, g => talk(g, 'byaku', 'わたしは 白夜王。氷の都の 横綱だ。', '世界番付の 1位は、10年 わたしの ものだ。', '100位の者よ。上がって来られるかな？')],
  ['tsugu', (g, m) => g.done.wm != null && m >= g.done.wm + 4, g => talk(g, 'oyakata', '横綱も、いつかは 引退する。', '横綱が 卒業すると 部屋の親方に なり、得意技を 弟子の1人に ゆずれるぞ。', 'ゆずられた弟子は、得意技が 2つに なる。だれに つがせるか、考えておけ。')],
  ['koku', (g, m) => g.done.wm != null && m >= g.done.wm + 8, g => talk(g, 'maker', '親方、世界に 出た部屋なら、自前の 国技館が ほしくないか。', `${BIG.koku.yen.toLocaleString()}円。わしの 一生で いちばんの 大仕事だ！`)],
];
// 大きな建物。1つずつしか建たない
export const bigOpen = g => Object.keys(BIG).filter(k => !g.big?.[k] && g.done['L' + k]);
// 大きな建物の 値段。ロケットは、1年 買えずにいると 町の募金で 半分になる
export const bigCost = (g, k) => k === 'rocket' && g.done.Lbokin ? { yen: BIG.rocket.yen / 2, star: 0 } : { yen: BIG[k]?.yen, star: BIG[k]?.star };
export function buyBig(g, k) { const b = BIG[k] && bigCost(g, k); if (!b || !bigOpen(g).includes(k) || g.money < b.yen || g.star < b.star) return false; g.money -= b.yen; g.star -= b.star; (g.big ??= {})[k] = monthOf(g) + 1; if (k === 'zou') { const t = [...g.riki].sort((a, c) => c.pos - a.pos || total(c) - total(a))[0]; if (t) g.zou = { look: t.look, kg: t.kg, name: t.name }; } g.fame += 20; return true; }
// 卒業生の店に出資する。助けが大きくなる
export const investCost = o => (o.lv ?? 1) >= 5 ? 0 : o.job === 'o' ? [0, 300000, 600000, 1200000, 2000000][o.lv ?? 1] : [0, 15000, 30000, 60000, 100000][o.lv ?? 1];
export function invest(g, i) { const o = g.old[i], c = o && investCost(o); if (!c || g.money < c) return false; g.money -= c; o.lv = (o.lv ?? 1) + 1; return true; }
export const LANDCOST = 18000, LAND2COST = 60000, landPrice = g => g.land === 0 && g.open.land ? LANDCOST : g.land === 1 && g.open.land2 ? LAND2COST : 0;
export const housePrice = g => (g.house ?? 1) === 1 && g.open.house ? HOUSES[1] : g.house === 2 && g.open.annex ? HOUSES[2] : 0;
export function rebuild(g) { const c = housePrice(g); if (!c || g.money < c) return false; g.money -= c; g.house = (g.house ?? 1) + 1; return true; }
export const portYen = g => 15000 * Math.max(1, yearOf(g) - 1); // 港町の ごほうび
// 合宿と巡業の行き先。番付が上がると 入れかわる
export const tripOf = (g, k, base) => { const l = (g.top ?? 0) >= 6 ? 1 : (g.top ?? 0) >= 4 ? 0 : -1, t = l < 0 ? null : TRIP[k]?.[l]; return t ? { ...base, n: t[0], note: t[1] } : base; };
// ── 新弟子と卒業。候補は、まだ来ていない人から3人。番付が上がるほど★の多い人が来る
const known = (g, k) => g.riki.some(r => r.key === k) || g.old.filter(o => o.key === k).length > (g.again?.[k] ?? 0); // もう来た人
// 卒業した先輩に あこがれて来る 身内。顔は そっくり、名前と 能力は べつ
function kin(g, key, nth) { const o = g.old.filter(o => o.key === key)[nth - 1]; return { name: g.nm?.[key] ?? NEXTGEN[0], note: `卒業した ${o?.name ?? '先輩'}の ${nth % 2 ? 'おいっ子' : 'いとこ'}。あこがれて やって来た` }; }
// 見送った若者は 次の4月まで待っている。メニューから いつでも呼べる
export const waiting = g => (g.wait ?? []).filter(k => !known(g, k) && !g.queue.some(q => q.t === 'scout' && q.keys.includes(k)));
export function callScout(g) { const keys = waiting(g); if (!keys.length || g.basho || !g.open.scout) return false; g.queue.push({ t: 'scout', keys, call: 1 }); return true; }
const scoutKeys = (g, R) => { const l = Object.keys(DESHI).filter(k => /^(n\d|m\d|d\w|haru|vet|first|a|b|c|third)$/.test(k) && (DESHI[k].div ?? 0) <= (g.top ?? 0) && (!DESHI[k].by || g.done['gift' + k]) && !known(g, k)), out = []; for (const [few, wait] of [[7, 24], [3, 0]]) if (l.length < few) for (const k in DESHI) { if (DESHI[k].by || l.includes(k) || g.riki.some(r => r.key === k) || !/^(n\d|m\d|vet|first|a|b|c|third)$/.test(k)) continue; const o = g.old.filter(o => o.key === k); if (o.length && monthOf(g) - o.at(-1).m >= wait) l.push(k); } while (out.length < 3 && l.length) { const k = R.weighted(l.map(k => [k, DESHI[k].star ** (monthOf(g) >= 60 ? 2.5 : 1.5) * (g.last?.includes(k) ? .15 : 1)])); out.push(k); l.splice(l.indexOf(k), 1); } g.last = out; for (const k of out) if (g.old.some(o => o.key === k)) { (g.again ??= {})[k] = g.old.filter(o => o.key === k).length; delete g.met?.[k]; const used = new Set([...g.riki, ...g.old].map(o => o.name).concat(Object.entries(g.nm ?? {}).filter(([q]) => q !== k).map(([, n]) => n))), i = Object.keys(DESHI).indexOf(k), free = NEXTGEN.map((_, j) => NEXTGEN[(i + j) % NEXTGEN.length]); (g.nm ??= {})[k] = free.find(n => !used.has(n)) ?? free[0]; } return out; }; // 去年ことわった人は、つづけて来にくい
// 候補に また来ても、年を取るのは 1つだけ。いつも 若い人が来る
export const ageNow = (g, k) => k === 'haru' ? KID.age + yearOf(g) : person(g, k).age + clamp(yearOf(g) - (g.met?.[k] ?? yearOf(g)), 0, 1);
export const feeOf = (q, k) => q.free || (q.call && DESHI[k].by) ? 0 : DESHI[k].star * SHITAKU;
// 入る時の能力。年がたつほど、また卒業した先輩の教えが たまるほど 高い
export const joinAb = (g, k) => { const d = person(g, k), ab = Object.fromEntries(AK.map(a => [a, d.ab[a] + Math.max(0, monthOf(g) - 15) * 3 + (g.teach?.[a] ?? 0)])); if (!d.full && monthOf(g) < 60) return ab;
  const t = AK.reduce((n, a) => n + ab[a], 0), want = total(best(g)) * (d.full ?? .25 + .05 * d.star) * (TRAIT[d.tr].ab ? 1 + (TRAIT[d.tr].ab - 1) * .5 : 1), up = Math.max(1, want / t); for (const a of AK) ab[a] = Math.round(ab[a] * up); return ab; }; // 有名な部屋には、はじめから 強い若者が来る
const enter = (g, key, name) => { const r = newRiki(g, key); r.age = ageNow(g, key); r.ab = joinAb(g, key); r.born.ab = { ...r.ab }; if (name) r.name = cut(name); if (g.open.auto && g.riki.some(o => o.auto)) r.auto = bestDrill(g, r); /* ほかの弟子が おまかせ中なら、新しい弟子も */ const v = total(r) / 4 * 1.3, top = Math.max(...g.riki.map(o => o.pos)); while (r.pos < Math.min(109, top - 6) && foeLv(r.pos + 1) < v) r.pos++; /* どんなに強くても 幕下から */ if (DESHI[key].wild && g.done.wm != null) r.pos = DESHI[key].wild > 1 && g.done.um != null ? SPACE : WORLD; /* 世界一のごほうびの弟子だけは、いきなり 世界番付 */ r.best = r.pos; r.x = land(g)[0] / 2; r.y = land(g)[1] + .5; g.riki.push(r); return r; };
// 卒業。来て半年たった弟子を送り出す。町で仕事を始め、残る弟子と これから来る弟子に 教えを残す
export const canLeave = (g, r) => !!g.open.scout && !g.basho && g.riki.length > 1 && monthOf(g) - r.born.month >= 6;
export const jobOf = r => { if (r.best >= WORLD - 1) return { job: 'o', v: 3 }; /* 横綱は 部屋の親方に なって残る */ const job = AK.reduce((a, b) => r.gift[b] > r.gift[a] ? b : a); /* 生まれつき いちばん得意なもの */ return { job, v: Math.min(9, 1 + Math.floor(total(r) / 250)) + Math.ceil(Math.max(0, divOf(r.best) - 3) / 2) }; }; // 十両から上へ行った人は、町でも 大きな仕事をする
export function graduate(g, id) {
  const r = g.riki.find(o => o.id === id); if (!r || !canLeave(g, r)) return null;
  const { job, v } = jobOf(r), give = Object.fromEntries(AK.map(k => [k, Math.max(1, Math.round(r.ab[k] * .03))])); g.riki.splice(g.riki.indexOf(r), 1); g.queue = g.queue.filter(q => q.id !== r.id); // その人あての札は もう出さない
  for (const o of g.riki) for (const k of AK) o.ab[k] += give[k]; for (const k of AK) g.teach[k] = Math.round(g.teach[k] * .7 + r.ab[k] * .1); // 教えは残るが、増えすぎない
  const o = { key: r.key, name: r.name, maw: r.maw, look: r.look, kg: r.kg, job, v, lv: 1, w: r.w, l: r.l, win: r.win, best: r.best, m: monthOf(g), total: total(r), sk: r.sk?.lv ?? 0, ab: { ...r.ab } }; g.old.push(o); return { o, give };
}
// 強い兄弟子がいると、追いつくまで よく伸びる
export const chase = (g, r) => { const t = total(best(g)); return total(r) < t * .75 ? 1.6 : 1; };
export function buyLand(g) { const c = landPrice(g); if (!c || g.money < c) return false; g.money -= c; g.land++; g.grid = null; return true; }

// 体つき。よく食べる人ほど 大きくなれる。細身の人は、ある所から ふえにくい
export const fullKg = eat => Math.round(Math.min(250, 118 + (eat - .95) * 250));
const kgRoom = r => Math.max(0, Math.round(fullKg(r.eat) * 1.13) - r.kg); /* 体重は 宇宙でも きりなく ふえない */
const fat = (kg, eat = 1.3) => { const c = fullKg(eat); return kg > c * 1.12 ? 0 : kg > c ? .04 : kg > c * .92 ? .1 : kg > 115 && kg > c * .78 ? .25 : kg > 130 ? .5 : 1; };
function gain(r, k, v, ev, f) { // 端数をためて、1以上になったら出す
  r.frac[k] += v; let n = Math.floor(r.frac[k]); if (n < 1) return 0; r.frac[k] -= n;
  if (k === 'kg' && !(n = Math.min(n, kgRoom(r)))) return 0; if (k === 'kg') r.kg += n; else r.ab[k] += n; r.mon[k] = (r.mon[k] ?? 0) + n; if (f) f.got[k] = (f.got[k] ?? 0) + n; ev?.push({ k: 'pop', id: r.id, s: `${k === 'kg' ? '体重' : AB[k]} +${num(n)}`, c: k === 'kg' ? 'r' : 'b' }); return n;
}
function grow(g, r, before) { const a = sizeOf(before), b = sizeOf(r.kg); if (b > a) g.queue.push({ t: 'grow', id: r.id, from: a, to: b, kg: r.kg }); }

// 施設のレベル。★とお金で上げる。種類ごとに1つで、同じ施設は全部いっしょに上がる。あとから建てた分も同じレベル
export const lvMax = g => g.mod.lv20 ? 20 : g.mod.lv15 ? 15 : g.mod.lv12 ? 12 : 9, power1 = f => 1 + (Math.min(5, f.lv ?? 1) - 1) * .3 + Math.max(0, (f.lv ?? 1) - 5) * .2, canUp = f => !!(FAC[f.type].gain || FAC[f.type].eat || FAC[f.type].shop || FAC[f.type].rest);
export const upCost = f => ({ star: (3 + f.lv * 3) * (f.lv > 8 ? 4 : f.lv > 4 ? 2 : 1), yen: Math.round(FAC[f.type].cost * .3 * f.lv * (f.lv > 8 ? 3.5 : f.lv > 4 ? 2 : 1) / 100) * 100 });
export function upgrade(g, id) { const f = g.fac.find(q => q.id === id), c = f && upCost(f); if (!f || !g.done.lab || !canUp(f) || f.lv >= lvMax(g) || g.star < c.star || g.money < c.yen) return false; g.star -= c.star; g.money -= c.yen; const lv = f.lv + 1; (g.lv ??= {})[f.type] = lv; for (const q of g.fac) if (q.type === f.type) q.lv = lv; return true; }

function live(g, r, tk, ev, R) {
  const night = tk < DAY0 || tk >= NIGHT;
  if (r.path.length) { r.act = r.go === 'home' ? 'walk' : 'walk'; if (!walk(r)) return; r.act = r.next ?? 'idle'; r.until = g.t + (r.dur ?? 4); if (r.seat) [r.x, r.y] = r.seat; return; }
  if (night) { if (r.act !== 'sleep') { const f = g.fac[0]; if (r.act === 'idle' || g.t >= r.until || tk >= NIGHT + 4) go(g, r, f, 'sleep', 99); } return; }
  if (r.act === 'sleep') { r.tired = Math.max(0, r.tired - ageOf(r.age).rest); r.act = 'idle'; r.until = g.t + R.int(0, 3); r.fac = 0; [r.x, r.y] = door(g, g.fac[0]); return; }
  if (g.t < r.until) return;
  const f = g.fac.find(q => q.id === r.fac);
  if (f && r.act !== 'idle') { // 使い終わった
    const F = FAC[f.type], slow = r.tired > 75 ? .5 : 1, up = power1(f); f.n++;
    for (const [k, v] of Object.entries(F.gain ?? {})) gain(r, k, v * up * (1 + .3 * Math.max(0, (g.top ?? 0) - 2)) * boost(g, f, k) * ageOf(r.age).g * chase(g, r) * lag(g) * zero(g, r) * r.gift[k] * slow * TUNE.auto * (.8 + R.next() * .4), ev, f);
    if (F.eat) { const b = r.kg; gain(r, 'kg', F.eat * up * boost(g, f, 'kg') * r.eat * (g.mod.nabe ? 1.5 : 1) * fat(r.kg, r.eat), ev, f); grow(g, r, b); r.ate = monthOf(g) + (tk > 45 ? .5 : 0); }
    if (F.gain) r.tired = Math.min(100, r.tired + (g.big?.onsen ? 4 : 9) * (trOf(r).tire ?? 1)); if (F.rest) { const q = Math.round(F.rest * up * boost(g, f, 'rest')); r.tired = Math.max(0, r.tired - q); if (!F.eat && !F.gain) ev.push({ k: 'pop', id: r.id, s: '疲れ −' + q, c: 'g' }); }
    r.fac = 0; r.act = 'idle'; r.until = g.t + R.int(1, 3); return;
  }
  // 次に行く所を自分で決める
  const free = g.fac.filter(q => FAC[q.type].seat && g.riki.filter(o => o !== r && o.fac === q.id).length < FAC[q.type].seat);
  const lunch = tk >= 32 && tk < 62 && r.ate !== monthOf(g) && r.ate !== monthOf(g) + .5, eatAt = free.find(q => FAC[q.type].eat), bath = free.find(q => q.type === 'furo');
  let to; if (lunch && eatAt) to = eatAt; else if (r.tired > 60 && bath) to = bath; else { const l = free.filter(q => FAC[q.type].gain); to = R.weighted([...l.map(q => [q, (q.type === 'dohyo' ? 1.5 : 1) * (Object.keys(FAC[q.type].gain).some(k => r.gift[k] > 1.05) ? 1.4 : 1)]), [null, .35]]); }
  if (!to) { const [W, D] = land(g), to = [clamp(r.x + R.int(-3, 3), .5, W - .5), clamp(r.y + R.int(-3, 3), .5, D - .5)]; go(g, r, null, 'idle', R.int(3, 6), solid(g)[Math.floor(to[1])][Math.floor(to[0])] ? [r.x, r.y] : to); /* 建物の中へは 行かない */ return; }
  go(g, r, to, FAC[to.type].eat ? 'eat' : to.type === 'furo' ? 'bath' : to.type === 'dohyo' ? 'push' : to.type === 'zazen' || to.type === 'taki' ? 'sit' : to.type === 'teppo' || to.type === 'iwa' ? 'push' : 'shiko', FAC[to.type].eat ? 7 : 5);
}
// 施設の中の立ち位置
const SEAT = { dohyo: [[1.7, 3.1], [3.3, 1.7], [1.2, 1.4], [3.8, 3.8]], shiko: [[.8, .9], [2.1, 1], [1.4, 2.2]], chanko: [[.7, 2.8], [1.7, 3], [2.8, 2.6]], teppo: [[1.9, 1.5]], iwa: [[2.1, 1.5]], taki: [[1.3, 2.1], [2.1, 1.9]], zazen: [[1, 1]], furo: [[1.1, 1.3], [1.9, 1.7]] };
function go(g, r, f, act, dur, spot) {
  let to = spot; r.seat = null; if (f) { r.fac = f.id; const s = SEAT[f.type]; if (s) { const used = g.riki.filter(o => o !== r && o.fac === f.id).map(o => o.sn); const n = s.findIndex((_, i) => !used.includes(i)); r.sn = n < 0 ? 0 : n; r.seat = [f.x + s[r.sn][0], f.y + s[r.sn][1]]; } if (FAC[f.type].flat) to = r.seat; }
  r.path = to ? route(g, r.x, r.y, to[0], to[1]) : toFac(g, r, f); r.next = act; r.dur = dur; r.act = 'walk';
}

function guests(g, tk, ev, R) {
  if (!g.fans) return; const [W, D] = land(g), gate = [W / 2, D + 1.4], fest = monthOf(g) === 13, max = Math.min(9 + (g.top ?? 0) * 2, 1 + Math.floor(fameOf(g) / 7)) + (fest ? 9 : 0);
  if (tk > 14 && tk < 62 && g.guests.length < max && R.chance((.05 + Math.min(80, fameOf(g)) * .004) * (fest ? 2.5 : 1))) {
    const u = { id: ++g.uid, look: R.int(0, 5) + (g.done.um != null && g.uid % 3 === 0 ? 6 : 0), x: gate[0] + R.int(-3, 3), y: gate[1], path: [], fast: .8, plan: [], until: 0, act: 'walk' }, shops = g.fac.filter(f => FAC[f.type].shop), see = g.fac.filter(f => FAC[f.type].gain);
    if (see.length) u.plan.push(R.pick(see).id); if (shops.length) u.plan.push(R.pick(shops).id); if (R.chance(.5)) u.plan.reverse(); g.guests.push(u);
  }
  for (const u of [...g.guests]) {
    if (u.path.length) { if (!walk(u)) continue; u.until = g.t + R.int(4, 8); u.act = 'see'; if (u.out) g.guests.splice(g.guests.indexOf(u), 1); continue; }
    if (g.t < u.until) continue;
    const f = g.fac.find(q => q.id === u.at); if (f && FAC[f.type].shop) { const v = Math.round(R.int(...TUNE.fanBuy) * (FAC[f.type].price ?? 1) * (g.mod.mitarashi && f.type === 'dango' ? 1.6 : 1) * (g.mod.takuhai ? 1.5 : 1) * (g.mod.noren2 ? 1.5 : 1) * power1(f) * boost(g, f, 'yen') / 10) * 10; g.money += v; f.got.yen = (f.got.yen ?? 0) + v; g.earn += v; f.n++; ev.push({ k: 'pop', fac: f.id, s: `+${v}円`, c: 'y' }); if (once(g, 'firstsale')) talk(g, 'fan', 'だんご、うまい！ また来ます！'); }
    else if (f && R.chance(.3 / (1 + Math.max(0, (g.top ?? 0) - 3)))) { // 人がふえた分、★をくれる人の割合は へる
      g.star++; ev.push({ k: 'pop', guest: u.id, s: '★ +1', c: 'y' }); }
    u.at = u.plan.shift() ?? 0; const n = g.fac.find(q => q.id === u.at), to = n && tk < NIGHT - 6 ? door(g, n) : [gate[0] + R.int(-4, 4), gate[1]]; if (!n || tk >= NIGHT - 6) u.out = true; u.path = route(g, u.x, u.y, clamp(to[0] + (n ? (R.next() - .5) * .7 : 0), .3, W - .3), Math.min(to[1], D + 1.4)); u.act = 'walk';
  }
}

// ── 特別稽古
export const drillMax = g => g.mod.goku4 ? 24 : g.mod.goku3 ? 18 : g.mod.goku2 ? 15 : g.mod.goku1 ? 12 : 9;
export const drillLv = (g, k) => Math.min(drillMax(g), 1 + Math.floor((g.dn[k] ?? 0) / 5)), drillLeft = (g, k) => 5 - (g.dn[k] ?? 0) % 5; // 5回ごとに稽古のレベルが上がる
export function drill(g, id, key) {
  const r = g.riki.find(x => x.id === id), d = DRILL[key]; if (!r || !g.open.drill.includes(key) || r.ki < d.ki || g.money < d.yen) return null;
  return withRng(g, R => drill1(g, r, key, R)); }
// おまかせ稽古。月のはじめに、決めておいた稽古を 気力のあるだけ。9は 場所で気合を入れる分に残す
export const setAuto = (g, id, key) => { const r = g.riki.find(o => o.id === id); if (r && g.open.auto) r.auto = g.open.drill.includes(key) && r.auto !== key ? key : null; return r?.auto ?? null; };
// お金は、先月の収入の半分まで。残りは たまっていく
export const bestDrill = (g, r) => { const v = k => Object.entries(DRILL[k].up).reduce((n, [a, x]) => n + x * r.gift[a] ** 3, 0) * (1 + (drillLv(g, k) - 1) * .15) / DRILL[k].ki; /* 得意な能力を 強く重く見る */ return g.open.drill.filter(k => DRILL[k].up).sort((a, b) => v(b) - v(a))[0]; };
function autoDrill(g, R, purse) { let n = 0; const had = g.money; if (g.open.auto) for (let i = 0; i < 8; i++) for (const r of g.riki) { const d = DRILL[r.auto]; if (d && r.ki - d.ki >= 9 && purse >= d.yen && g.money > d.yen + 10000) { purse -= d.yen; const o = drill1(g, r, r.auto, R, 1); n++; for (const [k, v] of Object.entries(o.out)) r.mon[k] = (r.mon[k] ?? 0) + v; } } return { n, yen: had - g.money }; }
// 強くなった弟子ほど、1回の稽古が 濃くなる
const drillUp = r => 1 + .14 * Math.sqrt(Math.max(0, total(r) - 8000) / 1000);
function drill1(g, r, key, R, auto = 0) { const d = DRILL[key]; {
    r.ki -= d.ki; g.money -= d.yen; g.drills = (g.drills ?? 0) + 1; const great = !auto && (g.drills === 1 || R.chance(TUNE.great + (g.big?.jinja ? .1 : 0) + Math.min(.36, r.ab.k / 500))), lv = drillLv(g, key), mul = (auto ? (g.big?.jinja ? 1.3 : 1.2) : great ? 2 : 1) * (g.hot === key ? TUNE.hot : 1) * (1 + (lv - 1) * .15) * ageOf(r.age).g * chase(g, r) * lag(g) * zero(g, r, .3) * (1 + helpOf(g, 'o') * .03) * (g.big?.koku ? 1.2 : 1), up = drillUp(r), out = {}; g.dn[key] = (g.dn[key] ?? 0) + 1;
    for (const [k, v] of Object.entries(d.up ?? {})) { const n = Math.max(1, Math.round(v * r.gift[k] * mul * up * (trOf(r).drill ?? 1) + R.next() * .8)); r.ab[k] += n; out[k] = n; }
    if (d.kg) { const ft = fat(r.kg, r.eat), n = ft ? Math.min(kgRoom(r), Math.max(1, Math.round(d.kg * r.eat * mul / lag(g) / zero(g, r, .3) * ft))) : 0, b = r.kg; r.kg += n; out.kg = n; grow(g, r, b); }
    const sk = d.sk && r.sk ? useSkill(r) : 0;
    return { great, out, sk, lvUp: drillLv(g, key) > lv ? drillLv(g, key) : 0 };
  }
}
// 上限を のばす研究は、1つずつ順番に出る。上の研究を もう持っていれば、下の研究は 出さない
const stepOk = (g, k) => { const l = STEPS.find(l => l.includes(k)); if (!l) return true; const i = l.indexOf(k), has = x => g.open.study.includes(x); return !l.slice(i + 1).some(has) && (!i || has(l[i - 1])); };
export const studies = g => Object.keys(STUDY).filter(k => !g.open.study.includes(k) && (STUDY[k].div ?? 0) <= (g.top ?? 0) && stepOk(g, k));
export const later = g => Object.keys(STUDY).filter(k => (STUDY[k].div ?? 0) > (g.top ?? 0)); // 番付が上がると開く研究
// 得意技。2回使うごとにレベルが上がる
export const SKMAX = 20, SKUSE = 2, skillOf = r => r.sk ? { ...SKILL[r.key], lv: r.sk.lv } : null, lvPow = (r, lv, up) => (.4 + .07 * Math.min(8, lv) + .015 * Math.max(0, lv - 8)) * ageOf(r.age).s * up, skillPow = (r, up = 1) => r.sk ? lvPow(r, r.sk.lv, up) : 0;
// 使える得意技。2つ目は 引退した横綱から ゆずられたもの
export const movesOf = r => [r.sk && { ...SKILL[r.key], s: r.sk }, r.sk2 && { ...SKILL[r.sk2.key], s: r.sk2 }].filter(Boolean), moveAt = (r, st) => movesOf(r).filter(v => v.st === st).sort((a, b) => b.s.lv - a.s.lv)[0];
function useSkill(r, st) { const s = (st ? moveAt(r, st) : movesOf(r).sort((a, b) => a.s.lv - b.s.lv)[0]).s; s.n++; if (s.n >= SKUSE && s.lv < SKMAX) { s.n = 0; s.lv++; return s.lv; } return 0; }
export function study(g, k) { const s = STUDY[k]; if (!g.done.lab || g.open.study.includes(k) || (STUDY[k].div ?? 0) > (g.top ?? 0) || !stepOk(g, k) || g.star < s.star) return false; g.star -= s.star; g.open.study.push(k); const [t, v] = s.give; if (t === 'fac') g.open.fac.push(v); else if (t === 'drill') { g.open.drill.push(v); g.dn[v] = Math.max(g.dn[v] ?? 0, ...Object.values(g.dn).map(n => Math.floor(Math.min(40, n) / 2))); /* 今までの稽古が生きる */ } else g.mod[v] = 1; return true; }

// ── 取組
export function power(o, st) { const s = STANCE[st]; let v = 0; for (const [k, m] of Object.entries(s.use)) v += o.ab[k] * m; const rest = AK.reduce((n, k) => n + o.ab[k], 0) * .13; return v + rest + (o.kg - 75) * s.kg; }
// 勝ち目の内わけ: 力の差、構えの読み、弱い所、気合
export const edge = (a, sa, b, sb, fire) => ({ base: (power(a, sa) - power(b, sb)) / Math.max(5, (power(a, sa) + power(b, sb)) / TUNE.scale), read: BEATS[sa] === sb ? TUNE.read : BEATS[sb] === sa && !(b.deep && HIT[sa] === b.weak) ? -TUNE.read : 0, weak: b.weak && HIT[sa] === b.weak ? TUNE.weak * (b.deep ? TUNE.deep : 1) : 0, fire: fire ? TUNE.fire : 0, skill: fire && a.sk && moveAt(a, sa) ? lvPow(a, moveAt(a, sa).s.lv, a.sk.up ?? 1) : 0, perk: perkOf(a, sa) });
// 生まれつきの とくべつな力（忍者は「かわす」、雪だるまは 冬）
export const perkOf = (a, st) => { const p = a.key && DESHI[a.key]?.perk; return (p && (p.any || p.st === st || (p.winter && a.cold)) ? p.v : 0) + (trOf(a).perk ?? 0); };
export const odds = (a, sa, b, sb, fire) => { const e = edge(a, sa, b, sb, fire); return 1 / (1 + Math.exp(-(e.base + e.read + e.weak + e.fire + e.skill + e.perk))); };
// 相手の得意（7割で使う）を見込んだ勝ち目
export const outlook = (r, st, foe) => ['o', 'y', 'h'].reduce((n, s) => n + (s === foe.like ? .7 : .15) * odds(r, st, foe, s), 0);
export const clue = foe => [CLUE.like[foe.like][foe.c % 3], foe.deep ? '出げいこで見た！「組む」に 弱い' : CLUE.weak[foe.weak][foe.c % 2]];
const foeLv = pos => { const d = divOf(pos), a = TUNE.foe[d], b = TUNE.foe[d + 1] ?? a + 10; if (d === 11) return a * (b / a) ** ((pos - SPACE) / 99); /* 宇宙では、1つ上がるごとに 同じ割合で 強くなる */ return a + (b - a) * Math.min(1, (pos - divStart(d)) / RANKS[d][1]) * .9; };
export function foeAt(pos, R, name, i = 4, hard = 0) { // 番付に合った相手。強さは番付だけで決まる
  const d = divOf(pos), lv = foeLv(pos) * TUNE.mix[d || hard ? 1 : 0][i] + R.int(-2, 2), like = R.pick(['o', 'y', 'h']), weak = R.pick(['a', 'w', 'k']), ab = {};
  for (const k of AK) ab[k] = Math.max(4, Math.round(lv + R.int(-3, 3) + (STANCE[like].use[k] ? 3 : 0) - (k === weak ? lv * .12 : 0))); return { name, weak, c: R.int(0, 5), look: d === 11 ? R.pick(AREA[areaOf(pos)].look) : R.int(0, 8), ab, kg: Math.round(84 + Math.min(lv, 120) * .6 + Math.min(46, Math.max(0, lv - 1500) / 120) + R.int(-8, 10)), like, maw: R.pick(['#3a6fb0', '#8a3c3c', '#4d7a45', '#6a5a8a', '#8a6a3a', '#3a3a44']) };
}
export function rivalNow(g) { const m = monthOf(g), v = m < 12 ? 120 + (m - 8) * 3 : m < 22 ? 240 : m < 24 ? 250 : Math.min(m < 60 ? 250 * 1.06 ** (m - 22) : 1e9, RIV[g.top ?? 0]); /* こちらの強さには 合わせない。段が上がった時だけ、宿敵も 上がる */ return { name: RIVAL.name, ab: { p: Math.round(v + 6), w: Math.round(v - 3), a: Math.round(v), k: Math.round(v) }, kg: 128 + Math.round(Math.min(60, Math.max(0, m - 30) * .8)), like: 'o', weak: RIVAL.weak, look: RIVAL.look, c: 0, deep: !!g.done['2peek'], maw: RIVAL.maw, rival: true }; }
export function bout(g, r, foe, st, fire) { // 1番。勝ち負けと、画面が動かすための押し引きの流れを返す
  return withRng(g, R => {
    const fs = R.chance(.7) ? foe.like : R.pick(['o', 'y', 'h']), e = edge(r, st, foe, fs, fire), p = odds(r, st, foe, fs, fire), won = R.chance(p), close = 1 - Math.abs(p - .5) * 2, n = 3 + Math.round(close * 3), path = [0]; let x = 0;
    for (let i = 1; i < n; i++) { x = clamp(x + (R.next() - .5) * .9 + (won ? .06 : -.06) * i, -.75, .75); path.push(x); } path.push(won ? 1 : -1); const skill = won && e.skill > 0, mv = skill ? moveAt(r, st) : null, move = skill ? mv.n : R.pick(STANCE[won ? st : fs].win), z = won ? 1 : -1;
    return { won, p, st, fs, e, skill: skill ? mv.fx : '', say: skill ? mv.say : '', path: move === '電車道' ? [0, z * .5, z] : path, move, upset: won && p < .35 }; // 電車道は一気に出る
  });
}

// 相手の名前は、段の名簿から 強さの順に合う人を選ぶ。使い切ったら となりの段から借りる
const groupOf = pos => pos >= SPACE ? 7 : pos >= WORLD ? 6 : Math.min(5, divOf(pos));
export function named(f, pos, used) {
  const n = groupOf(pos), a = divStart(n), z = n === 7 ? SPACE + 99 : n === 6 ? WORLD + 99 : n === 5 ? WORLD - 1 : divStart(n + 1) - 1, lo = Math.log(foeLv(a) * (n ? .7 : .2)), hi = Math.log(foeLv(z) * 1.45), k = clamp((Math.log(Math.max(1, total(f) / 4)) - lo) / (hi - lo), 0, 1);
  for (const i of [n, n - 1, n + 1, n - 2, n + 2]) { const l = NAMES[i]; if (!l) continue; const at = k * (l.length - 1), name = l.map((s, j) => [s, Math.abs(j - at)]).filter(([s]) => !used.has(s)).sort((p, q) => p[1] - q[1])[0]?.[0]; if (name) { used.add(name); return { ...f, name }; } }
  return { ...f, name: NAMES[n][0] };
}
// 番付表にのせる名前。相手として出てくる人と同じ
export const tableOf = (div, n) => { const l = NAMES[div > 10 ? 7 : div > 9 ? 6 : Math.min(5, div)], e = div >= 5 && div < 10 ? l.length - (9 - div) * 2 : l.length; return l.slice(Math.max(0, e - n), e).reverse(); };

// ── 本場所
function startBasho(g, m, R) {
  const used = new Set();
  for (const r of g.riki) r.cold = m % 12 === 10 || m % 12 === 0;
  const top = m === 8 || m === 10 || m === 18 || m === 20 || m === 22 || (m > 22 && R.chance(.6));
  g.basho = { kind: 'basho', m, day: 0, rows: g.riki.map((r, i) => { const foes = [0, 1, 2, 3, 4, 5, 6].map(i => [R.next(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => named(foeAt(r.pos, R, '', i, m >= 14), r.pos, used)); if (m >= 12) foes.push(...foes.splice(foes.reduce((a, f, i) => total(f) > total(foes[a]) ? i : a, 0), 1)); /* 2年目からは、いちばん強い相手が最後の日 */ return { id: r.id, foes, marks: [], pos: r.pos }; }), feat: [], out: null };
  const far = g.basho.rows.filter(w => w.pos >= SPACE), abroad = far.length ? far : g.basho.rows.filter(w => w.pos >= WORLD), lead = (abroad.length ? abroad : [...g.basho.rows]).sort((a, b) => ropeRun(rOf(g, b.id)) - ropeRun(rOf(g, a.id)) || total(rOf(g, b.id)) - total(rOf(g, a.id)))[0];
  // 自分で選ぶ一番（初日・中日・最後）には、力の近い相手を回す。7人の顔ぶれは変えないので、難しさは同じ
  for (const w of g.basho.rows) { const r = rOf(g, w.id), last = m >= 12 ? w.foes.pop() : null, gap = f => Math.abs(outlook(r, f.like === 'o' ? 'h' : f.like === 'y' ? 'o' : 'y', f) - .5), l = [...w.foes].sort((a, b) => gap(a) - gap(b)), days = w === lead ? (last ? [0, 3] : [0, 6, 3]) : [3], out = []; for (const d of days) out[d] = l.shift(); const rest = w.foes.filter(f => l.includes(f)); for (let d = 0; d < w.foes.length; d++) out[d] ??= rest.shift(); w.foes = last ? [...out, last] : out; } if (m === 2) lead.foes[0] = named(foeAt(lead.pos, R, '', 1), lead.pos, used); if (top) lead.foes[5] = lead.pos >= SPACE ? rivalU(lead.pos) : lead.pos >= WORLD ? rivalW(g) : rivalNow(g); g.basho.lead = lead.id;
  const s = stageNow(g), B = STAGE[s].boss; if (m >= 12 && B && divOf(lead.pos) === B.div && !(s === 3 && g.done.boss3)) lead.foes[6] = bossOf(s);
}
// 世界の宿敵。うちの いちばん上の順位で 3段階
export const wrankOf = r => (r.pos >= SPACE ? SPACE : WORLD) + 100 - r.pos;
// 宇宙の宿敵。その場所の まん中の相手より 少し強い
export function rivalU(pos) { const a = areaOf(pos), v = Math.round(foeLv(SPACE + a * 25 + 14) * URIV.k[a]); return { name: URIV.name, ab: { p: Math.round(v * 1.08), w: Math.round(v * .9), a: v, k: Math.round(v * 1.02) }, kg: 200, like: URIV.like, weak: URIV.weak, look: URIV.look, maw: URIV.maw, c: 1, pos: 143, rival: true, ur: 1 }; }
export function rivalW(g) { const k = Math.min(...g.riki.filter(r => r.pos >= WORLD && r.pos < SPACE).map(wrankOf), 100), v = WRIV.v[k > 50 ? 0 : k > 10 ? 1 : 2]; return { name: WRIV.name, ab: { p: v, w: Math.round(v * 1.06), a: Math.round(v * 1.04), k: Math.round(v * .9) }, kg: 172, like: WRIV.like, weak: WRIV.weak, look: WRIV.look, maw: WRIV.maw, c: 0, pos: 143, rival: true, wr: 1 }; }
// 舞台の ぬし。いつ会っても 同じ強さ
export const bestOf = g => best(g);
export const bossOf = s => { const { v, div, ...b } = STAGE[s].boss; return { ...b, boss: s, ab: { p: v, w: v, a: v, k: v } }; };
const rOf = (g, id) => g.riki.find(r => r.id === id);
function startTown(g, R) {
  const r = best(g), yr = yearOf(g) - 1, times = TUNE.town[yr] ?? TUNE.town[3] * 1.5 ** (yr - 3); g.basho = { kind: 'town', yr, m: monthOf(g), day: 0, lead: r.id, rows: [{ id: r.id, pos: r.pos, marks: [], foes: TOWN.map(([shop, v0, like, maw, look, weak], c) => { const name = yr > 1 && GUEST[stageNow(g)]?.[c] || shop; const v = Math.round(v0 * times ** (yr ? (c === 2 ? .82 : c === 1 ? .92 : 1) : 1)); return { name, like, maw, look, weak, c, kg: Math.min(165, 80 + v), town: true, ab: { p: v, w: v, a: v, k: v } }; }) }], out: null };
}
// 綱取り: 前の場所を大関で優勝した弟子。ここで優勝すれば 横綱
export const ropeRun = r => r.pos === 142 && !!r.hist.at(-1)?.yusho && r.hist.at(-1).at === 142;
// その日に土俵を見せる一番があるか。{row, why}
export function feature(g) {
  const b = g.basho, d = b.day; if (b.po?.length > 1 && b.m >= 60) return null; /* 6年目からは、いちばん上の段の決定戦だけ 自分で取る */ if (b.po?.length) return { row: b.rows.find(w => w.id === b.po[0]), why: '優勝決定戦' }; if (b.kind === 'team') return { row: b.rows[d], why: ['先ぽう戦', '次ほう戦', '中けん戦', '副将戦', '大将戦'].slice(-b.rows.length)[d] }; if (b.kind === 'town') return { row: b.rows[0], why: d === 2 ? '決勝' : `${d + 1}回戦` };
  const run = b.rows.find(w => ropeRun(rOf(g, w.id)) && w.marks.every(Boolean)); if (run) return { row: run, why: d === 6 ? '全勝で 決定戦へ！ 綱取りの一番' : '綱取りの一番' }; /* 横綱がかかる弟子は、負けるまで 全部 自分で取る */
  for (const w of b.rows) if (w.foes[d]?.rival) return { row: w, why: '宿敵との一番' }; else if (w.foes[d]?.boss != null) return { row: w, why: `${STAGE[w.foes[d].boss].n}の ぬし` };
  const n = w => w.marks.filter(Boolean).length, lead = b.rows.find(w => w.id === b.lead), all = [lead, ...b.rows.filter(w => w !== lead)];
  if (d === 0) return { row: lead, why: b.m === 2 ? '初めての一番' : '初日' };
  if (d === 6) { const y = all.find(w => n(w) === TUNE.yusho - 1); if (y) return { row: y, why: '全勝がかかる一番' }; }
  if (d >= 4) { const k = all.find(w => n(w) === 3); if (k) return { row: k, why: '勝ち越しがかかる一番' }; }
  if (d === 3) return { row: all[1 + (b.m / 2) % (all.length - 1)] ?? lead, why: '中日の一番' };
  return d === 6 ? { row: lead, why: '最後の一番' } : null;
}
// おまかせ。相手のようすから いちばん勝てそうな手を えらび、気力があれば 気合も入れる
export function autoPick(g, f) { const r = rOf(g, f.row.id), foe = foeOf(g.basho, f.row); return { st: ['o', 'y', 'h'].sort((a, b) => outlook(r, b, foe) - outlook(r, a, foe))[0], fire: r.ki >= TUNE.fireKi }; }
export function playDay(g, st, fire) { // 1日ぶん進める。st は見せる一番での構え、fire は気力を使って気合を入れるか
  const b = g.basho, f = feature(g), out = { day: b.day, feat: null, res: [] };
  const po = !!b.po?.length; for (const w of b.rows) { if (po ? w.id !== b.po[0] : b.kind === 'team' && w !== f.row) continue; const r = rOf(g, w.id), foe = foeOf(b, w), me = f?.row === w; const s = me && st ? st : ['o', 'y', 'h'].sort((x, y) => outlook(r, y, foe) - outlook(r, x, foe))[r.ab.w > 30 ? 0 : 1], hot = !!(me && fire && r.ki >= TUNE.fireKi); if (hot) r.ki -= TUNE.fireKi; if (r.sk) r.sk.up = g.mod.makimono ? 1.3 : 1; const q = bout(g, r, foe, s, hot); if (q.e.skill > 0) q.skUp = useSkill(r, s); if (po) w.champ = q.won; else w.marks.push(q.won); if (q.won && b.kind === 'basho' && once(g, 'first')) out.first = r.id; out.res.push({ id: r.id, won: q.won, move: q.move }); if (me) out.feat = { ...q, foe, id: r.id, why: f.why }; }
  b.day++; if (b.kind === 'team') { if (b.day >= b.rows.length) finish(g); /* 勝ちが決まっても、大将戦まで 全部見せる */ return out; }
  if (b.kind === 'town') { if (b.day === 3 || !b.rows[0].marks.at(-1)) finish(g); return out; }
  if (po) b.po.shift(); else if (b.day === 7) { b.po = []; const run = w => +ropeRun(rOf(g, w.id)), all = b.rows.filter(w => w.marks.every(Boolean)).sort((p, q) => run(q) - run(p) || total(rOf(g, q.id)) - total(rOf(g, p.id))), seen = new Set(); for (const w of all) { const d = cupOf(w.pos); if (seen.has(d)) w.champ = false; else { seen.add(d); b.po.push(w.id); } } if (b.m >= 60) b.po.sort((p, q) => b.rows.find(w => w.id === p).pos - b.rows.find(w => w.id === q).pos); } // 優勝は 1つの段に1人だけ（前頭から横綱までは「幕内」で1つ）。同じ段で 2人が全勝なら、強い方が決定戦に出る
 
  if (b.day >= 7) { if (b.po.length) { const w = b.rows.find(w => w.id === b.po[0]); w.foes[b.day] = poFoe(g, w); out.po = w.id; } else finish(g); } return out;
}
// 優勝は この組ごとに1人。幕内は 前頭から横綱まで、世界番付は 別
export const cupOf = pos => pos >= SPACE ? 7 : pos >= WORLD ? 6 : Math.min(5, divOf(pos));
// その日の相手。部屋対抗戦は1人1番だけ
export const foeOf = (b, w) => b.kind === 'team' ? w.foes[0] : w.foes[b.day];
// 決定戦の相手は、同じ段の もう1人の全勝力士。力の近い時は 宿敵が出てくる
function poFoe(g, w) { return withRng(g, R => { const rv = w.pos >= SPACE ? rivalU(w.pos) : w.pos >= WORLD ? rivalW(g) : rivalNow(g), f = foeAt(w.pos, R, '', b2(g) < 24 ? 6 : 5, 1); if (b2(g) >= 24) for (const a of AK) f.ab[a] = Math.round(f.ab[a] * 1.2); const k = total(rv) / total(f); if (b2(g) > 12 && k > .75 && k < 1.35 && !g.basho.rows.some(r => r.foes.some(x => x.rival))) return rv; return named(f, w.pos, new Set(g.basho.rows.flatMap(x => x.foes.map(y => y.name)))); }); }
const b2 = g => monthOf(g);
// ── 部屋対抗戦。5人ずつ（弟子が少なければ その人数）。先に半分より多く勝った方
export const teamNeed = b => Math.floor(b.rows.length / 2) + 1;
export const wtOf = g => uniOn(g) ? 4 + Math.min(3, g.done.ut ?? 0) : Math.min(3, g.done.wt ?? 0);
// 宇宙大会は、世界一に なってから。6月と 12月の 年2回
export const uniOn = g => g.done.um != null && !!g.done.world, cupMonth = (g, m) => stageNow(g) >= 3 && (m % 12 === 5 || (m % 12 === 11 && uniOn(g)));
function startWorld(g, R) { // 部屋べつ世界大会。相手の強さは いつも同じ。勝つまで 次へ進まない
  const ti = wtOf(g), t = WTEAM[ti], n = Math.min(5, g.riki.length), my = [...g.riki].sort((a, b) => total(b) - total(a)).slice(0, n), ab = v => ({ p: Math.round(v), w: Math.round(v), a: Math.round(v), k: Math.round(v) });
  const line = TUNE.wteam.slice(5 - n).map((k, i) => { const j = i + 5 - n, f = foeAt(0, R, t.men[j], 3); f.ab = ab(t.v * k); f.kg = 130 + j * 9; if (f.name === RIVAL.name) Object.assign(f, { look: RIVAL.look, maw: RIVAL.maw, like: RIVAL.like, weak: RIVAL.weak }); return f; });
  for (let i = line.length - 1; i > 0; i--) { const j = R.int(0, i); [line[i], line[j]] = [line[j], line[i]]; }
  g.basho = { kind: 'team', ti, heya: t.heya, m: monthOf(g), day: 0, lead: my[0].id, foes: [...line, { ...t.cap, ab: ab(t.v), c: 0, rival: true }], rows: [], ids: my.map(r => r.id), out: null }; g.queue.push({ t: 'order' }); }
export function startTeam(g, R) { if (stageNow(g) >= 3) return startWorld(g, R); const rv = rivalNow(g); const late = monthOf(g) >= 60; if (!late) for (const a of AK) rv.ab[a] = Math.round(rv.ab[a] * 1.15); /* 部屋の名誉がかかると 本気を出す */ const n = Math.min(5, g.riki.length), my = [...g.riki].sort((a, b) => total(b) - total(a)).slice(0, n), avg = my.reduce((s, r) => s + total(r), 0) / n;
  const line = (late ? TUNE.team : [.9, .97, 1, 1.02]).slice(4 - (n - 1)).map((k, i) => { const v = total(rv) / 4 * k, f = foeAt(0, R, ['黒つむじ', '雨雲', '墨だるま', '夜の雲'][i], 3), t = total(f) / 4; for (const a of AK) f.ab[a] = Math.max(4, Math.round(f.ab[a] / t * v)); f.kg = 120 + i * 9 + R.int(0, 8); return f; });
  for (let i = line.length - 1; i > 0; i--) { const j = R.int(0, i); [line[i], line[j]] = [line[j], line[i]]; }
  g.basho = { kind: 'team', m: monthOf(g), day: 0, lead: my[0].id, foes: [...line, rv], rows: [], ids: my.map(r => r.id), out: null }; g.queue.push({ t: 'order' }); }
function setOrder(g, ids) { const b = g.basho; if (!b || b.kind !== 'team') return; const ok = Array.isArray(ids) && ids.length === b.ids.length && b.ids.every(i => ids.includes(i)) ? ids : [...b.ids].reverse(); b.rows = ok.map((id, i) => ({ id, pos: rOf(g, id).pos, marks: [], foes: [b.foes[i]] })); }
function finish(g) {
  const b = g.basho, lines = [], f0 = fansOf(g); let yen = 0, star = 0; const best = { up: 0 };
  if (b.kind === 'team') { const n = b.rows.filter(w => w.marks[0]).length, win = n >= teamNeed(b), v = b.ti != null ? (win ? [200000, 400000, 2000000, 500000, 1000000, 2000000, 10000000, 2000000][b.ti] : 50000) : win ? 60000 : 15000, s = b.ti != null ? (win ? [60, 100, 300, 80, 200, 400, 1000, 300][b.ti] : 20) : win ? 30 : 8; g.money += v; g.star += s; g.fame += win ? 25 : 5; b.out = { fan: fansOf(g) - f0, team: win, n, yen: v, star: s, rows: b.rows.map(w => ({ id: w.id, w: w.marks[0] ? 1 : 0, l: w.marks[0] === false ? 1 : 0, from: w.pos, to: w.pos })) }; return; }
  if (b.kind === 'town') { const n = b.rows[0].marks.filter(Boolean).length, v = [1500, 3000, 6000, 12000][n] * (1 + (b.yr ?? 0)); g.money += v; g.fame += n * 2; b.out = { fan: fansOf(g) - f0, town: n, yen: v, star: 0, rows: [{ id: b.rows[0].id, w: n, l: n < 3 ? 1 : 0, from: b.rows[0].pos, to: b.rows[0].pos }] }; return; }
  for (const w of b.rows) {
    const r = rOf(g, w.id), n = w.marks.filter(Boolean).length, from = r.pos, d = divOf(from), yusho = w.champ === true;
    const mv = n >= 4 ? Math.round(d === 11 ? [0, 0, 0, 0, 2, 4, 6, 7][n] : TUNE.rank[n] * (TUNE.step[d] ?? TUNE.step[4])) : -(4 - n) * 3; const cap = from >= SPACE ? SPACE + 99 : from >= WORLD ? SPACE - 1 : WORLD - 1; let to = clamp(from + mv, 0, cap); if (b.m >= 12 && n >= 5) for (let k = 0; k < (from >= SPACE ? 0 : from >= WORLD ? (g.done.um != null ? 25 : 7) : 18) && to < cap && foeLv(to + 1) < total(r) / 4 * (to < 80 ? 1.15 : 1); k++) to++; /* 段に合わないほど強い人は、早く上がる */ if (yusho && divOf(to) === d && d < 9) to = divStart(d + 1);
    if (from >= WORLD) to = Math.max(from >= SPACE ? SPACE : WORLD, n >= 4 ? to : from - (4 - n) * 3); else if (from < 140) to = Math.min(to, 140); else if (n >= 4) { const prev = r.hist.at(-1); to = from === 140 ? from + (n >= 5) : from === 141 ? from + (n >= 6) : from === 142 && yusho && prev?.yusho && prev.at === 142 ? 143 : from; } else to = from === 143 ? 143 : from === 142 ? 141 : from - (4 - n) * 2; /* 三役から上は 1つずつ。横綱は、大関で2場所つづけて優勝。横綱は 下がらない */ if (n >= 4 && from < 140) while (to > 80 && to > from + [1, 2, 4, 6][n - 4] && foeLv(to) > total(r) / 4 * 1.3) to--; /* 幕下から上は、力に見合う所まで。ただし 勝った数ごとの 最低の上がり幅は 守る */
    r.pos = to; r.w += n; r.l += 7 - n; r.best = Math.max(r.best, to); r.gold = divOf(r.best) >= 2; r.hist.push({ m: b.m, n, to, yusho, at: from }); if (yusho) { r.win++; g.champ++; }
    const v = n * TUNE.prize[0] + (n >= 4 ? TUNE.prize[1] : 0) + (yusho ? TUNE.prize[2] : 0); yen += v; star += Math.round((n + (n >= 4 ? 4 : 0) + (yusho ? 10 : 0)) * STARUP[d]); /* 上の段で 勝つほど ★も多い */ g.fame += (n >= 4 ? 3 : 0) + (yusho ? 10 : 0);
    for (const k of AK) r.ab[k] += 1; r.tired = Math.min(100, r.tired + (g.big?.onsen ? 12 : 25) * (trOf(r).tire ?? 1)); lines.push({ id: r.id, po: w.champ, w: n, l: 7 - n, from, to, yusho });
  }
  if (g.big?.bus) star = Math.round(star * 1.5); if (g.done.um != null) yen = Math.round(yen * 1.6 / 1000) * 1000; /* 宇宙では お金も たっぷり */ if (g.big?.zou) { star *= 2; yen *= 2; } g.money += yen; g.star += star; b.out = { fan: fansOf(g) - f0, yen, star, rows: lines };
}
// 宇宙番付の 節目。新しい場所に 着くたびに、その星の人も ファンになる
function uranks(g, o) { const u = o.rows.filter(x => x.to >= SPACE).sort((p, q) => q.to - p.to)[0], k = SPACE + 100 - u.to, hit = [1, 25, 50, 75].filter(n => k <= n && !g.done['u' + n]); if (!hit.length) return; const f0 = fansOf(g), star = { 75: 300, 50: 500, 25: 800, 1: 2000 }[hit[0]]; for (const n of hit) g.done['u' + n] = 1; g.uf = Math.max(g.uf ?? 1, { 75: 2, 50: 3, 25: 4, 1: 4 }[hit[0]]); g.star += star; g.fame += 40; g.queue.push({ t: 'urank', id: u.id, n: hit[0], star, fan: fansOf(g) - f0 });
  if (hit[0] === 1) talk(g, 'kuro', '…1位は、きみたちの ものだ。', '空の いちばん上まで、よく 来たな。'); else if (hit[0] === 25) talk(g, 'kuro', 'とうとう ここまで 来たか。', 'ここは 銀河の まん中。わたしの 土俵だ。'); }
// 舞台が変わる
function newStage(g) { const s = stageNow(g); g.done['st' + s] = 1; g.queue.push({ t: 'stage', s, beat: g.done['boss' + (s - 1)] ? 1 : 0 }); }
// うちの段が上がると、宿敵も 上がってくる
const RIVSAY = { 4: [`うちの${RIVAL.name}も、先月 十両に なった。`, 'お前たちだけが のぼっていると 思うなよ。'], 5: [`${RIVAL.name}も 前頭だ。`, 'テレビの前で 投げとばしてやろう。'], 6: [`${RIVAL.name}は 三役に なったぞ。`, 'すぐに 追いこしてやる。'], 8: [`${RIVAL.name}も 大関だ。`, '大関どうし、ごまかしは きかんぞ。'], 9: [`${RIVAL.name}が 山に こもった。`, '横綱を たおすために、別人に なって 帰ってくる。'] };
export function endBasho(g) { // 結果を見たあと。次の扉を開ける
  const b = g.basho, o = b.out; g.basho = null;
  if (b.kind === 'team' && b.ti != null) { const i = b.ti; // 部屋べつ世界大会
    if (!o.team && i > 3) return void talk(g, i === 6 ? 'kuro' : 'kaicho', ...(i === 6 ? ['…また 1つ、光が 消えた。', '半年後に また 来るが いい。'] : ['おしかった！ 宇宙は 広いなあ。', '半年後に また、同じ相手に いどもう。'])); if (!o.team) return void talk(g, i === 2 ? 'rival' : 'kaicho', ...(i === 2 ? ['まだ 早かったな。だが、いい目を していた。', '来年も ここで 待っているぞ。'] : ['おしかった！ 世界は 広いなあ。', '来年 また、同じ相手に いどもう。'])); g.done.teamWin = (g.done.teamWin ?? 0) + 1; g.done.team = 1; if (i > 3) g.done.ut = Math.max(g.done.ut ?? 0, i - 3); else g.done.wt = Math.max(g.done.wt ?? 0, i + 1); g.fame += [40, 60, 300, 40, 60, 80, 300, 60][i];
    if (i === 6 && once(g, 'uni')) { g.uf = 5; g.queue.push({ t: 'uchu', m: monthOf(g) }); talk(g, 'kuro', '…光だ。わたしの 土俵に、はじめて 光が さした。', 'ありがとう。もう、だれの光も 消さない。', 'きみたちの部屋の ちゃんこを、こんど 食べに 行っても いいか？'); return; }
    if (i === 2 && once(g, 'world')) { g.queue.push({ t: 'sekai', m: monthOf(g) }); talk(g, 'rival', '…みごとだ。', 'あの 空き地の 部屋が、世界一か。', 'わしの 土俵人生で、いちばん いい相撲だった。礼を 言うぞ。'); } else g.queue.push({ t: 'teamwin', i }); return; }
  if (b.kind === 'team') { talk(g, 'rival', ...(o.team ? ['むむむ…。5人とも、よく育てたものだ。', '来年は こうは いかんぞ。'] : ['わっはっは。部屋の力とは、こういうものだ。', '1人だけ強くても 勝てんのだよ。'])); if (o.team) { g.done.teamWin = (g.done.teamWin ?? 0) + 1; if (once(g, 'team')) g.queue.push({ t: 'teamwin' }); } return; }
  if (b.kind === 'town') { if (o.town === 3) talk(g, 'kaicho', b.yr > 1 ? '町の外の大会でも 優勝とは！' : b.yr ? '2回目の大会も みごとだ！' : '優勝だ！ いやあ、見ていて気持ちがよかった。', '商店街で、この部屋を応援するよ。'); else talk(g, 'kaicho', b.yr && o.town < 2 && !g.open.fac.includes('miyage') ? 'おしかったな。みやげ屋は、また来年 考えよう。' : 'いい相撲だった。これからも応援するよ。');
    if (!g.done.koen) { talk(g, 'okami', '後援会ができて、毎月 お金が届くそうです！', '見物の人も、今日から来てくれますよ。だんご屋を建てれば もうかります。'); g.done.koen = 1; g.fans = true; } openFac(g, 'teppo', 'dango'); if (b.yr && o.town >= 2) openFac(g, 'miyage'); return; }
  const good = o.rows.some(x => x.w >= 4), yu = o.rows.find(x => x.yusho);
  const near = o.rows.find(x => x.po === false), top5 = o.rows.filter(x => x.yusho && divOf(x.from) >= 5).sort((p, q) => q.from - p.from)[0]; if (yu) { const y = top5 ?? yu; g.queue.push({ t: 'yusho', id: y.id, div: divOf(y.from), n: g.champ, first: once(g, 'yusho') ? 1 : 0, maku: top5 && once(g, 'makuyu') ? 1 : 0, w: y.from >= WORLD && once(g, 'wyu') ? 1 : 0 }); if (top5 && top5.from === 142 && top5.to === 142) talk(g, 'oyakata', `${rOf(g, top5.id).name}、大関で 優勝だ！`, '次の場所も 優勝すれば…横綱だぞ！'); } else if (near) talk(g, 'oyakata', '全勝したのに、決定戦で あと1つ…。', 'くやしいが、胸をはれ。もう 手は とどいているぞ。');
  for (const x of o.rows) if (x.to === 143 && x.from < 143) { g.done.tunaN = (g.done.tunaN ?? 0) + 1; g.queue.push({ t: 'tuna', id: x.id, first: once(g, 'tuna') ? 1 : 0, n: g.done.tunaN }); } else if (divOf(x.to) > divOf(x.from)) g.queue.push({ t: 'rank', id: x.id, from: x.from, to: x.to });
  if (o.rows.some(x => x.to >= SPACE)) uranks(g, o); const wt = o.rows.filter(x => x.to >= WORLD && x.to < SPACE).sort((p, q) => q.to - p.to)[0]; if (wt) { const k = WORLD + 100 - wt.to, hit = [1, 10, 50].filter(n => k <= n && !g.done['w' + n]); if (hit.length) { for (const n of hit) g.done['w' + n] = 1; g.star += { 50: 60, 10: 120, 1: 300 }[hit[0]]; g.fame += 30; g.queue.push({ t: 'wrank', id: wt.id, n: hit[0], star: { 50: 60, 10: 120, 1: 300 }[hit[0]] }); if (hit[0] > 1) talk(g, 'byaku', ...(hit[0] === 50 ? ['ほう、もう そこまで 来たか。', 'では、わたしも 本気の 稽古を 始めよう。'] : ['10位…。わたしの 背中が 見えたか。', '次は、全部の力で 相手をする。'])); else talk(g, 'byaku', '…負けた。1位は きみたちの ものだ。', 'こんなに 楽しい 相撲は、10年ぶりだった。'); } } // 世界番付の 節目
  const up = Math.max(...o.rows.map(x => divOf(x.to))); if (up > (g.top ?? 0)) { const was = stageNow(g); g.top = up; g.queue.push({ t: 'open', div: up }); if (stageNow(g) > was) newStage(g); if (b.m >= 24 && RIVSAY[up]) talk(g, 'rival', ...RIVSAY[up]); } // 段が上がるたび、部屋が立派になる
  if (b.m === 2) talk(g, 'oyakata', good ? '上出来だ！ しかし、まだまだ細いな。' : o.rows.some(x => x.w) ? '1つ勝てたな。だが、くやしさを忘れるな。' : 'くやしいか。その気持ちを忘れるな。', '土俵の外でも、強くなる方法はあるぞ。');
  if (b.m === 4 && !good) talk(g, 'okami', Math.max(...o.rows.map(x => x.w)) >= 3 ? 'あと1つでしたね…。来月は 商店街の大会が あるそうですよ。' : '先輩たちは 強いですね…。来月は 商店街の大会が あるそうですよ。');
  if (good && once(g, 'kachi')) { g.queue.unshift({ t: 'kachi', id: o.rows.find(x => x.w >= 4).id }); }
  if ((good || b.m >= 6) && once(g, 'lab')) { talk(g, 'oyakata', 'もらった★で、新しい稽古を考えるか。', '「メニュー」に「研究」がふえたぞ。', '★で、施設のレベルも 上げられる。建物を さわってみろ。'); }
  if (b.m >= 6 && once(g, 'fan2')) { talk(g, 'fan', '場所を見ました！ 友だちにも すすめますね。'); openFac(g, 'nobori'); }
  const riv = b.rows.find(x => x.foes[5]?.rival); // 宿敵に勝ったか負けたかで、毎回 反応がある
  if (riv?.foes[5].ur) { const w = riv.marks[5]; if (w) g.done.urivWin = (g.done.urivWin ?? 0) + 1; talk(g, 'kuro', ...(w ? [['…まぶしい。', 'きみは、消えない 光なのか。'], ['わたしを 押した者は、はじめてだ。', '銀河の まん中で 待っている。'], ['ふしぎだ。負けたのに、すこし あたたかい。']] : [['…また 1つ、星が 消えた。'], ['わたしの 前では、時間も ゆっくり すすむ。', 'あわてず、強く なって 来い。'], ['いい 光だった。だが、まだ 小さい。']])[(b.m >> 1) % 3]); } else if (riv?.foes[5].wr) { const w = riv.marks[5]; if (w) g.done.wrivWin = (g.done.wrivWin ?? 0) + 1; talk(g, 'byaku', ...(w ? [['みごとな 相撲だ。', '次に 会う時まで、氷の上で 四股を ふんでいよう。'], ['…強い。', '遠くまで 来た かいが あったな。'], ['また 負けたか。ふしぎと、くやしさより 楽しさが 勝つ。']] : [['まだ 早い。', 'だが、筋は いい。'], ['世界の 風は つめたいだろう。', 'なれるまで、何度でも 来い。'], ['今日は わたしの 勝ちだ。', 'きみの部屋の ちゃんこ、うまそうだな。']])[(b.m >> 1) % 3]); } else if (riv) { if (riv.marks[5]) { if (once(g, 'beat')) g.queue.push({ t: 'beat', id: riv.id }); const n = g.done.rivWin = (g.done.rivWin ?? 0) + 1; talk(g, 'rival', ...(n === 1 ? [`うちの${RIVAL.name}に勝つとは…。`, '次は 本気を出させてもらうぞ。'] : n % 2 ? ['ええい、また負けたか！', '帰ったら 稽古だ、稽古！'] : n % 4 ? ['まぐれが 2度も つづくものか…。', '…いや、強くなったな。みとめよう。'] : ['また やられたか。', 'お前の部屋と やる日が、楽しみに なってきたぞ。']));  } else talk(g, 'rival', ...(b.m === 8 ? ['どうだ、これが相撲というものだ。', '出直してこい。わっはっは。'] : b.m === 18 ? ['一年たっても、その程度か。', '来月 うちへ来い。稽古を つけてやる。'] : [g.done.beat ? ['見たか。借りは返したぞ。'] : ['まだまだだな。', 'だが…少しは 強くなったようだ。'], ['今日のところは うちの勝ちだ。', 'また 腕をみがいて来い。'], [`${RIVAL.name}も、毎日 稽古しているのだ。`, 'かんたんには 負けんよ。'], ['いい相撲だった。', '…おっと、今のは 聞かなかったことにしろ。']][(b.m >> 1) % 4])); }
  const bs = b.rows.find(x => x.foes[6]?.boss != null); if (bs) { const s = bs.foes[6].boss; if (bs.marks[6] && once(g, 'boss' + s)) { const st = [10, 40, 0, 200][s]; g.star += st; g.fame += 10; g.queue.push({ t: 'boss', id: bs.id, s, star: st }); } }
  if (b.m === 8 && once(g, 'third')) g.queue.push({ t: 'join', key: withRng(g, R => R.pick(EATER.filter(k => !g.riki.some(r => r.key === k) && !g.old.some(o => o.key === k)))) });
  if (b.m === 18 && once(g, 'waza')) { talk(g, 'oyakata', '力だけでは まだ足りん。技を みがくんだ。'); g.open.drill.push('waza'); g.queue.push({ t: 'new', kind: 'drill', key: 'waza' }); }
  if (b.m % 12 === 10) talk(g, 'okami', good ? 'いい年の終わりになりましたね。' : 'あと少し…。でも、来た日とは 別人みたいです。', '来月は、みんなで もちつきですよ。');
}

// ── 話を送る。選ぶものは arg で受け取る
export function ack(g, arg) {
  const q = g.queue.shift(); if (!q) return; if (q.t === 'title') g.heya = String(arg?.heya || '').trim().slice(0, 6) || 'はらぺこ部屋';
  if (q.t === 'pick') { const r = newRiki(g, q.keys.includes(arg?.key) ? arg.key : q.keys[0], 'start'); if (arg?.name) r.name = cut(arg.name); r.x = 8; r.y = 5.6; g.riki.push(r); if (arg?.first) g.riki[0].name = cut(arg.first); g.queue.unshift({ t: 'talk', who: 'oyakata', lines: [`${g.riki[0].name}と ${r.name}か。いい名だ。`, 'さあ、稽古を始めるぞ！'] }); }
  if (q.t === 'join') { const r = newRiki(g, q.key, 'third'); if (arg?.name) r.name = cut(arg.name); r.x = land(g)[0] / 2; r.y = land(g)[1] + .5; g.riki.push(r); }
  if (q.t === 'camp') { const c = CAMP[arg?.key] && g.money >= CAMP[arg.key].yen ? CAMP[arg.key] : CAMP.home; g.money -= c.yen; const out = []; withRng(g, R => { for (const r of g.riki) { const o = {}; const big = Math.max(1, (monthOf(g) - 8) / 9, monthOf(g) >= 60 ? total(r) / 4 * .012 : 0); for (const [k, v] of Object.entries(c.up ?? {})) { o[k] = Math.max(2, Math.round(v * big * r.gift[k] + R.next() * 2)); r.ab[k] += o[k]; } r.tired = c.up ? Math.min(100, r.tired + 20) : 0; if (c.ki) { r.ki = Math.min(kiMax(g), r.ki + c.ki); o.ki = c.ki; } out.push({ id: r.id, o }); } }); g.queue.unshift({ t: 'camped', n: tripOf(g, arg?.key && CAMP[arg.key] === c ? arg.key : 'home', c).n, out }); }
  if (q.t === 'scout') { const k = q.keys.includes(arg?.key) && !known(g, arg.key) ? arg.key : null, late = () => { /* えらばなかった人は 待つ */ for (const x of q.keys) if (!g.wait.includes(x) && !known(g, x)) g.wait.push(x); }; g.wait ??= []; const fee = k && feeOf(q, k); if (k && g.money >= fee) { if (g.riki.length >= menMax(g) && arg.out) { const v = graduate(g, arg.out); if (v) g.queue.unshift({ t: 'sotsu', ...v }); } if (g.riki.length < menMax(g)) { g.money -= fee; enter(g, k, arg.name); const rest = q.keys.filter(x => x !== k); if (rest.length) g.queue.splice(g.queue[0]?.t === 'sotsu' ? 1 : 0, 0, { t: 'scout', keys: rest, more: 1, call: q.call }); } } late(); g.wait = g.wait.filter(x => !known(g, x)); }
  if (q.t === 'sotsu' && q.o.best >= WORLD - 1 && q.o.sk && g.riki.length) g.queue.unshift({ t: 'tsugu', key: q.o.key, name: q.o.name, look: q.o.look, maw: q.o.maw, kg: q.o.kg, lv: Math.max(3, Math.round(q.o.sk * .6)), give: Object.fromEntries(AK.map(k => [k, Math.round(q.o.ab[k] * .12)])) }); // 引退した横綱の 技を つぐ
  if (q.t === 'tsugu') { const r = rOf(g, arg?.id) ?? best(g); r.sk ??= { lv: 1, n: 0 }; r.sk2 = { key: q.key, lv: q.lv, n: 0 }; for (const k of AK) r.ab[k] += q.give[k]; g.queue.unshift({ t: 'tsugare', id: r.id, key: q.key, lv: q.lv, give: q.give, from: q.name }); }
  if (q.t === 'letter') for (const r of g.riki) r.ki = Math.max(r.ki, kiMax(g)); // うれしくて 気力が みなぎる
  if (q.t === 'order') setOrder(g, arg?.ids);
  if (q.t === 'junkai') { const k = JUNKAI[arg?.key] ? arg.key : 'yu', out = []; const yr = Math.max(1, yearOf(g) - 1); if (k === 'minato') g.money += portYen(g); if (k === 'shiro') g.fame += 25; for (const r of g.riki) { const o = {}; if (k === 'yu') for (const a of AK) { o[a] = Math.round(Math.max((4 + r.gift[a] * 2) * yr ** 1.3, monthOf(g) >= 60 ? r.ab[a] * .03 : 0)); r.ab[a] += o[a]; } r.tired = 0; out.push({ id: r.id, o }); } g.queue.unshift({ t: 'camped', n: `${tripOf(g, k, JUNKAI[k]).n}へ 巡業`, out, give: k === 'minato' ? `お金 +${portYen(g).toLocaleString()}円` : JUNKAI[k].give, ok: '楽しい旅だった！' }); }
  if (q.t === 'year' && arg?.stop) g.over = true;
}
const cut = s => String(s).trim().slice(0, 6) || '名無し'; export const rename = (g, id, s) => { const r = rOf(g, id); if (r) r.name = cut(s); };
export { rankName };
