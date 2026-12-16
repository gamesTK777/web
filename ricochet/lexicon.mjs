// One chapter deals three words, a phrase, a short line and a boss line.
// Spaces on the Japanese reading line separate words for early readers.
// Only the English prompts ask players to type spaces.
const japanese = [
  {
    words: [
      'いぬ', 'ねこ', 'うし', 'うま', 'ぶた', 'さる',
      'くま', 'ぞう', 'とり', 'かめ', 'りす', 'やぎ',
      'たこ', 'いか', 'かに', 'えび', 'はと', 'かば',
      'うみ', 'そら', 'かわ', 'やま', 'もり', 'いけ',
      'あめ', 'ゆき', 'にじ', 'ほし', 'つき', 'くも',
      'はな', 'くさ', 'すな', 'いし', 'まめ', 'つち',
      'もも', 'なし', 'かき', 'くり', 'いも', 'ごま',
      'みみ', 'くち', 'かお', 'ゆび', 'あし', 'かた',
      'あさ', 'よる', 'はる', 'なつ', 'あき', 'ふゆ',
    ],
    phrases: [
      'あおい そら', 'しろい くも', 'あかい はな',
      'まるい つき', 'あおい うみ', 'ひろい にわ',
      'ふわふわ', 'もこもこ', 'にこにこ',
      'ぴかぴか', 'ころころ', 'すやすや',
      'いぬの みみ', 'ねこの て', 'ぞうの はな',
      'さるの こ', 'とりの す', 'もりの くま',
    ],
    lines: [
      'とりが とぶ', 'いぬが なく', 'ねこが ねる',
      'あめが ふる', 'かぜが ふく', 'ゆきだよ',
      'あさだよ', 'おきたよ', 'ただいま',
      'おかえり', 'おやすみ', 'またね',
      'えを かく', 'てを ふる', 'うたを うたう',
      'めを とじる', 'みずを のむ', 'そらを みる',
    ],
    bosses: [
      'はなが さいた', 'にじが でたよ', 'ほしが ひかる',
      'あめが やんだ', 'そらが はれた', 'うみが みえる',
      'ねこが きたよ', 'いぬが はしる', 'かめが およぐ',
      'せみが なくよ', 'ありを みたよ', 'えさを あげる',
      'てを つなごう', 'なにを するの', 'あそびに いこう',
      'ここに いるよ', 'たこを あげる', 'すなで あそぶ',
    ],
  },
  {
    words: [
      'りんご', 'いちご', 'ばなな', 'みかん', 'ぶどう', 'すいか',
      'とまと', 'きのこ', 'にんじん', 'だいこん', 'きゃべつ', 'きゅうり',
      'ごはん', 'たまご', 'うどん', 'おにぎり', 'みそしる', 'おかし',
      'おさら', 'おはし', 'なべ', 'こっぷ', 'やかん', 'おちゃ',
      'おうち', 'おへや', 'つくえ', 'いす', 'まど', 'とびら',
      'ふとん', 'まくら', 'おふろ', 'せっけん', 'たおる', 'かがみ',
      'かばん', 'ぼうし', 'めがね', 'くつした', 'てぶくろ', 'かさ',
      'うさぎ', 'ぱんだ', 'こあら', 'きりん', 'ひつじ', 'らくだ',
      'ひよこ', 'あひる', 'すずめ', 'かえる', 'いるか', 'さかな',
    ],
    phrases: [
      'あかい りんご', 'まるい ぱん', 'あまい もも',
      'つめたい みず', 'あつい おちゃ', 'しろい ごはん',
      'みずいろの かさ', 'きいろい くつ', 'あおい ぼうし',
      'ふかふかの いす', 'ちいさな いえ', 'おおきな まど',
      'うさぎの みみ', 'ひよこの あし', 'さかなの むれ',
      'きりんの くび', 'くまの おやこ', 'こねこの しっぽ',
    ],
    lines: [
      'てを あらう', 'はを みがく', 'かおを ふく',
      'くつを はく', 'ふくを きる', 'かさを さす',
      'ぱんを やく', 'ももを むく', 'いもを ほる',
      'まどを あける', 'いすに すわる', 'へやに はいる',
      'うさぎが はねる', 'かえるが なく', 'ねこが のびる',
      'おはよう', 'ありがとう', 'いただきます',
    ],
    bosses: [
      'おなかが すいた', 'おやつの じかんだ', 'おいしいね',
      'いちごを たべよう', 'おちゃを いれよう', 'すいかを きろう',
      'たまごを わるよ', 'ごはんが できた', 'おさらに のせる',
      'ねこを なでよう', 'いぬと あそぼう', 'ぱんだが ねたよ',
      'あひるが およぐ', 'ひよこが うまれた', 'いるかが とんだ',
      'おふろに はいる', 'でんきを けそう', 'いい ゆめを みてね',
    ],
  },
  {
    words: [
      'がっこう', 'せんせい', 'ともだち', 'きょうしつ', 'こくばん', 'ろうか',
      'えんぴつ', 'けしごむ', 'ふでばこ', 'はさみ', 'おりがみ', 'えほん',
      'こくご', 'さんすう', 'おんがく', 'ずこう', 'たいいく', 'ひらがな',
      'とけい', 'じかん', 'やすみ', 'そうじ', 'きゅうしょく', 'おべんとう',
      'こうえん', 'ぶらんこ', 'すなば', 'すべりだい', 'てつぼう', 'なわとび',
      'かけっこ', 'おにごっこ', 'かくれんぼ', 'つみき', 'おもちゃ', 'ふうせん',
      'じてんしゃ', 'くるま', 'でんしゃ', 'ひこうき', 'しんごう', 'ふみきり',
      'さくら', 'たんぽぽ', 'ひまわり', 'あさがお', 'どんぐり', 'まつぼっくり',
      'ちょうちょ', 'とんぼ', 'かぶとむし', 'てんとうむし', 'みつばち', 'ぺんぎん',
    ],
    phrases: [
      'あさの あいさつ', 'おべんとうの ひ', 'よるの さんぽ',
      'あたらしい ほん', 'すきな いろ', 'たのしい えんそく',
      'まっかな ゆうひ', 'おおきな すなやま', 'まるい ふうせん',
      'ちいさな むし', 'さくらの はな', 'なつの おもいで',
      'ぴょんぴょん', 'きらきら ぼし', 'わくわく',
      'さいしょの いっぽ', 'ひみつの たから', 'みんなの えがお',
    ],
    lines: [
      'ほんを よもう', 'なまえを かく', 'かみを おる',
      'いろを ぬる', 'こえを だす', 'てを あげる',
      'ゆびで かぞえる', 'つくえを ふく', 'みずを まく',
      'そとで あそぶ', 'はしを わたる', 'やまに のぼる',
      'むしを さがす', 'でんしゃに のる', 'もりを あるく',
      'かくれてね', 'もう いいかい', 'みつけたよ',
    ],
    bosses: [
      'いっしょに あそぼう', 'みんなで うたおう', 'きょうも げんき',
      'なわを とぼう', 'おにを きめよう', 'やまを つくろう',
      'さくらが さいたよ', 'どんぐりを ひろう', 'とんぼが とんでる',
      'あしたも あそぼう', 'がっこうに いこう', 'おひるに なったよ',
      'たいこを たたこう', 'えほんを よんでね', 'てを たたいてね',
      'やれば できるよ', 'さいごまで やろう', 'よく がんばったね',
    ],
  },
];

