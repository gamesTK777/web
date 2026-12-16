# エージェントタイプ ゲーム内の絵と音楽

## 敵7人の構えとアクション、倒れた姿

内蔵の画像生成機能で、同名の旧画像（`f89aa3c`）をもとに、通常の敵4人は各3コマ、ボス3人は各2コマを描き直しました。構えと攻撃ではそれぞれが架空の銃を持ち、倒れたときには銃が手元に残ります。ボスの交差中の絵は従来のものを使用しています。生成された透過画像は等倍のまま FFmpeg で WebP に変換し、`ricochet/art/` に保存しています。各コマの切り出し、接地位置、光の起点は `cast.mjs` に記録しています。

以下は各画像と生成時のプロンプトです。

### [duel-ready.webp](art/duel-ready.webp)

Use case: precise-object-edit. Production asset for an original Japanese graphic novel typing arcade game. Image 1 is the edit target, an existing transparent cutout character sheet. Preserve all the adult characters' identity, faces, body types, hair, exact tailored costumes, accent colors, accessories, position order and aspect ratio. Square 1:1 exactly FOUR isolated full-body characters in a 2 by 2 grid with each character centered inside its own quadrant. Top left, black slick hair, dark glasses, black pinstripe suit with red tie. Top right, wavy light blond hair and flowing ivory trench coat. Bottom left, a muscular man with a close buzz cut and white rolled up sleeves, black waistcoat and red pocket square. Bottom right, tall man with long dark ponytail and black long coat with red lining and open red shirt.
Change the poses so EVERY single character is clearly visibly holding exactly one stylized chunky dark charcoal fictional arcade pistol in their hand, distinct silhouettes with bright ivory highlights just like inked action manga props. The characters look towards the RIGHT in a tense and grounded combat-ready stance with knees bent, braced and poised to spring, both feet planted, on different levels. Vary each pose. Elbows partly bent. Their hands hold the prop conspicuously in front, between chest and chin height with room to see daylight around it, barrel pointing to image RIGHT. Keep it out in front clear of the body and face. No walking, no empty fists. Make the pistol silhouette unmistakable at small game size for EVERY figure, about 1.3 head lengths long. No flashes, effects, smoke or projectiles.
Match the source exactly in polish and art style: crisp high-contrast black ink, fine engraved crosshatching, warm ivory light, richly shaded black fabric with controlled colored accents. Strictly preserve complete individual silhouettes. Scale down slightly to allow transparent margin on ALL sides of EVERY cell. NO overlap between neighboring cells. No cut-off shoes, coats, head, hands or props. True transparent background alpha around each character, no backing, no checkerboard, no shadows, no glow, no writing or symbols or frames.

### [duel-strike.webp](art/duel-strike.webp)

Use case: precise-object-edit. Production asset for an original Japanese graphic novel typing arcade game. Image 1 is the edit target, an existing transparent cutout character sheet. Preserve all the adult characters' identity, faces, body types, hair, exact tailored costumes, accent colors, accessories, position order and aspect ratio. Square 1:1 exactly FOUR isolated full-body characters in a 2 by 2 grid with each character centered inside its own quadrant. Top left, black slick hair, dark glasses, black pinstripe suit with red tie. Top right, wavy light blond hair and flowing ivory trench coat. Bottom left, a muscular man with a close buzz cut and white rolled up sleeves, black waistcoat and red pocket square. Bottom right, tall man with long dark ponytail and black long coat with red lining and open red shirt.
Change the poses so EVERY single character is clearly visibly holding exactly one stylized chunky dark charcoal fictional arcade pistol in their hand, distinct silhouettes with bright ivory highlights just like inked action manga props. Draw very dynamic and distinct right-facing action cels. Top left in a very deep broad forward lunge with tie flying behind, top right twisting forward in a bounding leap with coat sweeping back, bottom left a powerful low kneeling pose, bottom right a dramatic low sliding stance, coat flying behind. All four looking to the right with their pistol arm fully extended horizontally to the RIGHT, the gun clearly projecting furthest to the RIGHT. No kicks, no punching. Make the pistol silhouette unmistakable at small game size for EVERY figure, about 1.3 head lengths long. No flashes, effects, smoke or projectiles.
Match the source exactly in polish and art style: crisp high-contrast black ink, fine engraved crosshatching, warm ivory light, richly shaded black fabric with controlled colored accents. Strictly preserve complete individual silhouettes. Scale down slightly to allow transparent margin on ALL sides of EVERY cell. NO overlap between neighboring cells. No cut-off shoes, coats, head, hands or props. True transparent background alpha around each character, no backing, no checkerboard, no shadows, no glow, no writing or symbols or frames.

