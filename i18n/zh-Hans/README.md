<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <a lang="ko" href="../ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <a lang="ja" href="../ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <strong lang="zh-Hans">简&#8288;体&#8288;中&#8288;文</strong> &ensp;
  <a lang="zh-Hant" href="../zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <a lang="es" href="../es/README.md">Español</a> &ensp;
  <a lang="pt-BR" href="../pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <a lang="de" href="../de/README.md">Deutsch</a> &ensp;
  <a lang="fr" href="../fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hans.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · 游戏画面、操控手感与界面体验 · 观看 24 秒短片 Reedlight，翠鸟俯冲入水">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>安&#8288;装</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.zh-Hans.html"><b>试&#8288;玩&nbsp;Reedlight</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.zh-Hans.html"><b>3&#8288;D&nbsp;体&#8288;验</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/zh-Hans.html">90&nbsp;个&#8288;提&#8288;示&#8288;词&#8288;示&#8288;例</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/zh-Hans.html">1,000&nbsp;篇&#8288;研&#8288;究&#8288;笔&#8288;记</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.zh-Hans.html) 是一项开源技能，让编程智能体在你的 2D 或 3D 游戏中打磨**画面、操控手感和界面体验**。玩法和美术风格由你决定。快速转身时看不见落脚点，或按下按钮后迟迟没有反馈？先复现那一刻，再逐项调整，边玩边比较。

