// Five draws without replacement, then one longer closing cue, per scene.
const scenes = [
  {
    jp: [
      ['夜風', 'よかぜ'], ['火花', 'ひばな'], ['屋上', 'おくじょう'], ['夜空', 'よぞら'],
      ['影', 'かげ'], ['加速', 'かそく'], ['雨音', 'あまおと'], ['追っ手', 'おって'],
      ['紅', 'べに'], ['合図', 'あいず'], ['雷鳴', 'らいめい'], ['軌道', 'きどう'],
      ['突破', 'とっぱ'], ['鋼', 'はがね'], ['残像', 'ざんぞう'], ['警報', 'けいほう'],
      ['疾風', 'はやて'], ['闇夜', 'やみよ'], ['ネオン', 'ねおん'], ['逃走', 'とうそう'],
    ],
    jpFinal: [
      ['赤い月', 'あかいつき'], ['闇を裂け', 'やみをさけ'], ['夜を駆けろ', 'よるをかけろ'],
      ['赤い稲妻', 'あかいいなずま'], ['風を切れ', 'かぜをきれ'],
    ],
    en: 'NEON FLARE ROOF DUSK CHASE ALLEY STORM SPARK WIND DASH EMBER RUSH GLIDE TRACE VAULT HAZE NIGHT SMOKE PULSE SIREN',
    enFinal: ['RED MOON', 'NIGHT RUN', 'NEON SKY', 'FLASH STEP', 'DARK ALLEY'],
  },
  {
    jp: [
      ['回廊', 'かいろう'], ['脱出', 'だっしゅつ'], ['閃光', 'せんこう'], ['月光', 'げっこう'],
      ['氷結', 'ひょうけつ'], ['衝撃', 'しょうげき'], ['反射', 'はんしゃ'], ['ガラス', 'がらす'],
      ['青い炎', 'あおいほのお'], ['青い霧', 'あおいきり'], ['残響', 'ざんきょう'], ['追跡', 'ついせき'],
      ['突入', 'とつにゅう'], ['足音', 'あしおと'], ['透明', 'とうめい'], ['静寂', 'せいじゃく'],
      ['水晶', 'すいしょう'], ['鏡面', 'きょうめん'], ['銀色', 'ぎんいろ'], ['結界', 'けっかい'],
    ],
    jpFinal: [
      ['砕ける鏡', 'くだけるかがみ'], ['蒼の閃光', 'あおのせんこう'], ['凍る時間', 'こおるじかん'],
      ['鏡の迷路', 'かがみのめいろ'], ['ガラスの雨', 'がらすのあめ'],
    ],
    en: 'MIRROR COBALT FROZEN SHATTER CRYSTAL STATIC GALLERY SILENCE REFLECT SHADOW GLIMMER PHANTOM SAPPHIRE SHARDS ESCAPE CIRCUIT GLACIER SHIMMER SILVER FRACTURE',
    enFinal: ['BLUE MIRROR', 'COLD SPARK', 'GLASS STORM', 'SILENT ECHO', 'BROKEN GLASS'],
  },
  {
    jp: [
      ['朱に染まる', 'しゅにそまる'], ['高層ビル', 'こうそうびる'], ['一番星', 'いちばんぼし'],
      ['最上階', 'さいじょうかい'], ['金色の塔', 'きんいろのとう'], ['摩天楼', 'まてんろう'],
      ['地平線', 'ちへいせん'], ['朝日を背に', 'あさひをせに'], ['暁', 'あかつき'],
      ['雲の切れ間', 'くものきれま'], ['光の海', 'ひかりのうみ'], ['金の扉', 'きんのとびら'],
      ['影法師', 'かげぼうし'], ['最後の鍵', 'さいごのかぎ'], ['夜明け前', 'よあけまえ'],
      ['限界突破', 'げんかいとっぱ'], ['急上昇', 'きゅうじょうしょう'], ['空の果て', 'そらのはて'],
      ['水平線', 'すいへいせん'], ['決着', 'けっちゃく'],
    ],
    jpFinal: [
      ['夜明けを掴め', 'よあけをつかめ'], ['光の彼方へ', 'ひかりのかなたへ'], ['太陽を目指せ', 'たいようをめざせ'],
      ['夜を終わらせろ', 'よるをおわらせろ'], ['空を貫け', 'そらをつらぬけ'],
    ],
    en: 'DAYBREAK SUNLIGHT OVERDRIVE SILHOUETTE SKYBRIDGE AFTERGLOW BREAKAWAY OBSERVATORY ELEVATION AFTERIMAGE BRILLIANCE MOMENTUM SPOTLIGHT LIGHTNING FORTRESS INFINITY SKYSCRAPER FLASHPOINT RADIANCE ASCENSION',
    enFinal: ['GOLDEN HORIZON', 'FINAL ASCENT', 'CHASE THE SUN', 'BEYOND NIGHT', 'FIRST LIGHT'],
  },
];