### [duel-down.webp](art/duel-down.webp)

Use case: precise-object-edit. Production asset for an original Japanese graphic novel typing arcade game. Image 1 is the edit target, an existing transparent cutout character sheet. Preserve all the adult characters' identity, faces, body types, hair, exact tailored costumes, accent colors, accessories, position order and aspect ratio. Square 1:1 exactly FOUR isolated full-body characters in a 2 by 2 grid with each character centered inside its own quadrant. Top left, black slick hair, dark glasses, black pinstripe suit with red tie. Top right, wavy light blond hair and flowing ivory trench coat. Bottom left, a muscular man with a close buzz cut and white rolled up sleeves, black waistcoat and red pocket square. Bottom right, tall man with long dark ponytail and black long coat with red lining and open red shirt.
Edit the art by adding to EACH and EVERY fallen character exactly one highly readable, stylized, chunky fictional dark charcoal comic book pistol with a bright ivory reflection. Keep the same original varied lying-down poses, heads at right and feet at left, fully relaxed eyes closed. Show the pistol lying flat on the same invisible floor, touching or just under the nearest limp hand of each figure, with its shape clearly visible outside of the body silhouette against transparency. Leave a little space for the prop. No injuries, blood, gore, dramatic lighting effects or floor.
Match the source exactly in polish and art style: crisp high-contrast black ink, fine engraved crosshatching, warm ivory light, richly shaded black fabric with controlled colored accents. Strictly preserve complete individual silhouettes. Scale down slightly to allow transparent margin on ALL sides of EVERY cell. NO overlap between neighboring cells. No cut-off shoes, coats, head, hands or props. True transparent background alpha around each character, no backing, no checkerboard, no shadows, no glow, no writing or symbols or frames.

### [chief-ready.webp](art/chief-ready.webp)

Use case: precise-object-edit. Production asset for an original Japanese graphic novel typing arcade game. Image 1 is the edit target, an existing transparent cutout character sheet. Preserve all the adult characters' identity, faces, body types, hair, exact tailored costumes, accent colors, accessories, position order and aspect ratio. Very tall narrow portrait 1:3 sprite sheet of exactly THREE separate full-body adult characters in ONE vertical column of three evenly spaced rows. First row is the auburn spiky haired man with black sunglasses, windblown scarlet scarf, black coat with red lining. Second row the elegant woman with long black ponytail, glasses, white trench coat, navy scarf. Last row the regal mature silver-haired bearded man with ornately embroidered black and gold long coat.
Change the poses so EVERY single character is clearly visibly holding exactly one stylized chunky dark charcoal fictional arcade pistol in their hand, distinct silhouettes with bright ivory highlights just like inked action manga props. The characters look towards the RIGHT in a tense and grounded combat-ready stance with knees bent, braced and poised to spring, both feet planted, on different levels. Vary each pose. Elbows partly bent. Their hands hold the prop conspicuously in front, between chest and chin height with room to see daylight around it, barrel pointing to image RIGHT. Keep it out in front clear of the body and face. No walking, no empty fists. Make the pistol silhouette unmistakable at small game size for EVERY figure, about 1.3 head lengths long. No flashes, effects, smoke or projectiles.
Match the source exactly in polish and art style: crisp high-contrast black ink, fine engraved crosshatching, warm ivory light, richly shaded black fabric with controlled colored accents. Strictly preserve complete individual silhouettes. Scale down slightly to allow transparent margin on ALL sides of EVERY cell. NO overlap between neighboring cells. No cut-off shoes, coats, head, hands or props. True transparent background alpha around each character, no backing, no checkerboard, no shadows, no glow, no writing or symbols or frames.

