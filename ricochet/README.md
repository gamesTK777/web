# エージェントタイプ

[TK777 ARCADE で遊ぶ](https://gamestk777.github.io/web/ricochet/)

ブックマークやハイスコアを引き継げるよう、公開パスと保存キーは維持しています。

おくじょう、ガラスのろうか、あさのとうを進む、1人用のタイピングアクションです。各章6問、全18問です。キーボードは半角英数を使います。タッチ端末では英字キーボードを開きます。

- 日本語ローマ字と、ひらがなの意味付きの英語がそれぞれ324問、合計648問。各章は単語3問、語句1問、短文1問、ボスの短文1問からなります。ページを開いたままなら各言語18プレイで全問が一巡します。日本語の分かち書きの空白は入力不要です。
- 赤い文字を順に入力。大文字と小文字は区別しません。shi / si、chi / ti、tsu / tu などに対応します。語末の「ん」は nn、英語で ␣ の箇所はスペースです。
- 相手は街を追ってくる人間のエージェント。主人公は4種類のポーズを切り替え、10打連続正解ごとに跳弾が発生します。6問ごとにボスのアカギ、ヒムロ、シドウと対決。1打ごとに2人が交差し、正解で相手の攻撃をかわして反撃します。ボス名の下のゲージは残りの入力の目安です。
- 開始時のライフは5つ。ミスごとに1つ失い、同じ文字を打ち直します。章をまたいでも回復しません。袖や裾のほつれ、赤いタイの傷みや姿勢が段階的に変わり、5回目で膝をついてゲームオーバーです。結果画面では倒した人数を確認でき、再挑戦と復習はライフ5つから始まります。
- 制限時間はありません。Esc または一時停止ボタンで休憩でき、別タブに移ると自動停止します。
- 正解打数、連続正解、各問の入力速度と撃破で加点します。正確率100%でS、95%以上でA、90%以上でB、それ以外はCです。打鍵数 / 分は一時停止を除いたプレイ時間に対する正解打数です。
- 終了後にミスした問題だけ復習できます。全18問をクリアしたときにベストスコアが更新されます。復習とゲームオーバーは記録対象外です。ベストスコアは言語別にブラウザ内に保存されます。音と出題の設定も同じブラウザに記録されます。出題中の入力内容は送信されません。
- 端末の視差効果を減らす設定に合わせ、揺れや画面を横切る演出などを抑えます。

## 実行と検証

ビルドや外部ライブラリは不要です。リポジトリのルートで `python -m http.server 8080 --bind 127.0.0.1` を実行し、[ローカル版](http://127.0.0.1:8080/ricochet/) を開きます。公開時は .mjs を JavaScript として配信してください。親ディレクトリのトップページと shared/site-analytics.js はポータルの共通ファイルです。

`node --test ricochet/lexicon.test.mjs ricochet/duel.test.mjs ricochet/score.test.mjs` で全問、和訳、打ち方の分岐、ミス時の入力保持、交差と反撃の回数、連打や動きの軽減時の挙動、曲の再開位置と二重再生の防止を確認できます。

## ゲーム画面とBGM

タイトルに合わせた墨線と朱の配色で、主人公、追っ手4人、ボス3人、各章の背景を描き直しました。主人公の通常時と消耗時は計8コマです。通常の敵4人とボス3人が全員、銃を持って登場します。通常の敵は踏み込み、ジャンプ、膝をつく動き、滑り込みと、4人が異なる動きをします。連続入力中は敵の動きが途中で戻らず、主人公も短い間隔の打鍵では姿勢を保ちます。ボスは主人公と交差し、左右の位置が入れ替わります。倒れたときには全員の手元に銃が残ります。最後の文字で相手が倒れ、次の問題は演出を待たずに入力できます。人物の向き、光の位置、残像、集中線と章の切り替えは Canvas 2D で制御します。縦長の画面では余った高さにタイトル画のアップが入ります。

新曲「Pulse」は ACE-Step で作った音源を再構成した140 BPMのインストです。Web Audio で最初の再生時にMP3を読み込み、約82秒でループします。章の切り替えで曲は中断せず、消音・一時停止後は続きから、再挑戦時は先頭から再生します。発砲音、反響、風切り音、被弾音などは個別に合成します。

[新しい人物・背景と楽曲の制作記録](ART.md) に、使用素材と生成時のプロンプトをまとめました。静的配信では art 以下の WebP と MP3 を含め、相対パスを保ってください。

## タイトル画像と旧背景の制作記録

現在使う背景ファイル名には print- が付きます。以下の roof.webp、glass.webp、spire.webp は初版の背景です。

背景とキービジュアルは内蔵の画像生成機能で新規に制作し、WebP で同梱しています。保存先は `ricochet/art/` です。ポータル用の preview.webp は cover.webp の縮小版です。以下は制作時のプロンプトです。

### cover.webp

Create a polished original Japanese action videogame key visual. Ultra wide cinematic landscape 2:1 full bleed. Striking graphic contemporary anime illustration with mature realistic anatomy and confident precise cut black ink brush line, sharp halftone screentone, ivory uncoated print paper, a very restricted palette of dense ink black, slightly warm eggshell ivory paper #F4F1E9, and explosive vermilion scarlet red #ec2735. Art print quality, like a sophisticated modern Japanese graphic novel cover. NO text, NO typography, NO writing, NO logos, NO UI, NO border. Main subject positioned strongly on RIGHT at 72% across, a totally original stylish adult East Asian woman action hero in her 30s with windswept short sharp white bob hair swept across one eye, defined intense black eyes and eyeliner, small red ear stud, black fitted tailored suit over ivory shirt, slim scarlet necktie fluttering to right. Cool focused expression, dynamic twisting forward just caught mid-action, aimed toward the LEFT, one black gloved hand holding a single stylized chunky black imaginary arcade handgun out to left at a dramatic low foreshortened angle, extending toward center of composition at x=47%, away from face, compelling clear silhouette, no fire, no gore. Hair and tie streaming to right. Medium close-up, head and upper torso large in frame, crown just under top margin. Large flat perfect vermilion red sun circle behind her head and shoulders, gritty dry brush swipes, slivers of shattered black and red glass diagonally cutting down from top right to bottom left, black stylized dense Japanese city skyline in lower RIGHT behind her with a subtle receding screenprint texture. Punchy cinematic contrast, memorable poster. Balance negative space: entire LEFT 41 percent MUST stay empty pale warm ivory paper with a faint grain, for overlaying menu later; the illustration and red sun only occupy the right 59 percent. No other people, no likeness to an existing character or celebrity.

### roof.webp

Ultra-wide 2.5:1 landscape background illustration for a sophisticated side-scrolling hand-inked 2D game. Original Japanese graphic novel screenprinted illustration, dramatic high contrast noir. A panoramic view across a vast angular Japanese megacity with a vivid deep vermilion red dusk sky, low streaks of black smoke and subtle halftone print texture, huge glowing round flat pale peach ivory sunset disk slightly right of center behind distant dense layered black skyscrapers, antennas, rooftop cranes, atmospheric perspective in four layers of scarlet black red and salmon ink, small warm white window lights, reflective glass. Dynamic beautiful skyline viewed from high rooftop, stylized cinematic, restricted vermilion scarlet red ink and charcoal and ivory color palette. Faraway buildings only. Horizon low. Negative space in the glowing sky upper middle, distant towers like cut paper. NO foreground, no floor, no terrace, no railing. NO people, NO characters, NO text, NO typography, NO logo, NO UI, NO borders. Full bleed background art.

### glass.webp

Create an ultra-wide 2.5:1 panoramic side-scrolling Japanese 2D game background art. Sophisticated hand-inked Japanese graphic novel screenprint, light halftone print texture, huge depth. A transparent elevated skybridge with full-height giant rain-streaked glass windows, in a futuristic Japanese megacity at NIGHT. Looking straight out across the skyline beyond the windows from high above; glowing pale cyan moon on the upper left. Silhouettes of black steel slender frames, deep navy angular rooftop silhouettes, dense layered skyscrapers, cable lines, a distant bullet train viaduct, graphic white neon industrial signs with no lettering, moody azure and icy bright electric cyan luminous rectangles. Few warm red beacons. Horizontally balanced. Cinematic composition and contrast with light central band for dark silhouettes. NO people, no characters, no floor or ground in frame, NO foreground, NO text or writing or logo, NO UI, NO borders. Restricted flat palette of inky navy black and intense cobalt and light bright icy blue and white ink. Stylish side-on landscape background, bold inked graphic shapes.

### spire.webp

Create an ultra-wide 2.5:1 panoramic landscape background for a side-scrolling Japanese 2D action video game. Sophisticated hand-inked Japanese graphic novel screenprinted illustration with subtle halftone and fine sharp detail. High contrast graphic shapes in a limited palette of ink black, deep golden yellow amber, warm cream yellow, pale ivory. A spectacular view from the summit of a skyscraper, far above a huge Japanese megacity, at dawn. Luminous soft cream-yellow sun rising directly at center, bright gold light through stylized swirling horizontal sea of clouds far below us. Sparse tops of silhouetted super-high skyscrapers emerging through clouds, black angular thin antennas and suspended strings of cables, emphasis on enormous black steel lattice structure of a radio tower framing the scene on extreme right only, birds in the sky, distant mountains visible on the left. Be cinematic, dynamic and bold, vintage screenprint poster. Clear open bright center with horizon low at 68 percent. No ground or floor or foreground platform. NO people, NO characters, NO text/writing/numbers, NO border, NO UI, NO logo, full bleed graphic background image.
