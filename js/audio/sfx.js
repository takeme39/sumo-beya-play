// 効果音。曲と濁らないよう、音の高さはハ長調の中から選ぶ。
import { freq } from './notes.js';

// 木琴のような音: 丸い基音に、すぐ消える高い響きを少しだけ足す
const wood = (n, at, len, vol) => [
  { type: 'sine', f: freq(n), at, len, vol, attack: .004 },
  { type: 'sine', f: freq(n) * 4, at, len: Math.min(.05, len / 3), vol: vol * .12, attack: .002 },
];
// iPhoneのスピーカーは低音が出ない。低すぎると聞こえないので、中くらいの高さにする
const thud = (f, to, len, vol) => [{ type: 'triangle', f, to, at: 0, len, vol, attack: .004 }];

// 音量は tests/loudness.mjs で、曲に埋もれない幅に入るよう合わせてある
const run = (notes, gap, len, vol) => notes.flatMap((n, i) => wood(n, i * gap, i === notes.length - 1 ? len * 2.5 : len, vol));

// 音量は tests/loudness.mjs で、曲に埋もれない幅に入るよう合わせてある。組は本人が選んだ「もっきん」だけ残した
export const SFX_SETS = {
  wood: {
    ok: wood('G5', 0, .16, .13),
    move: wood('E5', 0, .09, .1),
    pop: wood('C5', 0, .07, .06),
    crit: run(['G5', 'C6'], .05, .12, .11),
    boom: [...thud(300, 180, .2, .2), ...run(['C5', 'E5', 'G5', 'C6', 'E6'], .05, .16, .12)],
    good: run(['C5', 'E5', 'G5'], .08, .16, .12),
    great: run(['C5', 'E5', 'G5', 'E5', 'G5', 'C6'], .09, .18, .13),
    poor: run(['E5', 'C5'], .14, .2, .12),
    up: run(['G5', 'A5', 'B5', 'D6'], .08, .18, .12),
    attack: thud(420, 640, .14, .18),
    miss: thud(420, 220, .2, .19),
  },
};

export function playSfx(ctx, out, pulse, set, name, t0) {
  for (const n of SFX_SETS[set]?.[name] ?? []) {
    const osc = ctx.createOscillator(), g = ctx.createGain(), t = t0 + n.at, end = t + n.len;
    n.type === 'pulse' ? osc.setPeriodicWave(pulse) : osc.type = n.type;
    osc.frequency.setValueAtTime(n.f, t);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, end);
    // 急に鳴らして急に切るとプチッという雑音になる。必ずなめらかに立ち上げ、自然に消す
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(n.vol, t + n.attack);
    g.gain.exponentialRampToValueAtTime(.0005, end);
    g.gain.linearRampToValueAtTime(0, end + .01);
    if (n.lowpass) {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = n.lowpass;
      osc.connect(lp); lp.connect(g); osc.onended = () => { lp.disconnect(); g.disconnect(); };
    } else { osc.connect(g); osc.onended = () => g.disconnect(); }
    g.connect(out); osc.start(t); osc.stop(end + .02);
  }
}
