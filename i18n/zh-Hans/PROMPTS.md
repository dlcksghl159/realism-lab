[English](../en/PROMPTS.md) · [한국어](../ko/PROMPTS.md) · [日本語](../ja/PROMPTS.md) · **简体中文** · [繁體中文](../zh-Hant/PROMPTS.md) · [Español](../es/PROMPTS.md) · [Português (Brasil)](../pt-BR/PROMPTS.md) · [Deutsch](../de/PROMPTS.md) · [Français](../fr/PROMPTS.md)

# 游戏开发提示词

[**在网页中浏览**](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html) · [安装技能](README.md#install) · [按现象排查](GUIDE.md) · [Realism Lab](README.md)

在已安装 Realism Lab 的游戏项目中使用以下提示词。可以根据自己的游戏修改场景、输入设备和目标帧率。

<a id="contents"></a>

## 目录

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [从这里开始](#topic-design) | [3D 场景](#topic-world) | [NPC](#topic-npc) |
| [2D 与精灵](#topic-paper) | [瞄准](#topic-turn) | [选择与结果](#topic-choices) |
| [解谜](#topic-yard) | [声音](#topic-sound) | [无障碍](#topic-access) |
| [操作与反馈](#topic-play) | [摄影与剪辑](#topic-capture) | [3D 动画](#topic-motion) |
| [镜头与界面](#topic-ui) | [渲染](#topic-graphics) | [战斗判定](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   从这里开始

<a id="q-prototype"></a>

### 01   打磨一个瞬间

```text
$realism-lab 选一个游戏动作，保留现有规则和美术风格。
按实际游玩速度检查，找出画面、操作或反馈最先出问题的地方。
只改一处，用同一机位比较前后效果，再试一次突然反向。
```

[阅读指南](../../skills/realism-lab/references/polish.md) · [按现象排查](GUIDE.md#check-polish) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#prototype)

<a id="q-look"></a>

### 02   确定美术方向

```text
$realism-lab 为初次相遇的场景设计两种视觉方案。
打开 HUD，用实际游玩距离比较。
选一个方案，继续演示移动、失败和重试。
再找一个另一种方案更清楚的反例。
```

[阅读指南](../../skills/realism-lab/references/direction.md) · [按现象排查](GUIDE.md#check-direction) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#look)

<a id="q-screen"></a>

### 03   设计第一个操作界面

```text
$realism-lab 制作游戏中第一个能操作的
界面，说明可以选什么、要付出什么代价。
检查焦点、长文本、单手操作和遇到不可用选项时的返回路径。
用支持的最小屏幕尺寸截图。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/frame/) · [按现象排查](GUIDE.md#check-menus) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#screen)

<a id="q-tutorial"></a>

### 04   教会一个动作

```text
$realism-lab 通过关卡布局教会一个动作。
换一个陌生的场景，去掉提示，尝试不用这个动作通关。
再给出一份简短的新人试玩验证方案。
```

[阅读指南](../../skills/realism-lab/references/teaching.md) · [按现象排查](GUIDE.md#check-teaching) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#tutorial)

<a id="q-pair"></a>

### 05   看不清队友在做什么

```text
$realism-lab 在合作游戏中关闭语音，分别从双方视角回放物品交接。
中途打断一次，展示打断前、打断时和打断后物品在谁手上。
保留现有规则，标出哪些环节需要两人实测。
```

[阅读指南](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [按现象排查](GUIDE.md#check-clarity) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#pair)

<a id="q-speed"></a>

### 06   转弯时来不及反应

```text
$realism-lab 保留赛道和车辆操控，标出最早看见出口的位置和最后能刹住的点。
只改一项镜头设置，用两种速度比较，再试前方有对手和减小镜头倾斜的情况。
```

[阅读指南](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [按现象排查](GUIDE.md#check-levels) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#speed)

↑ [目录](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D 与精灵

<a id="q-snap"></a>

### 07   镜头平移时精灵抖动

```text
$realism-lab 复现精灵抖动。
找一只脚在屏幕上应该静止的片段，比较
分别对世界坐标取整和减去镜头位置后再取整。
测试负坐标、慢速平移和窗口大小变化。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [按现象排查](GUIDE.md#check-pixels) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#snap)

<a id="q-edge"></a>

### 08   在屋顶边缘起跳失败

```text
$realism-lab 在最难跳过的间隙比较短按和长按。
标出能成功起跳的时间窗口，从静止和全速两种状态测试窗口两端。
说明每条提示预设了哪些输入条件。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [按现象排查](GUIDE.md#guide-interface) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#edge)

<a id="q-stamp"></a>

### 09   拾取物和天空融为一体

```text
$realism-lab 把拾取物放在最亮的一帧上，比较无描边和两种描边宽度。
测试原尺寸与半尺寸，说明测得的对比度能解释什么，还有什么需要玩家确认。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/frame/) · [按现象排查](GUIDE.md#check-clarity) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#stamp)

<a id="q-tiles"></a>

### 10   地图瓦片之间有细缝

```text
$realism-lab 跟踪一条接缝，依次检查瓦片绘制、图集边界和最终显示比例。
测试负世界坐标和最小缩放倍率，保留碰撞网格，指出缝隙最早出现在哪一步。
```

[阅读指南](../../skills/realism-lab/references/pixels.md) · [按现象排查](GUIDE.md#check-pixels) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#tiles)

<a id="q-attachment"></a>

### 11   挂件跟不上角色

```text
$realism-lab 给每个精灵姿势设置带名称的挂点，挂上配件。
用两种缩放倍率比较走路、转身、落地和镜像帧，标出偏离预期最远的时刻。
```

[阅读指南](../../skills/realism-lab/references/pixels.md) · [按现象排查](GUIDE.md#check-animation) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#attachment)

<a id="q-hint"></a>

### 12   触控按钮挡住落点

```text
$realism-lab 调整触控布局，让下一个落点清晰可见。
交换两根手指的按下顺序，测试触摸取消、
跳跃中调整窗口大小，以及按住按钮恢复游戏。
```

[阅读指南](../../skills/realism-lab/references/controls.md) · [按现象排查](GUIDE.md#check-clarity) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#hint)

↑ [目录](#contents)

<a id="topic-yard"></a>

## 13 – 18   解谜

<a id="q-first"></a>

### 13   提示挡住了下一步

```text
$realism-lab 保留谜题解法和难度，回放前两步。
找出提示盖住发生变化的格子或出现太晚的时刻。
只改一处进行比较，再关闭提示复测。
```

[阅读指南](../../studies/line/puzzles.md) · [按现象排查](GUIDE.md#check-teaching) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#first)

<a id="q-target"></a>

### 14   点到了旁边的物品

```text
$realism-lab 在最密集的布局上回放点中、稍微偏离和故意点空隙三种操作。
分开统计误触和无响应，调换候选项检查顺序，再改变误选的代价进行比较。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/pick/) · [按现象排查](GUIDE.md#check-selection) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#target)

<a id="q-costs"></a>

### 15   目标太小点不中

```text
$realism-lab 对同一动作，在相同偏移下
测试物体本身的范围和扩大后的点击区域。
分别统计正确选择、选错和落空，找出误触代价增大到什么程度时结论会反转。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [按现象排查](GUIDE.md#check-selection) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#costs)

<a id="q-markers"></a>

### 16   动作太快漏了音效

```text
$realism-lab 让动作音效在帧延迟和播放速度变化时仍然恰好触发一次。
比较修改前后的事件记录，覆盖跳转、恢复播放和动画中断。
```

[阅读指南](../../studies/line/events.md) · [按现象排查](GUIDE.md#check-markers) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#markers)

<a id="q-undo"></a>

### 17   撤销后重复发奖励

```text
$realism-lab 给一次真实操作加入撤销和重做。
动画中途打断，撤销后改走另一条路径，再从检查点重启。
核对棋盘、货币、回合计数和一次性效果。
```

[阅读指南](../../skills/realism-lab/references/history.md) · [按现象排查](GUIDE.md#check-history) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#undo)

<a id="q-rails"></a>

### 18   车轮在弯道上打滑

```text
$realism-lab 在最急的弯道跟踪前后车轴和连杆。
测量高速行驶时的滑移和接触，再倒车通过接缝。
分别检查可见网格和碰撞代理。
```

[阅读指南](../../skills/realism-lab/references/miniatures.md) · [按现象排查](GUIDE.md#check-miniatures) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#rails)

↑ [目录](#contents)

<a id="topic-play"></a>

## 19 – 24   操作与反馈

<a id="q-controls"></a>

### 19   按了跳跃却没跳

```text
$realism-lab 复现漏跳。
在 30、60 和 120 Hz 下测试短按，然后延迟输入送达。
只修一处，对比修复前后漏跳、晚跳和意外起跳的情况。
```

[阅读指南](../../studies/route/handling.md) · [按现象排查](GUIDE.md#guide-interface) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#controls)

<a id="q-interrupt"></a>

### 20   两条警告互相遮挡

```text
$realism-lab 在最小屏幕上开启字幕和大
字号，同时触发两条警告，让紧急操作保持可读。
测试较长的按键名、手指遮挡和中途打断，记录隐藏的文字、重叠和反应时间。
```

[阅读指南](../../studies/moon/navigation.md) · [按现象排查](GUIDE.md#guide-feedback) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#interrupt)

<a id="q-interaction"></a>

### 21   提示失败却执行成功

```text
$realism-lab 跟踪落地前一刻按下的使用键，直到输入有效的最后一个逻辑帧。
统计互相矛盾的提示和暂停后误执行的次数。
告诉我真正错过一次会损失多少时间。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [按现象排查](GUIDE.md#check-feedback) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#interaction)

<a id="q-bindings"></a>

### 22   改键后操作失灵

```text
$realism-lab 测试按键冲突、取消修改、重置和设备重连。
同步更新实际的按键提示，确认菜单中的按键不会触发游戏里的动作。
```

[阅读指南](../../skills/realism-lab/references/controls.md) · [按现象排查](GUIDE.md#check-controls) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#bindings)

<a id="q-deck"></a>

### 23   在移动平台上滑落

```text
$realism-lab 从移动平台直走下去，再从边缘跳出去。
改变逻辑更新频率并加入转弯，比较支撑状态、相对漂移、离开速度和落地位置。
```

[阅读指南](../../studies/landing/transfer.md) · [按现象排查](GUIDE.md#check-platforms) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#deck)

<a id="q-loop"></a>

### 24   重试后不知道目标是什么

```text
$realism-lab 回放成功、失败和结果提示中途重试的情况。
检查目标、结果和下一步操作何时能看清。
修复一处残留的旧提示，保持检查点和奖励规则不变。
```

[阅读指南](../../skills/realism-lab/references/feedback.md) · [按现象排查](GUIDE.md#check-play) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#loop)

↑ [目录](#contents)

<a id="topic-ui"></a>

## 25 – 30   镜头与界面

<a id="q-framing"></a>

### 25   道具挡住了角色

```text
$realism-lab 在横屏和竖屏下让角色轮廓经过最近的遮挡物。
比较中心射线和边缘可见性，调整构图后测量能
提前多久看到前方，检查第一次出现遮挡的画面。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [按现象排查](GUIDE.md#check-clarity) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#framing)

<a id="q-camera"></a>

### 26   镜头穿墙

```text
$realism-lab 记录内墙角、低矮门洞和贴墙转身。
比较中心射线和相机体积扫掠检测。
统计画面角落穿墙的次数，测量镜头恢复正常距离所需的时间。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [按现象排查](GUIDE.md#check-camera) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#camera)

<a id="q-readability"></a>

### 27   阳光下看不清 HUD

```text
$realism-lab 在明暗两种场景检查 HUD。
手机尺寸、文字放大到 200% 和去色显示时，都要能看清一个动作和一个目标。
保留键盘和触控操作。
```

[阅读指南](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [按现象排查](GUIDE.md#check-hud) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#readability)

<a id="q-marker"></a>

### 28   标记盖住了角色

```text
$realism-lab 回放一次跳跃和急转，让路径标记避开角色和操作按钮。
统计重叠、隐藏的帧数和突然移动的次数，展示最不自然的一次过渡。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [按现象排查](GUIDE.md#check-clarity) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#marker)

<a id="q-glyph"></a>

### 29   小字模糊

```text
$realism-lab 在两种像素密度下，分别截取横屏和竖屏中最小的按键提示。
固定显示尺寸，比较字体栅格化方式。
展示变清晰和变差的情况，改键后再检查文字是否放得下。
```

[阅读指南](../../studies/docks/type.md) · [按现象排查](GUIDE.md#check-hud) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#glyph)

<a id="q-focus"></a>

### 30   困在菜单里

```text
$realism-lab 只用手柄完成设置流程。
返回时恢复焦点，断连后允许另一台设备接管。
确认关闭菜单的输入不会触发游戏内的动作。
```

[阅读指南](../../skills/realism-lab/references/menus.md) · [按现象排查](GUIDE.md#check-menus) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#focus)

↑ [目录](#contents)

<a id="topic-world"></a>

## 31 – 36   3D 场景

<a id="q-hinge"></a>

### 31   护甲在动作中途穿模

```text
$realism-lab 检查一件有关节的部件在完整
周期中的间隙，包括导入后的中间姿势和返回过程。
标明单位，保持轮廓不变，只改一处后复查最近的关节。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [按现象排查](GUIDE.md#check-clearance) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#hinge)

<a id="q-gait"></a>

### 32   转身时脚底打滑

```text
$realism-lab 在移动平台上比较按速度匹配步幅和锁定支撑脚。
测量直走和转弯时相对平台的滑移，检查脚
尖离地、迈出边缘和膝盖完全伸直的瞬间。
```

[阅读指南](../../studies/docks/gait.md) · [按现象排查](GUIDE.md#check-stride) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#gait)

<a id="q-contact"></a>

### 33   物体悬在地面上

```text
$realism-lab 找一个悬空或陷地的道具，
旋转一周，测量它与支撑面的有符号距离。
调整阴影前先试贴合形状的支撑判定，展示误差最大的姿势。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/ground.html) · [按现象排查](GUIDE.md#check-space) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#contact)

<a id="q-surface"></a>

### 34   金属看起来像塑料

```text
$realism-lab 检查一件主要道具的材质。
固定镜头、曝光和灯光，单独改一个通道并
截图对比，再从接近掠射的角度检查一次。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [按现象排查](GUIDE.md#check-surface) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#surface)

<a id="q-budget"></a>

### 35   远处轮廓突然跳变

```text
$realism-lab 沿同一条相机路线比较两级网格。
检查最明显的轮廓差异和一个接触点，保持三角形数量上限不变。
修改后换个角度复测。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/mesh.html) · [按现象排查](GUIDE.md#check-geometry) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#budget)

<a id="q-skyline"></a>

### 36   远景天际线变形

```text
$realism-lab 固定地形三角形数量，从落地点和两个新视点比较天际线。
另行测量可行走表面的误差，再决定采用哪套网格。
```

[阅读指南](../../studies/docks/ridge.md) · [按现象排查](GUIDE.md#check-geometry) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#skyline)

↑ [目录](#contents)

<a id="topic-turn"></a>

## 37 – 42   瞄准

<a id="q-deadzone"></a>

### 37   轻推摇杆时斜向输入消失

```text
$realism-lab 测量摇杆静止时的漂移。
在我的游戏里用同一条输入轨迹比较圆形死区和逐轴死区。
统计漏掉的转向，标出有意斜推时方向最先偏离的位置。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [按现象排查](GUIDE.md#check-look) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#deadzone)

<a id="q-aimzoom"></a>

### 38   开镜后瞄不准

```text
$realism-lab 在最宽和最窄的视野下比较两种灵敏度规则。
测试准星附近的微调和朝同一世界目标快速转身。
在修改默认值之前，展示两种方案各自的得失。
```

[阅读指南](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [按现象排查](GUIDE.md#check-look) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#aimzoom)

<a id="q-delta"></a>

### 39   鼠标转向角度受帧率影响

```text
$realism-lab 分别记录鼠标位移和摇杆采样。
在两种渲染频率下复现同一次转身，插入一个长帧。
检查总角度、单步最大转角、暂停时的输入和窗口恢复焦点后的第一次转向。
```

[阅读指南](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [按现象排查](GUIDE.md#guide-camera) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#delta)

<a id="q-pinch"></a>

### 40   双指缩放时目标滑走

```text
$realism-lab 移动双指并缩放时，让指间始终对准同一物体。
测试第二根手指落在控件附近、触摸取消、窗口大小
变化和缩放上限，检查剩下一根手指会不会误触滑动。
```

[阅读指南](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [按现象排查](GUIDE.md#guide-camera) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#pinch)

<a id="q-catchup"></a>

### 41   卡一下镜头就转过头

```text
$realism-lab 让游戏在绘制一帧前先执行三次逻辑更新，在间隔中瞄准。
统计输入被应用了几次，记录实际执行动作时的方向，核对准星是否一致。
```

[阅读指南](../../studies/look/) · [按现象排查](GUIDE.md#guide-camera) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#catchup)

<a id="q-railaim"></a>

### 42   走窄路时摇杆容易偏

```text
$realism-lab 用相同的原始输入，在窄路行走和镜头微调时比较两条输入曲线。
记录偏离边缘的距离和有意做出的最小转角。
结果支持时，再把两种操作的设置分开。
```

[阅读指南](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [按现象排查](GUIDE.md#guide-interface) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#railaim)

↑ [目录](#contents)

<a id="topic-sound"></a>

## 43 – 48   声音

<a id="q-doorway"></a>

### 43   声音像是穿墙传来

```text
$realism-lab 在关卡中跟踪从音源到听者的两条路径。
移动一扇门，比较听到的方向、增益和字幕。
画出传播路线，说明简化了哪些环节。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/echo.html) · [按现象排查](GUIDE.md#check-hearing) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#doorway)

<a id="q-sync"></a>

### 44   水花声比画面早

```text
$realism-lab 在两种播放速度下测量画面接触和音效开始的时刻。
记录事件时间、预定播放的音频采样点和首次可见的帧。
单独处理音频硬件延迟。
```

[阅读指南](../../studies/reed/film/sound.md) · [按现象排查](GUIDE.md#check-contact) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#sync)

<a id="q-cue"></a>

### 45   漏了一声脚步

```text
$realism-lab 保证卡顿时每个该有的脚步声都只触发一次。
覆盖循环边界、暂停、跳转、恰好落在终点和反向播放，展示每个声音的触发记录。
```

[阅读指南](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [按现象排查](GUIDE.md#check-markers) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#cue)

<a id="q-caption"></a>

### 46   给声音提示加字幕

```text
$realism-lab 把一个关键声音转成能指导操作的视觉提示，传达方向和持续时间。
在静音、转身和两个事件重叠时测试。
确认字幕遵守原有的可见性规则。
```

[阅读指南](../../skills/realism-lab/references/hearing.md#render-and-caption) · [按现象排查](GUIDE.md#check-access) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#caption)

<a id="q-doorloop"></a>

### 47   嗡嗡声忽左忽右

```text
$realism-lab 在两个相似的开口附近稳定听到的音源方向。
缓慢经过时统计路径切换次数，再关闭当前路径，测量新路径接管前的延迟。
```

[阅读指南](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [按现象排查](GUIDE.md#check-hearing) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#doorloop)

<a id="q-cutcue"></a>

### 48   切镜头时重复播放音效

```text
$realism-lab 把音效对齐到这段改变了播放速度的剪辑。
标明源时间、输出帧和音频采样点。
分别测试恰好发生在切点的事件，以及从另一个角度重复呈现的事件。
```

[阅读指南](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [按现象排查](GUIDE.md#check-markers) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#cutcue)

↑ [目录](#contents)

<a id="topic-capture"></a>

## 49 – 54   摄影与剪辑

<a id="q-expose"></a>

### 49   保存按下快门的瞬间

```text
$realism-lab 给游戏加入拍照模式，保存
最后一帧已经绘制完成的画面，去掉 HUD。
测试按快门时转身、眨眼和窗口缩放。
对照展示保存的照片和实际用于评分的视图。
```

[阅读指南](../../studies/reed/shutter.md) · [按现象排查](GUIDE.md#check-shutter) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#expose)

<a id="q-pupil"></a>

### 50   保持主体清晰

```text
$realism-lab 制作对焦测试。
暗色主体背后放明亮的背景，镜头前放一根细长的遮挡物。
固定曝光比较两种光圈，再用竖屏重复。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [按现象排查](GUIDE.md#check-optics) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#pupil)

<a id="q-stroke"></a>

### 51   翅膀看起来停住了

```text
$realism-lab 用三种帧率和一次长帧测试快速重复动作。
跟踪一个可见点在周期中的相位。
分别改变时序和着色，在播放过程中比较结果。
```

[阅读指南](../../studies/reed/cadence.md) · [按现象排查](GUIDE.md#guide-transfer) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#stroke)

<a id="q-spray"></a>

### 52   水滴悬在空中

```text
$realism-lab 让特效自然脱离移动的父物体，计入释放点的旋转运动。
冻结物体，只移动镜头，检查接触前后粒子相对表面的位置。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hans.html#spray) · [按现象排查](GUIDE.md#check-release) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#spray)

<a id="q-join"></a>

### 53   镜头切换时画面跳动

```text
$realism-lab 选出游戏中最难处理的一次镜头
转换，在完全相同的逻辑帧上比较硬切和连续移动。
跟踪同一只眼睛或同一个把手，检查能重新操作的第一刻。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hans.html#cuts) · [按现象排查](GUIDE.md#guide-camera) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#join)

<a id="q-carriers"></a>

### 54   模型导出后折叠变形

```text
$realism-lab 比较单一变形网格和分组绑定。
使用相同的源姿势和变形目标数量上限，在新的时间点采样。
展示末端最大误差和翻转的法线，测量文件大小，在目标工具中实际导入。
```

[阅读指南](../../skills/realism-lab/references/carrier.md) · [按现象排查](GUIDE.md#check-carrier) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#carriers)

↑ [目录](#contents)

<a id="topic-graphics"></a>

## 55 – 60   渲染

<a id="q-mirror"></a>

### 55   反射像画在表面上

```text
$realism-lab 固定粗糙度、灯光和镜头，在接触
点与翘起的边缘比较远处的反射探针和局部反射。
检查效果变差的角度、画面外的物体和每帧开销。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [按现象排查](GUIDE.md#check-mirror) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#mirror)

<a id="q-bounce"></a>

### 56   房间缺少层次

```text
$realism-lab 比较单张环境贴图和加入局部反射、间接光的效果。
每次单独关掉一项，展示移动的边缘和表现最差的机位，再检查 GPU 开销。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/lens.html) · [按现象排查](GUIDE.md#guide-space) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#bounce)

<a id="q-water"></a>

### 57   水面倒影不对

```text
$realism-lab 从低处、高处和斜角检查平面反射。
分离水下几何体，确认裁剪后水面以上的可见部分都保留下来。
也要测试正常视图和阴影渲染。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [按现象排查](GUIDE.md#check-environment) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#water)

<a id="q-trees"></a>

### 58   移动时树叶闪烁

```text
$realism-lab 按树木实际显示的像素高度比较单层和多层枝叶。
统一透明度裁剪阈值，逐帧查看一段短平移，分别评估静态覆盖率和帧间变化。
```

[阅读指南](../../studies/docks/canopy.md) · [按现象排查](GUIDE.md#check-temporal) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#trees)

<a id="q-history"></a>

### 59   移动的物体留下拖影

```text
$realism-lab 分别开启和关闭历史帧复用，回放相同运动。
比较角色、背后的场景和停止后的第一帧。
把拖影和闪烁分开报告。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [按现象排查](GUIDE.md#check-temporal) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#history)

<a id="q-cost"></a>

### 60   特效简化后还是慢

```text
$realism-lab 在可重复的游戏路线中交替采样两种方案。
比较 GPU 耗时、完整帧间隔和超出帧预算的次数。
列出最慢的场景、画质损失和没测过的硬件。
```

[阅读指南](../../studies/docks/budget.md) · [按现象排查](GUIDE.md#check-evidence) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#cost)

↑ [目录](#contents)

<a id="topic-npc"></a>

## 61 – 66   NPC

<a id="q-bell"></a>

### 61   守卫没听见诱饵

```text
$realism-lab 复现引开守卫失败的场景。
分别改变音源位置和触发的逻辑帧，记录传播路径和听觉范围。
区分声音送达、转身和抓获，在不同巡逻阶段与无声情况对比。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [按现象排查](GUIDE.md#check-hearing) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#bell)

<a id="q-eyes"></a>

### 62   守卫能透过墙看见我

```text
$realism-lab 从同一堵墙后面走向两个隐蔽出口。
固定线索和随机种子，找到瞄准、标记、寻路请求或脚步第一次出现差异的时刻。
确认我重新出现时守卫会回应。
```

[阅读指南](../../studies/watch/README.md#two-hidden-turns) · [按现象排查](GUIDE.md#check-detection) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#eyes)

<a id="q-sight"></a>

### 63   明明看得见却丢失目标

```text
$realism-lab 在同一掩体旁比较胸口射线、网格检测和可见表面采样。
记录轮廓露出一半却完全漏检的情况。
转动视角，再统计警戒状态变化的次数。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [按现象排查](GUIDE.md#check-detection) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#sight)

<a id="q-suspicion"></a>

### 64   躲进掩体后还是被发现

```text
$realism-lab 记下最近一次直接观测和首次警报的时间。
移动采样时点，比较警报时复核与门移动时刷新。
报告漏检和射线检测的峰值开销。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [按现象排查](GUIDE.md#check-actors) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#suspicion)

<a id="q-reset"></a>

### 65   重启后 NPC 自己动了

```text
$realism-lab 让寻路结果在重置后才返回。
记录请求、返回、启用和重置后的移动。
丢弃过期结果并验证新目标仍能正常生效。
```

[阅读指南](../../studies/watch/moving.md) · [按现象排查](GUIDE.md#check-replay) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#reset)

<a id="q-chase"></a>

### 66   同伴总是回头

```text
$realism-lab 延迟寻路结果，回放对移动目标的追踪。
比较取消、距离阈值、重新寻路和用扫掠检测接入路径。
测量折返次数、追上目标的时间和穿过掩体的次数。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [按现象排查](GUIDE.md#check-path) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#chase)

↑ [目录](#contents)

<a id="topic-choices"></a>

## 67 – 72   选择与结果

<a id="q-wager"></a>

### 67   做选择时只能靠猜

```text
$realism-lab 找一个容易让人靠猜的选择。
对比确认时允许的操作和玩家能知道的信息。
试着增加一条线索，再去掉提示分别回放两种结果。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [按现象排查](GUIDE.md#check-economy) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#wager)

<a id="q-shortage"></a>

### 68   制作物品后无法继续任务

```text
$realism-lab 复现一次让后续任务受阻的制作或购买。
找到争用剩余物品的最小任务组。
付款前提示将缺少什么，然后尝试替代方案和退款。
```

[阅读指南](../../skills/realism-lab/references/inventory.md) · [按现象排查](GUIDE.md#check-inventory) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#shortage)

<a id="q-practice"></a>

### 69   两份订单看起来一模一样

```text
$realism-lab 选出游戏里相似的两份订单或目标。
不依赖颜色，让关键差异一眼可见。
测试长文本、窄屏幕和快速切换。
```

[阅读指南](../../skills/realism-lab/references/clarity.md) · [按现象排查](GUIDE.md#check-genres) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#practice)

<a id="q-tactic"></a>

### 70   禁用的选项看起来能点

```text
$realism-lab 找一个看起来仍可操作的禁用选项。
保持启用条件不变，让触控、键盘和手柄用户都能理解原因。
确认恢复可用时提示和焦点也跟着更新。
```

[阅读指南](../../skills/realism-lab/references/menus.md) · [按现象排查](GUIDE.md#check-menus) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#tactic)

<a id="q-promise"></a>

### 71   之前的选择没有留下痕迹

```text
$realism-lab 用后续场景中现有的两个分支，不改剧情，
通过一句台词、一件道具或一条日志体现先前的选择。
测试撤销、重玩和没有选择记录的旧存档。
```

[阅读指南](../../skills/realism-lab/references/stories.md) · [按现象排查](GUIDE.md#check-stories) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#promise)

<a id="q-invite"></a>

### 72   打开链接覆盖了存档

```text
$realism-lab 在关卡未完成时打开邀请或回放链接。
比较取消和接受后刷新、重复打开链接和遇到错误 ID 的情况。
确认开始新内容之前，保留旧检查点。
```

[阅读指南](../../skills/realism-lab/references/history.md) · [按现象排查](GUIDE.md#check-history) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#invite)

↑ [目录](#contents)

<a id="topic-access"></a>

## 73 – 78   无障碍

<a id="q-switch"></a>

### 73   用一个开关玩到底

```text
$realism-lab 让主要流程只用一个按钮就能
完成，覆盖失败、撤销、设置变更和最后一个界面。
测试长按和焦点中断。
说明模拟输入覆盖了什么，哪些地方还需要真人验证。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [按现象排查](GUIDE.md#check-access) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#switch)

<a id="q-large"></a>

### 74   文字被截断

```text
$realism-lab 在支持的最小屏幕上测试大字号和较长的译文。
重排一个拥挤界面，让当前值、修改后果和返回方式出现在一起。
确认键盘和触控都能操作。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [按现象排查](GUIDE.md#check-locale) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#large)

<a id="q-paperink"></a>

### 75   背景移动时看不清文字

```text
$realism-lab 找出移动背景掩盖指令的时刻。
尽量测量字形笔画正下方的背景。
固定镜头时刻，比较两种局部修正，再复测未改动的场景和禁用状态的控件。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [按现象排查](GUIDE.md#check-hud) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#paperink)

<a id="q-reader"></a>

### 76   菜单翻页太快

```text
$realism-lab 跟踪游戏中最长的一条消息，检查滚动、跳过和恢复。
让我用已有的输入方式控制阅读速度。
检查打开设置、返回及读完最后一行时的焦点。
```

[阅读指南](../../studies/tea/switch.md) · [按现象排查](GUIDE.md#check-access) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#reader)

<a id="q-quiet"></a>

### 77   画面晃动太多

```text
$realism-lab 给一段已有演出加入减少动态效果的方案。
镜头停止或跳过过渡时保留所有决策和线索。
关闭声音，测试动作中途切换、暂停和重试。
```

[阅读指南](../../skills/realism-lab/references/access.md) · [按现象排查](GUIDE.md#guide-interface) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#quiet)

<a id="q-words"></a>

### 78   关掉声音就错过警告

```text
$realism-lab 在静音状态下复现有时间限制的警告。
保留警告类型、紧迫程度和必要的方向信息。
比较剩余反应时间、字幕冲突和躲到掩体后面的表现。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/echo.html) · [按现象排查](GUIDE.md#check-feedback) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#words)

↑ [目录](#contents)

<a id="topic-motion"></a>

## 79 – 84   3D 动画

<a id="q-seating"></a>

### 79   道具浮在盘子上方

```text
$realism-lab 在曲面上摆放一个道具。
比较按轴心定位和按三角形接触贴合的结果，从低角度展示接触。
检查导出后的网格、简化的 LOD 和当前姿势是否容易倾倒。
```

[阅读指南](../../studies/tea/placement.md) · [按现象排查](GUIDE.md#check-space) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#seating)

<a id="q-jet"></a>

### 80   倒水时没有重量感

```text
$realism-lab 跟踪一个运动特效从释放到撞击的过程。
让可见轨迹、声音和实际收到的量在时间上对齐。
测试暂停、慢放、偏离目标和跳过，避免重复扣费。
```

[阅读指南](../../studies/tea/pouring.md) · [按现象排查](GUIDE.md#check-pouring) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#jet)

<a id="q-fold"></a>

### 81   模型动起来时表面发黑

```text
$realism-lab 检查导出的变形物体。
在相同的时间点比较源环境和目标引擎中的位置与法线。
必要时换个基础姿势，检查最近视角、关键帧之间的两个时刻和运行开销。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/reed/model.zh-Hans.html#poses) · [按现象排查](GUIDE.md#check-morphs) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#fold)

<a id="q-joints"></a>

### 82   连接的部件逐渐分离

```text
$realism-lab 在保持接触的前提下精简刚体动画。
在实际导入工具中比较保留所有关键帧、自动精简、保护少数事件三种结果。
报告最大间隙和对应帧。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [按现象排查](GUIDE.md#check-keys) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#joints)

<a id="q-flare"></a>

### 83   高光盖住了动作

```text
$realism-lab 把最抢眼的材质拆成颜色、粗糙度、法线细节和反射分别检查。
固定曝光，在游玩距离、动态画面和第二种灯光下展示差异。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [按现象排查](GUIDE.md#guide-space) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#flare)

<a id="q-warmup"></a>

### 84   动画只在第一次播放时卡顿

```text
$realism-lab 记录出现卡顿的动作第一次和第二次播放。
沿最长的帧间隔追踪附近的游戏逻辑、界面和渲染工作。
单独验证两个可能的原因，一起报告帧时间、启动时间和内存开销。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [按现象排查](GUIDE.md#check-evidence) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#warmup)

↑ [目录](#contents)

<a id="topic-combat"></a>

## 85 – 90   战斗判定

<a id="q-swing"></a>

### 85   挥得太快就打不中

```text
$realism-lab 在两种采样频率和起始相位下回放一次攻击。
叠加判定形状和实际武器，统计漏判与转弯内侧的误判。
提出保留安全闪避的最低开销修复方案。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/arc/) · [按现象排查](GUIDE.md#check-impact) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#swing)

<a id="q-dodge"></a>

### 86   已经闪开却受到伤害

```text
$realism-lab 记录一次刚好避开武器的闪避。
比较粗检测候选和确认接触的对象，包含垂直高度差。
测试刚好命中、刚好打空和无敌结束后的第一个逻辑帧。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [按现象排查](GUIDE.md#check-impact) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#dodge)

<a id="q-double"></a>

### 87   一次攻击造成两次伤害

```text
$realism-lab 在一次伤害判定期间记录攻击、目标、部位和时间。
反转候选顺序，增加第二个碰撞体，再在取消后回放。
保留有意设计的多段攻击。
```

[阅读指南](../../skills/realism-lab/references/strike.md) · [按现象排查](GUIDE.md#check-strike) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#double)

<a id="q-graze"></a>

### 88   导入后擦边判定变了

```text
$realism-lab 在目标引擎复现一次擦边命中。
对比原始姿势和传入碰撞检测的数值，区分输入取
整和查询本身的误差，保留仍无法判定的时间区间。
```

[阅读指南](../../studies/impact/space.md) · [按现象排查](GUIDE.md#check-transfer) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#graze)

<a id="q-many"></a>

### 89   多人战斗卡顿

```text
$realism-lab 在开阔和狭窄场地中分别测量对少量和大量目标的一次挥击。
比较直接检测与覆盖双方运动的候选过滤。
记录漏判、剩余候选数、准备时间和总耗时。
```

[阅读指南](../../studies/impact/crowd.md) · [按现象排查](GUIDE.md#check-evidence) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#many)

<a id="q-parry"></a>

### 90   格挡晚了也能挡住

```text
$realism-lab 在接触前一刻、接触时和接触后开始防御，回放同一攻击。
记录命中、招架或判定不明。
确认迟来的防御不会抹掉已生效的伤害，再测试边界时刻取消。
```

[打开演示](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [按现象排查](GUIDE.md#check-strike) · [在网页中浏览](https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html#parry)

↑ [目录](#contents)
