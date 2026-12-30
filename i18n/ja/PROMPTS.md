[English](../en/PROMPTS.md) · [한국어](../ko/PROMPTS.md) · **日本語** · [简体中文](../zh-Hans/PROMPTS.md) · [繁體中文](../zh-Hant/PROMPTS.md) · [Español](../es/PROMPTS.md) · [Português (Brasil)](../pt-BR/PROMPTS.md) · [Deutsch](../de/PROMPTS.md) · [Français](../fr/PROMPTS.md)

# ゲーム開発の依頼例

[**ウェブで探す**](https://dlcksghl159.github.io/realism-lab/prompts/ja.html) · [スキルを導入](README.md#install) · [症状別チェックガイド](GUIDE.md) · [Realism Lab](README.md)

Realism Labを導入したプロジェクトで使える依頼文です。場面や入力機器、目標フレームレートは自分のゲームに合わせて書き換えてください。

<a id="contents"></a>

## 目次

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [はじめに](#topic-design) | [3D空間](#topic-world) | [NPC](#topic-npc) |
| [2Dとスプライト](#topic-paper) | [照準](#topic-turn) | [選択と結果](#topic-choices) |
| [パズル](#topic-yard) | [サウンド](#topic-sound) | [アクセシビリティ](#topic-access) |
| [操作と反応](#topic-play) | [写真と映像](#topic-capture) | [3Dの動き](#topic-motion) |
| [カメラとUI](#topic-ui) | [レンダリング](#topic-graphics) | [戦闘判定](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   はじめに

<a id="q-prototype"></a>

### 01   一瞬の動きを磨く

```text
$realism-lab ルールと絵柄を保ったまま、
自分のゲームの動作を一つ磨いてください。
通常のプレイ速度で、映像、操作、反応の
どこに最初の違和感が出るか調べてください。
一か所だけ変え、同じカメラで変更前後を比べ、急な切り返しも試してください。
```

[ガイドを読む](../../skills/realism-lab/references/polish.md) · [症状別チェックガイド](GUIDE.md#check-polish) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#prototype)

<a id="q-look"></a>

### 02   絵作りの方向を決める

```text
$realism-lab 最初の出会いを二通りの画作りで見せてください。
実際のプレイ距離でHUDを表示し、一案を選
んで移動、失敗、やり直しまで試してください。
もう一案のほうが伝わる例も一つ残してください。
```

[ガイドを読む](../../skills/realism-lab/references/direction.md) · [症状別チェックガイド](GUIDE.md#check-direction) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#look)

<a id="q-screen"></a>

### 03   最初に操作する画面を作る

```text
$realism-lab このゲームで最初に操作できる画面を作ってください。
選択肢とその代償を示し、フォーカス、長い文言、片手
操作、実行できない項目からの戻り方を確認してください。
対応する最小画面で撮影してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/frame/) · [症状別チェックガイド](GUIDE.md#check-menus) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#screen)

<a id="q-tutorial"></a>

### 04   一つの動作を覚えてもらう

```text
$realism-lab 地形の配置を使って動作を一つ教えてください。
次は見慣れない配置でヒントを外し、その
動作を使わずに通過できるか試してください。
初めての人に確認してもらう手順も短くまとめてください。
```

[ガイドを読む](../../skills/realism-lab/references/teaching.md) · [症状別チェックガイド](GUIDE.md#check-teaching) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#tutorial)

<a id="q-pair"></a>

### 05   仲間の行動が分からない

```text
$realism-lab 協力プレイでボイスチャットを切り、
アイテムの受け渡しを両者の画面で再現してください。
途中で中断し、その前後と最中に誰が持っているか示してください。
ルールはそのままに、二人での確認が必要な点を挙げてください。
```

[ガイドを読む](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [症状別チェックガイド](GUIDE.md#check-clarity) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#pair)

<a id="q-speed"></a>

### 06   カーブに気づくのが遅い

```text
$realism-lab コースと車の挙動を変えず、出口が初めて
見える位置とブレーキが間に合う最後の位置を記してください。
カメラを一か所変えて二つの速度で比較し、前に他の
車がいるときや傾きを弱めたときも試してください。
```

[ガイドを読む](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [症状別チェックガイド](GUIDE.md#check-levels) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#speed)

↑ [目次](#contents)

<a id="topic-paper"></a>

## 07 – 12   2Dとスプライト

<a id="q-snap"></a>

### 07   スクロール中に絵が震える

```text
$realism-lab スプライトの揺れを再現してください。
片足が画面上で止まる場面を使い、ワールド座標を別々に
丸める場合とカメラ位置を引いてから丸める場合を比べてください。
負の座標、低速パン、画面サイズ変更も試してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [症状別チェックガイド](GUIDE.md#check-pixels) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#snap)

<a id="q-edge"></a>

### 08   屋根の端で跳び損ねる

```text
$realism-lab ぎりぎり届く屋根の間で短押しと長押しを比べてください。
踏み切れる時間帯を示し、その両端で静止状態と全速力から試してください。
各ガイド表示が想定する入力も教えてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [症状別チェックガイド](GUIDE.md#guide-interface) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#edge)

<a id="q-stamp"></a>

### 09   アイテムが空に溶け込む

```text
$realism-lab 最も明るい場面を背景に、拾える
アイテムを縁なしと二種類の縁の太さで比べてください。
等倍と半分の大きさで試し、コントラストの数値で判断
できる点とプレイヤーに確かめる点を分けてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/frame/) · [症状別チェックガイド](GUIDE.md#check-clarity) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#stamp)

<a id="q-tiles"></a>

### 10   タイルの隙間に線が見える

```text
$realism-lab 一本の継ぎ目をタイル描画、
アトラスの境界、最終表示倍率の順に追ってください。
負の座標と最小倍率を試し、当たり判定のグリッドを保
ったまま、どこで最初に隙間ができるか示してください。
```

[ガイドを読む](../../skills/realism-lab/references/pixels.md) · [症状別チェックガイド](GUIDE.md#check-pixels) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#tiles)

<a id="q-attachment"></a>

### 11   小物が体からずれる

```text
$realism-lab スプライトの各ポーズに名前
付きの基準点を設け、小物を取り付けてください。
歩行、振り向き、着地、左右反転を二つの倍率で比べ、
意図しないずれが最大になる場所を示してください。
```

[ガイドを読む](../../skills/realism-lab/references/pixels.md) · [症状別チェックガイド](GUIDE.md#check-animation) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#attachment)

<a id="q-hint"></a>

### 12   タッチ操作で着地点が隠れる

```text
$realism-lab 次の着地点が見えるようにタッチ操作を配置してください。
二本の指を置く順序を変え、操作の取り消し、ジャンプ中のリ
サイズ、押したまま一時停止を解除する場合も確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/controls.md) · [症状別チェックガイド](GUIDE.md#check-clarity) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#hint)

↑ [目次](#contents)

<a id="topic-yard"></a>

## 13 – 18   パズル

<a id="q-first"></a>

### 13   ヒントで次の手が見えない

```text
$realism-lab パズルの解き方と難しさは保ち、最初の二手を再生してください。
ヒントが変化したマスを隠す瞬間や遅れて出る箇所を探し、
一か所だけ変えて比較し、ヒントなしでも確認してください。
```

[ガイドを読む](../../studies/line/puzzles.md) · [症状別チェックガイド](GUIDE.md#check-teaching) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#first)

<a id="q-target"></a>

### 14   別の物をタップしてしまう

```text
$realism-lab 最も混み合う配置で、狙った位置、
わずかに外れた位置、意図的な空白をタップしてください。
誤選択と無反応を別々に数え、候補の順序を逆にした
場合や選択ミスの重みを変えた場合も比べてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/pick/) · [症状別チェックガイド](GUIDE.md#check-selection) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#target)

<a id="q-costs"></a>

### 15   押せる範囲が狭い

```text
$realism-lab 物体の見た目どおりの領域と、
広げた領域を同じ位置ずれで比べてください。
正解、誤選択、空振りを数え、誤タップの損失を
大きくするとどこで優劣が変わるか示してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [症状別チェックガイド](GUIDE.md#check-selection) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#costs)

<a id="q-markers"></a>

### 16   速い動作で音が抜ける

```text
$realism-lab フレームの遅れや速度変更があっ
ても、動きに伴う音を一回ずつ鳴らしてください。
再生位置の移動、再開、アニメーションの中断を含
め、修正前後のイベント記録を比較してください。
```

[ガイドを読む](../../studies/line/events.md) · [症状別チェックガイド](GUIDE.md#check-markers) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#markers)

<a id="q-undo"></a>

### 17   元に戻すと報酬が二重になる

```text
$realism-lab 実際の一手に取り消しとやり直しを実装してください。
演出の途中で中断し、取り消した後に別の手を
選び、チェックポイントから再開してください。
盤面、所持金、ターン数、一回限りの効果を確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/history.md) · [症状別チェックガイド](GUIDE.md#check-history) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#undo)

<a id="q-rails"></a>

### 18   曲線で車輪が滑る

```text
$realism-lab 最も急なカーブで前後の車軸と連結棒を追ってください。
走行中の滑りと接触を測り、継ぎ目を逆向きにも通過してください。
描画用メッシュと衝突判定用の形状を分けて確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/miniatures.md) · [症状別チェックガイド](GUIDE.md#check-miniatures) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#rails)

↑ [目次](#contents)

<a id="topic-play"></a>

## 19 – 24   操作と反応

<a id="q-controls"></a>

### 19   ジャンプが出ない

```text
$realism-lab ジャンプが出ない状況を再現してください。
30、60、120 Hzで短押しを試し、次に入力の到着を遅らせてください。
一つの修正の前後で、取りこぼし、遅れ、
意図しないジャンプを分けて示してください。
```

[ガイドを読む](../../studies/route/handling.md) · [症状別チェックガイド](GUIDE.md#guide-interface) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#controls)

<a id="q-interrupt"></a>

### 20   二つの警告が重なる

```text
$realism-lab 最小画面で字幕と大きな文字を
有効にし、二つの警告を同時に出してください。
緊急の行動が読めるようにし、長いキー名、画面に置いた親指、途中の
割り込みを試し、隠れた文字と重なり、反応時間を記録してください。
```

[ガイドを読む](../../studies/moon/navigation.md) · [症状別チェックガイド](GUIDE.md#guide-feedback) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#interrupt)

<a id="q-interaction"></a>

### 21   失敗表示の後に操作が通る

```text
$realism-lab 着地直前に押した「使う」を入力
が有効な最後のティックまで追跡してください。
表示の矛盾と一時停止後の誤作動を数え、
本当に失敗したときに失う時間を示してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [症状別チェックガイド](GUIDE.md#check-feedback) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#interaction)

<a id="q-bindings"></a>

### 22   キーを変えたら操作できない

```text
$realism-lab キー割り当ての競合、
取り消し、初期化、機器の再接続を試してください。
実際の操作ガイドも更新し、メニューでの入力が
ゲーム内の動作を引き起こさないことを確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/controls.md) · [症状別チェックガイド](GUIDE.md#check-controls) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#bindings)

<a id="q-deck"></a>

### 23   動く足場から滑り落ちる

```text
$realism-lab 動く足場からまっすぐ歩いて
降りる場合と端から跳ぶ場合を試してください。
ティックレートを変えたり足場を回転させたりして、接地、
相対的なずれ、離れる速さ、着地位置を比べてください。
```

[ガイドを読む](../../studies/landing/transfer.md) · [症状別チェックガイド](GUIDE.md#check-platforms) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#deck)

<a id="q-loop"></a>

### 24   やり直すと目的を見失う

```text
$realism-lab 成功、失敗、結果の表示中にやり直した場合を再現してください。
目的、結果、次の操作が読める時点を確かめ、チェックポイント
や報酬のルールは保ったまま古い表示を一つ修正してください。
```

[ガイドを読む](../../skills/realism-lab/references/feedback.md) · [症状別チェックガイド](GUIDE.md#check-play) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#loop)

↑ [目次](#contents)

<a id="topic-ui"></a>

## 25 – 30   カメラとUI

<a id="q-framing"></a>

### 25   小道具でキャラクターが隠れる

```text
$realism-lab 縦画面と横画面で手前の遮蔽物を横切ってください。
中心へのレイと輪郭の見え方を比べ、構図を調整して、進行先を何
秒前に見られるか測り、最初に隠れるフレームを調べてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [症状別チェックガイド](GUIDE.md#check-clarity) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#framing)

<a id="q-camera"></a>

### 26   カメラが壁を突き抜ける

```text
$realism-lab 入隅、低い出入口、壁際の旋回を記録してください。
中心のレイとカメラの体積を使うスイープ判定を比べ、画面の隅
が壁に入り込む回数と通常の距離に戻る時間を測ってください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [症状別チェックガイド](GUIDE.md#check-camera) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#camera)

<a id="q-readability"></a>

### 27   日なたでHUDが消える

```text
$realism-lab 明暗の異なる場面でHUDを確認してください。
スマートフォンの画面、文字の200%拡大、無彩色の状態でも一つの操作と
目的が読み取れるようにし、キーボードとタッチの両方を保ってください。
```

[ガイドを読む](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [症状別チェックガイド](GUIDE.md#check-hud) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#readability)

<a id="q-marker"></a>

### 28   目印がキャラクターを覆う

```text
$realism-lab ジャンプと急旋回を再生してください。
目的地のマーカーがキャラクターと操作ボタンを避けるようにし、重なり、非
表示のフレーム数、急な移動を数え、最も気になる切り替わりを見せてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [症状別チェックガイド](GUIDE.md#check-clarity) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#marker)

<a id="q-glyph"></a>

### 29   小さな文字がぼやける

```text
$realism-lab 最小のキー表示を縦横の
画面と二つの画素密度で撮影してください。
表示サイズを固定して文字の描画方法を比べ、鮮明になった例と
悪化した例を示し、キー変更後も文字が収まるか確認してください。
```

[ガイドを読む](../../studies/docks/type.md) · [症状別チェックガイド](GUIDE.md#check-hud) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#glyph)

<a id="q-focus"></a>

### 30   メニューから戻れない

```text
$realism-lab コントローラーだけで設定を完了してください。
「戻る」でフォーカスを復元し、切断したら
別の機器で続けられるようにしてください。
メニューを閉じた入力でゲーム内の動作が起きないかも確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/menus.md) · [症状別チェックガイド](GUIDE.md#check-menus) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#focus)

↑ [目次](#contents)

<a id="topic-world"></a>

## 31 – 36   3D空間

<a id="q-hinge"></a>

### 31   動作の途中で防具がめり込む

```text
$realism-lab 関節でつながる部品を一つ選び、読み込んだ
中間ポーズと元に戻る動作を含め一周期を調べてください。
隙間を単位付きで測り、輪郭を変えずに一か所
を修正して最寄りの関節も再確認してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [症状別チェックガイド](GUIDE.md#check-clearance) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#hinge)

<a id="q-gait"></a>

### 32   方向転換で足が滑る

```text
$realism-lab 動く足場で、速度に合わせた
歩幅と接地した足の固定を比較してください。
直進と旋回で足場に対するずれを測り、つま先が離れる瞬間、
端を踏み出すとき、膝が伸び切るときを調べてください。
```

[ガイドを読む](../../studies/docks/gait.md) · [症状別チェックガイド](GUIDE.md#check-stride) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#gait)

<a id="q-contact"></a>

### 33   物が床から浮く

```text
$realism-lab 床から浮くか沈む小道具を一つ探し、
回転させて支持面との距離を符号付きで測ってください。
影を変える前に形状を合わせた当たり判定
を試し、最もずれる姿勢を見せてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/ground.html) · [症状別チェックガイド](GUIDE.md#check-space) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#contact)

<a id="q-surface"></a>

### 34   金属がプラスチックに見える

```text
$realism-lab 主役となる小道具のマテリアルを点検してください。
カメラ、露出、照明を固定し、一つのチャンネルだけを変
えて差を撮影し、表面をかすめる角度からも比較してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [症状別チェックガイド](GUIDE.md#check-surface) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#surface)

<a id="q-budget"></a>

### 35   離れると輪郭が急に変わる

```text
$realism-lab 同じカメラ経路で二段階のメッシュを比べてください。
最も目立つ輪郭の差と接触箇所を一つ調べ、三角形数の
上限を保ったまま調整し、別の角度からも確認してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/mesh.html) · [症状別チェックガイド](GUIDE.md#check-geometry) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#budget)

<a id="q-skyline"></a>

### 36   遠くの稜線が崩れる

```text
$realism-lab 地形の三角形数を固定し、着地点
と新しい二つの視点から稜線を比べてください。
歩ける面の誤差は別に測り、それからメッシュを選んでください。
```

[ガイドを読む](../../studies/docks/ridge.md) · [症状別チェックガイド](GUIDE.md#check-geometry) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#skyline)

↑ [目次](#contents)

<a id="topic-turn"></a>

## 37 – 42   照準

<a id="q-deadzone"></a>

### 37   小さな斜め入力が消える

```text
$realism-lab スティックを離したときのドリフトを測ってください。
ゲーム内で同じ入力記録を使い、円形と軸別のデッドゾーンを比較してください。
取りこぼした旋回を数え、狙った斜め方向が最初に変わる点を示してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [症状別チェックガイド](GUIDE.md#check-look) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#deadzone)

<a id="q-aimzoom"></a>

### 38   ズームで狙いがずれる

```text
$realism-lab 最大と最小の視野角で二通りの感度設定を比較してください。
照準付近の微調整と、同じ空間上の目標への素早い振り向き
を試し、初期値を決める前に双方の得失を示してください。
```

[ガイドを読む](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [症状別チェックガイド](GUIDE.md#check-look) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#aimzoom)

<a id="q-delta"></a>

### 39   マウスの旋回量がFPSで変わる

```text
$realism-lab マウスの移動量とスティックの値を別々に記録してください。
二通りの描画頻度で一フレームだけ遅らせて旋回し、合計角度、最大の一回
分、一時停止中の入力、フォーカス復帰後の最初の旋回を調べてください。
```

[ガイドを読む](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [症状別チェックガイド](GUIDE.md#guide-camera) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#delta)

<a id="q-pinch"></a>

### 40   ピンチ中に目標がずれる

```text
$realism-lab 二本の指を動かしながら拡大し
ても指の間に同じ物が残るようにしてください。
操作ボタン付近への二本目のタッチ、取り消し、リサイズ、拡大限界
を試し、残った指で誤ってスワイプされないかも確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [症状別チェックガイド](GUIDE.md#guide-camera) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#pinch)

<a id="q-catchup"></a>

### 41   一度の引っかかりで視点が飛ぶ

```text
$realism-lab 画面を一度描く前に
シミュレーションを三回進め、その間に狙いを動かしてください。
入力の適用回数と動作に使われた向きを記録し、
照準がその向きと一致するか確認してください。
```

[ガイドを読む](../../studies/look/) · [症状別チェックガイド](GUIDE.md#guide-camera) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#catchup)

<a id="q-railaim"></a>

### 42   細い道でスティックが横にぶれる

```text
$realism-lab 同じ生の入力を使い、細い足場の移動と
微細なカメラ旋回で二つの応答曲線を比べてください。
端からのずれと意図して出せる最小の旋回量を測
り、結果が裏付けるなら設定を分けてください。
```

[ガイドを読む](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [症状別チェックガイド](GUIDE.md#guide-interface) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#railaim)

↑ [目次](#contents)

<a id="topic-sound"></a>

## 43 – 48   サウンド

<a id="q-doorway"></a>

### 43   壁の向こうから直接音がする

```text
$realism-lab 音源から聞き手までの経路を二つ追ってください。
扉を一つ動かし、聞こえる方向、ゲイン、字幕を比較してください。
経路を図示し、どこを近似したか明らかにしてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/echo.html) · [症状別チェックガイド](GUIDE.md#check-hearing) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#doorway)

<a id="q-sync"></a>

### 44   水しぶきの音が早い

```text
$realism-lab 二つの再生速度で画面上の接触と効果音の開始を測ってください。
イベント時刻、再生を予約した音声サンプル、最初に接触が
見えるフレームを記録し、音声機器の遅延は別に扱ってください。
```

[ガイドを読む](../../studies/reed/film/sound.md) · [症状別チェックガイド](GUIDE.md#check-contact) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#sync)

<a id="q-cue"></a>

### 45   足音が抜ける

```text
$realism-lab 一時的な処理落ちでも必要な足音を残してください。
ループ境界、一時停止、シーク、終点に正確に重なる場合、
逆再生を試し、各音が一回だけ鳴る記録を示してください。
```

[ガイドを読む](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [症状別チェックガイド](GUIDE.md#check-markers) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#cue)

<a id="q-caption"></a>

### 46   音の合図を字幕で伝える

```text
$realism-lab 重要な音を一つ選び、方向と
継続時間が分かる視覚的な合図にしてください。
消音中、旋回中、二つのイベントが重なるときに試し、
字幕が同じ情報開示のルールに従うことを確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/hearing.md#render-and-caption) · [症状別チェックガイド](GUIDE.md#check-access) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#caption)

<a id="q-doorloop"></a>

### 47   持続音の方向が入れ替わる

```text
$realism-lab よく似た二つの開口部のそばで音源の方向を安定させてください。
ゆっくり横切りながら経路の切り替わりを数え、使っている経路
を閉じてから新しい経路に替わるまでの遅れを測ってください。
```

[ガイドを読む](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [症状別チェックガイド](GUIDE.md#check-hearing) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#doorloop)

<a id="q-cutcue"></a>

### 48   カットで音が二度鳴る

```text
$realism-lab 速度を変えて編集した映像に効果音を合わせてください。
素材の時刻、出力フレーム、音声のサンプル位置を記し、切り替えと
同時のイベントと別の角度から繰り返すイベントを試してください。
```

[ガイドを読む](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [症状別チェックガイド](GUIDE.md#check-markers) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#cutcue)

↑ [目次](#contents)

<a id="topic-capture"></a>

## 49 – 54   写真と映像

<a id="q-expose"></a>

### 49   見た瞬間を写真に残す

```text
$realism-lab ゲームに撮影モードを作り、描画が
完了した最後の画面をHUDなしで保存してください。
シャッター時の旋回、まばたき、リサイズを試し、保存
した画像と採点に使った正確な視野を見せてください。
```

[ガイドを読む](../../studies/reed/shutter.md) · [症状別チェックガイド](GUIDE.md#check-shutter) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#expose)

<a id="q-pupil"></a>

### 50   被写体にピントを合わせる

```text
$realism-lab 暗い被写体の後ろに明るい背景を、
レンズの近くに細い遮蔽物を置いてください。
露出を固定して二つの絞り値でピントを比べ、縦画面でも繰り返してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [症状別チェックガイド](GUIDE.md#check-optics) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#pupil)

<a id="q-stroke"></a>

### 51   羽ばたきが止まって見える

```text
$realism-lab 速い反復運動を三つのフレーム
レートと一フレームだけ遅れる条件で試してください。
見える一点の位相を追い、タイミングと陰影を
別々に変更して、動いている映像で比べてください。
```

[ガイドを読む](../../studies/reed/cadence.md) · [症状別チェックガイド](GUIDE.md#guide-transfer) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#stroke)

<a id="q-spray"></a>

### 52   水滴が空中に貼り付く

```text
$realism-lab 移動中の親オブジェクトからエフェクトが
自然に離れるようにし、離れる点での回転も反映してください。
物体を停止してカメラだけを動かし、接触の
前後で粒子と表面の位置を調べてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/reed/film.ja.html#spray) · [症状別チェックガイド](GUIDE.md#check-release) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#spray)

<a id="q-join"></a>

### 53   画面の切り替わりで映像が飛ぶ

```text
$realism-lab 最も難しいカメラの切り替えを取り上げ、同じ
シミュレーションフレームでカットと連続移動を比べてください。
目や取っ手を一つ追い、再び操作できる最初の瞬間も調べてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/reed/film.ja.html#cuts) · [症状別チェックガイド](GUIDE.md#guide-camera) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#join)

<a id="q-carriers"></a>

### 54   書き出したモデルが折れ曲がる

```text
$realism-lab 単一の変形メッシュと部位別のリグを比較してください。
元のポーズと変形ターゲットの上限を揃え、別の時刻で検証してください。
先端の最大誤差と反転した法線を示し、
ファイルサイズを測って読み込み先でも試してください。
```

[ガイドを読む](../../skills/realism-lab/references/carrier.md) · [症状別チェックガイド](GUIDE.md#check-carrier) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#carriers)

↑ [目次](#contents)

<a id="topic-graphics"></a>

## 55 – 60   レンダリング

<a id="q-mirror"></a>

### 55   反射が描き込んだ絵に見える

```text
$realism-lab 粗さ、照明、カメラを固定し、接触点と浮き上
がった縁で遠方のプローブと局所的な反射を比較してください。
悪化した角度、画面外の物体の映り込み、
フレームあたりの負荷も確認してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [症状別チェックガイド](GUIDE.md#check-mirror) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#mirror)

<a id="q-bounce"></a>

### 56   部屋に奥行きがない

```text
$realism-lab 環境マップ一枚の場合と、局所的
な反射や間接光を加えた場合を比較してください。
各成分を一つずつ外し、移動する輪郭と結果が最も
悪いカメラ角度を示して、GPU負荷を調べてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/lens.html) · [症状別チェックガイド](GUIDE.md#guide-space) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#bounce)

<a id="q-water"></a>

### 57   水面に余計な物が映る

```text
$realism-lab 低い位置、高い位置、斜めから平面反射を確認してください。
水没した形状を分離し、クリッピングで水面より上
に見える部分が欠けないことを確かめてください。
通常の描画と影のパスも試してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [症状別チェックガイド](GUIDE.md#check-environment) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#water)

<a id="q-trees"></a>

### 58   移動すると木の葉がちらつく

```text
$realism-lab 実際の画面上のピクセル高で、平面
一枚の葉と何層かに重ねた葉を比較してください。
アルファのしきい値を揃え、短いパンをコマ送りして、静止
時の被覆率とフレーム間の変化を分けて評価してください。
```

[ガイドを読む](../../studies/docks/canopy.md) · [症状別チェックガイド](GUIDE.md#check-temporal) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#trees)

<a id="q-history"></a>

### 59   動く物に残像が付く

```text
$realism-lab 過去フレームの履歴を使う場合
と使わない場合で同じ運動を再生してください。
キャラクター、その背景、停止直後の最初のフレーム
を比較し、残像とちらつきを別々に報告してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [症状別チェックガイド](GUIDE.md#check-temporal) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#history)

<a id="q-cost"></a>

### 60   効果を軽くしても遅い

```text
$realism-lab 再現可能な経路で二案を交互に計測してください。
GPU処理時間、フレーム間隔、目標時間を超えた回数を比べ、
最も遅い場面、失った画質、未検証の機器も示してください。
```

[ガイドを読む](../../studies/docks/budget.md) · [症状別チェックガイド](GUIDE.md#check-evidence) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#cost)

↑ [目次](#contents)

<a id="topic-npc"></a>

## 61 – 66   NPC

<a id="q-bell"></a>

### 61   見張りが誘導音に気づかない

```text
$realism-lab 誘導に失敗する場面を再現し、
音源の位置と発生ティックを独立に変えてください。
経路と聞こえる限界を記録し、音の到達、振り向き、
捕獲を分け、巡回の各段階で無音の場合と比べてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [症状別チェックガイド](GUIDE.md#check-hearing) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#bell)

<a id="q-eyes"></a>

### 62   見張りに壁越しに見つかる

```text
$realism-lab 同じ壁の裏から二つの出口へ移動してください。
手掛かりと乱数シードを固定し、狙い、マーカー、経路
要求、足取りに初めて差が出る時点を探してください。
再び見えたときに反応することも確かめてください。
```

[ガイドを読む](../../studies/watch/README.md#two-hidden-turns) · [症状別チェックガイド](GUIDE.md#check-detection) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#eyes)

<a id="q-sight"></a>

### 63   見えている標的を見失う

```text
$realism-lab 同じ遮蔽物で、胸への一本のレイ、
格子状の判定、表面上の可視サンプルを比較してください。
輪郭が半分見えても完全に見落とした例を記録し、
視点を回して警戒状態の変化も数えてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [症状別チェックガイド](GUIDE.md#check-detection) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#sight)

<a id="q-suspicion"></a>

### 64   隠れたのに発見される

```text
$realism-lab 直近の直接観測と最初の警報の時刻を記録してください。
検査のタイミングをずらし、警報時の再確認
と扉の動きに応じた更新を比べてください。
見落としとレイ判定の最大負荷を示してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [症状別チェックガイド](GUIDE.md#check-actors) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#suspicion)

<a id="q-reset"></a>

### 65   再スタート後にNPCが勝手に動く

```text
$realism-lab 経路の計算結果がリセット後に届くようにし、
要求、応答、経路の適用、リセット後の移動を記録してください。
古い応答を破棄しても新しい目標には向かえることを確認してください。
```

[ガイドを読む](../../studies/watch/moving.md) · [症状別チェックガイド](GUIDE.md#check-replay) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#reset)

<a id="q-chase"></a>

### 66   仲間が何度も引き返す

```text
$realism-lab 移動中の目標を追う経路計算を遅らせてください。
取り消し、距離のしきい値、再探索、移動区間の衝突を調べながらの合流
を比べ、反転回数、追いつく時間、障害物のすり抜けを測ってください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [症状別チェックガイド](GUIDE.md#check-path) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#chase)

↑ [目次](#contents)

<a id="topic-choices"></a>

## 67 – 72   選択と結果

<a id="q-wager"></a>

### 67   選択が当てずっぽうになる

```text
$realism-lab 勘に頼りやすい選択を一つ見つけてください。
確定時に選べる手とプレイヤーが得られる情報を比べてください。
手掛かりを一つ足して試し、ヒントなしでも二つの結果を再現してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [症状別チェックガイド](GUIDE.md#check-economy) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#wager)

<a id="q-shortage"></a>

### 68   製作後に次の作業ができない

```text
$realism-lab 製作や購入で次の作業が止まる場面を再現してください。
残りの品を取り合う最小の作業の組を見
つけ、支払い前に不足を表示してください。
別の選択と払い戻しも試してください。
```

[ガイドを読む](../../skills/realism-lab/references/inventory.md) · [症状別チェックガイド](GUIDE.md#check-inventory) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#shortage)

<a id="q-practice"></a>

### 69   二つの注文が同じに見える

```text
$realism-lab 似た注文や目標を二つ選び、重要な違い
を一か所、色に頼らず一目で分かるようにしてください。
長い文言、狭い画面、素早い切り替えを試してください。
```

[ガイドを読む](../../skills/realism-lab/references/clarity.md) · [症状別チェックガイド](GUIDE.md#check-genres) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#practice)

<a id="q-tactic"></a>

### 70   無効な項目が使えそうに見える

```text
$realism-lab 有効に見える無効な操作を探してください。
利用条件を変えず、タッチ、キーボード、
コントローラーで使えない理由が分かるようにし、使えるよう
になると表示とフォーカスが更新されるか確認してください。
```

[ガイドを読む](../../skills/realism-lab/references/menus.md) · [症状別チェックガイド](GUIDE.md#check-menus) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#tactic)

<a id="q-promise"></a>

### 71   以前の選択が伝わらない

```text
$realism-lab 既存の二つの分岐を後の場面で比べてください。
物語は変えず、台詞、小物、日誌のどれか一つで以前の選択を伝えてください。
取り消し、再プレイ、選択記録のない古いセーブも試してください。
```

[ガイドを読む](../../skills/realism-lab/references/stories.md) · [症状別チェックガイド](GUIDE.md#check-stories) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#promise)

<a id="q-invite"></a>

### 72   リンクでセーブが上書きされる

```text
$realism-lab 未完了のステージで招待やリプレイのリンクを開いてください。
承諾と取り消しを再読み込み、同じリンク、無効なIDで比較し、
新規開始を確定するまでは古いチェックポイントを残してください。
```

[ガイドを読む](../../skills/realism-lab/references/history.md) · [症状別チェックガイド](GUIDE.md#check-history) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#invite)

↑ [目次](#contents)

<a id="topic-access"></a>

## 73 – 78   アクセシビリティ

<a id="q-switch"></a>

### 73   スイッチ一つで最後まで遊ぶ

```text
$realism-lab 主要な進行をボタン一つで遊べるようにしてください。
失敗、取り消し、設定変更、最後の画面まで含め、
長押しやフォーカスが外れる場合を試してください。
模擬入力で確認済みの範囲と人による検証が必要な点を示してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [症状別チェックガイド](GUIDE.md#check-access) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#switch)

<a id="q-large"></a>

### 74   ラベルの一部が切れる

```text
$realism-lab 最小対応画面で文字を大きくし、長い翻訳を試してください。
混み合った画面を一つ選び、現在値、変更の結果、戻り方がまとま
って見えるように再配置し、キーボードとタッチを確認してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [症状別チェックガイド](GUIDE.md#check-locale) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#large)

<a id="q-paperink"></a>

### 75   背景が動くと文字が消える

```text
$realism-lab 動く背景が指示を隠す瞬間を探し、
できれば文字の線の真後ろを測ってください。
同じカメラ時刻で局所的な修正を二つ比べ、未編集
の場面と無効状態のボタンも再確認してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [症状別チェックガイド](GUIDE.md#check-hud) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#paperink)

<a id="q-reader"></a>

### 76   読む前にメニューが進む

```text
$realism-lab 最長のメッセージを使い、
スクロール、スキップ、再開を追ってください。
今の操作方法で読む速さを自分で決められるようにし、設定を開いた
とき、戻ったとき、最終行を終えたときのフォーカスを調べてください。
```

[ガイドを読む](../../studies/tea/switch.md) · [症状別チェックガイド](GUIDE.md#check-access) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#reader)

<a id="q-quiet"></a>

### 77   画面の動きが激しすぎる

```text
$realism-lab 既存の演出を一つ選び、動きを減らす設定に対応してください。
カメラを止めたり遷移を飛ばしたりしても判断と合図を残し、消音
状態で動作中の切り替え、一時停止、やり直しを試してください。
```

[ガイドを読む](../../skills/realism-lab/references/access.md) · [症状別チェックガイド](GUIDE.md#guide-interface) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#quiet)

<a id="q-words"></a>

### 78   警告が音だけで伝わる

```text
$realism-lab 時間制限のある警告を消音で再現してください。
種類、緊急度、必要に応じて方向を伝え、行動に残された
時間、字幕の重なり、遮蔽物の裏での挙動を比べてください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/echo.html) · [症状別チェックガイド](GUIDE.md#check-feedback) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#words)

↑ [目次](#contents)

<a id="topic-motion"></a>

## 79 – 84   3Dの動き

<a id="q-seating"></a>

### 79   小物が皿から浮く

```text
$realism-lab 曲面に小物を置き、ピボットに基づく
配置と三角形との接触に合わせた配置を比べてください。
低い角度から接点を見せ、書き出したメッシュ、簡略
化したLOD、傾いて倒れる可能性も確認してください。
```

[ガイドを読む](../../studies/tea/placement.md) · [症状別チェックガイド](GUIDE.md#check-space) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#seating)

<a id="q-jet"></a>

### 80   注いだ液体に重さがない

```text
$realism-lab 動くエフェクトを出た瞬間から衝突まで追い、
見える軌跡、音、受け取る量のタイミングを一致させてください。
一時停止、スロー再生、外れた場合、スキップを
試し、二重に支払われないようにしてください。
```

[ガイドを読む](../../studies/tea/pouring.md) · [症状別チェックガイド](GUIDE.md#check-pouring) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#jet)

<a id="q-fold"></a>

### 81   変形する表面が黒くなる

```text
$realism-lab 変形する物体の書き出し後に、元の環境
と読み込み先で同じ時刻の位置と法線を比べてください。
必要なら基準ポーズを変え、最も近い視点、キー
の間の二時点、処理コストを確認してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/reed/model.ja.html#poses) · [症状別チェックガイド](GUIDE.md#check-morphs) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#fold)

<a id="q-joints"></a>

### 82   つないだ部品が離れる

```text
$realism-lab 接触を保ちながら剛体アニメーションのキーを減らしてください。
すべてのキー、自動削減、少数の重要なイベントを保護した場合を
読み込み先で比較し、最大の隙間と該当フレームを報告してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [症状別チェックガイド](GUIDE.md#check-keys) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#joints)

<a id="q-flare"></a>

### 83   光沢で動作が見えない

```text
$realism-lab 最も目立つマテリアルについて色、
粗さ、法線の細部、反射を分けて調べてください。
露出を固定し、プレイ距離、動いている場面、別の照明で比較してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [症状別チェックガイド](GUIDE.md#guide-space) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#flare)

<a id="q-warmup"></a>

### 84   最初の一回だけカクつく

```text
$realism-lab 引っかかる動作を初回と二回目で記録してください。
最も長いフレームの前後でゲーム、UI、描画の処理を追い、原因候補を二つ
切り分け、フレーム時間に加えて起動時間とメモリ負荷を示してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [症状別チェックガイド](GUIDE.md#check-evidence) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#warmup)

↑ [目次](#contents)

<a id="topic-combat"></a>

## 85 – 90   戦闘判定

<a id="q-swing"></a>

### 85   速く振ると攻撃が抜ける

```text
$realism-lab 一つの攻撃を二通りの判定頻度と開始位相で再生してください。
判定形状と実際の武器を重ね、見逃した
接触と旋回内側の誤判定を数えてください。
安全な回避を保つ最も軽い修正を提案してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/arc/) · [症状別チェックガイド](GUIDE.md#check-impact) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#swing)

<a id="q-dodge"></a>

### 86   避けたのにダメージを受ける

```text
$realism-lab 武器のすぐ外を通る回避を記録してください。
高さの違いも含め、広域判定の候補と確定した接触を比べてください。
ぎりぎりの命中と空振り、無敵終了直後のティックを試してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [症状別チェックガイド](GUIDE.md#check-impact) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#dodge)

<a id="q-double"></a>

### 87   一撃で二度当たる

```text
$realism-lab 一回のダメージ区間で攻撃、
対象、部位、時刻を記録してください。
判定候補の順番を逆にし、二つ目のコライダー
を追加して、キャンセル後も再生してください。
意図した連続ヒットは保ってください。
```

[ガイドを読む](../../skills/realism-lab/references/strike.md) · [症状別チェックガイド](GUIDE.md#check-strike) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#double)

<a id="q-graze"></a>

### 88   読み込み後にかすり判定が変わる

```text
$realism-lab 読み込み先のエンジンでかする攻撃を再現してください。
元のポーズと衝突判定に届く値を比較し、入力の丸めと判定
そのものの差を分け、確定できない時間帯は明示してください。
```

[ガイドを読む](../../studies/impact/space.md) · [症状別チェックガイド](GUIDE.md#check-transfer) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#graze)

<a id="q-many"></a>

### 89   大人数の戦闘で止まる

```text
$realism-lab 広い場所と狭い場所で少人数
と大人数を相手に一振りずつ測ってください。
直接判定と双方の動きを含む絞り込みを比べ、失った
命中、残った候補、準備時間、総時間を記録してください。
```

[ガイドを読む](../../studies/impact/crowd.md) · [症状別チェックガイド](GUIDE.md#check-evidence) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#many)

<a id="q-parry"></a>

### 90   遅いガードでも間に合う

```text
$realism-lab 一つの攻撃に対して接触直前、接触時、直後に
防御を開始し、命中、受け流し、判定保留を記録してください。
遅い防御が既に受けたダメージを消せないことを
確認し、境界でのキャンセルも試してください。
```

[デモを開く](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [症状別チェックガイド](GUIDE.md#check-strike) · [ウェブで探す](https://dlcksghl159.github.io/realism-lab/prompts/ja.html#parry)

↑ [目次](#contents)