// Keep each English cue and its Japanese meaning side by side.
const english = [
  {
    words: {
      CAT:'ねこ', DOG:'いぬ', PIG:'ぶた', COW:'うし', FOX:'きつね', HEN:'めすの にわとり',
      BAT:'こうもり', OWL:'ふくろう', ANT:'あり', BEE:'はち', BUG:'むし', PET:'ぺっと',
      SUN:'たいよう', SKY:'そら', SEA:'うみ', ICE:'こおり', MUD:'どろ', AIR:'くうき',
      RED:'あか', BLUE:'あお', PINK:'ぴんく', GOLD:'きんいろ', ONE:'いち', TWO:'に',
      SIX:'ろく', TEN:'じゅう', BIG:'おおきい', HOT:'あつい', NEW:'あたらしい', SAD:'かなしい',
      ARM:'うで', LEG:'あし', EAR:'みみ', EYE:'め', TOE:'あしの ゆび', HAIR:'かみのけ',
      MOM:'おかあさん', DAD:'おとうさん', BOY:'おとこのこ', GIRL:'おんなのこ', BABY:'あかちゃん', KID:'こども',
      CAR:'くるま', BUS:'ばす', SHIP:'ふね', TAXI:'たくしー', BOAT:'こぶね', BIKE:'じてんしゃ',
      HAT:'ぼうし', BAG:'かばん', BOX:'はこ', BED:'べっど', TOY:'おもちゃ', BALL:'ぼーる',
    },
    phrases: {
      'MY CAT':'わたしの ねこ', 'MY DOG':'わたしの いぬ', 'MY MOM':'わたしの おかあさん',
      'RED CAR':'あかい くるま', 'BIG BUS':'おおきな ばす', 'MY BIKE':'わたしの じてんしゃ',
      'RED HAT':'あかい ぼうし', 'PINK BAG':'ぴんくの かばん', 'BIG BOX':'おおきな はこ',
      'TOY CAR':'おもちゃの くるま', 'BLUE SKY':'あおい そら', 'BLUE SEA':'あおい うみ',
      'RED FOX':'あかい きつね', 'TWO EARS':'みみが ふたつ', 'TWO EYES':'めが ふたつ',
      'TWO CATS':'ねこが にひき', 'SIX DOGS':'いぬが ろっぴき', 'MY PET':'わたしの ぺっと',
    },
    lines: {
      'I RUN':'わたしは はしる', 'I WIN':'わたしの かち', 'I CAN':'できるよ',
      'WE RUN':'みんなで はしる', 'WE WIN':'みんなの かち', 'WE PLAY':'みんなで あそぶ',
      'HI MOM':'やあ おかあさん', 'HI DAD':'やあ おとうさん', 'BYE BYE':'ばいばい',
      'SIT DOWN':'すわって', 'GET UP':'おきて', 'GO HOME':'おうちに かえって',
      'LOOK UP':'うえを みて', 'RUN FAST':'はやく はしって', 'TRY IT':'やってみて',
      'HELP ME':'てつだって', 'HUG ME':'ぎゅっと して', 'GO NOW':'いま いって',
    },
    bosses: {
      'I AM SIX':'ろくさいだよ', 'I AM TEN':'じゅっさいだよ', 'I AM OK':'だいじょうぶだよ',
      'I CAN RUN':'はしれるよ', 'IT IS ME':'わたしだよ', 'I CAN WIN':'かてるよ',
      'I SEE YOU':'きみが みえるよ', 'I SEE IT':'みえるよ', 'I LOVE YOU':'だいすきだよ',
      'IT IS RED':'あかいよ', 'IT IS BIG':'おおきいよ', 'IT IS HOT':'あついよ',
      'WE CAN GO':'いっしょに いけるよ', 'WE DID IT':'やったね', 'YES I CAN':'うん できるよ',
      'GO TO BED':'ねてね', 'LOOK AT ME':'こっちを みて', 'SEE YOU':'またね',
    },
  },
  {
    words: {
      APPLE:'りんご', PEACH:'もも', PEAR:'なし', GRAPE:'ぶどう', LEMON:'れもん', MELON:'めろん',
      EGG:'たまご', MILK:'ぎゅうにゅう', BREAD:'ぱん', RICE:'ごはん', MEAT:'にく', SOUP:'すーぷ',
      CAKE:'けーき', PIE:'ぱい', JAM:'じゃむ', HONEY:'はちみつ', SALT:'しお', SUGAR:'さとう',
      JUICE:'じゅーす', WATER:'みず', TEA:'おちゃ', CUP:'こっぷ', SPOON:'すぷーん', FORK:'ふぉーく',
      HOME:'いえ', DOOR:'とびら', ROOM:'へや', WALL:'かべ', CHAIR:'いす', TABLE:'てーぶる',
      SOCK:'くつした', SHOE:'くつ', COAT:'うわぎ', SHIRT:'しゃつ', DRESS:'わんぴーす', WATCH:'うでどけい',
      FISH:'さかな', DUCK:'あひる', BIRD:'とり', FROG:'かえる', CRAB:'かに', SEAL:'あざらし',
      BEAR:'くま', LION:'らいおん', TIGER:'とら', GOAT:'やぎ', HORSE:'うま', PANDA:'ぱんだ',
      HEAD:'あたま', FACE:'かお', HAND:'て', FOOT:'あし', NOSE:'はな', MOUTH:'くち',
    },
    phrases: {
      'HOT TEA':'あつい おちゃ', 'COLD MILK':'つめたい みるく', 'HOT SOUP':'あつい すーぷ',
      'RED APPLE':'あかい りんご', 'APPLE PIE':'りんごの ぱい', 'LEMON TEA':'れもんいりの おちゃ',
      'BIG CAKE':'おおきな けーき', 'MY CUP':'わたしの こっぷ', 'TWO EGGS':'たまごが ふたつ',
      'MY HOME':'わたしの いえ', 'MY ROOM':'わたしの へや', 'MY CHAIR':'わたしの いす',
      'BLUE FISH':'あおい さかな', 'BABY SEAL':'あざらしの こ', 'BABY BIRD':'とりの ひな',
      'MY HAND':'わたしの て', 'RED SHOES':'あかい くつ', 'BLUE COAT':'あおい うわぎ',
    },
    lines: {
      'I EAT':'たべるよ', 'I COOK':'りょうりを するよ', 'I SLEEP':'ねるよ',
      'I SWIM':'およぐよ', 'I JUMP':'とぶよ', 'I DANCE':'おどるよ',
      'CATS MEOW':'ねこが なく', 'DOGS BARK':'いぬは わんと なく', 'COWS MOO':'うしは もうと なく',
      'BIRDS FLY':'とりは とぶ', 'FISH SWIM':'さかなは およぐ', 'FROGS HOP':'かえるは はねる',
      'EAT UP':'ぜんぶ たべて', 'COME IN':'はいってね', 'WAKE UP':'おきてね',
      'THANK YOU':'ありがとう', 'GOOD JOB':'よく できたね', 'GOOD NIGHT':'おやすみ',
    },
    bosses: {
      'I LIKE MILK':'ぎゅうにゅうが すき', 'I LIKE RICE':'ごはんが すき', 'EAT THE CAKE':'けーきを たべてね',
      'I WANT TEA':'おちゃが ほしい', 'I WANT PIE':'ぱいが ほしい', 'HAVE SOME':'すこし どうぞ',
      'I SEE A CAT':'ねこが みえるよ', 'IT IS A DOG':'いぬだよ', 'I SEE A BEE':'はちが みえるよ',
      'I CAN SWIM':'およげるよ', 'I CAN COOK':'りょうりが できるよ', 'I CAN JUMP':'とべるよ',
      'I AM FULL':'おなか いっぱい', 'I AM HOME':'ただいま', 'I AM HAPPY':'うれしいな',
      'IT IS COLD':'さむいね', 'I AM HERE':'ここに いるよ', 'IT IS MINE':'わたしのだよ',
    },
  },
  {
    words: {
      BOOK:'ほん', PEN:'ぺん', PENCIL:'えんぴつ', RULER:'じょうぎ', PAPER:'かみ', DESK:'つくえ',
      CLASS:'じゅぎょう', SCHOOL:'がっこう', MUSIC:'おんがく', ART:'ずこう', MATH:'さんすう', LUNCH:'ひるごはん',
      PARK:'こうえん', SLIDE:'すべりだい', SWING:'ぶらんこ', SAND:'すな', KITE:'たこ', GAME:'げーむ',
      TEAM:'ちーむ', TENNIS:'てにす', SOCCER:'さっかー', DANCE:'おどり', SONG:'うた', DRUM:'たいこ',
      TREE:'き', FLOWER:'はな', LEAF:'はっぱ', GRASS:'くさ', SEED:'たね', ROSE:'ばら',
      RAIN:'あめ', SNOW:'ゆき', WIND:'かぜ', CLOUD:'くも', MOON:'つき', STAR:'ほし',
      LAKE:'みずうみ', RIVER:'かわ', BEACH:'すなはま', HILL:'おか', ROAD:'みち', TRAIN:'でんしゃ',
      SPRING:'はる', SUMMER:'なつ', FALL:'あき', WINTER:'ふゆ', DAY:'ひるま', NIGHT:'よる',
      GREEN:'みどり', YELLOW:'きいろ', PURPLE:'むらさき', WHITE:'しろ', BLACK:'くろ', BROWN:'ちゃいろ',
    },
    phrases: {
      'MY BOOK':'わたしの ほん', 'BLUE PEN':'あおい ぺん', 'MY SCHOOL':'わたしの がっこう',
      'LUNCH BOX':'おべんとうばこ', 'MY TEAM':'わたしの ちーむ', 'NEW GAME':'あたらしい げーむ',
      'WHITE SNOW':'しろい ゆき', 'GREEN LEAF':'みどりの はっぱ', 'PINK FLOWER':'ぴんくの はな',
      'FULL MOON':'まんげつ', 'BLUE LAKE':'あおい みずうみ', 'TALL TREE':'たかい き',
      'RAINY DAY':'あめの ひ', 'SUNNY DAY':'はれた ひ', 'HOT SUMMER':'あつい なつ',
      'FAST TRAIN':'はやい でんしゃ', 'YELLOW BUS':'きいろい ばす', 'RED KITE':'あかい たこ',
    },
    lines: {
      'I READ':'ほんを よむよ', 'I DRAW':'えを かくよ', 'I SING':'うたうよ',
      'I KNOW':'しってるよ', 'I GET IT':'わかったよ', 'I HELP':'てつだうよ',
      'YOU WIN':'きみの かち', 'WE LAUGH':'みんなで わらう', 'WE WALK':'みんなで あるく',
      'STAND UP':'たってね', 'COME HERE':'こっちに きて', 'GO BACK':'もどってね',
      'LOOK OUT':'きをつけて', 'TRY AGAIN':'もういちど やろう', 'FOLLOW ME':'ついてきて',
      'HAVE FUN':'たのしんでね', 'WELL DONE':'よく がんばったね', 'HIGH FIVE':'はいたっち',
    },
    bosses: {
      'I CAN READ':'ほんが よめるよ', 'DRAW A CAT':'ねこを かいてね', 'I CAN SING':'うたえるよ',
      'I LIKE ART':'ずこうが すき', 'I LIKE MATH':'さんすうが すき', 'I LIKE MUSIC':'おんがくが すき',
      'I LOVE SNOW':'ゆきが だいすき', 'I LOVE CATS':'ねこが だいすき', 'DOGS CAN RUN':'いぬは はしれるよ',
      'IT IS SUNNY':'はれているよ', 'IT IS FUN':'たのしいね', 'IT IS TIME':'じかんだよ',
      'READ A BOOK':'ほんを よんでね', 'SING A SONG':'うたを うたおう', 'FLY A KITE':'たこを あげよう',
      'DO YOUR BEST':'がんばってね', 'YOU CAN DO IT':'きみなら できるよ', 'SEE YOU SOON':'また あおうね',
    },
  },
];

