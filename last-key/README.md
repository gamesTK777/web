# LAST KEY ラストキー

TK777 ARCADEのタイピング練習ゲームです。表示された英単語を光っている文字から順に入力します。1語を打ち切るとドローンを撃破します。ミスをするとコンボが途切れ、同じ文字から再開できます。5コンボごとに演出が強まります。

基礎と標準は60秒、上級は45秒です。WPMは正しく入力した5文字を1語として換算します。一時停止には画面のボタンか Esc を使います。スマートフォンでは英字入力欄をタップして入力できます。難易度別の自己ベストと設定はブラウザーに保存します。

リポジトリのルートを静的HTTPサーバーで配信し、`/last-key/` を開きます。`node --test last-key/engine.test.mjs` で入力判定、スコア、タイマーを確認できます。

## 背景素材

`assets/night-station.webp` は組み込みImageGenで生成し、サイト配信用にWebPへ変換しました。使用したプロンプトを以下に記録します。

> Use case: stylized-concept. Asset: ultra-wide cinematic background for the original LAST KEY browser typing arcade game. Night in a sleek futuristic underground station exit, seen from wet street level. Heavy rain, asphalt reflections, crimson and warm amber neon tubes on the right, muted icy blue rim light on the left, charcoal black shafts and subtle volumetric mist. A masked original cyber-security courier wearing a mid-length dark technical raincoat with a small amber reflective seam appears only at the FAR LEFT EDGE in silhouette, facing into the alley, emitting a stylized blue pulse from a compact fictional energy emitter toward two tiny hovering orange surveillance drones far to the right. No injuries, blood, muzzle closeups, weapons detail, people as targets, resemblance to known characters, film frames, logos, readable text, captions, or watermarks. Cinematic action poster, crisp textured hand-painted 3D game concept art with graphic contrast, rain droplets as long delicate streaks, strong perspective and amber light ahead. The entire middle 60 percent should remain dim and visually quiet with primarily deep charcoal negative space for the prominent gameplay UI. Broad letterbox landscape, for text overlaid later.
