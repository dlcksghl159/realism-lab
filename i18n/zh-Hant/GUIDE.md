[English](../en/GUIDE.md) · [한국어](../ko/GUIDE.md) · [日本語](../ja/GUIDE.md) · [简体中文](../zh-Hans/GUIDE.md) · **繁體中文** · [Español](../es/GUIDE.md) · [Português (Brasil)](../pt-BR/GUIDE.md) · [Deutsch](../de/GUIDE.md) · [Français](../fr/GUIDE.md)

# 遊戲畫面與操作手感，從哪裡看起？

[安裝技能](README.md#install) · [遊戲開發提示詞](PROMPTS.md) · [搜尋 90 則提示詞](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hant.html) · [Realism Lab](README.md)

挑一個能用相同操作重現的瞬間。寫下玩家這時需要看見什麼、做出什麼動作，還有哪些地方得保留。沿用創作者訂下的規則和美術風格，開著 HUD，以正常速度重播，每次只改一項。

[![同一時間，左邊翠鳥的翅膀貼著背，右邊的翅膀高過頭頂。](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.zh-Hant.html#clock/81)

這是第 81 格。兩邊的網格、鏡頭和光照都一樣。左邊播放匯入時以 30 Hz 重新取樣的動畫，右邊直接讀取檔案裡的原始時間。倒退一格，看看翼尖和頭部的相對位置。 [**比較第 81 格**](https://dlcksghl159.github.io/realism-lab/reed/transfer.zh-Hant.html#clock/81)

<a id="contents"></a>

## 目錄

[選定一個瞬間](#guide-start) · [光線、材質與空間感](#guide-space) · [鏡頭與構圖](#guide-camera) · [HUD、選單與輸入](#guide-interface) · [接觸與運動](#guide-motion) · [動畫匯入後](#guide-transfer) · [動作與回饋](#guide-feedback) · [玩家能掌握的資訊](#guide-signals) · [決定是否保留變更](#guide-verify)

粗體連結通往英文技術指南。每節末尾都有繁體中文提示詞，可以複製給程式設計代理。各語言版本共用同一個技能。 [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## 選定一個瞬間

- <a id="check-polish"></a>**[場景看起來還差一點](../../skills/realism-lab/references/polish.md)**<br>
  從第一個提示到最後的結果，跟著一個動作看完。標出玩家最早可能跟不上變化的地方。

- <a id="check-direction"></a>**[兩種畫風都好看](../../skills/realism-lab/references/direction.md)**<br>
  保持相同構圖和 HUD。以遊玩時的速度移動，比較視線最先落在哪個細節。

- <a id="check-genres"></a>**[同類遊戲的慣例](../../skills/realism-lab/references/genres.md)**<br>
  列出做下一個決定前需要的資訊。暫時隱藏一個常見標記，看看少了哪條線索。

- <a id="check-build"></a>**[比例與配置](../../skills/realism-lab/references/build.md)**<br>
  依遊戲裡的比例先搭出門、一階樓梯和角色。實際走一遍再細修材質。

- <a id="check-play"></a>**[第一次操作](../../skills/realism-lab/references/play.md)**<br>
  用玩家習慣的裝置嘗試、失誤、重試。檢查第二次嘗試時能看見什麼。

- <a id="check-diagnosis"></a>**[找不到原因](../../skills/realism-lab/references/diagnosis.md)**<br>
  從按鍵按下追到畫面反應，或從素材檔案追到畫面上的一個像素。找出最早出現落差的環節。

**試試這些提示詞** · [01 把一個動作磨好](PROMPTS.md#q-prototype) · [02 找出美術方向](PROMPTS.md#q-look) · [↑ 目錄](#contents)

<a id="guide-space"></a>

## 光線、材質與空間感

- <a id="check-space"></a>**[物件浮在半空](../../skills/realism-lab/references/space.md)**<br>
  將視線降到貼近地面的位置。調整陰影前，先量支撐部位與地面的間隙。

- <a id="check-surface"></a>**[金屬像塑膠](../../skills/realism-lab/references/surface.md)**<br>
  鎖定曝光，讓一道窄光掃過表面。分別檢查顏色、粗糙度和表面法線。

- <a id="check-mirror"></a>**[倒影滑動](../../skills/realism-lab/references/mirror.md)**<br>
  橫移攝影機，跟著柱子和倒影看。檢查兩者在反射平面上相接的位置。

- <a id="check-environment"></a>**[水面與天氣](../../skills/realism-lab/references/environment.md)**<br>
  固定低視角，逐一開啟波浪、霧和反射。留意對岸輪廓的變化。

- <a id="check-pouring"></a>**[水沒倒進杯子](../../skills/realism-lab/references/pouring.md)**<br>
  跟著壺嘴和第一滴水看。移動杯子，比較水離開壺嘴的位置和實際落點。

- <a id="check-layers"></a>**[羽毛或頭髮消失](../../skills/realism-lab/references/layers.md)**<br>
  暫時隱藏下方的襯面。看看它原本是蓋住末端，還是填補了實際存在的縫隙。

- <a id="check-geometry"></a>**[輪廓突然改變](../../skills/realism-lab/references/geometry.md)**<br>
  在切換距離上輪流查看兩個細節層級。以螢幕像素量出外輪廓和一個接觸點的差異。

- <a id="check-temporal"></a>**[樹葉閃爍](../../skills/realism-lab/references/temporal.md)**<br>
  緩慢轉動攝影機再停下。關閉歷史影格的重用功能後重播，區分移動時的閃爍和停下後的殘影。

**試試這些提示詞** · [34 金屬看起來像塑膠](PROMPTS.md#q-surface) · [57 水面倒影不對](PROMPTS.md#q-water) · [↑ 目錄](#contents)

<a id="guide-camera"></a>

## 鏡頭與構圖

- <a id="check-clarity"></a>**[目標從視野中消失](../../skills/realism-lab/references/clarity.md)**<br>
  開著 HUD 接近目標。找出前景物件剛開始遮住目標的影格。在最窄的螢幕上，做決定前必須看見什麼？擴大視野後，哪個小細節仍要清晰可辨？

- <a id="check-camera"></a>**[攝影機穿牆](../../skills/realism-lab/references/camera.md)**<br>
  從兩個方向通過狹窄的轉角。檢查近裁切面，以及障礙物不再遮擋後攝影機回到原位的路徑。

- <a id="check-optics"></a>**[焦點落在主體後方](../../skills/realism-lab/references/optics.md)**<br>
  固定主體。調整模糊強度前，先比較靠近鏡頭的眼睛與背景的清晰度。

- <a id="check-look"></a>**[放大後瞄不準](../../skills/realism-lab/references/look.md)**<br>
  在兩種視野角度下重播相同的搖桿輸入。同時比較旋轉角度和目標在螢幕上移動的距離。

- <a id="check-pixels"></a>**[精靈圖抖動](../../skills/realism-lab/references/pixels.md)**<br>
  慢慢平移鏡頭，追蹤腳和平台邊緣。完成最後一次畫面縮放之後，檢查兩者的相對位置。

- <a id="check-shutter"></a>**[照片和看到的瞬間不同](../../skills/realism-lab/references/shutter.md)**<br>
  將存下的照片與最近一次繪製完成的畫面對齊。刻意延後下一格，檢查遊戲用哪個姿勢判定。

**試試這些提示詞** · [25 道具遮住角色](PROMPTS.md#q-framing) · [38 開鏡後瞄不準](PROMPTS.md#q-aimzoom) · [↑ 目錄](#contents)

<a id="guide-interface"></a>

## HUD、選單與輸入

- <a id="check-hud"></a>**[陽光下看不清楚文字](../../skills/realism-lab/references/hud.md)**<br>
  以實際遊玩的尺寸測試最亮的路線。在文字下方加上底色，再檢查擋住了附近哪些細節。

- <a id="check-menus"></a>**[焦點困在選單裡](../../skills/realism-lab/references/menus.md)**<br>
  用同一種裝置開啟子選單、取消並繼續遊戲。原先的選項停用時，檢查焦點回到哪裡。

- <a id="check-locale"></a>**[翻譯後文字被截斷](../../skills/realism-lab/references/locale.md)**<br>
  同時套用最長的文案、較寬的按鍵名稱和大字級。在支援的最窄螢幕上開關選單。

- <a id="check-access"></a>**[無法完成某個操作](../../skills/realism-lab/references/access.md)**<br>
  只用一種輸入方式走完全程。也要試試出錯後復原、更改設定和返回遊戲。

- <a id="check-controls"></a>**[按一次執行兩次](../../skills/realism-lab/references/controls.md)**<br>
  按住按鍵，暫停或重新綁定後再放開。分別記錄遊戲接受了幾次指令、介面回應了幾次。

- <a id="check-selection"></a>**[點到旁邊的物件](../../skills/realism-lab/references/selection.md)**<br>
  移動時分別點選重疊處、縫隙和邊緣。記錄候選物件的順序和最後觸發的動作。

- <a id="check-visible"></a>**[選到被擋住的物件](../../skills/realism-lab/references/visible.md)**<br>
  將點選處看得見的表面與選取物件的 ID 對照。檢查半透明邊緣和輸入當下的攝影機位置與朝向。

**試試這些提示詞** · [30 卡在選單裡](PROMPTS.md#q-focus) · [74 文字被截掉了](PROMPTS.md#q-large) · [↑ 目錄](#contents)

<a id="guide-motion"></a>

## 接觸與運動

- <a id="check-contact"></a>**[落地沒有重量感](../../skills/realism-lab/references/contact.md)**<br>
  把第一次看見接觸、碰撞判定和落地反應開始的時刻排在一起，看看哪一個早了或晚了。

- <a id="check-stride"></a>**[轉身時腳底打滑](../../skills/realism-lab/references/stride.md)**<br>
  在踩穩的腳上選一個點。急轉身時，量它相對於支撐面移動了多遠。

- <a id="check-platforms"></a>**[站不穩移動平台](../../skills/realism-lab/references/platforms.md)**<br>
  比較腳仍在平台上的最後一格和離開後的第一格。檢查起跳時保留了多少平台速度。

- <a id="check-animation"></a>**[手離開了道具](../../skills/realism-lab/references/animation.md)**<br>
  快速反向時追蹤手腕、握持點和手肘。先量出間隙再調整姿勢。

- <a id="check-miniatures"></a>**[車輪在彎道打滑](../../skills/realism-lab/references/miniatures.md)**<br>
  在最急的彎道觀察前後輪軸。倒車經過同一處接縫，比較車輪滾動的距離和沿軌道移動的距離。

- <a id="check-clearance"></a>**[零件互相穿透](../../skills/realism-lab/references/clearance.md)**<br>
  標出必須相連的部位和需要留空隙的部位。檢查起點與終點姿勢之間的運動軌跡。

- <a id="check-markers"></a>**[腳步聲漏播](../../skills/realism-lab/references/markers.md)**<br>
  讓一次更新跨過發聲時刻。再跨過循環邊界重播，計算實際播放次數。

- <a id="check-release"></a>**[水花跟著鳥走](../../skills/realism-lab/references/release.md)**<br>
  追蹤一滴水離開翅膀前後的動態。確認起始位置和繼承的速度。

**試試這些提示詞** · [32 轉身時腳底打滑](PROMPTS.md#q-gait) · [18 車輪在彎道打滑](PROMPTS.md#q-rails) · [↑ 目錄](#contents)

<a id="guide-transfer"></a>

## 動畫匯入後

- <a id="check-transfer"></a>**[製作工具與遊戲中的結果不同](../../skills/realism-lab/references/transfer.md)**<br>
  保留原始檔與匯入設定。選定一個點，在相同時間、同一座標系中比較。

- <a id="check-keys"></a>**[減少關鍵影格後關節錯位](../../skills/realism-lab/references/keys.md)**<br>
  在保留的關鍵影格之間，比較原動畫與精簡版。保護接觸瞬間的關鍵影格再試一次。

- <a id="check-linear"></a>**[少轉了一圈](../../skills/realism-lab/references/linear.md)**<br>
  追蹤遠離轉軸的一個點，觀察完整過程。即使起點和終點的姿勢相同，中間也可能轉了一整圈。

- <a id="check-skin"></a>**[關節附近的蒙皮偏移](../../skills/realism-lab/references/skin.md)**<br>
  選一個頂點，沿著每根骨骼的權重與變換，核對最後的世界座標。

- <a id="check-morphs"></a>**[移動中的表面變黑](../../skills/realism-lab/references/morphs.md)**<br>
  移動光源，分別比較頂點位置與表面法線。找出法線第一次翻轉的瞬間。

- <a id="check-carrier"></a>**[翅膀折向錯誤的方向](../../skills/realism-lab/references/carrier.md)**<br>
  把翅膀整體的旋轉交給父節點。在原有姿勢之間選幾個時刻，比較剩下的形變。

**試試這些提示詞** · [81 模型動起來時表面發黑](PROMPTS.md#q-fold) · [54 匯出後模型摺疊變形](PROMPTS.md#q-carriers) · [↑ 目錄](#contents)

<a id="guide-feedback"></a>

## 動作與回饋

- <a id="check-impact"></a>**[揮得快反而打不中](../../skills/realism-lab/references/impact.md)**<br>
  畫出兩次更新之間的軌跡。在不同高度試試剛好命中和擦身而過的情況。

- <a id="check-strike"></a>**[命中一次卻判定兩次](../../skills/realism-lab/references/strike.md)**<br>
  追蹤一次攻擊與同一目標接觸、持續重疊、分離的過程。記錄哪個事件確認了命中。

- <a id="check-feedback"></a>**[畫面反應慢](../../skills/realism-lab/references/feedback.md)**<br>
  把接受指令、畫面首次變化、聲音與震動放在同一條時間軸上。靜音後再試一次。

- <a id="check-teaching"></a>**[看過提示還是不會](../../skills/realism-lab/references/teaching.md)**<br>
  隱藏提示，讓玩家再試一次。確認場景中還留下哪些能引導行動的線索。

- <a id="check-levels"></a>**[發現彎道時已經太晚](../../skills/realism-lab/references/levels.md)**<br>
  從兩個方向接近地標。量出從看見地標到最後還能轉向的時間。

- <a id="check-variety"></a>**[不同房間卻做出一樣的選擇](../../skills/realism-lab/references/variety.md)**<br>
  更換生成種子，比較真正改變的路線與選項。保留一對只有外觀不同的樣本。

**試試這些提示詞** · [85 揮得太快就打不中](PROMPTS.md#q-swing) · [20 兩則警告互相遮住](PROMPTS.md#q-interrupt) · [↑ 目錄](#contents)

<a id="guide-signals"></a>

## 玩家能掌握的資訊

- <a id="check-detection"></a>**[守衛隔牆看見玩家](../../skills/realism-lab/references/detection.md)**<br>
  重播轉角處的場景，畫出判定用的視線。檢查當時實際看得到哪些取樣點。

- <a id="check-hearing"></a>**[聲音指錯方向](../../skills/realism-lab/references/hearing.md)**<br>
  分別在開門和關門時經過門口。對照聽見的方向、字幕和聲音可能傳來的路徑。

- <a id="check-actors"></a>**[躲起來後仍觸發警報](../../skills/realism-lab/references/actors.md)**<br>
  標出最後一次被看見和首次響起警報的時刻。找出哪一筆記憶還在影響反應。

- <a id="check-path"></a>**[同伴突然往回走](../../skills/realism-lab/references/path.md)**<br>
  計算路徑時移動目的地。檢查較晚傳回的舊路徑是否蓋掉了新路徑。

- <a id="check-economy"></a>**[兩個選項看起來一樣](../../skills/realism-lab/references/economy.md)**<br>
  顯示各自的代價和選完後還能做的事。詢問玩家在確認前能判斷出哪些差異。

- <a id="check-inventory"></a>**[製作時漏看了消耗](../../skills/realism-lab/references/inventory.md)**<br>
  從預覽到結算追蹤一種材料。將顯示的剩餘數量和接下來實際能做的事對照。

- <a id="check-history"></a>**[復原後又出現舊結果](../../skills/realism-lab/references/history.md)**<br>
  在結果動畫播放時復原操作。在儲存完成前後各重新載入一次，比對畫面和上次確認儲存的狀態。

- <a id="check-stories"></a>**[角色忘了之前的選擇](../../skills/realism-lab/references/stories.md)**<br>
  做出選擇後存檔，再次到訪時核對角色提到的細節和實際儲存的紀錄。

**試試這些提示詞** · [64 躲到掩體後還是被發現](PROMPTS.md#q-suspicion) · [17 復原後重複發放獎勵](PROMPTS.md#q-undo) · [↑ 目錄](#contents)

<a id="guide-verify"></a>

## 決定是否保留變更

- <a id="check-playtest"></a>**[請玩家親自試玩](../../skills/realism-lab/references/playtest.md)**<br>
  比較相同場景中的一次成功與一次失敗。先問玩家看見什麼，再解釋設計時想傳達的訊號。

- <a id="check-replay"></a>**[重播出現落差](../../skills/realism-lab/references/replay.md)**<br>
  固定初始狀態、輸入時間與隨機種子。比較最終得分前，先找出最早不同的狀態。

- <a id="check-evidence"></a>**[影格率下降](../../skills/realism-lab/references/evidence.md)**<br>
  在目標裝置上記錄動作前後的影格間隔。把首次執行與緊接著的重試分開看。

- <a id="check-findings"></a>**[引用其他專案的結果](../../skills/realism-lab/references/findings.md)**<br>
  列出攝影機、素材、裝置和時序中有哪些條件不同。參考公開結果，選一個適合目前場景的實驗。

- <a id="check-scouting"></a>**[下一步要研究什麼](../../skills/realism-lab/references/scouting.md)**<br>
  寫下一項會受研究結果影響的決定。換個說法搜尋同一個操作，讀一讀第一次漏掉的案例。接下來想做的測試會改變嗎？

- <a id="check-visits"></a>**[先看哪段重播？](../../skills/realism-lab/references/visits.md)**<br>
  依地點比較失誤次數、出現過失誤的遊戲場次和每次造訪的失誤率。如果排名第一的地點不同，先想清楚一次修改能影響哪些地方。

- <a id="check-tools"></a>**[需要量測工具](../../skills/realism-lab/references/tools.md)**<br>
  先試一個答案已知的例子，再試一個刻意加入錯誤的例子。確認工具能找出這個錯誤，再採用讀數。

**試試這些提示詞** · [60 精簡了特效還是慢](PROMPTS.md#q-cost) · [59 移動物體留下殘影](PROMPTS.md#q-history) · [↑ 目錄](#contents)

---

說明成果時，請附上重現步驟、相同條件下的前後對照、改善不明顯的例子，以及實際裝置上增加的負擔。如果關鍵動作反而更難辨識，就還原這次實驗的變更。

將量測數據和玩家的觀察分開記錄。重播能看出提示出現的時間。玩家注意到了什麼，接著做了什麼，請直接問本人。