function sample(pool, count) {
  const bag = pool.slice();
  return Array.from({ length: count }, () => bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
}

export function deck(language) {
  return scenes.flatMap(scene => {
    if (language === 'en') {
      return [...sample(scene.en.split(' '), 5), ...sample(scene.enFinal, 1)].map(text => ({ text, kana: '' }));
    }
    return [...sample(scene.jp, 5), ...sample(scene.jpFinal, 1)].map(([text, kana]) => ({ text, kana }));
  });
}

const translations = {
  NEON: 'ネオンの光', FLARE: '閃光', ROOF: '屋根', DUSK: '夕暮れ', CHASE: '追跡',
  ALLEY: '路地', STORM: '嵐', SPARK: '火花', WIND: '風', DASH: '疾走',
  EMBER: '残り火', RUSH: '突進', GLIDE: '滑空する', TRACE: '痕跡', VAULT: '飛び越える',
  HAZE: 'かすみ', NIGHT: '夜', SMOKE: '煙', PULSE: '鼓動', SIREN: '警報音',
  'RED MOON': '赤い月', 'NIGHT RUN': '夜の疾走', 'NEON SKY': 'ネオンに染まる空',
  'FLASH STEP': '閃光のような一歩', 'DARK ALLEY': '暗い路地',

  MIRROR: '鏡', COBALT: 'コバルト色', FROZEN: '凍りついた', SHATTER: '粉々に砕く', CRYSTAL: '水晶',
  STATIC: '静電気', GALLERY: '回廊', SILENCE: '静寂', REFLECT: '反射する', SHADOW: '影',
  GLIMMER: 'かすかな光', PHANTOM: '幻影', SAPPHIRE: 'サファイア', SHARDS: '破片', ESCAPE: '脱出',
  CIRCUIT: '回路', GLACIER: '氷河', SHIMMER: '揺らめく光', SILVER: '銀色', FRACTURE: '亀裂',
  'BLUE MIRROR': '青い鏡', 'COLD SPARK': '冷たい火花', 'GLASS STORM': 'ガラスの嵐',
  'SILENT ECHO': '静かな残響', 'BROKEN GLASS': '割れたガラス',

  DAYBREAK: '夜明け', SUNLIGHT: '陽光', OVERDRIVE: '全力稼働', SILHOUETTE: '影法師', SKYBRIDGE: '空中回廊',
  AFTERGLOW: '残光', BREAKAWAY: '離脱', OBSERVATORY: '天文台', ELEVATION: '高度', AFTERIMAGE: '残像',
  BRILLIANCE: 'まばゆい輝き', MOMENTUM: '勢い', SPOTLIGHT: 'スポットライト', LIGHTNING: '稲妻', FORTRESS: '要塞',
  INFINITY: '無限', SKYSCRAPER: '摩天楼', FLASHPOINT: '引火点', RADIANCE: '輝き', ASCENSION: '上昇',
  'GOLDEN HORIZON': '黄金の地平線', 'FINAL ASCENT': '最後の登り', 'CHASE THE SUN': '太陽を追え',
  'BEYOND NIGHT': '夜の向こうへ', 'FIRST LIGHT': '夜明けの光',
};

export function meaning(text) {
  return Object.hasOwn(translations, text) ? translations[text] : text;
}

// First spelling is the suggested one. Other spellings remain live while
// their prefixes still match, including small kana entered separately.
const spellings = new Map();
for (const [row, roman] of [
  ['あいうえお', 'a i/yi u/wu e o'],
  ['かきくけこ', 'ka/ca ki ku/cu/qu ke ko/co'],
  ['さしすせそ', 'sa shi/si/ci su se/ce so'],
  ['たちつてと', 'ta chi/ti tsu/tu te to'],
  ['なにぬねの', 'na ni nu ne no'],
  ['はひふへほ', 'ha hi fu/hu he ho'],
  ['まみむめも', 'ma mi mu me mo'],
  ['やゆよ', 'ya yu yo'],
  ['らりるれろ', 'ra ri ru re ro'],
  ['わを', 'wa wo'],
  ['がぎぐげご', 'ga gi gu ge go'],
  ['ざじずぜぞ', 'za ji/zi zu ze zo'],
  ['だぢづでど', 'da di du de do'],
  ['ばびぶべぼ', 'ba bi bu be bo'],
  ['ぱぴぷぺぽ', 'pa pi pu pe po'],
  ['ゃゅょ', 'xya/lya xyu/lyu xyo/lyo'],
  ['っ', 'xtu/ltu/xtsu/ltsu'],
]) {
  roman.split(' ').forEach((entry, i) => spellings.set(row[i], entry.split('/')));
}
for (const [base, stems] of Object.entries({
  き: ['ky'], し: ['sh', 'sy'], ち: ['ch', 'ty', 'cy'], に: ['ny'], ひ: ['hy'],
  み: ['my'], り: ['ry'], ぎ: ['gy'], じ: ['j', 'zy', 'jy'], ぢ: ['dy'], び: ['by'], ぴ: ['py'],
})) {
  for (const [small, vowel] of [['ゃ', 'a'], ['ゅ', 'u'], ['ょ', 'o']]) {
    spellings.set(base + small, stems.map(stem => stem + vowel));
  }
}

// Each edge consumes one or two kana and emits a short run of Latin keys.
// The graph also shares suffixes between alternatives (e.g. "sshu"/"ssyu").
function choices(kana, i) {
  const char = kana[i];
  const next = kana[i + 1];
  const edges = [];
  const add = (keys, end = i + 1) => edges.push({ keys, end });
  if (char === 'ん') {
    if (next && !'あいうえおなにぬねのやゆよん'.includes(next)) add('n');
    add('nn');
    if (next && 'なにぬねの'.includes(next)) add('n');
    add('xn');
    return edges;
  }
  if (char === 'っ' && next && next !== 'っ') {
    for (const { keys, end } of choices(kana, i + 1)) {
      if (!/^[aiueonxl]/.test(keys)) add(keys[0] + keys, end);
      if (keys.startsWith('ch')) add('t' + keys, end);
    }
  }
  if (next) {
    for (const keys of spellings.get(char + next) ?? []) add(keys, i + 2);
  }
  for (const keys of spellings.get(char) ?? []) add(keys);
  if (!edges.length) throw new Error(`未対応の読み「${char}」`);
  return edges;
}

export class Prompt {
  #graph;
  #guide;
  #paths = [{ keys: '', end: 0 }];
  #typed = '';

  constructor({ text, kana }) {
    this.#graph = kana
      ? Array.from(kana, (_, i) => choices(kana, i))
      : [[{ keys: text.toLowerCase(), end: 1 }]];
    this.#guide = [];
    this.#guide[this.#graph.length] = '';
    for (let i = this.#graph.length - 1; i >= 0; i--) {
      const { keys, end } = this.#graph[i][0];
      this.#guide[i] = keys + this.#guide[end];
    }
  }

  get typed() { return this.#typed; }

  get rest() {
    const { keys, end } = this.#paths[0];
    return keys + this.#guide[end];
  }

  get done() { return this.rest === ''; }

  hit(key) {
    if (this.done || typeof key !== 'string' || !/^[a-z ]$/i.test(key)) return false;
    const lower = key.toLowerCase();
    const matches = [];
    for (const path of this.#paths) {
      for (const { keys, end } of path.keys ? [path] : this.#graph[path.end]) {
        if (keys[0] === lower) matches.push({ keys: keys.slice(1), end });
      }
    }
    if (!matches.length) return false;
    this.#paths = matches;
    this.#typed += lower;
    return true;
  }
}
