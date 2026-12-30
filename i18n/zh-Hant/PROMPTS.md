[English](../en/PROMPTS.md) · [한국어](../ko/PROMPTS.md) · [日本語](../ja/PROMPTS.md) · [简体中文](../zh-Hans/PROMPTS.md) · **繁體中文** · [Español](../es/PROMPTS.md) · [Português (Brasil)](../pt-BR/PROMPTS.md) · [Deutsch](../de/PROMPTS.md) · [Français](../fr/PROMPTS.md)

# 遊戲開發提示詞

[**在網頁中瀏覽**](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html) · [安裝技能](README.md#install) · [依現象排查](GUIDE.md) · [Realism Lab](README.md)

在已安裝 Realism Lab 的遊戲專案中使用這些提示詞。你可以依照自己的遊戲調整場景、輸入裝置和目標影格率。

<a id="contents"></a>

## 目錄

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [從這裡開始](#topic-design) | [3D 場景](#topic-world) | [NPC](#topic-npc) |
| [2D 與精靈圖](#topic-paper) | [瞄準](#topic-turn) | [選擇與結果](#topic-choices) |
| [解謎](#topic-yard) | [聲音](#topic-sound) | [無障礙](#topic-access) |
| [操作與回饋](#topic-play) | [攝影與剪輯](#topic-capture) | [3D 動畫](#topic-motion) |
| [鏡頭與介面](#topic-ui) | [算繪](#topic-graphics) | [戰鬥判定](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   從這裡開始

<a id="q-prototype"></a>

### 01   把一個動作磨好

```text
$realism-lab 挑一個遊戲動作，保留原有規則和美術風格。
用實際遊玩速度找出畫面、操作或回饋最先出問題的地方。
只改一處，以同一個鏡位比較前後差異，再試一次突然反向。
```

[閱讀指南](../../skills/realism-lab/references/polish.md) · [依現象排查](GUIDE.md#check-polish) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#prototype)

<a id="q-look"></a>

### 02   找出美術方向

```text
$realism-lab 為初次相遇的場景設計兩種視覺風格。
開啟 HUD，以遊玩時的距離比較。
挑一種繼續呈現移動、失敗和重試。
也請保留一個另一種風格表現更好的例子。
```

[閱讀指南](../../skills/realism-lab/references/direction.md) · [依現象排查](GUIDE.md#check-direction) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#look)

<a id="q-screen"></a>

### 03   設計第一個操作畫面

```text
$realism-lab 做出遊戲中第一個能操作的
畫面，呈現有哪些選擇、要付出什麼代價。
檢查焦點、長文字、單手操作，以及遇到不能執行的動作時如何返回。
用支援的最小螢幕尺寸擷取畫面。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/frame/) · [依現象排查](GUIDE.md#check-menus) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#screen)

<a id="q-tutorial"></a>

### 04   讓玩家學會一個動作

```text
$realism-lab 透過關卡配置教會一個動作。
換個陌生的配置，拿掉提示，試著不用這個動作過關。
簡短列出請新手實際試玩時的驗證步驟。
```

[閱讀指南](../../skills/realism-lab/references/teaching.md) · [依現象排查](GUIDE.md#check-teaching) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#tutorial)

<a id="q-pair"></a>

### 05   不清楚隊友在做什麼

```text
$realism-lab 關掉語音聊天，從雙方視角重播合作遊戲中的物品交接。
中途打斷一次，標出打斷前、當下與之後物品在誰手上。
保留原本的規則，指出哪些地方要兩個人實測。
```

[閱讀指南](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [依現象排查](GUIDE.md#check-clarity) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#pair)

<a id="q-speed"></a>

### 06   看到彎道時已來不及煞車

```text
$realism-lab 維持賽道與車輛操控，標出最早看見出口和最後能煞住的位置。
只改一項鏡頭設定，用兩種速度比較。
也試試前方有對手和減少鏡頭傾斜的情況。
```

[閱讀指南](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [依現象排查](GUIDE.md#check-levels) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#speed)

↑ [目錄](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D 與精靈圖

<a id="q-snap"></a>

### 07   鏡頭平移時精靈圖抖動

```text
$realism-lab 重現精靈圖抖動。
挑一段腳掌在螢幕上應該靜止的畫面，比較
世界座標各自取整和扣掉攝影機位置後再取整。
測試負座標、慢速平移與視窗縮放。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [依現象排查](GUIDE.md#check-pixels) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#snap)

<a id="q-edge"></a>

### 08   在屋頂邊緣起跳失敗

```text
$realism-lab 找最難跳過的間隙，比較短按和長按。
標出能成功起跳的時間範圍，從靜止和全速兩種狀態測試兩端。
說明各項提示預期玩家如何輸入。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [依現象排查](GUIDE.md#guide-interface) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#edge)

<a id="q-stamp"></a>

### 09   可拾取的物品和天空混在一起

```text
$realism-lab 在最亮的一格畫面上比較不加外框和兩種外框粗細。
測試原始大小和縮小一半的物品。
區分對比度數值能說明的事，以及還需要玩家確認的地方。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/frame/) · [依現象排查](GUIDE.md#check-clarity) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#stamp)

<a id="q-tiles"></a>

### 10   地圖圖塊間出現細縫

```text
$realism-lab 沿著一條接縫依序檢查圖塊繪製、圖集邊界和最終顯示比例。
測試負的世界座標和最小縮放倍率。
保留碰撞格線，指出最先出現縫隙的步驟。
```

[閱讀指南](../../skills/realism-lab/references/pixels.md) · [依現象排查](GUIDE.md#check-pixels) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#tiles)

<a id="q-attachment"></a>

### 11   配件跟不上角色

```text
$realism-lab 替精靈圖的每個姿勢設定有名稱的錨點並裝上配件。
以兩種倍率比較走路、轉身、落地和水平翻轉的影格，標出意外偏移最大的時刻。
```

[閱讀指南](../../skills/realism-lab/references/pixels.md) · [依現象排查](GUIDE.md#check-animation) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#attachment)

<a id="q-hint"></a>

### 12   觸控按鈕擋住落點

```text
$realism-lab 調整觸控配置，讓下一個落點清楚可見。
交換兩根手指按下的先後順序，測試觸控取消、
跳躍中調整視窗，以及按住按鈕解除暫停。
```

[閱讀指南](../../skills/realism-lab/references/controls.md) · [依現象排查](GUIDE.md#check-clarity) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#hint)

↑ [目錄](#contents)

<a id="topic-yard"></a>

## 13 – 18   解謎

<a id="q-first"></a>

### 13   提示擋住下一步

```text
$realism-lab 保留謎題的解法與難度，重播前兩步。
找出提示擋住剛變化的格子或太晚出現的時刻。
只改一處進行比較，再關閉提示重測。
```

[閱讀指南](../../studies/line/puzzles.md) · [依現象排查](GUIDE.md#check-teaching) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#first)

<a id="q-target"></a>

### 14   點到旁邊的物品

```text
$realism-lab 在最擁擠的配置裡重播點中、稍微偏離和故意點空隙的操作。
分開統計誤選和沒反應的次數。
調換候選項目的檢查順序，再改變選錯的代價進行比較。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/pick/) · [依現象排查](GUIDE.md#check-selection) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#target)

<a id="q-costs"></a>

### 15   目標太小點不到

```text
$realism-lab 用相同的偏移量，比較物件實際可選的範圍和擴大後的點按區域。
分別統計選對、選錯及落空。
找出誤觸的代價提高到什麼程度時，原來的結論會反轉。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [依現象排查](GUIDE.md#check-selection) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#costs)

<a id="q-markers"></a>

### 16   動作太快漏掉音效

```text
$realism-lab 即使影格延遲或播放速度改變，也讓動作音效各觸發一次。
比較修改前後的事件紀錄，涵蓋跳轉、繼續播放和動畫中斷。
```

[閱讀指南](../../studies/line/events.md) · [依現象排查](GUIDE.md#check-markers) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#markers)

<a id="q-undo"></a>

### 17   復原後重複發放獎勵

```text
$realism-lab 替實際的一步操作加入復原和重做。
在動畫中途打斷、復原後改走另一條路，再從檢查點重新開始。
核對盤面、遊戲幣、回合數和一次性效果。
```

[閱讀指南](../../skills/realism-lab/references/history.md) · [依現象排查](GUIDE.md#check-history) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#undo)

<a id="q-rails"></a>

### 18   車輪在彎道打滑

```text
$realism-lab 在最急的彎道追蹤前後車軸與連桿。
測量高速行駛時的滑移和接觸，再倒車經過接縫。
分開檢查可見的網格和碰撞用的替代形狀。
```

[閱讀指南](../../skills/realism-lab/references/miniatures.md) · [依現象排查](GUIDE.md#check-miniatures) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#rails)

↑ [目錄](#contents)

<a id="topic-play"></a>

## 19 – 24   操作與回饋

<a id="q-controls"></a>

### 19   按了跳躍卻沒跳

```text
$realism-lab 重現漏跳。
在 30、60 和 120 Hz 下測試短按，再延後輸入送達的時間。
只修一處，比較前後漏跳、晚跳和意外起跳的情形。
```

[閱讀指南](../../studies/route/handling.md) · [依現象排查](GUIDE.md#guide-interface) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#controls)

<a id="q-interrupt"></a>

### 20   兩則警告互相遮住

```text
$realism-lab 在最小螢幕上開啟字幕和大
字體，同時顯示兩則警告，讓緊急操作保持可讀。
測試長按鍵名稱、拇指遮擋和中途打斷，記錄隱藏的文字、重疊和反應時間。
```

[閱讀指南](../../studies/moon/navigation.md) · [依現象排查](GUIDE.md#guide-feedback) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#interrupt)

<a id="q-interaction"></a>

### 21   顯示失敗卻執行成功

```text
$realism-lab 從落地前一刻按下使用鍵開始，
追蹤到該次輸入仍有效的最後一個更新週期。
統計互相矛盾的提示和暫停後的誤動作。
估算真的錯過一次會損失多少時間。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [依現象排查](GUIDE.md#check-feedback) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#interaction)

<a id="q-bindings"></a>

### 22   更改按鍵後操作失靈

```text
$realism-lab 測試按鍵衝突、取消變更、重設和裝置重新連線。
把實際設定反映在操作提示上，確認在選單按下的按鍵不會觸發遊戲內的動作。
```

[閱讀指南](../../skills/realism-lab/references/controls.md) · [依現象排查](GUIDE.md#check-controls) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#bindings)

<a id="q-deck"></a>

### 23   站在移動平台上會滑落

```text
$realism-lab 從移動平台直走下去，再從邊緣跳出去。
改變邏輯更新頻率並加入轉彎，對照支撐
狀態、相對漂移、離開平台的速度與落地位置。
```

[閱讀指南](../../studies/landing/transfer.md) · [依現象排查](GUIDE.md#check-platforms) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#deck)

<a id="q-loop"></a>

### 24   重試後不知道目標是什麼

```text
$realism-lab 重播成功、失敗和結果顯示到一半時重試的情況。
檢查何時能讀到目標、結果和下一步操作。
修掉一處殘留的舊提示，保留檢查點和獎勵規則。
```

[閱讀指南](../../skills/realism-lab/references/feedback.md) · [依現象排查](GUIDE.md#check-play) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#loop)

↑ [目錄](#contents)

<a id="topic-ui"></a>

## 25 – 30   鏡頭與介面

<a id="q-framing"></a>

### 25   道具遮住角色

```text
$realism-lab 分別用直向和橫向畫面讓角色輪廓通過最近的遮蔽物。
比較中心射線與輪廓邊緣的可見度。
調整構圖，測量能提早多久看見前方，檢查首次受遮擋的影格。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [依現象排查](GUIDE.md#check-clarity) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#framing)

<a id="q-camera"></a>

### 26   鏡頭穿牆

```text
$realism-lab 記錄牆內角、低矮門洞與貼牆轉身的情況。
比較中心射線與攝影機體積的掃掠測試。
統計畫面角落穿牆的次數，測量鏡頭回到正常距離所需的時間。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [依現象排查](GUIDE.md#check-camera) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#camera)

<a id="q-readability"></a>

### 27   陽光下看不清 HUD

```text
$realism-lab 在明暗不同的場景檢查 HUD。
手機尺寸、文字放大到 200% 和去除色彩時，都要看得清一個動作和一個目標。
保留鍵盤及觸控操作。
```

[閱讀指南](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [依現象排查](GUIDE.md#check-hud) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#readability)

<a id="q-marker"></a>

### 28   標記蓋住角色

```text
$realism-lab 重播一次跳躍與急轉，讓路徑標記避開角色和操作按鈕。
統計重疊、隱藏的影格數和突然移動的次數，呈現最突兀的一次轉換。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [依現象排查](GUIDE.md#check-clarity) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#marker)

<a id="q-glyph"></a>

### 29   小字看起來模糊

```text
$realism-lab 在兩種像素密度下，擷取直向和橫向畫面中最小的按鍵提示。
固定顯示尺寸，比較字型光柵化方式。
呈現變清楚和變差的情況，改鍵後再檢查文字是否放得下。
```

[閱讀指南](../../studies/docks/type.md) · [依現象排查](GUIDE.md#check-hud) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#glyph)

<a id="q-focus"></a>

### 30   卡在選單裡

```text
$realism-lab 只用控制器完成設定流程。
返回時復原焦點，斷線後讓另一台裝置接手。
確認關閉選單的輸入不會觸發遊戲內的動作。
```

[閱讀指南](../../skills/realism-lab/references/menus.md) · [依現象排查](GUIDE.md#check-menus) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#focus)

↑ [目錄](#contents)

<a id="topic-world"></a>

## 31 – 36   3D 場景

<a id="q-hinge"></a>

### 31   護甲在動作途中穿模

```text
$realism-lab 檢查一個有關節的零件在完整
週期中的間隙，包含匯入的中間姿勢與回程。
標明單位，維持輪廓，只改一處再複查最近的關節。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [依現象排查](GUIDE.md#check-clearance) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#hinge)

<a id="q-gait"></a>

### 32   轉身時腳底打滑

```text
$realism-lab 在移動平台上比較依速度調整步幅和固定支撐腳兩種方式。
測量直走與轉身時腳相對平台的滑移。
檢查腳尖離地、跨出邊緣與膝蓋伸直的瞬間。
```

[閱讀指南](../../studies/docks/gait.md) · [依現象排查](GUIDE.md#check-stride) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#gait)

<a id="q-contact"></a>

### 33   物件浮在地板上

```text
$realism-lab 找一件懸空或陷入地面的道具，
旋轉一圈，測量它與支撐面之間的帶正負號距離。
調整陰影前先試貼合實際形狀的支撐判定，呈現偏差最大的姿勢。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/ground.html) · [依現象排查](GUIDE.md#check-space) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#contact)

<a id="q-surface"></a>

### 34   金屬看起來像塑膠

```text
$realism-lab 檢查一件主要道具的材質。
固定鏡頭、曝光和燈光，單獨改一個通道並
擷取畫面比較，再從接近掠射的角度檢查一次。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [依現象排查](GUIDE.md#check-surface) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#surface)

<a id="q-budget"></a>

### 35   遠處的輪廓突然改變

```text
$realism-lab 沿相同的攝影機路徑比較兩層細節網格。
檢查最明顯的輪廓差異與一個接觸點。
保持三角形數量上限不變，修改後換個角度重測。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/mesh.html) · [依現象排查](GUIDE.md#check-geometry) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#budget)

<a id="q-skyline"></a>

### 36   遠景的天際線走樣

```text
$realism-lab 固定地形的三角形數量，從落地點和另外兩個視點比較天際線。
另行測量可行走表面的誤差，再決定採用哪個網格。
```

[閱讀指南](../../studies/docks/ridge.md) · [依現象排查](GUIDE.md#check-geometry) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#skyline)

↑ [目錄](#contents)

<a id="topic-turn"></a>

## 37 – 42   瞄準

<a id="q-deadzone"></a>

### 37   輕推搖桿時斜向輸入消失

```text
$realism-lab 測量搖桿靜止時的飄移。
在遊戲內用同一段輸入紀錄比較圓形死區和各軸獨立的死區。
統計漏掉的轉向，標記刻意斜推時方向最先偏離的位置。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [依現象排查](GUIDE.md#check-look) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#deadzone)

<a id="q-aimzoom"></a>

### 38   開鏡後瞄不準

```text
$realism-lab 在最寬和最窄的視野下比較兩種靈敏度規則。
測試準星附近的微調和朝同一個場景目標快速轉身。
調整預設值之前，先呈現兩種方式各自的得失。
```

[閱讀指南](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [依現象排查](GUIDE.md#check-look) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#aimzoom)

<a id="q-delta"></a>

### 39   滑鼠轉向幅度受影格率影響

```text
$realism-lab 分開記錄滑鼠位移與搖桿取樣。
用兩種繪製頻率重現同一個轉身，讓其中一格特別久。
檢查總角度、單次最大轉角、暫停時的輸入和重新取得焦點後的第一次轉向。
```

[閱讀指南](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [依現象排查](GUIDE.md#guide-camera) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#delta)

<a id="q-pinch"></a>

### 40   雙指縮放時目標滑走

```text
$realism-lab 移動雙指並縮放時，讓指間持續對準同一個物件。
測試第二根手指落在控制項附近、觸控取消、視窗縮放和倍率上限。
確認剩下一根手指時不會誤觸滑動。
```

[閱讀指南](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [依現象排查](GUIDE.md#guide-camera) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#pinch)

<a id="q-catchup"></a>

### 41   卡一下鏡頭就轉過頭

```text
$realism-lab 讓遊戲在繪製一個影格前先執行三次模擬更新，在這段時間內瞄準。
統計輸入被套用幾次，記錄執行動作實際採用的方向，核對準星是否一致。
```

[閱讀指南](../../studies/look/) · [依現象排查](GUIDE.md#guide-camera) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#catchup)

<a id="q-railaim"></a>

### 42   用搖桿走窄路容易偏

```text
$realism-lab 用相同的原始輸入，在走窄路和鏡頭微調時比較兩條反應曲線。
記錄偏離邊緣的距離和能刻意做出的最小轉角。
結果支持時才為兩種操作分別設定。
```

[閱讀指南](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [依現象排查](GUIDE.md#guide-interface) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#railaim)

↑ [目錄](#contents)

<a id="topic-sound"></a>

## 43 – 48   聲音

<a id="q-doorway"></a>

### 43   聲音像是直接穿牆

```text
$realism-lab 在關卡裡追蹤從音源到聽者的兩條路徑。
移動一扇門，比較聽見的方向、增益和字幕。
畫出傳播路線，說明簡化了哪些環節。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/echo.html) · [依現象排查](GUIDE.md#check-hearing) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#doorway)

<a id="q-sync"></a>

### 44   水花聲比畫面早

```text
$realism-lab 以兩種播放速度測量畫面上接觸和音效開始的時刻。
記錄事件時間、預定播放的音訊取樣點和初次可見的影格。
音訊硬體的延遲要分開處理。
```

[閱讀指南](../../studies/reed/film/sound.md) · [依現象排查](GUIDE.md#check-contact) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#sync)

<a id="q-cue"></a>

### 45   漏了一聲腳步

```text
$realism-lab 即使發生卡頓，每一聲該有的腳步聲也要只響一次。
測試循環邊界、暫停、跳轉、剛好落在終點和反向播放，列出各個聲音的觸發紀錄。
```

[閱讀指南](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [依現象排查](GUIDE.md#check-markers) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#cue)

<a id="q-caption"></a>

### 46   替聲音提示加字幕

```text
$realism-lab 將重要聲音轉換成能引導操作的視覺提示，傳達方向和持續時間。
測試靜音、轉身與兩個事件重疊時的情形。
確認字幕遵守原有的可見性規則。
```

[閱讀指南](../../skills/realism-lab/references/hearing.md#render-and-caption) · [依現象排查](GUIDE.md#check-access) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#caption)

<a id="q-doorloop"></a>

### 47   低鳴聲忽左忽右

```text
$realism-lab 讓兩個相似開口附近聽見的音源方向穩定下來。
緩慢經過時統計路徑切換次數，再關閉目前的路徑，測量改走新路徑前的延遲。
```

[閱讀指南](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [依現象排查](GUIDE.md#check-hearing) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#doorloop)

<a id="q-cutcue"></a>

### 48   切換鏡頭時音效重複播放

```text
$realism-lab 將音效對齊這段調過速度的剪輯。
標出原始時間、輸出影格和音訊取樣點。
分別測試在剪接點發生的事件，以及從另一個角度重播的事件。
```

[閱讀指南](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [依現象排查](GUIDE.md#check-markers) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#cutcue)

↑ [目錄](#contents)

<a id="topic-capture"></a>

## 49 – 54   攝影與剪輯

<a id="q-expose"></a>

### 49   保留按下快門的瞬間

```text
$realism-lab 替遊戲加入拍照模式，儲存最近一個已繪製完成的影格並移除 HUD。
測試按下快門時轉身、眨眼和調整視窗大小。
並排呈現儲存的照片與實際用來評分的視圖。
```

[閱讀指南](../../studies/reed/shutter.md) · [依現象排查](GUIDE.md#check-shutter) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#expose)

<a id="q-pupil"></a>

### 50   讓主體保持清晰

```text
$realism-lab 製作對焦測試。
在暗色主體後方放明亮背景，在鏡頭前加一道細長的遮蔽物。
固定曝光比較兩種光圈，改用直向畫面再試一次。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [依現象排查](GUIDE.md#check-optics) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#pupil)

<a id="q-stroke"></a>

### 51   翅膀好像停住了

```text
$realism-lab 用三種影格率和一次延遲的影格測試快速反覆的動作。
追蹤一個看得見的點在週期中的相位。
分別改變時序與著色，在播放時比較結果。
```

[閱讀指南](../../studies/reed/cadence.md) · [依現象排查](GUIDE.md#guide-transfer) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#stroke)

<a id="q-spray"></a>

### 52   水滴停在半空中

```text
$realism-lab 讓特效自然脫離移動中的父物件，計入釋放點的旋轉運動。
凍結物件，只移動鏡頭，檢查接觸前後粒子相對於表面的位置。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hant.html#spray) · [依現象排查](GUIDE.md#check-release) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#spray)

<a id="q-join"></a>

### 53   切換鏡頭時畫面跳動

```text
$realism-lab 挑出遊戲裡最難處理的鏡頭轉換，
用完全相同的模擬影格比較直接剪接和連續移動。
追蹤同一隻眼睛或同一個把手，檢查能恢復操作的第一刻。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hant.html#cuts) · [依現象排查](GUIDE.md#guide-camera) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#join)

<a id="q-carriers"></a>

### 54   匯出後模型摺疊變形

```text
$realism-lab 比較單一變形網格和分組綁定。
採用相同的原始姿勢與變形目標數量上限，另選時刻取樣。
呈現末端最大誤差與翻轉的法線，測量檔案大小，再用目標工具實際匯入。
```

[閱讀指南](../../skills/realism-lab/references/carrier.md) · [依現象排查](GUIDE.md#check-carrier) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#carriers)

↑ [目錄](#contents)

<a id="topic-graphics"></a>

## 55 – 60   算繪

<a id="q-mirror"></a>

### 55   反射像是畫在表面上

```text
$realism-lab 固定粗糙度、燈光和鏡頭，在
接觸點和翹起的邊緣比較遠方反射探針與局部反射。
檢查效果變差的角度、畫面外的物件和每格的運算成本。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [依現象排查](GUIDE.md#check-mirror) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#mirror)

<a id="q-bounce"></a>

### 56   房間缺少層次感

```text
$realism-lab 比較只用一張環境貼圖和加入局部反射、間接光的效果。
每次關閉一項，展示移動的邊緣與表現最差的鏡位，再檢查 GPU 負載。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/lens.html) · [依現象排查](GUIDE.md#guide-space) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#bounce)

<a id="q-water"></a>

### 57   水面倒影不對

```text
$realism-lab 從低處、高處和斜角檢查平面反射。
分離水下幾何體，確認裁切後仍保留所有露出水面的可見部分。
也要測試正常視圖和陰影算繪。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [依現象排查](GUIDE.md#check-environment) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#water)

<a id="q-trees"></a>

### 58   移動時樹葉閃爍

```text
$realism-lab 按照樹木在螢幕上實際佔用的像素高度，比較單層與多層枝葉。
統一透明度裁切門檻，逐格查看一小段鏡頭
平移，分開評估靜態覆蓋率和影格間的變化。
```

[閱讀指南](../../studies/docks/canopy.md) · [依現象排查](GUIDE.md#check-temporal) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#trees)

<a id="q-history"></a>

### 59   移動物體留下殘影

```text
$realism-lab 把沿用過去影格資訊的功能分別打開和關閉，重播相同動作。
比較角色、後面的背景和停止後的第一格。
分開報告殘影和閃爍。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [依現象排查](GUIDE.md#check-temporal) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#history)

<a id="q-cost"></a>

### 60   精簡了特效還是慢

```text
$realism-lab 沿著可重現的遊戲路線交替量測兩個方案。
比較 GPU 耗時、完整影格間隔和超出時間預算的次數。
附上最慢的場景、犧牲的畫質及尚未測過的硬體。
```

[閱讀指南](../../studies/docks/budget.md) · [依現象排查](GUIDE.md#check-evidence) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#cost)

↑ [目錄](#contents)

<a id="topic-npc"></a>

## 61 – 66   NPC

<a id="q-bell"></a>

### 61   守衛忽略了誘餌

```text
$realism-lab 重現引開守衛失敗的場景。
分別改變音源位置和觸發的更新週期，記錄傳播路徑與聽覺範圍。
區分聲音傳到、轉身和逮捕，在不同巡邏階段和無聲時比較。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [依現象排查](GUIDE.md#check-hearing) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#bell)

<a id="q-eyes"></a>

### 62   守衛能隔牆看到我

```text
$realism-lab 從同一堵牆後走向兩個隱蔽出口。
固定線索與亂數種子，找出瞄準、標記、尋路請求或腳步第一次出現差異的時刻。
確認我重新現身時守衛會反應。
```

[閱讀指南](../../studies/watch/README.md#two-hidden-turns) · [依現象排查](GUIDE.md#check-detection) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#eyes)

<a id="q-sight"></a>

### 63   看得見卻跟丟目標

```text
$realism-lab 在同一掩體旁比較胸口射線、格狀檢查和可見表面取樣。
記錄輪廓露出一半卻完全沒偵測到的情況。
旋轉視角，也統計警戒狀態改變的次數。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [依現象排查](GUIDE.md#check-detection) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#sight)

<a id="q-suspicion"></a>

### 64   躲到掩體後還是被發現

```text
$realism-lab 記錄最近一次直接觀測和首次警報的時間。
改變取樣時點，比較警報時複查和門移動時更新。
列出漏掉的偵測與射線檢查的尖峰負載。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [依現象排查](GUIDE.md#check-actors) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#suspicion)

<a id="q-reset"></a>

### 65   重新開始後 NPC 自己動了

```text
$realism-lab 讓尋路結果延遲到重設後才回傳。
記錄請求、回傳、啟用路徑和重設後的移動。
捨棄過期的結果，再確認新目標能正常生效。
```

[閱讀指南](../../studies/watch/moving.md) · [依現象排查](GUIDE.md#check-replay) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#reset)

<a id="q-chase"></a>

### 66   同伴一直回頭

```text
$realism-lab 延後尋路結果，重播追蹤移動目標的過程。
比較取消、距離門檻、重新尋路與掃掠檢查後接回路徑。
量測折返次數、追上目標的時間及穿過掩體的次數。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [依現象排查](GUIDE.md#check-path) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#chase)

↑ [目錄](#contents)

<a id="topic-choices"></a>

## 67 – 72   選擇與結果

<a id="q-wager"></a>

### 67   做選擇只能靠猜

```text
$realism-lab 找一個容易讓人靠猜的選擇。
對照確認當下允許的操作與玩家能知道的資訊。
試著增加一條線索，再關掉提示重播兩種結果。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [依現象排查](GUIDE.md#check-economy) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#wager)

<a id="q-shortage"></a>

### 68   製作物品後無法繼續任務

```text
$realism-lab 重現讓下一個任務卡住的製作或購買。
找出爭用剩餘物品的最小任務組合。
在付款前顯示會缺少什麼，再試替代選項和退款。
```

[閱讀指南](../../skills/realism-lab/references/inventory.md) · [依現象排查](GUIDE.md#check-inventory) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#shortage)

<a id="q-practice"></a>

### 69   兩份訂單看起來一模一樣

```text
$realism-lab 從遊戲裡選兩份相似的訂單或目標。
讓人不靠顏色也能一眼看出關鍵差異。
測試長文字、窄螢幕與快速切換。
```

[閱讀指南](../../skills/realism-lab/references/clarity.md) · [依現象排查](GUIDE.md#check-genres) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#practice)

<a id="q-tactic"></a>

### 70   停用的選項看起來可以按

```text
$realism-lab 找一個停用卻看似能用的選項。
維持原本的啟用條件，讓觸控、鍵盤和控制器使用者都能明白原因。
確認恢復可用時提示和焦點也會更新。
```

[閱讀指南](../../skills/realism-lab/references/menus.md) · [依現象排查](GUIDE.md#check-menus) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#tactic)

<a id="q-promise"></a>

### 71   先前的選擇沒留下痕跡

```text
$realism-lab 採用後續場景中已有的兩條分支，保留
劇情，以一句台詞、一件道具或一則日誌呈現先前的選擇。
測試復原、重玩和沒有選擇紀錄的舊存檔。
```

[閱讀指南](../../skills/realism-lab/references/stories.md) · [依現象排查](GUIDE.md#check-stories) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#promise)

<a id="q-invite"></a>

### 72   開啟連結覆蓋了存檔

```text
$realism-lab 在關卡尚未完成時開啟邀請或重播連結。
比較取消和接受後重新整理、重複開啟連結與遇到錯誤 ID 的情況。
確認開始新內容前保留原本的檢查點。
```

[閱讀指南](../../skills/realism-lab/references/history.md) · [依現象排查](GUIDE.md#check-history) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#invite)

↑ [目錄](#contents)

<a id="topic-access"></a>

## 73 – 78   無障礙

<a id="q-switch"></a>

### 73   只用一個開關玩到底

```text
$realism-lab 讓主要流程只用一個按鈕就能
完成，包含失敗、復原、更改設定和最後的畫面。
測試長按與焦點中斷。
說明模擬輸入測到了什麼，還有哪些地方需要真人驗證。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [依現象排查](GUIDE.md#check-access) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#switch)

<a id="q-large"></a>

### 74   文字被截掉了

```text
$realism-lab 在支援的最小螢幕上測試大字體和較長的譯文。
重新安排一個擁擠的畫面，讓目前的值、變更後果和返回方式出現在一起。
檢查鍵盤與觸控操作。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [依現象排查](GUIDE.md#check-locale) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#large)

<a id="q-paperink"></a>

### 75   背景移動時看不清文字

```text
$realism-lab 找出移動背景遮住操作指示的時刻。
盡可能量測字形筆畫正下方的背景。
固定鏡頭時間，比較兩種局部修正，再測試沒改過的場景和停用的控制項。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [依現象排查](GUIDE.md#check-hud) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#paperink)

<a id="q-reader"></a>

### 76   選單太快跳到下一頁

```text
$realism-lab 追蹤遊戲中最長的一則訊息，檢查捲動、略過和繼續。
讓我用原有的操作方式控制閱讀速度。
檢查開啟設定、返回與讀完最後一行時的焦點。
```

[閱讀指南](../../studies/tea/switch.md) · [依現象排查](GUIDE.md#check-access) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#reader)

<a id="q-quiet"></a>

### 77   畫面動得太厲害

```text
$realism-lab 為一段現有演出加入減少動態效果的選項。
即使鏡頭停住或略過轉場也要保留決策與線索。
關掉聲音，測試動作中切換、暫停和重試。
```

[閱讀指南](../../skills/realism-lab/references/access.md) · [依現象排查](GUIDE.md#guide-interface) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#quiet)

<a id="q-words"></a>

### 78   靜音時會錯過警告

```text
$realism-lab 以靜音重現有時間限制的警告。
傳達警告種類、緊急程度和必要的方向資訊。
比較剩下的反應時間、字幕重疊及躲在掩體後的顯示方式。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/echo.html) · [依現象排查](GUIDE.md#check-feedback) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#words)

↑ [目錄](#contents)

<a id="topic-motion"></a>

## 79 – 84   3D 動畫

<a id="q-seating"></a>

### 79   道具浮在盤子上方

```text
$realism-lab 把一件道具放在曲面上，
比較依樞紐點定位和依三角形接觸貼合的結果。
從低角度呈現接觸狀況，檢查匯出後的網格、簡化的 LOD 和姿勢是否容易傾倒。
```

[閱讀指南](../../studies/tea/placement.md) · [依現象排查](GUIDE.md#check-space) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#seating)

<a id="q-jet"></a>

### 80   倒水時沒有重量感

```text
$realism-lab 追蹤一個動態特效從釋放到撞擊的過程。
讓看得到的軌跡、聲音和實際收到的量在時間上對齊。
測試暫停、慢速播放、偏離目標與略過，避免重複扣款。
```

[閱讀指南](../../studies/tea/pouring.md) · [依現象排查](GUIDE.md#check-pouring) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#jet)

<a id="q-fold"></a>

### 81   模型動起來時表面發黑

```text
$realism-lab 檢查匯出的變形物件。
在同一時間點比較原始環境和目標引擎中的位置與法線。
必要時換個基準姿勢。
檢查最近的視角、關鍵影格間的兩個時刻和執行成本。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/reed/model.zh-Hant.html#poses) · [依現象排查](GUIDE.md#check-morphs) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#fold)

<a id="q-joints"></a>

### 82   相連的零件逐漸分開

```text
$realism-lab 在保持接觸的前提下精簡剛體動畫。
在實際匯入的工具中比較保留所有關鍵影格、自動精簡、保護少數事件三種結果。
指出最大間隙和對應的影格。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [依現象排查](GUIDE.md#check-keys) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#joints)

<a id="q-flare"></a>

### 83   反光蓋住了動作

```text
$realism-lab 分別檢查最搶眼材質的顏色、粗糙度、法線細節和反射。
固定曝光，在遊玩距離、動態畫面和第二種燈光下呈現差異。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [依現象排查](GUIDE.md#guide-space) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#flare)

<a id="q-warmup"></a>

### 84   動畫只在第一次播放時頓一下

```text
$realism-lab 記錄發生卡頓的動作第一次和第二次播放。
追查最長影格間隔前後的遊戲邏輯、介面與算繪工作。
分開驗證兩個可能原因，列出影格時間、啟動時間和記憶體用量。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [依現象排查](GUIDE.md#check-evidence) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#warmup)

↑ [目錄](#contents)

<a id="topic-combat"></a>

## 85 – 90   戰鬥判定

<a id="q-swing"></a>

### 85   揮得太快就打不中

```text
$realism-lab 以兩種取樣頻率和起始相位重播一次攻擊。
將判定形狀和實際武器疊在一起，統計漏判和轉彎內側的誤判。
提出能保留安全閃避且成本最低的修正。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/arc/) · [依現象排查](GUIDE.md#check-impact) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#swing)

<a id="q-dodge"></a>

### 86   明明閃開卻受傷

```text
$realism-lab 記錄一次剛好閃過武器的動作。
比較初步篩選的碰撞候選和確定接觸的對象，納入垂直高度差。
測試剛好命中、差一點打中和無敵結束後的第一次更新。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [依現象排查](GUIDE.md#check-impact) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#dodge)

<a id="q-double"></a>

### 87   一擊造成兩次傷害

```text
$realism-lab 在一次傷害判定期間記錄攻擊、對象、部位與時間。
調換候選順序，加入第二個碰撞體，取消攻擊後再重播。
保留原本設計的多段攻擊。
```

[閱讀指南](../../skills/realism-lab/references/strike.md) · [依現象排查](GUIDE.md#check-strike) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#double)

<a id="q-graze"></a>

### 88   匯入後擦邊判定變了

```text
$realism-lab 在目標引擎中重現擦邊命中。
比較原始姿勢和傳入碰撞判定的數值，分清楚輸入取
整和查詢本身的偏差，保留仍然無法判定的時間區間。
```

[閱讀指南](../../studies/impact/space.md) · [依現象排查](GUIDE.md#check-transfer) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#graze)

<a id="q-many"></a>

### 89   多人戰鬥會頓住

```text
$realism-lab 在開闊與狹小場地分別量測對少量和大量目標的一次揮擊。
比較直接檢查與涵蓋雙方移動範圍的候選篩選。
記錄漏判、剩餘候選數、準備時間和總耗時。
```

[閱讀指南](../../studies/impact/crowd.md) · [依現象排查](GUIDE.md#check-evidence) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#many)

<a id="q-parry"></a>

### 90   太晚防禦也擋得住

```text
$realism-lab 在接觸前一刻、接觸時和接觸後開始防禦，重播同一次攻擊。
記錄命中、招架或判定不明。
確認太晚防禦不會消除已經受到的傷害，再測試在邊界時刻取消。
```

[開啟示範](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [依現象排查](GUIDE.md#check-strike) · [在網頁中瀏覽](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html#parry)

↑ [目錄](#contents)