### [chief-down.webp](art/chief-down.webp)

Use case: precise-object-edit. Production asset for an original Japanese graphic novel typing arcade game. Image 1 is the edit target, an existing transparent cutout character sheet. Preserve all the adult characters' identity, faces, body types, hair, exact tailored costumes, accent colors, accessories, position order and aspect ratio. Portrait 2:3 sprite sheet of exactly THREE separate full-body adult characters in ONE vertical column of three evenly spaced rows. First row is the auburn spiky haired man with black sunglasses, windblown scarlet scarf, black coat with red lining. Second row the elegant woman with long black ponytail, glasses, white trench coat, navy scarf. Last row the regal mature silver-haired bearded man with ornately embroidered black and gold long coat.
Edit the art by adding to EACH and EVERY fallen character exactly one highly readable, stylized, chunky fictional dark charcoal comic book pistol with a bright ivory reflection. Keep the same original varied lying-down poses, heads at right and feet at left, fully relaxed eyes closed. Show the pistol lying flat on the same invisible floor, touching or just under the nearest limp hand of each figure, with its shape clearly visible outside of the body silhouette against transparency. Leave a little space for the prop. No injuries, blood, gore, dramatic lighting effects or floor.
Match the source exactly in polish and art style: crisp high-contrast black ink, fine engraved crosshatching, warm ivory light, richly shaded black fabric with controlled colored accents. Strictly preserve complete individual silhouettes. Scale down slightly to allow transparent margin on ALL sides of EVERY cell. NO overlap between neighboring cells. No cut-off shoes, coats, head, hands or props. True transparent background alpha around each character, no backing, no checkerboard, no shadows, no glow, no writing or symbols or frames.

## 主人公と旧バージョンの追っ手

タイトルの [cover.webp](art/cover.webp) と同じ線の強弱、生成りの紙、黒のスーツと朱色を目安に、内蔵の画像生成機能で透過画像を制作。各1254 × 1254ピクセル、WebP画質92。人物を切り出す位置と発光点は [cast.mjs](cast.mjs) で管理します。

### 主人公 [lead.webp](art/lead.webp)

Make a production-ready 2D game character sprite sheet, square canvas, 2 columns x 2 rows, EXACTLY FOUR SEPARATE FULL BODY illustrations on a genuinely transparent alpha background. Match the attached title art's very high-end detailed Japanese noir seinen manga inking exactly. Hard ivory and black ink brush strokes, subtle tiny printed halftones and fine hatched chiaroscuro in the clothing and face, a spot of vivid vermilion red only. Cinematically beautiful detailed eyes and faces, athletic realistic adult proportions 7.5 heads tall, precisely rendered polished shoes, anatomically correct hands. Every pose is SIDE-ON towards screen RIGHT, extending an arm with a black fictional arcade pistol horizontally to the RIGHT. Each entire figure must fit WITHIN its own quadrant, head to shoes including the prop, no crops. Balanced figures with an EMPTY transparent gap between rows and between columns, no part crosses the middle axes. No ground or shadows, frames, lettering, effects, blood, smoke, flashes, extra people, city or sun. No outlines around the outside except natural black drawing lines. No superdeformed, no simplified vector, no grey box or gradient. In all four poses draw EXACTLY THE SAME adult woman heroine from the reference, her white swept short bob hair and slim long scarlet necktie flying behind her to the LEFT, fitted black tailored two-piece suit ivory shirt full length narrow black trousers, black gloves and smart black boots, same charismatic sharp eyes and face. Top left: iconic upright cool standing action pose in three-quarter side view, legs planted apart, one arm extended level to the right, left hand lowered, face looking RIGHT. Top right: dramatically leaning forward in a wide lunge, both arms extended to the right. Bottom left: low down on one knee side view, one straight arm to right, her red tie sweeping up behind her head. Bottom right: mid-sprint leap to the right, one knee raised and one leg behind, torso bent forward and arm pointing to the right. Keep every pose focused to the RIGHT, all four completely isolated.

