// 数値と文章。釣り合いのつまみは TUNE に集める。名前は全部架空。
export const AB = { p: '力', w: '技', a: '足腰', k: '気合' }, AK = ['p', 'w', 'a', 'k'];
export const TPM = 90;            // 1か月のこま数（1こま0.5秒 → 45秒）
export const DAY0 = 8, NIGHT = 76; // この間が昼
export const TUNE = { auto: .85, kiMonth: 10, great: .14, scale: 9, foe: [139, 170, 285, 520, 2100, 4400, 8000, 9200, 10800, 17000, 27000, 74000], mix: [[.2, .33, .55, .78, .95, 1.05, 1.15], [.7, .79, .88, .97, 1.05, 1.18, 1.7]], rank: [0, 0, 0, 0, 8, 15, 24, 40], step: [1, 1, 1, .4, .3], yusho: 7, weak: .7, read: 1.3, deep: 3.4, fire: .7, fireKi: 3, hot: 1.5, food: 1400, aid: 2500, fanBuy: [170, 360], prize: [800, 7000, 20000], koen: [6500, 100], town: [1, 4.4, 8, 14], team: [.66, .76, .87, .97], wteam: [.6, .7, .8, .92] };
export const HOUSES = [0, 45000, 120000], // 母屋の建て替え(2階建て)と 別館
   SHITAKU = 3000; // 新弟子の支度金は ★1つにつき
// 卒業した弟子の仕事。いちばん得意な能力で決まり、町から部屋を助ける。v=その人の大きさ(1〜)
export const JOB = {
  p: { n: '引っこし屋', note: v => `毎月 お金 +${Math.round(v * 1200).toLocaleString()}円`, say: '重い物は まかせてください！' },
  w: { n: '相撲教室', note: v => `毎月 ★ +${Math.round(v)}`, say: '子どもたちに 相撲を教えます！' },
  a: { n: '魚屋', note: v => `食費が ${Math.round(v * 6)}% へる`, say: 'いい魚を 毎日とどけます！' },
  o: { n: '部屋の親方', note: v => `特別稽古の のび +${Math.round(v * 3)}%`, say: 'これからは、教える番です。部屋に のこります！' }, // 横綱まで行った人だけ
  k: { n: '太鼓屋', note: v => `見物客が ふえる（人気 +${Math.round(v * 8)}）`, say: '町じゅうに 太鼓をひびかせます！' },
};
// 大きな建物。部屋の外の 町に建つ
export const BIG = {
  bus: { n: '応援バス', yen: 150000, star: 0, div: 2, note: '町の人が 応援に 来てくれる。場所で もらう★が ふえる', eff: '場所の ★ 1.5倍' },
  jinja: { n: '相撲神社', yen: 400000, star: 150, div: 4, note: '部屋のうしろに建つ。「大成功」が 出やすくなり、おまかせ稽古も よく効く。毎月 おさいせんも 入る', eff: '大成功 +10%　毎月 おさいせん' },
  onsen: { n: '大温泉', yen: 1000000, star: 400, div: 6, note: '町に 湯けむりが上がる。弟子の疲れが たまらなくなり、気力の上限も ふえる', eff: '疲れ 半分　気力の上限 +10' },
  plane: { n: '飛行機', yen: 2800000, star: 500, div: 9, note: '部屋の みんなで 海の向こうへ。横綱が「世界場所」に 出られるように なる', eff: '世界の 舞台が ひらく' },
  koku: { n: '自前の 国技館', yen: 10000000, star: 3000, div: 10, note: '部屋の となりに 建つ、世界一 りっぱな 稽古場。特別稽古が とても よく効く', eff: '特別稽古の のび 1.2倍' },
};
// 年齢。能力は下がらない。31歳からは伸びがゆっくり
export const ageOf = a => a <= 24 ? { n: '伸び盛り', g: 1, s: 1, rest: 55 } : a <= 30 ? { n: '全盛期', g: .9, s: 1.25, rest: 55 } : { n: 'ベテラン', g: .65, s: 1.1, rest: 38 };

export const SIZE = [92, 112, 136, 168, 198]; // 体重がこれを超えると体の絵が1段大きくなる
export const sizeOf = kg => SIZE.filter(x => kg >= x).length;

export const RANKS = [ // [名前, 枚数]
  ['序ノ口', 20], ['序二段', 30], ['三段目', 30], ['幕下', 30], ['十両', 14], ['前頭', 16], ['小結', 1], ['関脇', 1], ['大関', 1], ['横綱', 1], ['世界', 100]];
export const WORLD = 144; // ここから上は 世界番付（100位〜1位）。横綱だけが 入れる
export const TOTAL = RANKS.reduce((n, r) => n + r[1], 0);
// pos: 0がいちばん下。数字が増えるほど上
export function rankName(pos) { let p = pos; for (const [n, c] of RANKS) { if (p < c) return n === '世界' ? `世界 ${c - p}位` : c > 1 ? `${n} ${c - p}枚目` : n; p -= c; } return '横綱'; }
export const divOf = pos => { let p = pos; for (let i = 0; i < RANKS.length; i++) { if (p < RANKS[i][1]) return i; p -= RANKS[i][1]; } return 10; };
export const divStart = d => RANKS.slice(0, d).reduce((n, r) => n + r[1], 0);

