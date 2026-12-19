# アイスタイプの制作記録

キャラクター、冬の町、タイトルの背景は内蔵の画像生成機能で制作しました。新規にデザインしたユキの絵を参考に、戦闘用の6ポーズと地形を作成しています。透過画像の足元と手の位置は `stage.mjs` と `foes.mjs` に記録し、魔法・吹雪・氷片や光を個別に描画します。タイトルの文字は [オリジナルのSVG](art/logo.svg) です。

BGM はオリジナルの3曲を合成し、[メニュー](audio/menu.mp3)、[町](audio/play.mp3)、[ボス戦](audio/boss.mp3) ごとにループ再生します。効果音は [sound.mjs](sound.mjs) の Web Audio 処理で再生します。

ユキの声は VOICEVOX:四国めたん（ノーマル）を使用。攻撃や魔法・救援・クリアの18本、ほめ言葉12本、励まし10本を [40本のMP3](audio/yuki/) として収録しました。ゲーム中の録音や外部音声サービスへの接続はありません。

日本語の発話32件から、声の高さと強弱の相対的な変化、息継ぎの間を分析しました。語尾の傾向別に求めた曲線と、読み上げの文脈から推定した日本語のアクセントを組み合わせています。音声合成モデル本体の再訓練は行っていません。原音はゲームに含みません。