### 消耗した姿 [worn.webp](art/worn.webp)

Make a production-ready 2D game character sprite sheet, square canvas, 2 columns x 2 rows, EXACTLY FOUR SEPARATE FULL BODY illustrations on a genuinely transparent alpha background. Match the attached title art's very high-end detailed Japanese noir seinen manga inking exactly. Hard ivory and black ink brush strokes, subtle tiny printed halftones and fine hatched chiaroscuro in the clothing and face, a spot of vivid vermilion red only. Cinematically beautiful detailed eyes and faces, athletic realistic adult proportions 7.5 heads tall, precisely rendered polished shoes, anatomically correct hands. Every pose is SIDE-ON towards screen RIGHT, extending an arm with a black fictional arcade pistol horizontally to the RIGHT. Each entire figure must fit WITHIN its own quadrant, head to shoes including the prop, no crops. Balanced figures with an EMPTY transparent gap between rows and between columns, no part crosses the middle axes. No ground or shadows, frames, lettering, effects, blood, smoke, flashes, extra people, city or sun. No outlines around the outside except natural black drawing lines. No superdeformed, no simplified vector, no grey box or gradient. Use reference sheet as exact layout for ALL four poses and identities: these are four animation cels of THE SAME ADULT HEROINE. Match her face, the short windblown white bob, scarlet red tie, tailored black suit, ivory shirt and sharp eyes. This is a variant of her AFTER a long difficult chase, exhausted with scuffed dusty clothes, her collar coming loose, substantial frayed ivory tears on black sleeves and trouser knees, a ripped red tie flying behind her to the LEFT, dust on her cheek and messy bangs over face, no blood, keep fully clothed. Top left: her arm extended toward screen right, exhausted standing and leaning forward, wide stance. Top right: a more dynamic low lunge to right with one arm extended. Bottom left: hero crouched on one knee worn out, one arm extended to the right. Bottom right: defeated at last, both knees on ground and right hand holding the black prop lowered against the ground, head bowed low and slumped, kneeling exhausted, no injury details. Fit every figure into its own separate quadrant, maintain the drawing quality and serious detailed art of the reference.

### 追っ手 [regular.webp](art/regular.webp)

Original stylish noir manga game character sheet, square canvas with EXACTLY FOUR well separated adult men in their thirties, arranged on an invisible 2 by 2 grid, isolated on transparent alpha. Four different fashion designs for a parkour chase. No props, no weapons, no hats, empty hands. Very stylish high end Japanese graphic novel with classic meticulous black ink feathered brush strokes and fine engraving, realistic mature handsome faces, natural anatomy, air streaming through their hair, 7.5 heads tall, crisp elegant ivory highlights and cream shadows with subtle halftone screentones, blackest black suits with scarlet clothing accents. Sharp editorial fashion. All full length running or striding towards screen RIGHT. Each man is alone centered in his own quadrant with a clear gap between rows and between columns; show the ENTIRE silhouette including hair and polished shoes. Top left: a Japanese man with short slicked back black hair and dark glasses, fitted black pinstripe suit, ivory shirt and red tie flying back, striding confidently to right. Top right: a tall lean blond man with tousled hair, black high collar sweater, long ivory trench coat flowing behind to left, black trousers, jogging elegantly towards right. Bottom left: a strong man with a buzz cut, rolled up white sleeves, black fitted waistcoat with red pocket square, running leaning steeply forward, looking right. Bottom right: a stylish man with tied back long hair, sharp black suit with scarlet lining on the open long coat, one knee bent in a fast athletic sprint facing right. No dropped shadows, logos, dividers, text, background, dust, colored lighting or special effects of any sort.

## 旧バージョンの追っ手の追加ポーズ

内蔵の画像生成機能で `ricochet/art/regular.webp` を参照し、同じ4人を同じ順序で描いた。上段は急に踏み込む動き、下段は立ち上がりながら体をひねる動き。全員が画面右向きで、手には何も持っていない。

