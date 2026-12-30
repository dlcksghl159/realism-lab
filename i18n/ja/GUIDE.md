[English](../en/GUIDE.md) · [한국어](../ko/GUIDE.md) · **日本語** · [简体中文](../zh-Hans/GUIDE.md) · [繁體中文](../zh-Hant/GUIDE.md) · [Español](../es/GUIDE.md) · [Português (Brasil)](../pt-BR/GUIDE.md) · [Deutsch](../de/GUIDE.md) · [Français](../fr/GUIDE.md)

# ゲームの見た目と操作感、どこから確かめる？

[スキルを導入](README.md#install) · [ゲーム開発の依頼例](PROMPTS.md) · [90件の依頼例から検索](https://dlcksghl159.github.io/realism-lab/prompts/ja.html) · [Realism Lab](README.md)

同じ操作で再現できる一瞬を選びます。そこでプレイヤーに何が見え、何ができてほしいかを言葉にしましょう。作者が決めたルールと絵作りは保ち、HUD を表示したまま普段の速度で再生して、一度に一つだけ変えます。

[![同じ時刻のカワセミ。左では翼が背中に沿い、右では頭より高く上がっている。](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.ja.html#clock/81)

81 コマ目です。左右でメッシュ、レンズ、照明は同じです。左は 30 Hz で記録し直した動き、右はファイルにある元の時刻を使っています。1 コマ戻して、頭に対して翼の先がどこにあるか見てください。 [**81 コマ目を比較する**](https://dlcksghl159.github.io/realism-lab/reed/transfer.ja.html#clock/81)

<a id="contents"></a>

## 目次

[場面を選ぶ](#guide-start) · [光と質感、奥行き](#guide-space) · [カメラと構図](#guide-camera) · [HUD、メニュー、入力](#guide-interface) · [接地と動き](#guide-motion) · [アニメーションの読み込み](#guide-transfer) · [行動とフィードバック](#guide-feedback) · [プレイヤーが知り得ること](#guide-signals) · [変更を残すか決める](#guide-verify)

太字のリンクは英語の技術資料です。各節の末尾に、コピーしてエージェントに渡せる日本語の依頼例があります。インストールするスキルは全言語共通です。 [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## 場面を選ぶ

- <a id="check-polish"></a>**[どこか作りかけに見える](../../skills/realism-lab/references/polish.md)**<br>
  一つの動作を最初の合図から結果まで追い、何が起きているか見失いそうな最初の瞬間に印を付けます。

- <a id="check-direction"></a>**[二つの画風で迷う](../../skills/realism-lab/references/direction.md)**<br>
  同じ構図に HUD を重ねます。プレイ中の速さで動かし、最初にどこに目が行くかを比べます。

- <a id="check-genres"></a>**[ジャンルでおなじみの表示](../../skills/realism-lab/references/genres.md)**<br>
  次の判断に必要な情報を挙げ、見慣れた表示を一つ隠して、どの手がかりが失われるか調べます。

- <a id="check-build"></a>**[大きさと配置](../../skills/realism-lab/references/build.md)**<br>
  扉、階段の一段、キャラクターをゲーム内の縮尺で仮置きします。質感を作り込む前にそこを歩いてみます。

- <a id="check-play"></a>**[初めての操作](../../skills/realism-lab/references/play.md)**<br>
  普段の入力機器で試し、失敗したらやり直します。二度目に何が見えているかも確認します。

- <a id="check-diagnosis"></a>**[原因が分からない](../../skills/realism-lab/references/diagnosis.md)**<br>
  ボタンを押してから画面が反応するまで、または素材ファイルから画面上の 1 ピクセルまでを追い、最初の食い違いを探します。

**依頼例** · [01 一瞬の動きを磨く](PROMPTS.md#q-prototype) · [02 絵作りの方向を決める](PROMPTS.md#q-look) · [↑ 目次](#contents)

<a id="guide-space"></a>

## 光と質感、奥行き

- <a id="check-space"></a>**[物が浮いている](../../skills/realism-lab/references/space.md)**<br>
  床すれすれの高さから見ます。影に手を入れる前に、支えている部分と床の隙間を測ります。

- <a id="check-surface"></a>**[金属がプラスチックに見える](../../skills/realism-lab/references/surface.md)**<br>
  露出を固定し、細い光を表面に沿って動かします。色、粗さ、法線の影響を一つずつ確かめます。

- <a id="check-mirror"></a>**[映り込みがずれる](../../skills/realism-lab/references/mirror.md)**<br>
  カメラを横に動かし、柱とその反射像を追います。反射面で両者が接する位置を見比べます。

- <a id="check-environment"></a>**[水と天候](../../skills/realism-lab/references/environment.md)**<br>
  低い視点から波、霧、反射を一つずつ有効にします。対岸の輪郭がどう変わるか見ます。

- <a id="check-pouring"></a>**[注いだ液体がカップを外れる](../../skills/realism-lab/references/pouring.md)**<br>
  注ぎ口と最初の一滴を追います。カップを動かしながら、液体が離れる位置と落ちる位置を比べます。

- <a id="check-layers"></a>**[羽や髪の一部が消える](../../skills/realism-lab/references/layers.md)**<br>
  裏側の面を一時的に隠します。先端を覆っていたのか、実際に開いた穴を埋めていたのかを確かめます。

- <a id="check-geometry"></a>**[輪郭が急に変わる](../../skills/realism-lab/references/geometry.md)**<br>
  モデルの詳細度が切り替わる距離で、両方のモデルを表示します。外形と接点一つのずれを画面上のピクセル数で測ります。

- <a id="check-temporal"></a>**[葉がちらつく](../../skills/realism-lab/references/temporal.md)**<br>
  ゆっくりパンして止めます。過去のフレームを使わずに再生し直し、移動中のちらつきと停止後の残像を切り分けます。

**依頼例** · [34 金属がプラスチックに見える](PROMPTS.md#q-surface) · [57 水面に余計な物が映る](PROMPTS.md#q-water) · [↑ 目次](#contents)

<a id="guide-camera"></a>

## カメラと構図

- <a id="check-clarity"></a>**[目標を見失う](../../skills/realism-lab/references/clarity.md)**<br>
  HUD を表示して近づきます。手前の物が目標を遮り始めるフレームを記録します。一番狭い画面で、行動を決める前に何が見える必要がありますか。視野を広げても見失いたくない細部も挙げます。

- <a id="check-camera"></a>**[カメラが壁を突き抜ける](../../skills/realism-lab/references/camera.md)**<br>
  狭い角を両方向から曲がります。カメラの手前側のクリップ面と、遮る物がなくなったときの戻り方を確認します。

- <a id="check-optics"></a>**[被写体より奥にピントが合う](../../skills/realism-lab/references/optics.md)**<br>
  被写体を止め、ぼけの強さを変える前に、手前の目と背景の鮮明さを比べます。

- <a id="check-look"></a>**[ズームすると狙いがずれる](../../skills/realism-lab/references/look.md)**<br>
  同じスティック操作を二つの画角で再生します。回転角と画面上で照準が移動した距離を両方測ります。

- <a id="check-pixels"></a>**[スプライトが震える](../../skills/realism-lab/references/pixels.md)**<br>
  ゆっくり画面を動かしながら足と足場の端を追います。最終的な拡大縮小の後で相対位置を確かめます。

- <a id="check-shutter"></a>**[撮れた写真が見た瞬間と違う](../../skills/realism-lab/references/shutter.md)**<br>
  保存画像と直前に描画が完了したフレームを対応づけます。次の描画を遅らせ、どの姿勢が判定に使われるか確認します。

**依頼例** · [25 小道具でキャラクターが隠れる](PROMPTS.md#q-framing) · [38 ズームで狙いがずれる](PROMPTS.md#q-aimzoom) · [↑ 目次](#contents)

<a id="guide-interface"></a>

## HUD、メニュー、入力

- <a id="check-hud"></a>**[日なたで文字が消える](../../skills/realism-lab/references/hud.md)**<br>
  一番明るい経路を実際の表示サイズで試します。文字の下に背景を敷き、近くの何が隠れるか調べます。

- <a id="check-menus"></a>**[フォーカスが抜けない](../../skills/realism-lab/references/menus.md)**<br>
  一つの機器でサブメニューを開き、キャンセルして再開します。元の項目が無効なときにフォーカスが戻る先を確認します。

- <a id="check-locale"></a>**[翻訳後の文字が切れる](../../skills/realism-lab/references/locale.md)**<br>
  最長の文言、幅の広いキー名、大きい文字を組み合わせます。対応する最小の画面幅でメニューを開閉します。

- <a id="check-access"></a>**[必要な操作にたどり着けない](../../skills/realism-lab/references/access.md)**<br>
  一つの入力方法だけで最後まで進めます。間違えた後の復帰、設定変更、プレイ再開も試します。

- <a id="check-controls"></a>**[一度の入力で二回動く](../../skills/realism-lab/references/controls.md)**<br>
  ボタンを押したまま一時停止や割り当て変更を行い、離します。受理した命令と表示された反応の回数を別々に数えます。

- <a id="check-selection"></a>**[隣の物が選ばれる](../../skills/realism-lab/references/selection.md)**<br>
  移動中に重なり、隙間、縁をタップします。候補の順番と実際に選ばれた動作を記録します。

- <a id="check-visible"></a>**[隠れた物を選んでしまう](../../skills/realism-lab/references/visible.md)**<br>
  タップ位置で見える面と選択された物の ID を照合します。半透明の縁と入力時のカメラの姿勢も確認します。

**依頼例** · [30 メニューから戻れない](PROMPTS.md#q-focus) · [74 ラベルの一部が切れる](PROMPTS.md#q-large) · [↑ 目次](#contents)

<a id="guide-motion"></a>

## 接地と動き

- <a id="check-contact"></a>**[着地が軽い](../../skills/realism-lab/references/contact.md)**<br>
  足が触れて見える最初の瞬間、衝突判定、反応の開始を並べ、どれが早いか遅いかを確認します。

- <a id="check-stride"></a>**[方向転換で足が滑る](../../skills/realism-lab/references/stride.md)**<br>
  接地中の足に一点を決めます。急に逆を向いたとき、足場から見てその点がどれだけ動くか測ります。

- <a id="check-platforms"></a>**[動く足場に置いていかれる](../../skills/realism-lab/references/platforms.md)**<br>
  最後に足が載ったフレームと最初に離れたフレームを比べます。離れるときに足場の速度をどの程度引き継ぐか確認します。

- <a id="check-animation"></a>**[手が持ち物から離れる](../../skills/realism-lab/references/animation.md)**<br>
  素早く切り返して手首、握り位置、肘を追います。ポーズを直す前に隙間を測ります。

- <a id="check-miniatures"></a>**[カーブで車輪が滑る](../../skills/realism-lab/references/miniatures.md)**<br>
  最も急なカーブで前後の車軸を見ます。同じ継ぎ目を後進で渡り、車輪が転がった距離と線路に沿った移動量を比べます。

- <a id="check-clearance"></a>**[部品同士がめり込む](../../skills/realism-lab/references/clearance.md)**<br>
  接続を保つ箇所と隙間が必要な箇所に印を付け、両端の姿勢の間を通る軌跡を調べます。

- <a id="check-markers"></a>**[足音が抜ける](../../skills/realism-lab/references/markers.md)**<br>
  一回の更新で発音時刻をまたぎます。ループの境界も越えて再生し、鳴った回数を数えます。

- <a id="check-release"></a>**[水しぶきが鳥についてくる](../../skills/realism-lab/references/release.md)**<br>
  水滴一つが翼を離れる前後を追い、発生位置と引き継いだ速度を確かめます。

**依頼例** · [32 方向転換で足が滑る](PROMPTS.md#q-gait) · [18 曲線で車輪が滑る](PROMPTS.md#q-rails) · [↑ 目次](#contents)

<a id="guide-transfer"></a>

## アニメーションの読み込み

- <a id="check-transfer"></a>**[制作ツールとゲームで違う](../../skills/realism-lab/references/transfer.md)**<br>
  原本と読み込み設定を残します。同じ時刻、同じ座標系で目印にした一点を比べます。

- <a id="check-keys"></a>**[キーを減らすと関節がずれる](../../skills/realism-lab/references/keys.md)**<br>
  残したキーの間で、元の動きと削減後の動きを比べます。接触の瞬間のキーを保護して再度試します。

- <a id="check-linear"></a>**[回転が抜ける](../../skills/realism-lab/references/linear.md)**<br>
  回転軸から離れた点を最初から最後まで追います。両端の姿勢が同じでも途中で一回転していることがあります。

- <a id="check-skin"></a>**[関節の周りの表面がずれる](../../skills/realism-lab/references/skin.md)**<br>
  頂点を一つ選び、各ボーンのウェイトと変換をたどって最終的なワールド座標を確認します。

- <a id="check-morphs"></a>**[動く面が黒くなる](../../skills/realism-lab/references/morphs.md)**<br>
  光を動かし、頂点位置と面の法線を別々に比較します。向きが最初に反転する瞬間を探します。

- <a id="check-carrier"></a>**[翼の曲がり方がおかしい](../../skills/realism-lab/references/carrier.md)**<br>
  翼全体の回転を親ノードに移します。元のポーズの間の時刻で、残った変形を比べます。

**依頼例** · [81 変形する表面が黒くなる](PROMPTS.md#q-fold) · [54 書き出したモデルが折れ曲がる](PROMPTS.md#q-carriers) · [↑ 目次](#contents)

<a id="guide-feedback"></a>

## 行動とフィードバック

- <a id="check-impact"></a>**[素早く振ると当たらない](../../skills/realism-lab/references/impact.md)**<br>
  更新の間の軌跡を描きます。高さを変えてぎりぎり当たる場合と外れる場合を試します。

- <a id="check-strike"></a>**[一発が二回当たる](../../skills/realism-lab/references/strike.md)**<br>
  一つの攻撃が同じ相手に触れ、重なり、離れるまでを追います。命中を確定したイベントを記録します。

- <a id="check-feedback"></a>**[反応が遅い](../../skills/realism-lab/references/feedback.md)**<br>
  入力の受理、画面の最初の変化、音、振動を同じ時間軸に並べます。消音でも試します。

- <a id="check-teaching"></a>**[ヒントを見ても次に迷う](../../skills/realism-lab/references/teaching.md)**<br>
  案内を消してもう一度挑戦してもらいます。場面の中に行動の手がかりが残っているか確認します。

- <a id="check-levels"></a>**[次の曲がり角が見えるのが遅い](../../skills/realism-lab/references/levels.md)**<br>
  目印に両方向から近づきます。見え始めてから進路を変えられる最後の瞬間までを測ります。

- <a id="check-variety"></a>**[違う部屋で同じ判断を繰り返す](../../skills/realism-lab/references/variety.md)**<br>
  生成シードを変え、実際に変わった経路や選択肢を比べます。見た目だけ違う二例も残します。

**依頼例** · [85 速く振ると攻撃が抜ける](PROMPTS.md#q-swing) · [20 二つの警告が重なる](PROMPTS.md#q-interrupt) · [↑ 目次](#contents)

<a id="guide-signals"></a>

## プレイヤーが知り得ること

- <a id="check-detection"></a>**[見張りが壁越しに気づく](../../skills/realism-lab/references/detection.md)**<br>
  角を回る場面を再生し、判定に使った視線を描きます。実際にどの点が見えていたか確認します。

- <a id="check-hearing"></a>**[音の方向がおかしい](../../skills/realism-lab/references/hearing.md)**<br>
  扉を開けた状態と閉じた状態で通り過ぎます。聞こえる方向、字幕、音が届く経路を照合します。

- <a id="check-actors"></a>**[隠れたのに警報が鳴る](../../skills/realism-lab/references/actors.md)**<br>
  最後の目撃と最初の警報の時刻を記録します。記憶したどの情報がまだ反応を引き起こしているか調べます。

- <a id="check-path"></a>**[仲間が引き返す](../../skills/realism-lab/references/path.md)**<br>
  経路探索中に目的地を動かします。遅れて返った古い経路が新しい経路を上書きしないか確認します。

- <a id="check-economy"></a>**[二つの提案が同じに見える](../../skills/realism-lab/references/economy.md)**<br>
  それぞれの費用と選んだ後にできることを表示し、確定前にどこまで分かったか聞きます。

- <a id="check-inventory"></a>**[製作で消費する量が分からない](../../skills/realism-lab/references/inventory.md)**<br>
  素材一つをプレビューから使用履歴まで追います。残数表示と次に実行できる作業を照合します。

- <a id="check-history"></a>**[取り消した結果が戻る](../../skills/realism-lab/references/history.md)**<br>
  演出中に操作を取り消します。保存が終わる前と後にそれぞれ読み込み直し、画面と最後に保存が確定した状態を比べます。

- <a id="check-stories"></a>**[以前の選択が忘れられる](../../skills/realism-lab/references/stories.md)**<br>
  選択後に保存して同じ場所を訪れます。登場人物が覚えている内容と実際の記録を比べます。

**依頼例** · [64 隠れたのに発見される](PROMPTS.md#q-suspicion) · [17 元に戻すと報酬が二重になる](PROMPTS.md#q-undo) · [↑ 目次](#contents)

<a id="guide-verify"></a>

## 変更を残すか決める

- <a id="check-playtest"></a>**[プレイヤーに試してもらう](../../skills/realism-lab/references/playtest.md)**<br>
  同じ場面での成功と失敗を比べます。意図した合図を説明する前に、何が見えたか聞きます。

- <a id="check-replay"></a>**[リプレイがずれる](../../skills/realism-lab/references/replay.md)**<br>
  開始状態、入力時刻、シードをそろえます。最終得点を見る前に、最初に異なる状態を探します。

- <a id="check-evidence"></a>**[フレームレートが下がる](../../skills/realism-lab/references/evidence.md)**<br>
  対象端末で動作前後のフレーム間隔を記録します。初回と直後の再実行を分けて調べます。

- <a id="check-findings"></a>**[別の作品で得られた結果](../../skills/realism-lab/references/findings.md)**<br>
  カメラ、素材、端末、時刻の違いを書き出します。公開された結果を参考に、この場面で試すことを選びます。

- <a id="check-scouting"></a>**[次に何を調べるか](../../skills/realism-lab/references/scouting.md)**<br>
  結果によって変わる判断を一つ書き出します。同じ操作を別の言葉で検索し、最初の検索で漏れた事例を読みます。次に試すことは変わりますか。

- <a id="check-visits"></a>**[どの場面から見直す？](../../skills/realism-lab/references/visits.md)**<br>
  場所ごとにミスの数、ミスがあったセッション数、訪問あたりのミス率を比べます。順位が変わるなら、まず一度の修正でどこまで変えられるか考えます。

- <a id="check-tools"></a>**[測定ツールを使う前に](../../skills/realism-lab/references/tools.md)**<br>
  答えが分かる例と、意図的に誤りを入れた例を用意します。その誤りをツールが検出できるか確認します。

**依頼例** · [60 効果を軽くしても遅い](PROMPTS.md#q-cost) · [59 動く物に残像が付く](PROMPTS.md#q-history) · [↑ 目次](#contents)

---

結果を伝えるときは、再現手順、条件をそろえた変更前後の様子、効果が小さかった場面、使用した端末での負荷を示します。大切な動きがかえって見づらくなったら、試した変更を戻しましょう。

計測値とプレイヤーの感想は分けて記録します。合図が出た時刻はリプレイで確認できます。何に気づき、そのあとどう動いたかは本人に聞いてみましょう。