export const STANCE = { o: { n: '押す', use: { p: .6, k: .15 }, kg: .12, win: ['押し出し', '突き出し', '電車道'] }, y: { n: '組む', use: { w: .35, a: .35 }, kg: .1, win: ['寄り切り', '上手投げ', 'つり出し'] }, h: { n: 'かわす', use: { w: .35, k: .4 }, kg: 0, win: ['はたき込み', '引き落とし', '肩すかし'] } };
// 得意技。弟子ごとに1つ。st の構えで気合を入れると出る。fx は取組の動き
export const SKILL = {
  first: { n: 'ねばり寄り', st: 'y', fx: 'rush', say: 'はなさない！' }, a: { n: '岩なだれ', st: 'o', fx: 'fly', say: 'くずれろ！' }, b: { n: 'くるくる投げ', st: 'y', fx: 'spin', say: 'まわれ まわれ！' }, c: { n: '夕立ぬけ', st: 'h', fx: 'dash', say: 'こっちだ！' }, third: { n: '大なべ落とし', st: 'y', fx: 'slam', say: 'ふたをしろ！' },
  n1: { n: '丸太づき', st: 'o', fx: 'fly', say: 'どーん！' }, n2: { n: '俵がため', st: 'y', fx: 'slam', say: 'おもいぞ！' }, vet: { n: '時計まわし', st: 'h', fx: 'spin', say: '時間だよ' }, n3: { n: '風きり', st: 'h', fx: 'dash', say: 'おそい！' }, n4: { n: '石橋くずし', st: 'y', fx: 'rush', say: 'たしかめた！' }, n5: { n: '雷おとし', st: 'o', fx: 'slam', say: 'ごろごろ、どん！' },
  n6: { n: '火花返し', st: 'h', fx: 'spin', say: 'ぱちぱちっ！' }, n7: { n: '寝たふり寄り', st: 'y', fx: 'rush', say: '…起きた！' }, n8: { n: '二階投げ', st: 'h', fx: 'slam', say: '上から 失礼！' }, n9: { n: '大波', st: 'o', fx: 'fly', say: 'ざっぱーん！' },
  m1: { n: '柱たおし', st: 'y', fx: 'slam', say: 'うごかぬ！' }, m2: { n: '月かげ', st: 'h', fx: 'dash', say: '…そこ。' }, m3: { n: '早がね', st: 'o', fx: 'fly', say: 'かんかんかん！' }, d1: { n: '大汽笛', st: 'o', fx: 'fly', say: 'ぼおーーっ！' }, d2: { n: '煙だま', st: 'h', fx: 'dash', say: '…どろん。' }, d3: { n: 'どんぐり落とし', st: 'y', fx: 'slam', say: 'がおーっ！' }, d4: { n: '水かき投げ', st: 'y', fx: 'spin', say: '皿は こぼさん！' }, d5: { n: '大雪ころがし', st: 'o', fx: 'rush', say: 'ごろごろごろ…' },
  d6: { n: 'だまれ、死ね', st: 'y', fx: 'slam', say: 'だまれ！' },
  d7: { n: 'バナナ大回転', st: 'h', fx: 'spin', say: 'ウキーーッ！！' },
  m4: { n: '山くずし', st: 'o', fx: 'fly', say: 'どっせーい！' }, m5: { n: '四十八まがり', st: 'y', fx: 'spin', say: 'まがります！' },
};
// 相手の弱い所に きく構え
export const HIT = { o: 'a', y: 'w', h: 'k' };
export const CLUE = { // 取組の前に見える手がかり。like=好きな形、weak=弱い所
  like: { o: ['前へ出る足が 速い', '突っぱるのが 好き', '立ち合いで 突っこんでくる'], y: ['まわしを 取りたがる', 'がっちり つかまえに来る', '胸を合わせるのが 好き'], h: ['横へ 動くのが うまい', 'まともに 当たってこない', 'ひらりと 身をかわす'] },
  weak: { a: ['足もとが ふらつく', 'ひざが 細くて 弱い'], w: ['不器用で 力まかせ', '細かい技は 苦手'], k: ['あわてると 前のめり', '気が短くて いらいら'] },
};
export const BEATS = { o: 'y', y: 'h', h: 'o' }; // 押す→組む→かわす→押す

