// 記録の引っこし。記録を文字にする・文字から戻す。前後に目印、まん中に確かめの数をつけて、とちゅうで切れた文字を見つける
const crc = s => { let c = 0x811c9dc5; for (let i = 0; i < s.length; i++) c = Math.imul(c ^ s.charCodeAt(i), 16777619) >>> 0; return c.toString(36); };
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const run = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
export async function pack(g) {
  const u = new TextEncoder().encode(JSON.stringify(g)); let k = 'A', d = u;
  try { d = await run(u, new CompressionStream('deflate-raw')); k = 'Z'; } catch { d = u; /* 古い機種は ちぢめずに そのまま */ }
  const s = b64(d); return `DOSUKOI.${k}.${crc(s)}.${s}.OWARI`;
}
// 読めなければ null。前後に よけいな文や 改行が まざっていてもよい
export async function unpack(text) {
  try {
    const m = String(text).slice(0, 400000).replace(/\s+/g, '').match(/DOSUKOI\.([AZ])\.([0-9a-z]+)\.([\w-]+)\.OWARI/); if (!m || crc(m[3]) !== m[2]) return null;
    const u = un64(m[3]), g = JSON.parse(new TextDecoder().decode(m[1] === 'Z' ? await run(u, new DecompressionStream('deflate-raw')) : u));
    return g?.v === 2 && Number.isFinite(g.t) && Array.isArray(g.riki) && g.riki.length && Array.isArray(g.fac) && Array.isArray(g.queue) ? g : null;
  } catch { return null; }
}
