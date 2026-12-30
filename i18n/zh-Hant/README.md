<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <a lang="ko" href="../ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <a lang="ja" href="../ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <a lang="zh-Hans" href="../zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <strong lang="zh-Hant">繁&#8288;體&#8288;中&#8288;文</strong> &ensp;
  <a lang="es" href="../es/README.md">Español</a> &ensp;
  <a lang="pt-BR" href="../pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <a lang="de" href="../de/README.md">Deutsch</a> &ensp;
  <a lang="fr" href="../fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hant.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · 遊戲畫面、操作手感與介面體驗 · 觀看 24 秒短片 Reedlight，看翠鳥俯衝入水">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>安&#8288;裝</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.zh-Hant.html"><b>試&#8288;玩&nbsp;Reedlight</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.zh-Hant.html"><b>3&#8288;D&nbsp;體&#8288;驗</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html">90&nbsp;個&#8288;提&#8288;示&#8288;詞&#8288;範&#8288;例</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/zh-Hant.html">1,000&nbsp;篇&#8288;研&#8288;究&#8288;筆&#8288;記</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.zh-Hant.html) 是一套開源技能，讓程式開發用的 AI 代理在你的 2D 或 3D 遊戲中細修**畫面、操作手感與介面體驗**。玩法與美術風格由你決定。快速轉身時看不到落腳處，或按下按鈕後遲遲沒有回饋？先重現那一刻，每次只改一個細節，邊玩邊比較。