解析した日本語音声は Akjava が配布する Common Voice の [ja006](https://huggingface.co/datasets/Akjava/ja006_speech_common-voice_22khz)、[ja007](https://huggingface.co/datasets/Akjava/ja007_speech_common-voice_22khz)、[ja008](https://huggingface.co/datasets/Akjava/ja008_speech_common-voice_22khz)、[ja009](https://huggingface.co/datasets/Akjava/ja009_speech_common-voice_22khz) から各8件です。

## 組み込んだ画像と生成時の指示

### [主人公とタイトル背景](art/hero.webp)

Use case: fantasy anime game key art. An exquisite original 16:9 widescreen horizontal painterly Japanese animated movie action illustration meant to fill the screen of a fantasy typing game, borderless art ONLY. Design an original anime ice mage heroine: a youthful young-adult woman, striking short midnight-indigo bob with luminous lavender ends, upward windblown fringe, mint-turquoise eyes, signature gold-rimmed eight-point snow-star hairpin holding two long coral-red tassels, dark navy fitted winter tunic coat with white fur collar, gold piping and a big airy seafoam-to-azure split cape; white gauntlet gloves. Hair is SHORT. No tiara, no braids, no gown. Adventurous and brave, kind confident smile.
Composition is critical: close-up from waist up hero sweeps diagonally forward into frame from the RIGHT, her beautiful detailed face on x=72%, y=32%, head not clipped, looks dynamically to viewer-left, one foreshortened gloved open palm casting a brilliant luminous spearlike snow crystal on x=52% y=53%, cape and red tassels streaming toward upper right. Natural anatomy. A curved wave of clean faceted geometric translucent turquoise, aquamarine and opalescent ice magic, ice crystals, graceful aurora ribbons wraps from the bottom left under her hand toward right and into the distance. A vibrant winter festival town, alpine houses covered in soft luminous snow with a few warm glowing windows and landmark clocktower at twilight, stars and aurora glow above. Rich deep ink cobalt and royal blue. Keep LEFT third visually relatively quiet, dark distant blurred night sky and soft roofs low down, to accommodate title lettering I will add separately. High-end illustrated Japanese fantasy RPG key visual. Crisp fine pen-and-ink contours, spectacular luminous edge lights, sharp expressive eyes with jewel-like details and tiny warm highlights, clean art directed cel shadows, powerful inviting cinematic composition with incredible depth and motion. A touch of hot coral red in her tassels to pop. No text or letters, no lettering, no UI, no logo, no frame, no other characters, no snowflake over face. No existing IP.

### [主人公のポーズ](art/yuki.webp)

参照画像は hero.webp です。

Use case: professional hand-drawn animation sprite sheet for an original fantasy RPG. Use the reference image to design this exact heroine in stylized cute four-head-tall proportions, rendered as detailed high budget colorful Japanese anime in-game character sprites. Design an original anime ice mage heroine: a youthful young-adult woman, striking short midnight-indigo bob with luminous lavender ends, upward windblown fringe, mint-turquoise eyes, signature gold-rimmed eight-point snow-star hairpin holding two long coral-red tassels, dark navy fitted winter tunic coat with white fur collar, gold piping and a big airy seafoam-to-azure split cape; white gauntlet gloves. Hair is SHORT. No tiara, no braids, no gown. Adventurous and brave, kind confident smile. She wears dark leggings, navy and brown boots with gold ornaments, white fur trim. The cape flutters to the LEFT.
Make a single wide 3:2 aspect ratio TRANSPARENT PNG artwork, six clearly separate FULL BODY animation drawings of the same girl in exactly THREE equal COLUMNS by TWO equal ROWS, each cell SQUARE. One pose neatly centered in each invisible cell, same scale. ABSOLUTELY NO OVERLAPPING. Transparent safety space between drawings. Show the top of each head, feet, boots, gloves and entire cape, no cropping. ALL face RIGHT in 3/4 side view (important! the enemies are to the right). Consistent outlines, clean clear anime facial features, brilliant colors, bright lit, crisp edges.
Top row from left to right: 1. idle confident battle stance with hands poised, 2. anticipatory crouch and drawing her hands to her chest as she winds up, 3. leaning forward and casting with her open palm and arm vigorously thrust horizontally forward to the right.
Bottom row left to right: 4. second different cast, lunging to right while sweeping an arm upward, 5. ultimate magic, arms raised high above her head, 6. joyful midair victory leap, big smile and eyes closed, fist in air.
OUTSIDE THE CHARACTERS completely transparent empty. Without spell effects, no snowflakes in air, no magic, no underfoot shadows, no lettering, no panel outlines, no background. Only six individual cut-out drawings.

### [時計台の町](art/village.webp)

参照画像は hero.webp です。

Use case: Background painting for original high end side-scrolling fantasy anime role playing game. 2.6:1 extra wide horizontal panoramic scenery, borderless. Paint a gorgeous Japanese anime TV special winter night town square inspired by the backdrop of the supplied artwork. This image is ONLY the empty winter town background. NO CHARACTER or person whatsoever. Show a long, wide, flat, snow-covered town square street across the bottom quarter of the frame, dark blue bumpy snow and sparkling frosted pavers with soft amber lamplight patches, seen from slightly above ground. A line of cozy ornate European alpine houses with rich illuminated warm amber shop windows, garlands of little golden lights, snowy fir trees, cobblestone decorated arches, a row of golden lamp posts and a soaring clock tower at center-left with roman numerals, snow on roofs. Far background snow-capped mountain peaks and pine forests, distant city lights, a small patch of green and lilac aurora in a deep lapis blue twilight sky. Art direction is a gorgeous winter festival after snow, warm, enchanting, inviting, sparkling, deep cobalt violet and warm peach glow. Rich value contrasts. Detailed with beautiful variations, atmospheric perspective. The road runs from LEFT to RIGHT, with an unobstructed flat horizontal snowy playable area in the bottom quarter the entire width. No vanishing point going down a street. No characters, no mage, no people, no vehicles, no signs, no lettering, no typography, no border, no logos, no UI.

### [夕やけの運河](art/canal.webp)

参照画像は village.webp です。

Use case: Fantasy game background painting. This is an extra-wide 2.6:1 frame of a NEW location in this winter town, using the supplied art as the visual style reference. Match the beautiful painterly Japanese anime scenery style, the exact same camera angle, close scale and framing. A sunset canal street at blue hour on the edge of this town. Pink peach and pastel violet sky, a frozen winding river with a picturesque red bridge seen behind the front promenade balustrade. A richly detailed windmill, a tall red balloon and snow-covered timber framed houses in a harbor with small ships on the far side of the river. Intricate ornate lampposts twinkle. The far skyline with distant snow mountains and clouds. A very different location to the reference: a magical festive pink sky. Foreground is a clear, completely flat, horizontal expanse of snowy flagstones along the full width bottom quarter from edge to edge for feet positioning, identical to reference. Empty square. No people or characters, no icons, no writing, no border, no game elements. Keep the eye level exactly horizontal, match ground area of the reference.

### [オーロラの王宮](art/castle.webp)

参照画像は village.webp です。

Use case: Fantasy game background painting. This is an extra-wide 2.6:1 frame of a NEW location in this winter town, using the supplied art as the visual style reference. Match the beautiful painterly Japanese anime scenery style, the exact same camera angle, close scale and framing. The royal square in front of a very grand midnight castle that sits on the mountain in this town. A glorious central spectacular gold trimmed aquamarine and indigo ornate Baroque royal palace with a central round spire, in a district with many other towers and smaller buildings in the distance, all lit with warm amber lights. A large crescent moon in the top left of the sky, brilliantly luminous violet aurora streaming across the sky, falling stars, sleepy winter forest of snowy firs framing either side, twinkling string lights, an atmosphere of wonder. Foreground is a clear, completely flat, horizontal expanse of snowy flagstones along the full width bottom quarter from edge to edge for feet positioning, identical to reference. Empty square. No people or characters, no icons, no writing, no border, no game elements. Keep the eye level exactly horizontal, match ground area of the reference.

### [けむり団](art/foes.webp)



Use case: stylized-concept. Asset type: TRANSPARENT full-colour PNG game sprite atlas for an original magical fantasy action anime game. 2048x2048 square, 4 columns x 4 rows, EXACTLY SIXTEEN complete separate character drawings. Each character fully isolated inside its own square invisible tile, including all hair, boots, scarves, coats and hands. Wide generous transparent gutters between ALL tiles both horizontally and vertically. Keep character height at 80 percent of each tile, including hats, consistent size across each row. All characters FULL LENGTH, facing towards the LEFT edge of the image, 3/4 side profile. Uniform four-head-tall expressive SD manga proportions, compact full bodies with big heads but clearly cartoon ADULT rogues, not babies. Flat orthographic eye-level side view for a brawler. No backdrop, contact shadow, tile lines, frames, UI, letters, captions, symbols floating over heads or effects whatsoever.
Style: polished Japanese fantasy mobile RPG cel art. Crisply inked bold dark violet linework, saturated luminous jewel colors, clear anime facial expressions and sharp glints, gorgeous controlled cool rim-light on the outer contour, simple chunky shapes with strong silhouette, dark gloves & tall cuff boots. Rich cel shading. The mischievous masked adult human rogues of the Smoke Gang, theatrical and fun for kids. No weapons, no injury.
The SAME LEFT-FACING character is repeated in all 4 columns of its row. Each of the FOUR horizontal rows shows a different gang member.
Row one: wiry male thief in charcoal indigo hood with orange orange-coloured goggle lenses on his forehead, black lower face mask, fluttering scarlet scarf, dark layered tunic, orange piping.
Row two: athletic female thief with a high turquoise ponytail arcing to the right, black eye mask, short purple jacket with white furry collar, bright gold trim, leggings and boots.
Row three: stocky imposing heavy-set male burglar, fiery orange short mohawk, black eye-mask, broad jaw, thick black beard, russet red padded vest with oversized brass gauntlets.
Row four: their flamboyant boss with a large purple top hat with gold band, black masquerade mask, silver hair and curled moustache, midnight purple formal frock coat, high collar, red-lined cape flowing to the right, gold clasps, black boots.
COLUMN RULES apply to all rows:
1st column: running LEFT, near leg striding forward left and far leg back; bent near arm moving back right.
2nd column: next frame of running LEFT; opposite legs switched, near leg now stepping back, back heel raised, near fist pumped forward. Preserve outfit and facing.
3rd column: stopped, feet planted, an attacking action casting a spell with one outstretched gloved palm reaching toward the LEFT side. No magic effects, just the character.
4th column: funny startled reaction leaning back slightly with shocked eyes and both arms lifted, fingers splayed as if surprised. Still upright on the ground and looking left.
Prioritize strict grid spacing. Separate fully framed bodies, never overlap. Keep hat and feet entirely inside canvas and transparent border. No writing, no embellishments between them. Transparent background.