export const DESHI = {
  first: { star: 2, name: '豆の海', age: 19, maw: '#f2f2f2', ab: { p: 9, w: 9, a: 10, k: 11 }, gift: { p: 1, w: 1, a: 1.1, k: 1.1 }, kg: 82, eat: 1.15, like: 'y', look: 0, note: 'ねばり強い。よく食べる' },
  a: { star: 2, name: '岩ごろう', age: 20, maw: '#d2382d', ab: { p: 13, w: 6, a: 9, k: 9 }, gift: { p: 1.35, w: .8, a: 1, k: .9 }, kg: 88, eat: 1.1, like: 'o', look: 1, note: '力じまん。細かい事は苦手' },
  b: { star: 2, name: '小まわり', age: 18, maw: '#3f9a52', ab: { p: 7, w: 13, a: 9, k: 8 }, gift: { p: .85, w: 1.35, a: 1, k: .95 }, kg: 74, eat: .95, like: 'y', look: 2, note: '器用で、覚えが早い' },
  c: { star: 2, name: 'はやぶさ', age: 19, maw: '#e08a1e', ab: { p: 7, w: 9, a: 9, k: 13 }, gift: { p: .85, w: 1.05, a: 1, k: 1.35 }, kg: 76, eat: .95, like: 'h', look: 3, note: '負けん気が強く、すばしこい' },
  third: { star: 2, name: '大なべ', age: 18, maw: '#7a4bc0', ab: { p: 32, w: 18, a: 28, k: 18 }, gift: { p: 1.3, w: 1, a: 1.2, k: 1 }, kg: 118, eat: 1.4, like: 'o', look: 4, note: '食べる量は3人前。体は最初から大きい' },
  n1: { star: 3, name: '丸太ん棒', age: 20, maw: '#2f62c9', ab: { p: 62, w: 34, a: 46, k: 38 }, gift: { p: 1.5, w: .85, a: 1.1, k: .9 }, kg: 112, eat: 1.15, like: 'o', look: 5, note: '丸太を かついで育った 力持ち' },
  n2: { star: 2, name: '米だわら', age: 19, maw: '#b8862c', ab: { p: 44, w: 36, a: 58, k: 40 }, gift: { p: 1.1, w: .95, a: 1.4, k: 1.05 }, kg: 126, eat: 1.4, like: 'y', look: 6, note: 'ごはんが 大好き。どっしり動かない' },
  vet: { star: 2, full: .4, name: '古時計', age: 28, maw: '#5a5a68', ab: { p: 96, w: 118, a: 92, k: 104 }, gift: { p: .85, w: 1.1, a: .85, k: 1.05 }, kg: 138, eat: 1, like: 'h', look: 13, note: '28歳の ベテラン。すぐに強いが、伸びは ひかえめ' },
  n3: { star: 3, name: 'つむじ風', age: 18, maw: '#1f9a9a', ab: { p: 34, w: 50, a: 40, k: 58 }, gift: { p: .85, w: 1.3, a: .95, k: 1.45 }, kg: 92, eat: .95, like: 'h', look: 8, note: 'とにかく 足が速い。落ちつきはない' },
  n4: { star: 2, name: '石橋', age: 21, maw: '#8a4a2a', ab: { p: 46, w: 56, a: 52, k: 36 }, gift: { p: 1, w: 1.4, a: 1.2, k: .9 }, kg: 108, eat: 1.05, like: 'y', look: 7, note: '用心ぶかく、技を こつこつ みがく' },
  n5: { star: 3, name: '雷太鼓', age: 22, maw: '#d8a01e', ab: { p: 58, w: 38, a: 40, k: 56 }, gift: { p: 1.3, w: .9, a: 1, k: 1.3 }, kg: 118, eat: 1.15, like: 'o', look: 14, note: '声が大きい。土俵で いちばん目立つ' },
  n6: { star: 2, name: '線香花火', age: 18, maw: '#e2c12a', ab: { p: 36, w: 44, a: 38, k: 60 }, gift: { p: .9, w: 1.1, a: 1, k: 1.35 }, kg: 88, eat: 1, like: 'h', look: 15, note: '火がつくと 早い。ときどき 燃えつきる' },
  n7: { star: 2, name: 'たぬき寝', age: 23, maw: '#7d5a3a', ab: { p: 50, w: 42, a: 64, k: 30 }, gift: { p: 1.1, w: 1, a: 1.35, k: .8 }, kg: 130, eat: 1.3, like: 'y', look: 16, note: '寝ているようで、起きている' },
  n8: { star: 3, name: '高げた', age: 20, maw: '#3a8ad0', ab: { p: 48, w: 62, a: 44, k: 50 }, gift: { p: 1, w: 1.5, a: 1, k: 1.15 }, kg: 104, eat: 1, like: 'h', look: 17, note: '背が高く、相手の頭の上から 技を出す' },
  n9: { star: 3, name: '波のり', age: 19, maw: '#22b0c8', ab: { p: 52, w: 48, a: 58, k: 54 }, gift: { p: 1.15, w: 1.1, a: 1.35, k: 1.1 }, kg: 106, eat: 1.1, like: 'o', look: 18, note: '海で きたえた足腰。調子に のりやすい' },
  m1: { star: 4, div: 2, name: '大黒柱', age: 21, maw: '#1f3f7a', ab: { p: 82, w: 56, a: 86, k: 60 }, gift: { p: 1.55, w: 1, a: 1.6, k: 1.1 }, kg: 134, eat: 1.3, like: 'y', look: 19, note: '学生の大会で 優勝。どんと かまえる' },
  m2: { star: 4, div: 2, name: '月見草', age: 20, maw: '#c86aa0', ab: { p: 58, w: 92, a: 62, k: 74 }, gift: { p: 1.05, w: 1.7, a: 1.15, k: 1.4 }, kg: 108, eat: 1, like: 'h', look: 20, note: 'しずかな天才。技だけなら もう一人前' },
  m3: { star: 4, div: 3, name: '火の見', age: 19, maw: '#e0402a', ab: { p: 84, w: 60, a: 66, k: 98 }, gift: { p: 1.55, w: 1.1, a: 1.15, k: 1.6 }, kg: 122, eat: 1.15, like: 'o', look: 14, note: 'かっとなると 止まらない 突き押し' },
  m4: { star: 5, by: 'yusho', name: '山ひとつ', age: 20, maw: '#2f7a3a', ab: { p: 120, w: 80, a: 124, k: 88 }, gift: { p: 1.9, w: 1.3, a: 1.9, k: 1.4 }, kg: 158, eat: 1.4, like: 'o', look: 16, note: '10年に1人の 大きな体。まだ 本気を知らない' },
  m5: { star: 5, by: 'team', name: 'いろは坂', age: 18, maw: '#8a3ac0', ab: { p: 96, w: 138, a: 100, k: 130 }, gift: { p: 1.4, w: 2, a: 1.5, k: 1.9 }, kg: 118, eat: 1.1, like: 'y', look: 17, note: 'だれも読めない技を出す。10年に1人の天才' },
  // 何かをなしとげた ごほうびの弟子。full=入る時、いちばん強い兄弟子の何割の強さか
  d1: { star: 5, by: 'juryo', full: .5, name: '大汽船', age: 22, maw: '#1f5fa8', ab: { p: 150, w: 70, a: 130, k: 90 }, gift: { p: 2.1, w: 1, a: 1.7, k: 1.3 }, kg: 176, eat: 1.45, like: 'o', look: 21, note: '海の向こうから 船で来た 大男。とにかく でかい' },
  d2: { star: 5, by: 'maku', full: .5, name: 'かげろう', age: 19, maw: '#3a3a5a', ab: { p: 80, w: 130, a: 90, k: 150 }, gift: { p: 1.2, w: 1.8, a: 1.3, k: 2.2 }, kg: 98, eat: .95, like: 'h', perk: { st: 'h', v: .5 }, look: 22, note: '忍者の末えい。「かわす」が とくべつ うまい' },
  d3: { star: 6, by: 'makuyu', full: .55, name: 'はちみつ山', age: 18, maw: '#e0a020', ab: { p: 160, w: 60, a: 160, k: 100 }, gift: { p: 2.4, w: 1.1, a: 2.3, k: 1.4 }, kg: 190, eat: 1.5, like: 'y', look: 23, note: '山から下りてきた 熊。組んだら はなさない' },
  d4: { star: 6, by: 'tuna', full: .6, name: 'きゅうり丸', age: 18, maw: '#d84a3a', ab: { p: 100, w: 160, a: 130, k: 130 }, gift: { p: 1.6, w: 2.5, a: 2, k: 2 }, kg: 112, eat: 1, like: 'y', look: 24, note: '川から来た カッパ。昔から 相撲が 大好き' },
  d5: { star: 6, by: 'team3', full: .55, name: '根雪丸', age: 18, maw: '#d8402e', ab: { p: 130, w: 90, a: 150, k: 120 }, gift: { p: 2, w: 1.4, a: 2.4, k: 1.8 }, kg: 150, eat: 1.2, like: 'o', perk: { winter: 1, v: .9 }, look: 25, note: '門の前で 動きだした 雪だるま。11月と1月の場所に 強い' },
  d6: { star: 5, by: 'jinja', full: .75, name: 'まさきさん', age: 31, maw: '#7d8a5a', ab: { p: 110, w: 120, a: 110, k: 130 }, gift: { p: 2.3, w: 2.4, a: 2.2, k: 2.8 }, kg: 118, eat: 1.1, like: 'y', look: 26, note: '釣りと 山登りと ゴルフが 好き' },
  d7: { star: 7, by: 'world', full: 1.15, wild: 1, name: 'バナナ山', age: 18, maw: '#f3c33c', ab: { p: 200, w: 200, a: 200, k: 200 }, gift: { p: 3, w: 3, a: 3, k: 3 }, kg: 126, eat: 1.3, like: 'h', perk: { any: 1, v: .8 }, look: 32, note: 'ジャングルから来た チンパンジー。なにを やっても 強い' },
};

