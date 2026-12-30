<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <a lang="ko" href="../ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <strong lang="ja">日&#8288;本&#8288;語</strong> &ensp;
  <a lang="zh-Hans" href="../zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <a lang="zh-Hant" href="../zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <a lang="es" href="../es/README.md">Español</a> &ensp;
  <a lang="pt-BR" href="../pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <a lang="de" href="../de/README.md">Deutsch</a> &ensp;
  <a lang="fr" href="../fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.ja.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · ゲームの映像、操作感、UI · カワセミが水に飛び込む24秒の映像「Reedlight」を見る">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>イ&#8288;ン&#8288;ス&#8288;ト&#8288;ー&#8288;ル</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.ja.html"><b>Reedlight&nbsp;を&#8288;遊&#8288;ぶ</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.ja.html"><b>3&#8288;D&nbsp;で&#8288;見&#8288;る</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/ja.html">依&#8288;頼&#8288;文&#8288;の&#8288;例&nbsp;90&nbsp;件</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/ja.html">研&#8288;究&#8288;ノ&#8288;ー&#8288;ト&nbsp;1,000&nbsp;件</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.ja.html) は、コーディングエージェントと一緒に、2D・3D ゲームの**画づくり、操作感、UI と UX**を磨くためのスキルです。ルールや作風はそのままに、着地点が見えなくなる瞬間や、ボタンを押しても反応が遅れる場面を再現し、ひとつずつ変更を試します。