### 配置先と切り出し

`ricochet/art/turn.webp` は1254 × 1254 px、450878バイト。透明背景を指定したPNGから、FFmpeg の libwebp で画質94、圧縮レベル6、等倍のまま変換した。各矩形は左上原点で、アルファ値が8を超える連結領域の範囲を示す。

| 位置 | 人物 | 左端 | 上端 | 幅 | 高さ |
|---|---|---:|---:|---:|---:|
| 左上 | 赤いネクタイの男性 | 54 | 80 | 539 | 506 |
| 右上 | 白いコートの男性 | 554 | 83 | 665 | 507 |
| 左下 | 黒いベストの男性 | 30 | 655 | 562 | 585 |
| 右下 | 赤い裏地の黒コートの男性 | 609 | 651 | 616 | 588 |

上段の靴とコートの矩形が一部重なる。ゲーム側では上下を y=627 で分割し、y<440 の範囲を x=540、y≥440 の範囲を x=600 で左右に分けると隣の人物の混入を防げる。

### 生成指示

`transparent_background: true`

Create the SECOND ANIMATION FRAME for this exact original fictional 2D arcade game character sheet. The same four different adult men from the reference in the same order with identical clothing, hairstyles, faces, physiques, ink detail, size, and scale, but all four must be in very DIFFERENT poses than the input. This is the moment of a sudden, stylish parkour stop and change of direction. ALL FOUR still face the RIGHT side of the screen, eyes to the right, empty hands, no items at all. Square transparent sheet, exact 2 by 2 even grid layout with invisible cells. Precisely FOUR FULL BODY adult people, one inside each separate quadrant with clear transparent margins around each, never touching the edges or another cell. TOP LEFT: the man with sleek black hair, dark sunglasses, black pinstripe suit, white shirt and flowing red necktie abruptly lunges forward, bending both knees with one foot planted far forward, both forearms raised in front of his chest for balance, fingers curled. TOP RIGHT: the tousled blond man in a long ivory trench coat, black turtleneck and black pants catches himself in a wide low braking stance with both bent arms raised in front of him, leading leg planted forward, coat flaring behind. BOTTOM LEFT: the muscular man with close buzz cut, white rolled-up shirtsleeves and black waistcoat with red pocket square rises up out of his previous crouched sprint, twisting his torso as he brakes, arms spread in a natural balancing motion, right facing. BOTTOM RIGHT: the handsome long black ponytail man with black coat with crimson lining, black vest and open collar red shirt, rising while dramatically twisting his torso, one foot planted, forearms extended for balance, facing screen right. Show all hair and both feet in each cell. Carefully preserve the reference image's exquisite noir Japanese manga pen and ink lines, paper grain, fine crosshatching and screentone, black, warm ivory and small red accents. No text, no borders, no shadow on ground, no other items, no motion lines, no effects, absolutely NO weapons. Genuine transparent alpha background.

## エージェントタイプ ボス3人の制作記録

主人公の4ポーズを描いたオリジナルのPNGを参照画像に指定し、内蔵の画像生成機能で各人物の透過シートを1枚ずつ生成した。全員が画面右向きで、左向きの表示にはゲーム側の左右反転が使える。黒インクの線画、網点、紙の質感をそろえ、人物ごとに赤、青灰、金の差し色を変えた。

### 納品素材

各1254 × 1254 px。透明背景で生成し、FFmpeg の libwebp で画質94、圧縮レベル6を使用。切り抜きや拡大縮小は行っていない。書き出したWebPのアルファチャンネルを検査し、各画像に4つの独立した人物の輪郭があることを確認した。

| 章 | 人物 | 配置先 | バイト数 |
|---|---|---|---:|
| 1 | 赤城 | `ricochet/art/akagi.webp` | 473288 |
| 2 | 氷室 | `ricochet/art/himuro.webp` | 569526 |
| 3 | 獅堂 | `ricochet/art/shido.webp` | 421636 |

### 座標

