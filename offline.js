const CACHE = "sumo-beya-f2c0ae2c1595", FILES = ["./","fonts/OFL.txt","fonts/fonts.css","icons/180.png","icons/192.png","icons/512.png","js/arena.js","js/audio/notes.js","js/audio/sfx.js","js/audio/synth.js","js/big.js","js/bout.js","js/core.js","js/data.js","js/dom.js","js/face.js","js/facs.js","js/main.js","js/move.js","js/paint.js","js/rng.js","js/saves.js","js/scene.js","js/sprites.js","js/venue.js","manifest.webmanifest","offline.css","offline.js","style.css"];
// ホーム画面に置く版だけで動く部品。CACHE と FILES は tools/offline.mjs が先頭に書き足す
const el = (tag, text = '', at = {}) => Object.assign(document.createElement(tag), { textContent: text }, at);
const phone = 'standalone' in navigator && (navigator.maxTouchPoints > 0 || 'ontouchend' in document), installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; // standalone があるのは iPhone・iPad だけ
let bar = null; const say = (t, ms = 6000) => { bar?.remove(); bar = el('p', t, { id: 'offline' }); bar.setAttribute('role', 'status'); document.body.append(bar); const b = bar; if (ms) setTimeout(() => b.remove(), ms); };

// ホーム画面から開いた時と Safari で開いた時は、記録の置き場が別になる。Safari では先に追加の仕方を出す
if (phone && !installed) {
  const box = el('section', '', { id: 'setup' }), paper = el('div'), ol = el('ol');
  for (const [a, b] of [['1. 下の「共有」を おす', '（四角から 矢印が 出た しるし）'], ['2.「ホーム画面に追加」を えらぶ', ''], ['3. できた しるしから 開く', '']]) { const li = el('li'); li.append(el('b', a), b ? ' ' + b : ''); ol.append(li); }
  const go = el('button', 'ここで そのまま 遊ぶ', { onclick: () => box.remove() }); paper.append(el('h2', 'ホーム画面に 置くと、記録が 消えにくくなります'), ol, el('p', 'Safariで 遊んだ記録と、ホーム画面で 遊んだ記録は 別々です。はじめから ホーム画面で 遊ぶのが おすすめです。'));
  box.append(el('img', '', { src: 'icons/192.png', alt: '' }), paper, go); document.body.append(box);
}
prepare();

async function prepare() {
  navigator.storage?.persist?.().catch(() => {});
  if (!navigator.serviceWorker) return;
  try {
    const reg = await limit(navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }), 60000), had = !!reg.active;
    const waiting = () => say('新しい版が 入りました。\nアプリを 終了して 開き直すと 切りかわります。', 9000);
    reg.addEventListener('updatefound', () => { const w = reg.installing, old = !!reg.active; w?.addEventListener('statechange', () => { if (w.state === 'installed' && old) waiting(); }); });
    const first = reg.active ? null : reg.installing, failed = new Promise((_, no) => first?.addEventListener('statechange', () => { if (first.state === 'redundant') no(new Error('install')); }));
    if (!reg.active && !reg.waiting && (!first || first.state === 'redundant')) throw new Error('install');
    await limit(Promise.race([navigator.serviceWorker.ready, failed]), 60000);
    // 「入ったはず」で終わらせず、1つずつ有るかを見る
    const c = await caches.open(CACHE), has = async () => (await Promise.all(FILES.map(f => c.match(f, { ignoreVary: true })))).every(Boolean);
    if (!await has()) { await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))); if (!await has()) throw new Error('missing'); }
    document.documentElement.dataset.offline = 'ok'; if (reg.waiting) waiting(); else if (!had && installed) say('準備が できました。通信なしでも 遊べます。');
  } catch { document.documentElement.dataset.offline = 'ng'; if (installed) say('まだ 通信なしでは 遊べません。\nつながる所で もう一度 開いてください。'); }
}
function limit(p, ms) { return Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]); }