**シャッターを切ると、どの瞬間が写るでしょうか。** [カワセミがまばたきする直前を狙ってみてください](https://dlcksghl159.github.io/realism-lab/reed/index.ja.html)。最後に描画を終えた画面を保存する場合と、次の描画を待つ場合を比べました。差が出やすい場面を選んだところ、[54 組のうち 42 組で写真の判定が変わりました](../../studies/reed/shutter.md)。通常のプレイでこの頻度で起きるという意味ではありません。

`P` で時間を止め、`L` で言語を切り替えても構図と写真はそのままです。[案内文で鳥の目が隠れた場面を修正前後で比較できます。](../../studies/reed/field/)

<a id="install"></a>

## インストール

次の 1 行を Codex に貼り付けます。`install` ブランチにはスキルと関連ドキュメントだけが入っています。

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

または、Node.js 22.20 以降でプロジェクトのフォルダーから [Skills CLI](https://github.com/vercel-labs/skills#quick-start) を実行します。どちらか一方で十分です。

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[スキルの ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [スキルの指示書](../../skills/realism-lab/SKILL.md) · [症状別チェックガイド](GUIDE.md) · [ガイド 61 本](../../skills/realism-lab/references/)

<details>
<summary>手動インストール、ほかのエージェント、ゲームエンジンへの対応</summary>

- ZIP 内の `realism-lab` フォルダーをプロジェクトの `.agents/skills/` か、ユーザー用の `~/.agents/skills/` に展開します。`realism-lab/SKILL.md` があることを確認し、一覧に出ない場合は Codex を再起動します。
- Claude Code や Cursor では `--agent codex` を `--agent claude-code` または `--agent cursor` に変更します。[対応一覧](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- 作例にはブラウザー、Three.js、Blender、Godot を使っています。Unity や Unreal ではプロジェクトの入力、物理、描画 API に合わせてください。コードの比較だけでは、別のエディターや実機での動作までは確認できません。

</details>

## 自分のプロジェクトで試す

[45° と 62° で見下ろした画面](https://dlcksghl159.github.io/realism-lab/guide/#ja/clarity)で、フクロウの後ろの甲虫を探してください。依頼文を自分のゲームに合わせて編集し、コピーできます。インストールしたスキルの `scripts/guide.html` を開くとオフラインでも使えます。

[![45° で見下ろすとフクロウが甲虫の一部を隠します。62° にすると二つの輪郭が離れます。](../../web/guide/previews/ja.webp)](https://dlcksghl159.github.io/realism-lab/guide/#ja/clarity)

```text
$realism-lab 急に方向を変えると、次の屋根が画面から消えます。ジャンプの仕様と絵柄は維持してください。
カメラの設定をひとつだけ変え、HUD を表示したまま同じ経路を 2 種類のフレームレートで再生してください。
変更前後でいつ着地点が見えるかを示し、急に引き返したときも確認してください。
```

[配達員を操作する](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [カメラ 4 種を比較](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [ほかの依頼例](PROMPTS.md) · [ひとつの場面を見直す手順](../../skills/realism-lab/references/polish.md)

## 水面はどこにある？

[![灯台の手前で、縞模様の旗をつけた赤いブイが波に乗っている。](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#ja)

[**3D で回り込む**](https://dlcksghl159.github.io/realism-lab/wake/#ja&take=a&s=90&cross=60&t=3.335125&ink=1) · [32 秒の映像を見る](https://dlcksghl159.github.io/realism-lab/wake/watch.html#ja) · [測定結果を見る](../../studies/wake/)

波が横に動く分も計算に入れると、この場面ではブイが 17.5 cm 下がります。波を止めたまま、2D の断面で両方の方法を試してみてください。

## 同じカワセミを 3 段階で描く

| [![単色でくちばしと羽の輪郭を確認](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![色と光を戻した羽と背景の葦](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![手前の目にピントを合わせ、背景をぼかした画面](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [形と輪郭](../../studies/reed/shape.md) | [色と光](../../studies/reed/light.md) | [レンズとピント](../../studies/reed/pupil.md) |

鳥の姿勢、照明、カメラを固定しました。まず単色の素材で形を確認し、次に羽と目のシェーダーを戻します。最後にレンズ上の複数の点を通る光を合成し、手前の目にピントを合わせます。[光源を動かしてみる](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage)

[**カワセミを 3D で回転**](https://dlcksghl159.github.io/realism-lab/reed/model.ja.html) · 下側の翼の先で光がどう変わるか見比べてください。 [GLB をダウンロード · 16.3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [9 秒の映像](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Blender シーンをダウンロード · 23.9 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Blender での実験](../../studies/reed/transfer/take.md)

[**Godot での読み込み結果を比較**](https://dlcksghl159.github.io/realism-lab/reed/transfer.ja.html) · 81 コマ目の翼に注目してください。A では背中に沿い、B では頭より高く上がっています。 [測定結果を読む](../../studies/reed/transfer/godot.md) · [Godot プロジェクトを入手 · 12.3 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [操作動画 · 14 秒・英語](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[24 秒の映像](https://dlcksghl159.github.io/realism-lab/reed/film.ja.html) · [3 通りの編集を比較](https://dlcksghl159.github.io/realism-lab/reed/film.ja.html#cuts) · [水しぶきを拡大](https://dlcksghl159.github.io/realism-lab/reed/film.ja.html#spray) · [制作と検証](../../studies/reed/)

## 操作しながら違いを確かめる

| [![橋を渡る蒸気機関車](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![最初のお客さん、注文帳、3 種類の薬味](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **水面の反射** · [境界線を動かして](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1)橋の下を見てください。変化したピクセルを金色で示しています。[再現手順](../../studies/line/reflection.md) | **文字の読みやすさ** · [画面を切り替えて比較](https://dlcksghl159.github.io/realism-lab/teahouse/#ink)。同じ条件で調べたラベル 1,680 件のうち、目標のコントラストを下回ったものは 44 件から 0 件になりました。[測定方法](../../studies/tea/lettering.md) |

**斜め入力はどこへ？** [Stick Check](https://dlcksghl159.github.io/realism-lab/look/) で **Compare fine aim** を選びます。スティックで小さな円を描くテストでは、軸ごとにデッドゾーンを設けると 360 方向のうち 12 方向が無反応になりました。円形のデッドゾーンを 1 回適用すると全方向で反応し、2 回適用すると全方向で反応がなくなりました。[同じテストを試す](../../studies/look/)

[**タイムバーを動かしてみましょう。**](https://dlcksghl159.github.io/realism-lab/hud/#ja) 足が枝に触れるところが見えたら、同じ配置で翼の先も見えるか確認します。[自分のゲーム画面で二つの配置を比べ](../../studies/hud/)、画像に保存できます。 [20 秒で比較を見る](https://dlcksghl159.github.io/realism-lab/hud/hud.ja.mp4)

[文字を200%に拡大してみましょう。](https://dlcksghl159.github.io/realism-lab/cover/#ja/200/eye)3つのボタンをどこに置けば、鳥の目が見えますか？

金色の印に先に届くのはどちらのペン？ [傾きを反転する](https://dlcksghl159.github.io/realism-lab/pen/#ja/60/250/1/1/0/1/0) · 別の桟橋を指す二つの案内を見分けられますか？ [発信者を変える](https://dlcksghl159.github.io/realism-lab/quay/compare.html#ja/24)

同梱の [Stick Check](../../skills/realism-lab/scripts/stick.html)、[HUD Check](../../skills/realism-lab/scripts/hud.html) と [Frame Check](../../skills/realism-lab/scripts/frame.html) は HTML ファイルを開くだけでオフラインで使えます。入力記録やスクリーンショットはタブ内で処理します。ゲーム、映像、モデルは別途公開しています。

## ブラウザーで遊べる 9 本のゲーム

| ゲーム | 試せること | 開発ガイド |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.ja.html) | [羽ばたきを止める](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [撮影と描画のタイミング](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [スイッチひとつでお茶を出す](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [操作のアクセシビリティ](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [カーブを曲がる列車を追う](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [連結部と車輪](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [配達員の操作を引き継ぐ](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [ドット絵とカメラ](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [キーの間で決闘を止める](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [スキニングと書き出し](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [鈴の音を 1 ティック遅らせる](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [音の方向と字幕](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [船が曲がる直前に飛び降りる](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [動く足場](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [矢印が荷物に重ならないようにする](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD と文字](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [空中の水滴を数える](https://dlcksghl159.github.io/realism-lab/flow.html) | [操作への反応](../../skills/realism-lab/references/feedback.md) |

## 研究ノートとローカルでの実行

[研究ノート 1,000 件](https://dlcksghl159.github.io/realism-lab/library/ja.html) には 9 言語の資料へのリンク、調査した範囲、演習とガイドがあります。日本語で検索し、英語の原文を確認して、検証の依頼文をコピーできます。字幕の一部を読んだ場合と[実際に検証した場合](../../studies/)を区別しています。スキル本体、詳細な研究資料、ほかの 8 本のゲームの UI は英語です。エージェントには日本語で依頼できます。

**次は何を試す？** ゲーム2本を調べると、選ぶテストの数によって有利な選び方が変わりました。 [件数ごとの結果を見る](../../studies/forecast/budget.md) · [自分の候補を比べる](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

スキルのフォルダーで `python scripts/notes.py --edition ja "足滑り"` を実行するとオフラインで検索できます。作例をすべて試すには、リポジトリ本体のルートで Python 3.10 以降を使い、次のコマンドを実行します。

```sh
python tools/serve.py
```

[ローカルで開く](http://127.0.0.1:4178/) · [追加ツールと動作条件](../../skills/realism-lab/references/tools.md)

[貢献方法](../../CONTRIBUTING.md) · [不具合の報告](https://github.com/dlcksghl159/realism-lab/issues) · [リリース](https://github.com/dlcksghl159/realism-lab/releases) · [英語版の全文](../../README.md)

コードとエージェントへの指示は [MIT](../../LICENSE)、独自の文章・画像・比較資料は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) で公開しています。[クレジットと第三者ライセンス](../../ATTRIBUTION.md)