シート全体の左上原点、単位はpx。輪郭の矩形はアルファ値が8を超える連結領域を囲む [左端, 上端, 幅, 高さ]。発光はゲーム側で追加するエフェクトの基点 [x, y]。獅堂の下段は横位置が1px重なるため、単純に切り分ける場合は x=586 を目安にする。

| 人物 | 位置 | ポーズ | 輪郭の矩形 | 発光 |
|---|---|---|---|---|
| 赤城 | 左上 | 立ち | [10,2,543,626] | [552,87] |
| 赤城 | 右上 | 踏み込み | [577,68,627,550] | [1203,148] |
| 赤城 | 左下 | 片膝 | [7,718,584,525] | [590,832] |
| 赤城 | 右下 | 跳躍 | [597,639,639,603] | [1235,724] |
| 氷室 | 左上 | 立ち | [14,3,539,626] | [552,88] |
| 氷室 | 右上 | 踏み込み | [594,66,611,550] | [1204,147] |
| 氷室 | 左下 | 片膝 | [7,724,584,517] | [590,832] |
| 氷室 | 右下 | 跳躍 | [598,643,639,605] | [1236,724] |
| 獅堂 | 左上 | 立ち | [84,0,468,627] | [551,86] |
| 獅堂 | 右上 | 踏み込み | [593,80,607,535] | [1199,148] |
| 獅堂 | 左下 | 片膝 | [8,733,579,510] | [586,830] |
| 獅堂 | 右下 | 跳躍 | [586,653,648,595] | [1233,724] |

### 採用した画像の生成指示

共通部分に半角スペースを1つ挟んで人物別の指示を続けた。3件とも `transparent_background: true` を指定した。

#### 共通部分

Use the provided original image only as the exact pose, layout and art style reference for a production-ready 2D game sprite sheet. Replace the original heroine in all four illustrations with ONE NEW CHARACTER described below. Keep the four poses and scale almost identical to the reference. Square transparent sheet, two columns, two rows, EXACTLY FOUR individual FULL BODY figures of that SAME new adult character. All four figures face screen RIGHT, facing profile to the right, with a single black fictional arcade handgun extended horizontally to the RIGHT. Upper left cell: upright poised standing pose one arm held out to the right and other hand lowered. Upper right: wide lunge with both hands together extended right. Bottom left: low on one knee, one arm extended right, front foot flat. Bottom right: sprinting leap in midstride, front knee raised, one arm extended right and opposite arm swept back. All have realistic, handsome adult 7.5–8 head proportions. Match the original character art's sophisticated Japanese noir seinen manga with very precise, sharp black pen strokes, tiny halftones, crosshatching in the fabric, faces, hands, shoes and hair. Highly detailed. All four figures must fit each quadrant separately from crown to shoes, no cropping. Leave clean transparent space around each complete figure, with a little extra separation across the center axes, no element touching another sprite. Absolutely no frames, titles, text, ground, floor shadow, scenery, additional people, motion lines, flashes, effects, blood or grids. Genuine transparent alpha background. Keep a strong, beautiful and instantly identifiable silhouette.

#### 赤城

Boss AKAGI, a very tall, athletic Japanese man age 36 with spiky windswept dark auburn hair shaped into sharp peaks, strong clean-shaven angular jaw, opaque dark sunglasses and a long vivid vermilion red scarf streaming to the left. Black tailored business suit and black trousers, long open black overcoat with a dramatic bright vermilion lining and split tails streaming behind to the left, ivory shirt, black low boots and black leather gloves. Palette of warm ivory, dense black and one vivid scarlet print accent. Masculine silhouette, powerful shoulders. The scarf and overcoat tails are unmistakable in all four poses.

#### 氷室

Boss HIMURO, an imposing, poised, elegant and intellectual adult Japanese woman age 39, with a long HIGH black ponytail streaming back to the left, sharp delicate bangs framing a refined face and narrow silver rim glasses. Her costume is a long tailored ivory winter white trench coat with dramatic slate-blue lining and high collar, a blue-grey scarf, fitted black turtleneck, full-length black narrow trousers, black gloves and black boots. Palette of warm ivory, dense black and muted cool slate-blue accents. The white trench coat and dark ponytail are unmistakable in all four poses.