**按下快门时，该存哪一帧？** [试着在翠鸟眨眼前拍下它](https://dlcksghl159.github.io/realism-lab/reed/index.zh-Hans.html)。我们比较了两种做法，一种保存刚绘制完成的画面，另一种等下一帧。专挑容易出现差异的场景测试，[54 组中有 42 组的照片判定发生了变化](../../studies/reed/shutter.md)。这个比例不能用来推算实际游玩时的出错率。

按 `P` 暂停，再按 `L` 切换语言，构图和照片都会保留。[看看提示文字挡住鸟眼时，我们是怎么调整界面的。](../../studies/reed/field/)

<a id="install"></a>

## 安装技能

将下面这行粘贴到 Codex。`install` 分支只包含技能和相关文档。

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

也可以在项目目录下使用 Node.js 22.20 或更高版本运行 [Skills CLI](https://github.com/vercel-labs/skills#quick-start)。两种安装方式任选一种即可。

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[下载技能 ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [技能说明](../../skills/realism-lab/SKILL.md) · [按现象排查](GUIDE.md) · [62 篇指南](../../skills/realism-lab/references/)

<details>
<summary>手动安装、其他智能体与引擎支持</summary>

- 将 ZIP 中的 `realism-lab` 文件夹解压到项目的 `.agents/skills/` 或个人目录 `~/.agents/skills/`。确认 `realism-lab/SKILL.md` 存在。如果列表里没有这项技能，请重启 Codex。
- 使用 Claude Code 或 Cursor 时，将 `--agent codex` 改为 `--agent claude-code` 或 `--agent cursor`。[支持列表](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- 示例使用浏览器、Three.js、Blender 和 Godot。在 Unity 或 Unreal 中，请按现有项目的输入、物理和渲染 API 调整。跨语言代码对比无法验证其他编辑器或真实设备上的表现。

</details>

## 在自己的项目里试一试

在 [45° 和 62° 两个俯视角度](https://dlcksghl159.github.io/realism-lab/guide/#zh-Hans/clarity)下，找找猫头鹰后面的甲虫。可以根据自己的游戏修改提示词，再复制给智能体。安装后打开技能目录中的 `scripts/guide.html` 即可离线使用。

[![俯视角为 45° 时，猫头鹰挡住了甲虫的一部分。改为 62° 后，两者的轮廓分开了。](../../web/guide/previews/zh-Hans.webp)](https://dlcksghl159.github.io/realism-lab/guide/#zh-Hans/clarity)

```text
$realism-lab 快速转向时，下一处屋顶会从画面里消失。请保留跳跃规则和现有画风。
只改一项相机设置，开启 HUD，以两种帧率重放同一段路线。
对比调整前后落脚点何时可见，再试一次突然折返。
```

[接手操控快递员](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [对比四种相机规则](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [更多提示词](PROMPTS.md) · [逐项检查一个场景](../../skills/realism-lab/references/polish.md)

## 水面究竟在哪里？

[![灯塔前，一只挂着条纹旗的红色浮标随浪升起。](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#zh-Hans)

[**从各个角度看浮标**](https://dlcksghl159.github.io/realism-lab/wake/#zh-Hans&take=a&s=90&cross=60&t=3.335125&ink=1) · [观看 32 秒短片](https://dlcksghl159.github.io/realism-lab/wake/watch.html#zh-Hans) · [查看测量结果](../../studies/wake/)

把波浪的横向位移也算进去，这一帧里的浮标就会下降 17.5 厘米。让波浪保持静止，切换到 2D 剖面，试试两种算法。

## 同一只翠鸟，三个渲染阶段

| [![单色材质下的鸟喙和羽毛轮廓](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![恢复颜色后，羽毛和芦苇都很清晰](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![焦点落在靠近镜头的眼睛上，背景虚化](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [造型与轮廓](../../studies/reed/shape.md) | [颜色与光照](../../studies/reed/light.md) | [镜头与对焦](../../studies/reed/pupil.md) |

固定翠鸟的姿势、光照和相机。先用单色材质看轮廓，再恢复羽毛和眼睛的着色器，最后合成穿过镜头上不同位置的光线，将焦点放在离镜头较近的眼睛上。[亲手移动光源](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage)

[**在 3D 中旋转翠鸟**](https://dlcksghl159.github.io/realism-lab/reed/model.zh-Hans.html) · 观察下方翅膀末端的光影变化。 [下载 GLB · 16.3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [9 秒视频](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [下载 Blender 场景 · 23.9 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Blender 实验](../../studies/reed/transfer/take.md)

[**逐帧对比 Godot 导入效果**](https://dlcksghl159.github.io/realism-lab/reed/transfer.zh-Hans.html) · 第 81 帧里，同一只鸟的翅膀在 A 中贴着背，在 B 中却举过了头顶。 [查看测量结果](../../studies/reed/transfer/godot.md) · [下载 Godot 项目 · 12.3 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [操作演示 · 14 秒，英语](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[观看 24 秒短片](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hans.html) · [对比三种剪辑](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hans.html#cuts) · [放大水花](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hans.html#spray) · [制作与验证](../../studies/reed/)

## 动手比较

| [![蒸汽机车驶过桥梁](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![第一位客人、点单簿和三种配料](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **水面反射** · [拖动分界线](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1)，观察桥下的水面。金色标出了发生变化的像素。[复现实验](../../studies/line/reflection.md) | **文字可读性** · [切换两个画面](https://dlcksghl159.github.io/realism-lab/teahouse/#ink)。在相同条件下对比 1,680 个标签样本，未达到对比度目标的样本从 44 个降至 0 个。[查看测量方法](../../studies/tea/lettering.md) |

**斜向输入去哪了？** 在 [Stick Check](https://dlcksghl159.github.io/realism-lab/look/) 中选择 **Compare fine aim**。模拟摇杆画小圆时，分别设置两轴的死区会使 360 个方向中的 12 个没有响应。应用一次圆形死区时所有方向都有响应，重复应用两次则全部失效。[复现同一组输入](../../studies/look/)

[**试着拖动时间条。**](https://dlcksghl159.github.io/realism-lab/hud/#zh-Hans) 看清鸟爪落在树枝上的瞬间后，换个画面，看看同一位置会不会挡住翼尖。也可以[用自己的游戏截图比较两种布局](../../studies/hud/)，然后导出对比图。 [观看 20 秒对比视频](https://dlcksghl159.github.io/realism-lab/hud/hud.zh-Hans.mp4)

[把字号调到 200%。](https://dlcksghl159.github.io/realism-lab/cover/#zh-Hans/200/eye)三个按钮放在哪里才不会挡住鸟的眼睛？

哪支笔先碰到金色标记？ [反转倾角](https://dlcksghl159.github.io/realism-lab/pen/#zh-Hans/60/250/1/1/0/1/0) · 能分辨出指向不同码头的两条指令吗？ [切换发信人](https://dlcksghl159.github.io/realism-lab/quay/compare.html#zh-Hans/24)

直接打开技能自带的 [Stick Check](../../skills/realism-lab/scripts/stick.html)、[HUD Check](../../skills/realism-lab/scripts/hud.html) 和 [Frame Check](../../skills/realism-lab/scripts/frame.html) 的 HTML 文件即可离线使用。输入记录和截图只在当前标签页内处理。游戏、影片和模型单独提供。

## 九款可直接试玩的网页游戏

| 游戏 | 动手试试 | 应用到自己的游戏 |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.zh-Hans.html) | [定格振翅的瞬间](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [快门与画面同步](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [用单个开关上茶](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [无障碍操控](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [跟随列车转弯](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [连杆与车轮](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [接手快递员的操作](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [像素画与相机](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [在两个关键帧之间暂停决斗](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [蒙皮与导出](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [让铃声晚一个逻辑帧响起](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [声音方向与字幕](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [在船转弯前跳下](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [移动平台](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [让箭头避开包裹](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD 与文字](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [数数空中还有几滴水](https://dlcksghl159.github.io/realism-lab/flow.html) | [操作反馈](../../skills/realism-lab/references/feedback.md) |

## 研究笔记与本地运行

[1,000 篇研究笔记](https://dlcksghl159.github.io/realism-lab/library/zh-Hans.html) 指向九种语言的原始资料，列出查阅范围、练习和相关指南。可以用简体中文搜索、对照英文原文，再复制提示词，让智能体在游戏中测试。只看过部分字幕的内容与[亲自验证的实验](../../studies/)分开标注。技能正文、详细研究和其余八款游戏的界面为英文。可以用中文向智能体提出需求。

**接下来测什么？** 我们研究了两款游戏。选取的测试数量变了，表现较好的筛选方法也随之改变。 [按测试数量查看结果](../../studies/forecast/budget.md) · [比较自己的候选项](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

在技能目录中运行 `python scripts/notes.py --edition zh-Hans "滑步"` 可离线检索。如需运行全部示例，请下载完整仓库，在根目录下用 Python 3.10 或更高版本运行下方命令。

```sh
python tools/serve.py
```

[打开本地站点](http://127.0.0.1:4178/) · [可选工具及依赖](../../skills/realism-lab/references/tools.md)

[参与贡献](../../CONTRIBUTING.md) · [报告问题](https://github.com/dlcksghl159/realism-lab/issues) · [发布版本](https://github.com/dlcksghl159/realism-lab/releases) · [完整英文版](../../README.md)

代码和智能体指令采用 [MIT](../../LICENSE) 许可。原创文章、图像和对比资料采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。[署名与第三方许可](../../ATTRIBUTION.md)