const translations = new Map(english.flatMap(scene =>
  Object.values(scene).flatMap(group => Object.entries(group))
));

export function meaning(text) {
  return translations.get(text) ?? text;
}

// Each language uses all its cues exactly once per cycle of 18 runs.
// Review uses the original cues directly, leaving these in-memory bags alone.
function draw(pool, count) {
  const bag = [];
  return () => {
    if (!bag.length) bag.push(...pool);
    return Array.from({ length: count }, () => {
      const index = Math.floor(Math.random() * bag.length);
      return bag.splice(index, 1)[0];
    });
  };
}

function chapter({ words, phrases, lines, bosses }) {
  const nextWords = draw(words, 3);
  const nextPhrase = draw(phrases, 1);
  const nextLine = draw(lines, 1);
  const nextBoss = draw(bosses, 1);
  return () => [...nextWords(), ...nextPhrase(), ...nextLine(), ...nextBoss()];
}

const jpChapters = japanese.map(chapter);
const enChapters = english.map(({ words, phrases, lines, bosses }) => chapter({
  words: Object.keys(words), phrases: Object.keys(phrases),
  lines: Object.keys(lines), bosses: Object.keys(bosses),
}));

export function deck(language) {
  const en = language === 'en';
  return (en ? enChapters : jpChapters)
    .flatMap(next => next())
    .map(text => ({ text, kana: en ? '' : text.replaceAll(' ', '') }));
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