#### 獅堂

Boss SHIDO, an imposing Japanese gentleman age 58, a tall, powerfully built silver fox with precisely swept-back white hair and short groomed white beard and mustache, a stern unflinching gaze, distinguished aquiline nose, thick brows. A luxuriant, sweeping long black coat with muted metallic gold sophisticated botanical brocade embroidery on the lapels, thick cuffs and skirts, high collar, gold satin lining, immaculate black waistcoat and trousers, fitted black leather gloves, black polished ankle boots. Palette of warm ivory, dense carbon black, antique gold accents. Masculine broad-shouldered silhouette. The white beard and ornate gold decorations are unmistakable in all four poses.

## エージェントタイプ ゲーム背景の制作記録

既存のタイトル画 `ricochet/art/cover.webp` を参照画像に指定し、内蔵の画像生成機能で各ステージの背景を1枚ずつ新規に生成した。生成りの紙に黒インクの細密な線と赤の差し色を重ね、黒いスーツの人物を置く左右に明るい余白を確保した。

3枚とも不透明、2172 × 724 px、縦横は横3対縦1。元のPNGから FFmpeg の libwebp で画質85、圧縮レベル6を使用し、切り抜きや拡大縮小をせずに書き出した。書き出し後、人物・文字・UIが描かれていないことと、左右の余白、中央のモチーフを目視で確認した。

| ステージ | 配置先 | バイト数 |
|---|---|---:|
| 紅の屋上 | [print-roof.webp](art/print-roof.webp) | 219,938 |
| ガラス回廊 | [print-glass.webp](art/print-glass.webp) | 255,692 |
| 夜明けの塔 | [print-spire.webp](art/print-spire.webp) | 271,822 |

### 生成時のプロンプト

#### 紅の屋上

A single ultra-wide panoramic 3:1 horizontal environmental background plate, full bleed. Use the reference ONLY as a style guide for the beautiful finely inked angular Japanese graphic novel printing, warm ivory paper, bold dark charcoal-black outlines, intricate high quality cross-hatching, softened tiny halftone shadows, red spot ink and graphic composition. An original environment, NO PEOPLE or figures, no human elements or objects from the foreground of the reference. No text, typography, signage, border, logos, panels, floor, rooftop platform, UI or props in the foreground. The view is almost all SKY. For a side scrolling action game, the horizon and the mass of the buildings must be LOW around the lower 15-20 percent of the image. Leave the sky at the left and right thirds mostly BRIGHT ivory, pale and open, with relatively quiet detail, so two black-suited characters can be overlaid later. Place strong graphic detail at center and the extreme edges only. No heavy vignette. Cinematic panoramic view from a high roof across Tokyo at sunset. The dominant motif is one iconic perfectly round hand-brushed rich vermilion-red solar disc centered at x=50%, y=48%, diameter 65% of the HEIGHT of the frame. Speckled ink loss, dry white horizontal brush scars across that rich scarlet circle, around its edge just a few tiny flecks of red. On either side vast warm, almost blank uncoated ivory paper sky. Dense, incredibly detailed black ink metropolis hugging the very bottom, layered thin pale greys in the distance and intricate towers with aerials, water tanks, bridges, similar to the skyline in the reference. A tall, slender radio tower rises from the city and overlaps the lower right edge of the sun. A few dynamic wisps of pen-drawn clouds across the sky, narrow high-rise rooftop details clustered at the far outside edges. Restrained classic black, red and ivory three-ink print. Stylish, clean and crisply graphic.

#### ガラス回廊