**按下快門時，該存下哪個畫面？** [試著在翠鳥眨眼前拍下牠](https://dlcksghl159.github.io/realism-lab/reed/index.zh-Hant.html)。我們比較了兩種做法，一種儲存剛繪製完成的畫面，另一種等到下一個畫面。在刻意挑選、容易看出差異的場景中，[54 組有 42 組的照片判定跟著改變](../../studies/reed/shutter.md)。這個比例無法用來推算實際遊玩時的出錯率。

按 `P` 暫停，再按 `L` 切換語言，構圖和照片都會保留。[看看提示文字擋住鳥眼時，我們如何調整介面。](../../studies/reed/field/)

<a id="install"></a>

## 安裝技能

將以下這行貼到 Codex。`install` 分支只包含技能與相關文件。

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

也可以在專案資料夾中，透過 Node.js 22.20 或更新版本執行 [Skills CLI](https://github.com/vercel-labs/skills#quick-start)。兩種安裝方式擇一即可。

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[下載技能 ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [技能說明](../../skills/realism-lab/SKILL.md) · [依現象排查](GUIDE.md) · [61 篇指南](../../skills/realism-lab/references/)

<details>
<summary>手動安裝、其他 AI 代理與遊戲引擎支援</summary>

- 將 ZIP 裡的 `realism-lab` 資料夾解壓縮到專案的 `.agents/skills/` 或個人的 `~/.agents/skills/`。確認 `realism-lab/SKILL.md` 存在。若清單中找不到這項技能，請重新啟動 Codex。
- 使用 Claude Code 或 Cursor 時，將 `--agent codex` 改為 `--agent claude-code` 或 `--agent cursor`。[支援清單](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- 範例使用瀏覽器、Three.js、Blender 和 Godot。在 Unity 或 Unreal 中，請配合既有專案的輸入、物理和渲染 API 調整。跨語言的程式碼比對無法驗證其他編輯器或實機上的表現。

</details>

## 在自己的專案裡試試看

從 [45° 和 62° 兩個俯視角度](https://dlcksghl159.github.io/realism-lab/guide/#zh-Hant/clarity)找找貓頭鷹後方的甲蟲。你可以依照自己的遊戲修改提示詞，再複製給 AI 代理。安裝後開啟技能資料夾中的 `scripts/guide.html` 即可離線使用。

[![從 45° 俯視時，貓頭鷹遮住了甲蟲的一部分。改為 62° 後，兩者的輪廓分開了。](../../web/guide/previews/zh-Hant.webp)](https://dlcksghl159.github.io/realism-lab/guide/#zh-Hant/clarity)

```text
$realism-lab 快速轉向時，下一個屋頂會從畫面消失。請保留跳躍規則和原本的畫風。
只調整一項攝影機設定，開啟 HUD，以兩種影格率重播相同路線。
比較調整前後何時能看見落腳處，再試一次突然折返。
```

[接手操控快遞員](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [比較四種攝影機規則](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [更多提示詞](PROMPTS.md) · [仔細檢視一個場景](../../skills/realism-lab/references/polish.md)

## 水面究竟在哪裡？

[![燈塔前，一個掛著條紋旗的紅色浮標隨浪升起。](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#zh-Hant)

[**從不同角度看浮標**](https://dlcksghl159.github.io/realism-lab/wake/#zh-Hant&take=a&s=90&cross=60&t=3.335125&ink=1) · [觀看 32 秒短片](https://dlcksghl159.github.io/realism-lab/wake/watch.html#zh-Hant) · [查看量測結果](../../studies/wake/)

把波浪的水平位移也算進去，這一格裡的浮標就會下降 17.5 公分。讓波浪保持靜止，切換到 2D 剖面，試試兩種算法。

## 同一隻翠鳥，三個算圖階段

| [![使用單色材質查看鳥喙和羽毛輪廓](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![恢復顏色後，羽毛和蘆葦都很清晰](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![焦點落在靠近鏡頭的眼睛上，背景柔化](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [造型與輪廓](../../studies/reed/shape.md) | [色彩與光照](../../studies/reed/light.md) | [鏡頭與對焦](../../studies/reed/pupil.md) |

固定翠鳥的姿勢、光線和攝影機。先用單色材質看輪廓，再換回羽毛和眼睛的著色器。最後合成穿過鏡頭不同位置的光線，對焦在靠近鏡頭的那隻眼睛上。[自己移動光源看看](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage)

[**在 3D 中旋轉翠鳥**](https://dlcksghl159.github.io/realism-lab/reed/model.zh-Hant.html) · 觀察下方翅膀末端的光影變化。 [下載 GLB · 16.3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [9 秒影片](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [下載 Blender 場景 · 23.9 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Blender 實驗](../../studies/reed/transfer/take.md)

[**逐格比較 Godot 的匯入結果**](https://dlcksghl159.github.io/realism-lab/reed/transfer.zh-Hant.html) · 第 81 格裡，同一隻鳥的翅膀在 A 中貼著背，在 B 中卻舉過了頭頂。 [查看量測結果](../../studies/reed/transfer/godot.md) · [下載 Godot 專案 · 12.3 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [操作示範 · 14 秒，英語](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[觀看 24 秒短片](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hant.html) · [比較三種剪輯](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hant.html#cuts) · [放大水花](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hant.html#spray) · [製作與驗證](../../studies/reed/)

## 動手比較差異

| [![蒸汽火車駛過橋梁](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![第一位客人、點單簿和三種配料](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **水面反射** · [拖曳分隔線](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1)，觀察橋下的水面。金色標示出改變的像素。[重現實驗](../../studies/line/reflection.md) | **文字可讀性** · [切換兩個畫面](https://dlcksghl159.github.io/realism-lab/teahouse/#ink)。在相同條件下比對 1,680 個標籤樣本，未達對比度目標的樣本從 44 個降為 0 個。[查看測量方式](../../studies/tea/lettering.md) |

**斜向輸入怎麼不見了？** 在 [Stick Check](https://dlcksghl159.github.io/realism-lab/look/) 選擇 **Compare fine aim**。模擬搖桿畫小圓時，分別設定兩軸的死區，會讓 360 個方向中有 12 個沒有反應。套用一次圓形死區，所有方向都有反應。重複套用兩次，所有方向都失效。[重現同一組輸入](../../studies/look/)

[**試著拖曳時間軸。**](https://dlcksghl159.github.io/realism-lab/hud/#zh-Hant) 看清鳥爪落在樹枝上的瞬間後，換個畫面，看看同一個位置會不會擋住翼尖。也能[用自己的遊戲截圖比較兩種配置](../../studies/hud/)，再匯出比較圖。 [觀看 20 秒比較影片](https://dlcksghl159.github.io/realism-lab/hud/hud.zh-Hant.mp4)

[把字體放大到 200%。](https://dlcksghl159.github.io/realism-lab/cover/#zh-Hant/200/eye)三個按鈕放在哪裡才不會遮住鳥的眼睛？

哪支筆先碰到金色標記？ [反轉傾角](https://dlcksghl159.github.io/realism-lab/pen/#zh-Hant/60/250/1/1/0/1/0) · 能分辨出指向不同碼頭的兩則指令嗎？ [切換發訊者](https://dlcksghl159.github.io/realism-lab/quay/compare.html#zh-Hant/24)

直接開啟技能內附的 [Stick Check](../../skills/realism-lab/scripts/stick.html)、[HUD Check](../../skills/realism-lab/scripts/hud.html) 和 [Frame Check](../../skills/realism-lab/scripts/frame.html) 的 HTML 檔案即可離線使用。輸入紀錄和螢幕截圖只在目前的分頁中處理。遊戲、影片與模型另外提供。

## 九款能直接試玩的網頁遊戲

| 遊戲 | 動手試試 | 用在自己的遊戲 |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.zh-Hant.html) | [暫停拍翅的瞬間](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [快門與畫面同步](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [用單一開關上茶](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [無障礙操作](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [跟著火車轉彎](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [連桿與車輪](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [接手操控快遞員](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [像素畫與攝影機](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [在兩個關鍵影格之間暫停決鬥](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [蒙皮與匯出](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [讓鈴聲慢一個邏輯更新週期](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [聲音方向與字幕](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [趁船轉彎前跳下](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [移動平台](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [讓箭頭避開包裹](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD 與文字](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [數數空中還有幾滴水](https://dlcksghl159.github.io/realism-lab/flow.html) | [操作回饋](../../skills/realism-lab/references/feedback.md) |

## 研究筆記與本機執行方式

[1,000 篇研究筆記](https://dlcksghl159.github.io/realism-lab/library/zh-Hant.html) 收錄九種語言的原始資料連結、查閱範圍、練習與相關指南。你可以用繁體中文搜尋、對照英文原文，再複製提示詞，請 AI 在遊戲裡測試。只看過部分字幕的內容和[實際驗證過的實驗](../../studies/)分開標示。技能本文、詳細研究和其餘八款遊戲的介面為英文。你可以用繁體中文提出需求。

**接下來測什麼？** 我們研究了兩款遊戲。選取的測試數量變了，表現較好的篩選方法也跟著變。 [依測試數量查看結果](../../studies/forecast/budget.md) · [比較自己的候選項目](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

在技能資料夾執行 `python scripts/notes.py --edition zh-Hant "滑步"` 即可離線搜尋。若要執行全部範例，請下載完整儲存庫，在根目錄使用 Python 3.10 或更新版本執行以下指令。

```sh
python tools/serve.py
```

[開啟本機網站](http://127.0.0.1:4178/) · [選用工具與需求](../../skills/realism-lab/references/tools.md)

[參與貢獻](../../CONTRIBUTING.md) · [回報問題](https://github.com/dlcksghl159/realism-lab/issues) · [發行版本](https://github.com/dlcksghl159/realism-lab/releases) · [完整英文版](../../README.md)

程式碼與 AI 代理指令採用 [MIT](../../LICENSE) 授權。原創文章、圖像和比較資料採用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授權。[署名與第三方授權](../../ATTRIBUTION.md)