// 持ち味。遊ぶたびに 弟子1人に1つ くじで決まる。w=出やすさ
export const TRAIT = {
  ogui: { n: '大食い', note: '体重が ふえやすい', eat: 1.3, w: 1 },
  doryoku: { n: '努力家', note: '特別稽古の のびが 大きい', drill: 1.2, w: 1 },
  genki: { n: 'つかれ知らず', note: '疲れが たまりにくい', tire: .6, w: 1 },
  honban: { n: '本番に強い', note: '取組で 少し 有利', perk: .2, w: 1 },
  kiai: { n: '気力じまん', note: '気力が 毎月 3つ多く もどる', ki: 3, w: 1 },
  sojuku: { n: '早熟', note: 'はじめから 強いが、伸びは ひかえめ', ab: 1.35, gift: .94, w: 1 },
  taiki: { n: '大器晩成', note: 'はじめは 弱いが、よく伸びる', ab: .75, gift: 1.12, w: 1 },
  ichigei: { n: '一芸', note: 'いちばん得意な能力が ぐんと伸びる', best: 1.3, gift: .95, w: 1 },
  kin: { n: '金の卵', note: 'めったに いない才能。ぜんぶ よく伸びる', gift: 1.2, w: .5 },
};
// 最初の部屋に いるかもしれない弟子
export const STARTER = ['first', 'a', 'b', 'c', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9'], EATER = ['third', 'n2', 'n7'];

// 施設。w,d=ますの大きさ
export const FAC = {
  house: { n: '母屋', w: 6, d: 5, h: 58 },
  dohyo: { n: '稽古土俵', w: 5, d: 5, h: 5, seat: 4, gain: { p: 1, w: 1.5 }, flat: true, cost: 20000, keep: 300, note: '力と技が上がる' },
  shiko: { n: '四股の広場', w: 3, d: 3, h: 1, seat: 3, gain: { a: 1.8 }, flat: true, cost: 6000, keep: 100, note: '足腰が上がる' },
  chanko: { n: 'ちゃんこ場', w: 3, d: 3, h: 24, seat: 3, eat: 4.5, rest: 22, cost: 8000, keep: 300, note: '体重がふえて、疲れがとれる' },
  teppo: { n: '鉄砲柱', w: 2, d: 2, h: 26, seat: 1, gain: { p: 2.2 }, cost: 9000, keep: 100, note: '力がよく上がる' },
  zazen: { n: '座禅の石', w: 2, d: 2, h: 10, seat: 1, gain: { k: 2.2 }, rest: 6, cost: 9000, keep: 100, note: '気合がよく上がる' },
  dango: { n: 'だんご屋', w: 2, d: 2, h: 26, shop: true, cost: 10000, keep: 200, note: '見物客がお金を落とす' },
  furo: { n: '大きな風呂', w: 3, d: 3, h: 14, seat: 2, rest: 55, cost: 26000, keep: 500, note: '疲れがいっきにとれる' },
  nobori: { n: 'のぼり旗', w: 1, d: 1, h: 34, fame: 4, thru: true, cost: 2500, keep: 0, note: '見物客がふえる' },
  miyage: { n: 'みやげ屋', w: 3, d: 2, h: 28, shop: true, price: 1.9, cost: 32000, keep: 500, note: 'だんご屋より 高い物が売れる' },
  iwa: { n: '力くらべの大岩', w: 2, d: 2, h: 30, seat: 1, gain: { p: 3, a: 2.4 }, cost: 30000, keep: 200, note: '力と足腰が ぐんと上がる' },
  taki: { n: '修行の滝', w: 3, d: 3, h: 46, seat: 2, gain: { k: 2.8, w: 2.4 }, cost: 36000, keep: 300, note: '気合と技が ぐんと上がる' },
  matsu: { n: '松の木', w: 1, d: 1, h: 26, fame: 2, thru: true, cost: 1200, keep: 0, note: '庭がりっぱになる' },
};

// 建物の組み合わせ。a と b が となり（角でもよい）にあると効く
export const COMBO = [
  { k: 'mou', a: 'dohyo', b: 'teppo', n: '猛稽古場', up: { p: 1.3 }, note: '力の伸び 1.3倍' },
  { k: 'kage', a: 'shiko', b: 'matsu', n: '木かげの四股場', up: { a: 1.3 }, note: '足腰の伸び 1.3倍' },
  { k: 'shin', a: 'dohyo', b: 'zazen', n: '心技の間', up: { w: 1.3, k: 1.3 }, note: '技と気合の伸び 1.3倍' },
  { k: 'kutu', a: 'chanko', b: 'furo', n: 'くつろぎ処', up: { kg: 1.3, rest: 1.3 }, note: '体重の増え方と 疲れの回復 1.3倍' },
  { k: 'mei', a: 'dango', b: 'nobori', n: '名物だんご', up: { yen: 1.5 }, note: 'だんご屋のもうけ 1.5倍' },
];

// 特別稽古
export const DRILL = {
  shiko100: { n: '四股百回', up: { a: 3 }, ki: 4, yen: 300, open: true },
  suriashi: { n: 'すり足', up: { w: 2, a: 1 }, ki: 4, yen: 300, open: true },
  tire: { n: 'タイヤ引き', up: { p: 3 }, ki: 4, yen: 300, open: true },
  sunrise: { n: '朝日に さけぶ', up: { k: 3 }, ki: 4, yen: 100, open: true },
  donburi: { n: 'どんぶり十杯', kg: 3, ki: 5, yen: 900 },
  butsukari: { n: 'ぶつかり稽古', up: { p: 3, a: 3 }, ki: 6, yen: 700 },
  video: { n: '名勝負の研究', up: { w: 3, k: 3 }, ki: 6, yen: 700 },
  sanban: { n: '百番げいこ', up: { p: 4, w: 4 }, ki: 7, yen: 1500 },
  giwa: { n: '土俵ぎわ特訓', up: { a: 5, k: 5 }, ki: 7, yen: 2000 },
  yamagomori: { n: '山ごもり', up: { p: 6, w: 6 }, ki: 8, yen: 4000 },
  arashi: { n: '嵐の中の四股', up: { a: 8, k: 8 }, ki: 9, yen: 4500 },
  kata: { n: '横綱の型', up: { p: 6, w: 6, a: 6, k: 6 }, ki: 9, yen: 7000 },
  sekai: { n: '世界一周げいこ', up: { p: 9, w: 9, a: 9, k: 9 }, ki: 10, yen: 18000 },
  waza: { n: '技みがき', note: '技がのびて、得意技のレベルも 上がる', up: { w: 3 }, sk: 1, ki: 5, yen: 1200 },
};

export const STUDY = {
  donburi: { n: 'どんぶり十杯', star: 4, give: ['drill', 'donburi'], note: '新しい特別稽古。体重がふえる' },
  zazen: { n: '座禅の石', star: 6, give: ['fac', 'zazen'], note: '新しい施設。気合が上がる' },
  nabe: { n: 'ひみつの大なべ', star: 8, give: ['mod', 'nabe'], note: 'ちゃんこの体重アップが 1.5倍' },
  butsukari: { n: 'ぶつかり稽古', star: 10, give: ['drill', 'butsukari'], note: '新しい特別稽古。力と足腰' },
  mitarashi: { n: '特大みたらし', star: 8, give: ['mod', 'mitarashi'], note: 'だんご屋のもうけが 1.6倍' },
  sanban: { n: '百番げいこ', star: 16, div: 1, give: ['drill', 'sanban'], note: '新しい特別稽古。力と技' },
  iwa: { n: '力くらべの大岩', star: 20, div: 1, give: ['fac', 'iwa'], note: '新しい施設。力と足腰' },
  noren: { n: '名入りの のれん', star: 14, div: 1, give: ['mod', 'noren'], note: '見物客が ぐんとふえる' },
  taki: { n: '修行の滝', star: 30, div: 2, give: ['fac', 'taki'], note: '新しい施設。気合と技' },
  giwa: { n: '土俵ぎわ特訓', star: 26, div: 2, give: ['drill', 'giwa'], note: '新しい特別稽古。足腰と気合' },
  yamagomori: { n: '山ごもり', star: 40, div: 3, give: ['drill', 'yamagomori'], note: '新しい特別稽古。力と技が ぐんと上がる' },
  makimono: { n: '得意技の巻物', star: 50, div: 3, give: ['mod', 'makimono'], note: '得意技の きき目が 1.3倍' },
  takuhai: { n: '力士みやげの宅配', star: 36, div: 3, give: ['mod', 'takuhai'], note: 'お店のもうけが 1.5倍' },
  goku1: { n: '稽古の極意', star: 80, div: 3, give: ['mod', 'goku1'], note: '特別稽古のレベルが 12まで 上がるように なる' },
  goku2: { n: '稽古の奥義', star: 200, div: 4, give: ['mod', 'goku2'], note: '特別稽古のレベルが 15まで 上がるように なる' },
  arashi: { n: '嵐の中の四股', star: 160, div: 4, give: ['drill', 'arashi'], note: '新しい特別稽古。足腰と気合が 大きく上がる' },
  lv12: { n: '匠の道具', star: 260, div: 5, give: ['mod', 'lv12'], note: '施設のレベルが 12まで 上がるように なる' },
  noren2: { n: '部屋の大のれん', star: 220, div: 5, give: ['mod', 'noren2'], note: 'お店のもうけが 1.5倍' },
  kata: { n: '横綱の型', star: 480, div: 7, give: ['drill', 'kata'], note: '新しい特別稽古。4つの能力が ぜんぶ上がる' },
  sekai: { n: '世界一周げいこ', star: 900, div: 10, give: ['drill', 'sekai'], note: '新しい特別稽古。4つの能力が ぜんぶ 大きく上がる' },
  goku3: { n: '稽古の真髄', star: 2500, div: 10, give: ['mod', 'goku3'], note: '特別稽古のレベルが 18まで 上がるように なる' },
  lv15: { n: '世界の匠の技', star: 3500, div: 10, give: ['mod', 'lv15'], note: '施設のレベルが 15まで 上がるように なる' },
  video: { n: '名勝負の研究', star: 12, give: ['drill', 'video'], note: '新しい特別稽古。技と気合' },
};

// 相手の名前。段ごとに分け、弱い方から並べる。同じ名前の人は、いつも同じ段の 同じくらいの強さ。最後の組は 前頭から横綱まで
export const NAMES = [
  ['ねぎ坊主', '寝ぐせ山', 'うたた寝', '早とちり', '寝言', '大あくび', 'おかわり', '三日坊主', '忘れ物', '朝ねぼう', '水たまり', '迷い道', 'かかし', 'つまみ食い', '豆電球', 'ひるね雲', '長電話', '二度寝山', '夜ふかし', '迷子富士', '寒がり丸'],
  ['下り坂', '湯どうふ', '茶わんむし', '植木ばち', '湯たんぽ', '風ぐるま', '猫じゃらし', '梅ぼし', '遠まわり', '長ぐつ', '竹ぼうき', '麦ごはん', '水でっぽう', '雨やどり', '目ざまし', '縁の下', '長いも', '落とし穴', 'うで時計', '大そうじ', '通り雨'],
  ['切り株', '曲がり角', '夕やけ', '竹馬', '春がすみ', '岩のり', '二枚貝', '空もよう', '坂の上', '渡り鳥', '水ぐるま', '砂時計', '大根おろし', '山びこ', '丸太小屋', '石だたみ', '古だぬき', '向かい風', '荒なみ', '大わらじ', '石あたま'],
  ['ひと休み', '日なた', '竹やぶ', '丸木橋', '縄ばしご', '井戸の底', '砂ぼこり', '荒れ畑', '川ながれ', '板ばさみ', '早馬', '土けむり', 'からっ風', '火打ち石', '鉄なべ', 'くさり鎌', '力こぶ', '岩だぬき', '夜あらし', '大もり丸', '山おろし'],
  ['赤とんぼ', '朝つゆ', '笹の舟', '渡し舟', '飛び石', '峠の茶屋', '帆かけ舟', '三日月', '岩しみず', '夜汽車', '潮さい', '石うす', 'かなづち', '一番星', '夕立雲', '青あらし', '砂あらし', '木枯らし', '大手門', 'かぶと虫', '鬼やんま'],
  ['群すずめ', '雪あかり', '沖つ波', '石どうろう', '大たいこ', '星あかり', '大つづら', '山なみ', '銀の月', '朝やけ', '高なみ', '黒まつ', '岩おこし', '夜の虹', '荒ぶね', '春の嵐', '鉄わらじ', '大みこし', '遠かみなり', '大しめ縄', '金しゃち', '大ふぶき', '月の輪', '初もうで', '沖の島', '竹とんぼ', '高やぐら', '夕なぎ', '石がき', '北の風', '花吹雪', '稲光', '鉄びん', '大銅鑼', '千里眼', '朝日の出', '黒がね', '百戦丸', '雲の上', '白波がしら', '金屏風', '大銀河'],
  ['らくだ雲', '流れ星', '砂時計台', 'さんご礁', 'こおり山', '大わし', 'かくれ島', '赤い砂', '貿易風', '大草原', '羅針盤', '風車小屋', '火の国', '大つらら', '白くじら', '地平線', '千年樹', '黒真珠', '大瀑布', '雪男', '満月城', 'しんきろう', '大灯台', '七つの海', '深い森', '氷河丸', '大峡谷', '雷神岩', '北極星', '大航海', '眠り火山', '金の塔', '空とぶ岩', '巨人の足', '太陽王', '地ひびき', '竜の背', '世界樹'],
];
export const RIVAL = { name: '鬼がわら', heya: '黒雲部屋', maw: '#26262e', like: 'o', weak: 'w', look: 9 };
// 舞台。部屋の いちばん上の段で決まる。from=何段目から、boss=そこの ぬし（強さは いつも同じ。div の段にいると、場所の最後の日に出てくる）
export const STAGE = [
  { n: '町', from: 0, place: '神社の土俵', boss: { name: '大いちょう', v: 240, div: 1, like: 'y', weak: 'a', look: 27, maw: '#e8b84a', kg: 142, c: 0 } },
  { n: '県', from: 2, place: '県の体育館', boss: { name: '沼の主', v: 1500, div: 3, like: 'o', weak: 'w', look: 28, maw: '#2c6a5a', kg: 172, c: 1 } },
  { n: '全国', from: 4, place: '大きな国技場' },
  { n: '世界', from: 10, place: '海の向こうの 大会場', boss: { name: 'サボテン大王', v: 56000, div: 10, like: 'o', weak: 'a', look: 30, maw: '#e05a8a', kg: 190, c: 2 } },
];
export const stageOf = top => STAGE.reduce((n, s, i) => top >= s.from ? i : n, 0);
// 宿敵の強さ。うちの いちばん上の段ごとに 決まっている。同じ段にいる間は 変わらない
export const RIV = [300, 300, 480, 1300, 2400, 4700, 7400, 8800, 13500, 25000];
// 世界の宿敵。うちの いちばん上の順位で 3段階（100〜51位、50〜11位、10〜1位）
export const WRIV = { name: '白夜王', heya: '白夜部屋', maw: '#4a8ac8', like: 'y', weak: 'k', look: 29, v: [36000, 50000, 68000] };
// 世界場所を ひらく町。2か月ごとに めぐる
export const CITY = { ice: '氷の都', sand: '砂の都', isle: '南の島', city: '摩天楼の都' }, TOUR = ['ice', 'sand', 'isle', 'city'];
// 6月の 部屋べつ世界大会。1つ勝つごとに 次の相手。v=大将の強さ、team=ほかの4人は その何割か
export const WTEAM = [
  { n: '1回戦', heya: '砂あらし部屋', from: '砂の都', v: 42000, cap: { name: '砂の巨人', like: 'o', weak: 'w', look: 7, maw: '#c8903a', kg: 180 }, men: ['らくだ足', '赤い砂', '砂時計台', 'しんきろう'] },
  { n: '準決勝', heya: '白夜部屋', from: '氷の都', v: 54000, cap: { name: '白夜王', like: 'y', weak: 'k', look: 29, maw: '#4a8ac8', kg: 172 }, men: ['大つらら', '氷河丸', '雪男', '北極星'] },
  { n: '決勝', heya: '黒雲部屋', from: 'となり町', v: 72000, cap: { name: '黒雲親方', like: 'o', weak: 'w', look: 31, maw: '#f2f2f2', kg: 176, pos: 143 }, men: ['雨雲', '墨だるま', '黒つむじ', '鬼がわら'] },
  { n: '王者決定戦', heya: '世界選抜', from: '世界じゅう', v: 100000, cap: { name: '白夜王', like: 'y', weak: 'k', look: 29, maw: '#4a8ac8', kg: 172 }, men: ['大航海', '竜の背', '太陽王', '世界樹'] },
];
// 県・全国の 招待大会の相手（強さは 商店街の大会と同じ決まり）
export const GUEST = [null, ['港の番長', '去年の2位', '去年の1位'], ['北の代表', '西の代表', '去年の1位']];
export const TOWN = [['八百屋の大将', 28, 'o', '#3f9a52', 10, 'k'], ['消防団長', 42, 'y', '#d2382d', 11, 'a'], ['商店街の会長', 64, 'h', '#2f62c9', 12, 'w']];
export const JUNKAI = { minato: { n: '港町', note: '魚市場の人が 気前よく ごちそう', give: 'お金 +15,000円' }, shiro: { n: '城下町', note: '大きな通りを 練り歩く', give: '見物客が ずっとふえる' }, yu: { n: '温泉町', note: '湯につかって、朝から稽古', give: '全員の能力が すこしずつ上がる' } };
// 番付が上がると、行き先も 立派になる（中身の選び方は同じ）。[十両から, 三役から]
export const TRIP = {
  sea: [['南の島で 合宿', '白い砂を走って、大波を押す'], ['北の海で 合宿', '流氷の上で 四股をふむ']], yama: [['雪山で 合宿', '吹雪に たえて、丸太と組む'], ['火の山で 合宿', '湯けむりの中で 心と技を みがく']], home: [['部屋で 休む', '疲れがとれて、気力 +6'], ['部屋で 休む', '疲れがとれて、気力 +6']],
  minato: [['大きな港町', '船主さんが 気前よく ごちそう'], ['海の向こうの町', '市長さんから 大きな ごほうび']], shiro: [['にぎやかな都', '大通りを 練り歩く'], ['日本一の 大通り', '紙ふぶきの中を 練り歩く']], yu: [['山おくの 秘湯', '仙人みたいな人に 稽古を見てもらう'], ['伝説の土俵', '昔の横綱が 四股をふんだ 土俵で稽古']],
};
export const CAMP = { sea: { n: '海で 合宿', note: '砂浜を走って、波を押す', up: { p: 4, a: 4 }, yen: 4000 }, yama: { n: '山で 合宿', note: '滝に打たれて、丸太と組む', up: { w: 4, k: 4 }, yen: 4000 }, home: { n: '部屋で 休む', note: '疲れがとれて、気力 +6', yen: 0, ki: 6 } };

// ファンの人数の 節目と、差し入れの★
export const FAN = [[100, 5], [1000, 20], [10000, 60], [100000, 150], [500000, 300], [1000000, 500]];
export const WHO = { okami: 'おかみさん', oyakata: '親方', kaicho: '商店街の会長', rival: '黒雲親方', fan: '見物の学生', maker: '大工の源さん', byaku: '白夜王' };