A single ultra-wide panoramic 3:1 horizontal environmental background plate, full bleed. Use the reference ONLY as a style guide for the beautiful finely inked angular Japanese graphic novel printing, warm ivory paper, bold dark charcoal-black outlines, intricate high quality cross-hatching, softened tiny halftone shadows, red spot ink and graphic composition. An original environment, NO PEOPLE or figures, no human elements or objects from the foreground of the reference. No text, typography, signage, border, logos, panels, floor, rooftop platform, UI or props in the foreground. The view is almost all SKY. For a side scrolling action game, the horizon and the mass of the buildings must be LOW around the lower 15-20 percent of the image. Leave the sky at the left and right thirds mostly BRIGHT ivory, pale and open, with relatively quiet detail, so two black-suited characters can be overlaid later. Place strong graphic detail at center and the extreme edges only. No heavy vignette. We are looking through a modern sky bridge's immense frameless rain-streaked glass picture window high above a megacity at midnight. Cinematic black, desaturated misty blue-grey and warm paper ivory with very few sharply defined scarlet accents. A luminous ivory full moon centered above the distant metropolis, soft silvery luminous sky, pale soft cloud banks in the bright rainy haze. The moon is centered at x=50%, y=42%, diameter 42% of the HEIGHT of the frame. Inky charcoal and slate blue steel beams only in the very top edge and at far left and far right frame the view like the rim of a skyscraper observatory, with striking few narrow scarlet reflected rectangular light strips along the glass there. In the center, uninterrupted panoramic view. Diagonal delicate pen strokes of rain, tiny droplets sparingly over the very edges. Fine luminous dots of tiny windows, crimson rooftop lights and one iconic pair of glass tower spires piercing the haze right at the bottom center of the frame. Other smaller towers receding as ghostly pale outlines through the rain. Keep the light areas in the open sky bright. Moody cinematic editorial artwork with intricate precise details, not photographic.

#### 夜明けの塔

A single ultra-wide panoramic 3:1 horizontal environmental background plate, full bleed. Use the reference ONLY as a style guide for the beautiful finely inked angular Japanese graphic novel printing, warm ivory paper, bold dark charcoal-black outlines, intricate high quality cross-hatching, softened tiny halftone shadows, red spot ink and graphic composition. An original environment, NO PEOPLE or figures, no human elements or objects from the foreground of the reference. No text, typography, signage, border, logos, panels, floor, rooftop platform, UI or props in the foreground. The view is almost all SKY. For a side scrolling action game, the horizon and the mass of the buildings must be LOW around the lower 15-20 percent of the image. Leave the sky at the left and right thirds mostly BRIGHT ivory, pale and open, with relatively quiet detail, so two black-suited characters can be overlaid later. Place strong graphic detail at center and the extreme edges only. No heavy vignette. View from the summit of a very high broadcast tower looking far out over a sea of golden, stylized curling Japanese pen-and-ink clouds at daybreak. At the bottom center a single instantly readable majestic ink-black distant snow capped Japanese mountain peak rising up through mist, its peak reaching the lower third of the frame. One enormous perfectly round opaque muted warm ochre gold sun directly behind the peak centered at x=50%, y=50%, diameter 64% of the HEIGHT of the picture. Thin angular wisps of vermilion ink clouds sweeping in front of the sun. Fine details painted by brush pen, worn vintage ink and pin point fine screentones. In the extreme left and right margins only, opulent black steel lattice girders with golden rivets and fine diagonal wires frame the expansive view. Restrained palette of antique uncoated warm ivory paper, rich black, muted ochre gold and tiny touches of vermilion red. Luminous, thrilling, mysterious. No buildings except for the lattice girders in extreme corners.

## BGM [Pulse](art/pulse.mp3)

ACE-Step 1.5 turbo をローカルで実行し、各108秒のインストを10案制作。7案目（seed 7753、ハ短調、指定142 BPM、実測140 BPM）から盛り上がる部分を冒頭に移し、シンセのリフ、打楽器、ライザーを追加。4拍子で48小節、約82.286秒。48 kHz ステレオ、MP3 192 kbps。録音物全体で −14.7 LUFS、トゥルーピーク −1.5 dBTP。

> Psytrance instrumental. Furious driving kick and rolling sixteenth note bass, aggressive distorted electronic synth patterns, sinister acid arpeggio, industrial techno rave atmosphere, fast aggressive instrumental dance music.
