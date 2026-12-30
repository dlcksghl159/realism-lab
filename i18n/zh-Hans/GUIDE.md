[English](../en/GUIDE.md) · [한국어](../ko/GUIDE.md) · [日本語](../ja/GUIDE.md) · **简体中文** · [繁體中文](../zh-Hant/GUIDE.md) · [Español](../es/GUIDE.md) · [Português (Brasil)](../pt-BR/GUIDE.md) · [Deutsch](../de/GUIDE.md) · [Français](../fr/GUIDE.md)

# 游戏画面和操作手感，先查哪里？

[安装技能](README.md#install) · [游戏开发提示词](PROMPTS.md) · [搜索 90 条提示词](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html) · [Realism Lab](README.md)

挑一个能用相同操作重现的瞬间。写下玩家此时需要看见什么、做什么，以及哪些地方要保留。沿用创作者定下的规则和美术风格，打开 HUD，按正常速度重放，每次只改一项。

[![同一时刻，左边翠鸟的翅膀贴着背，右边的翅膀举过了头顶。](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.zh-Hans.html#clock/81)

这是第 81 帧。两边的网格、镜头和光照相同。左边播放导入时按 30 Hz 重新采样的动画，右边直接读取文件里的原始时间。往回退一帧，看看翼尖相对头部的位置。 [**对比第 81 帧**](https://dlcksghl159.github.io/realism-lab/reed/transfer.zh-Hans.html#clock/81)

<a id="contents"></a>

## 目录

[选定一个瞬间](#guide-start) · [光照、材质与空间感](#guide-space) · [镜头与构图](#guide-camera) · [HUD、菜单与输入](#guide-interface) · [接触与运动](#guide-motion) · [动画导入后](#guide-transfer) · [动作与反馈](#guide-feedback) · [玩家能掌握的信息](#guide-signals) · [决定是否保留改动](#guide-verify)

粗体链接指向英文技术指南。每节末尾都有可复制给编程智能体的中文提示词。各语言版本共用同一个技能。 [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## 选定一个瞬间

- <a id="check-polish"></a>**[场景看起来还差一点](../../skills/realism-lab/references/polish.md)**<br>
  从第一个提示到最终结果，跟完一个动作。标出玩家最早可能跟不上变化的地方。

- <a id="check-direction"></a>**[两种画风都好看](../../skills/realism-lab/references/direction.md)**<br>
  保持构图和 HUD 不变。按实际游玩速度移动，比较视线最先落在哪个细节上。

- <a id="check-genres"></a>**[同类游戏的惯例](../../skills/realism-lab/references/genres.md)**<br>
  列出做下一步决定需要的信息。隐藏一个常见标记，看看哪条线索随之消失。

- <a id="check-build"></a>**[比例与布局](../../skills/realism-lab/references/build.md)**<br>
  按游戏内的比例搭出门、一级台阶和角色。先走一遍，再细化材质。

- <a id="check-play"></a>**[第一次操作](../../skills/realism-lab/references/play.md)**<br>
  用玩家惯用的设备尝试、失误、重试。检查第二次尝试时能看见什么。

- <a id="check-diagnosis"></a>**[找不到原因](../../skills/realism-lab/references/diagnosis.md)**<br>
  从按下按钮追到屏幕反馈，或从资源文件追到屏幕上的一个像素。找到最先出现偏差的环节。

**试试这些提示词** · [01 打磨一个瞬间](PROMPTS.md#q-prototype) · [02 确定美术方向](PROMPTS.md#q-look) · [↑ 目录](#contents)

<a id="guide-space"></a>

## 光照、材质与空间感

- <a id="check-space"></a>**[物件悬空](../../skills/realism-lab/references/space.md)**<br>
  把视线降到贴近地面的位置。调整阴影前，先量支撑部位和地面的间隙。

- <a id="check-surface"></a>**[金属像塑料](../../skills/realism-lab/references/surface.md)**<br>
  锁定曝光，让一条窄光带扫过物体。分别检查颜色、粗糙度和表面法线。

- <a id="check-mirror"></a>**[倒影滑动](../../skills/realism-lab/references/mirror.md)**<br>
  横移相机，跟踪柱子和它的倒影。检查两者在反射平面上交接的位置。

- <a id="check-environment"></a>**[水面与天气](../../skills/realism-lab/references/environment.md)**<br>
  固定低机位，逐项开启波浪、雾和反射。观察对岸轮廓的变化。

- <a id="check-pouring"></a>**[水没倒进杯子](../../skills/realism-lab/references/pouring.md)**<br>
  跟踪壶嘴和第一滴水。移动杯子，比较水离开壶嘴的位置和实际落点。

- <a id="check-layers"></a>**[羽毛或头发消失](../../skills/realism-lab/references/layers.md)**<br>
  暂时隐藏下面的衬面。检查它是遮住了末端，还是填补了原本就有的空隙。

- <a id="check-geometry"></a>**[轮廓突然跳变](../../skills/realism-lab/references/geometry.md)**<br>
  在切换距离上交替查看两个细节层级。用屏幕像素衡量外轮廓和一个接触点的变化。

- <a id="check-temporal"></a>**[树叶闪烁](../../skills/realism-lab/references/temporal.md)**<br>
  缓慢转动相机再停下。关闭历史帧复用后重放，区分移动时的闪烁和停止后残留的拖影。

**试试这些提示词** · [34 金属看起来像塑料](PROMPTS.md#q-surface) · [57 水面倒影不对](PROMPTS.md#q-water) · [↑ 目录](#contents)

<a id="guide-camera"></a>

## 镜头与构图

- <a id="check-clarity"></a>**[目标从视野中消失](../../skills/realism-lab/references/clarity.md)**<br>
  打开 HUD 接近目标。找出前景物体刚开始遮住目标的那一帧。在最窄的屏幕上，做决定前必须看到什么？扩大视野后，哪个小细节仍须清晰可辨？

- <a id="check-camera"></a>**[相机穿墙](../../skills/realism-lab/references/camera.md)**<br>
  从两个方向通过狭窄转角。检查近裁剪面，以及遮挡解除后相机回到原位的路径。

- <a id="check-optics"></a>**[焦点落在主体后面](../../skills/realism-lab/references/optics.md)**<br>
  定住主体，在调整模糊强度前，先对比靠近镜头的眼睛和背景的清晰度。

- <a id="check-look"></a>**[放大后瞄不准](../../skills/realism-lab/references/look.md)**<br>
  在两种视场角下重放同一段摇杆输入。同时比较转动的角度和目标在屏幕上移动的距离。

- <a id="check-pixels"></a>**[精灵抖动](../../skills/realism-lab/references/pixels.md)**<br>
  缓慢平移镜头，跟踪脚和平台边缘。完成最后一次画面缩放后，检查两者的相对位置。

- <a id="check-shutter"></a>**[照片没留下看到的瞬间](../../skills/realism-lab/references/shutter.md)**<br>
  把保存的图片与最近一次绘制完成的画面对齐。故意延迟下一帧，检查游戏用哪一帧的姿态做判定。

**试试这些提示词** · [25 道具挡住了角色](PROMPTS.md#q-framing) · [38 开镜后瞄不准](PROMPTS.md#q-aimzoom) · [↑ 目录](#contents)

<a id="guide-interface"></a>

## HUD、菜单与输入

- <a id="check-hud"></a>**[阳光下看不清文字](../../skills/realism-lab/references/hud.md)**<br>
  按实际游玩尺寸测试最亮的路线。给文字加上底色，再检查挡住了附近哪些细节。

- <a id="check-menus"></a>**[焦点困在菜单里](../../skills/realism-lab/references/menus.md)**<br>
  用同一种设备打开子菜单、取消并继续游戏。原先的选项被禁用时，检查焦点回到哪里。

- <a id="check-locale"></a>**[翻译后文字被截断](../../skills/realism-lab/references/locale.md)**<br>
  同时使用最长文案、较宽的按键名称和大号字体。在支持的最窄屏幕上开关菜单。

- <a id="check-access"></a>**[某个操作无法完成](../../skills/realism-lab/references/access.md)**<br>
  只用一种输入方式走完全程。包括出错后恢复、修改设置和返回游戏。

- <a id="check-controls"></a>**[按一次执行两次](../../skills/realism-lab/references/controls.md)**<br>
  按住按键，暂停或改键后再松开。分别统计游戏接受了几条指令、界面给了几次反馈。

- <a id="check-selection"></a>**[点到旁边的物体](../../skills/realism-lab/references/selection.md)**<br>
  在移动中分别点重叠处、缝隙和边缘。记录候选对象的顺序和最终触发的动作。

- <a id="check-visible"></a>**[选中了被挡住的物体](../../skills/realism-lab/references/visible.md)**<br>
  把点击处可见的表面与选中对象的 ID 对照。检查半透明边缘和输入发生时的相机姿态。

**试试这些提示词** · [30 困在菜单里](PROMPTS.md#q-focus) · [74 文字被截断](PROMPTS.md#q-large) · [↑ 目录](#contents)

<a id="guide-motion"></a>

## 接触与运动

- <a id="check-contact"></a>**[落地轻飘飘](../../skills/realism-lab/references/contact.md)**<br>
  把首次看见接触、碰撞判定和落地反应开始的时刻排在一起，看看哪一个早了或晚了。

- <a id="check-stride"></a>**[转身时脚底打滑](../../skills/realism-lab/references/stride.md)**<br>
  在踩稳的脚上选一个点。急转身时，测它相对支撑面移动了多远。

- <a id="check-platforms"></a>**[站不稳移动平台](../../skills/realism-lab/references/platforms.md)**<br>
  比较脚还在平台上的最后一帧和离开后的第一帧。检查起跳时保留了多少平台速度。

- <a id="check-animation"></a>**[手离开了道具](../../skills/realism-lab/references/animation.md)**<br>
  快速反向时跟踪手腕、握持点和手肘。在调整姿态前先测出间隙。

- <a id="check-miniatures"></a>**[车轮在弯道上打滑](../../skills/realism-lab/references/miniatures.md)**<br>
  在最急的弯道观察前后车轴。倒着经过同一接缝，比较车轮滚动的距离和沿轨道行进的距离。

- <a id="check-clearance"></a>**[零件互相穿插](../../skills/realism-lab/references/clearance.md)**<br>
  标记必须相连的地方和需要留出空隙的地方。检查两个端点姿态之间的运动轨迹。

- <a id="check-markers"></a>**[脚步声漏播](../../skills/realism-lab/references/markers.md)**<br>
  让一次更新跨过发声时刻。再跨过循环边界重放，统计实际播放次数。

- <a id="check-release"></a>**[水花跟着鸟走](../../skills/realism-lab/references/release.md)**<br>
  跟踪一滴水脱离翅膀前后的运动。确认它的出发位置和继承的速度。

**试试这些提示词** · [32 转身时脚底打滑](PROMPTS.md#q-gait) · [18 车轮在弯道上打滑](PROMPTS.md#q-rails) · [↑ 目录](#contents)

<a id="guide-transfer"></a>

## 动画导入后

- <a id="check-transfer"></a>**[制作工具和游戏里的结果不同](../../skills/realism-lab/references/transfer.md)**<br>
  保留源文件和导入设置。选定一个点，在相同时刻、同一坐标系中对比。

- <a id="check-keys"></a>**[减少关键帧后关节错位](../../skills/realism-lab/references/keys.md)**<br>
  在保留的关键帧之间，对比原动画与精简后的动画。保护接触瞬间的关键帧再试。

- <a id="check-linear"></a>**[少转了一圈](../../skills/realism-lab/references/linear.md)**<br>
  跟踪远离转轴的一个点，观察完整过程。即使起止姿态相同，中间也可能转了一整圈。

- <a id="check-skin"></a>**[关节附近的蒙皮偏移](../../skills/realism-lab/references/skin.md)**<br>
  挑一个顶点，顺着各根骨骼的权重与变换，核对它最终的世界坐标。

- <a id="check-morphs"></a>**[运动中的表面变黑](../../skills/realism-lab/references/morphs.md)**<br>
  移动光源，分别对比顶点位置和表面法线。找出法线第一次翻转的瞬间。

- <a id="check-carrier"></a>**[翅膀折向了错误的方向](../../skills/realism-lab/references/carrier.md)**<br>
  把翅膀整体的旋转交给父节点。选取原有姿态之间的时刻，对比剩下的形变。

**试试这些提示词** · [81 模型动起来时表面发黑](PROMPTS.md#q-fold) · [54 模型导出后折叠变形](PROMPTS.md#q-carriers) · [↑ 目录](#contents)

<a id="guide-feedback"></a>

## 动作与反馈

- <a id="check-impact"></a>**[挥得快反而打不中](../../skills/realism-lab/references/impact.md)**<br>
  画出两次更新之间的轨迹。在不同高度测试刚好命中和擦身而过的情况。

- <a id="check-strike"></a>**[一次命中结算两次](../../skills/realism-lab/references/strike.md)**<br>
  跟踪一次攻击与同一目标接触、持续重叠、分离的全过程。记录哪个事件确认了命中。

- <a id="check-feedback"></a>**[画面反应慢](../../skills/realism-lab/references/feedback.md)**<br>
  把接受指令、画面首次变化、声音和振动放到同一时间轴上。静音后再试一次。

- <a id="check-teaching"></a>**[看过提示还是不会](../../skills/realism-lab/references/teaching.md)**<br>
  收起提示，让玩家再试一次。确认场景里还留下了哪些能引导行动的线索。

- <a id="check-levels"></a>**[发现弯道时已经太晚](../../skills/realism-lab/references/levels.md)**<br>
  从两个方向接近地标。测量从看见它到最后还能改变方向的时间。

- <a id="check-variety"></a>**[不同房间的选择都一样](../../skills/realism-lab/references/variety.md)**<br>
  换几个生成种子，比较真正改变的路线与选择。保留一对只有外观不同的样本。

**试试这些提示词** · [85 挥得太快就打不中](PROMPTS.md#q-swing) · [20 两条警告互相遮挡](PROMPTS.md#q-interrupt) · [↑ 目录](#contents)

<a id="guide-signals"></a>

## 玩家能掌握的信息

- <a id="check-detection"></a>**[守卫隔墙看见玩家](../../skills/realism-lab/references/detection.md)**<br>
  重放转角处的场景，画出判定用的视线。检查哪些采样点当时确实可见。

- <a id="check-hearing"></a>**[声音指错方向](../../skills/realism-lab/references/hearing.md)**<br>
  分别在开门和关门时经过门口。对照听到的方向、字幕和声音可能传来的路径。

- <a id="check-actors"></a>**[躲起来后仍触发警报](../../skills/realism-lab/references/actors.md)**<br>
  标出最后一次被看见和首次响起警报的时刻。查明哪条记忆还在影响反应。

- <a id="check-path"></a>**[同伴突然往回走](../../skills/realism-lab/references/path.md)**<br>
  寻路时移动目的地。检查较晚返回的旧路径是否覆盖了新路径。

- <a id="check-economy"></a>**[两个选项看起来一样](../../skills/realism-lab/references/economy.md)**<br>
  显示各自的代价和选完后还能做的事。询问玩家在确认前能判断出哪些差别。

- <a id="check-inventory"></a>**[制作时漏看了消耗](../../skills/realism-lab/references/inventory.md)**<br>
  从预览到结算跟踪一种材料。把显示的余量和下一步实际能做的事对照。

- <a id="check-history"></a>**[撤销后旧结果又出现](../../skills/realism-lab/references/history.md)**<br>
  在结果动画播放时撤销操作。分别在保存完成前后重新加载，把画面和上次确认保存的状态进行对比。

- <a id="check-stories"></a>**[角色忘了之前的选择](../../skills/realism-lab/references/stories.md)**<br>
  做出选择后存档，再次到访时核对角色提及的细节和实际保存的记录。

**试试这些提示词** · [64 躲进掩体后还是被发现](PROMPTS.md#q-suspicion) · [17 撤销后重复发奖励](PROMPTS.md#q-undo) · [↑ 目录](#contents)

<a id="guide-verify"></a>

## 决定是否保留改动

- <a id="check-playtest"></a>**[请玩家亲手试](../../skills/realism-lab/references/playtest.md)**<br>
  比较同一场景中的一次成功和一次失败。先问玩家看到了什么，再解释设计时想传达的信号。

- <a id="check-replay"></a>**[回放出现偏差](../../skills/realism-lab/references/replay.md)**<br>
  固定初始状态、输入时间和随机种子。比较最终得分前，先找最早出现分歧的状态。

- <a id="check-evidence"></a>**[帧率下降](../../skills/realism-lab/references/evidence.md)**<br>
  在目标设备上记录动作前后的帧间隔。把首次运行和紧接着的重试分开看。

- <a id="check-findings"></a>**[引用其他项目的结果](../../skills/realism-lab/references/findings.md)**<br>
  写下相机、资源、设备和时序中有哪些条件不同。参考公开结果，选一个适合当前场景的实验。

- <a id="check-scouting"></a>**[下一步研究什么](../../skills/realism-lab/references/scouting.md)**<br>
  写下一个会因证据而改变的决定。换个说法搜索同一个操作，读一读第一次遗漏的案例。你会改做别的测试吗？

- <a id="check-visits"></a>**[先看哪段回放？](../../skills/realism-lab/references/visits.md)**<br>
  按地点比较失误次数、出现过失误的游戏局数和每次到访的失误率。如果排在首位的地点不同，先想清楚一次修改能影响哪些地方。

- <a id="check-tools"></a>**[需要测量工具](../../skills/realism-lab/references/tools.md)**<br>
  先试一个答案已知的例子，再试一个故意加了错误的例子。确认工具能查出这个错误，再采用读数。

**试试这些提示词** · [60 特效简化后还是慢](PROMPTS.md#q-cost) · [59 移动的物体留下拖影](PROMPTS.md#q-history) · [↑ 目录](#contents)

---

汇报结果时，请附上重现步骤、相同条件下的前后对比、改善不明显的例子和实测设备上的开销。如果关键动作更难辨认，就撤回这次实验的改动。

把测量数据和玩家观察分开记录。回放能说明提示出现的时间。玩家注意到了什么，接着做了什么，请直接问本人。
