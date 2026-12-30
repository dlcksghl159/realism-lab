<p align="center">
  <strong lang="en">English</strong> &ensp;
  <a lang="ko" href="i18n/ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <a lang="ja" href="i18n/ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <a lang="zh-Hans" href="i18n/zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <a lang="zh-Hant" href="i18n/zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <a lang="es" href="i18n/es/README.md">Español</a> &ensp;
  <a lang="pt-BR" href="i18n/pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <a lang="de" href="i18n/de/README.md">Deutsch</a> &ensp;
  <a lang="fr" href="i18n/fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="docs/reed/stills/cover.webp">
    <img width="100%" src="docs/reed/stills/realism-lab.jpg" alt="Realism Lab. An open agent skill for game graphics, controls and UX. Watch a kingfisher dive in Reedlight, a 24-second film.">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>Install</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/"><b>Play&nbsp;Reedlight</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.html"><b>Explore&nbsp;3D</b></a> &ensp;
  <a href="#nine-games-to-take-apart">All&nbsp;nine&nbsp;games</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/">Pick&nbsp;a&nbsp;prompt</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/">Search&nbsp;1,000&nbsp;notes</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/) helps a coding agent refine **game graphics, controls and UX** in your own 2D or 3D project. Keep your rules and art direction. Pick one moment, like losing sight of a landing or missing a button press. Compare a small change in motion and [check where it breaks](skills/realism-lab/references/polish.md).

**Try the shutter.** [Take a photograph](https://dlcksghl159.github.io/realism-lab/reed/) just before the bird blinks. Should the game save the frame you aimed at or the next one it draws? In [42 of 54 deliberately tricky pairs](studies/reed/shutter.md), that choice changed the verdict on the shot.

Press `P` to freeze the bird and `L` to change languages without losing the shot. [See how a line of text covered its eye](studies/reed/field/).

## Install

Paste this into Codex. The `install` branch contains just the skill and its documentation.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

Or run the [Skills CLI](https://github.com/vercel-labs/skills#quick-start) in your project with Node 22.20 or later.

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[Download the skill ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [Read the instructions](skills/realism-lab/SKILL.md) · [Field guide](i18n/en/GUIDE.md) · [Browse 62 guides](skills/realism-lab/references/)

<details>
<summary>Manual install, other agents and engine support</summary>

- For Codex, extract the `realism-lab` folder into `.agents/skills/` in your project or `~/.agents/skills/` for your account. Verify that `realism-lab/SKILL.md` exists. Restart Codex if it does not appear. [Skill locations](https://learn.chatgpt.com/docs/build-skills)
- For Claude Code or Cursor, change `--agent codex` to `--agent claude-code` or `--agent cursor`. Other [Agent Skills](https://agentskills.io/specification) clients can use the same folder. [Supported CLI targets](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- Choose one install method. The guides, source notes, [Stick Check](https://dlcksghl159.github.io/realism-lab/look/), [HUD Check](skills/realism-lab/scripts/hud.html) and [Frame Check](https://dlcksghl159.github.io/realism-lab/frame/) work offline. The games, films, model files and development dependencies stay outside the skill. The [tool catalog](skills/realism-lab/references/tools.md) lists requirements for optional scripts.
- The examples use browser APIs, Three.js, Blender and Godot. In Unity, Unreal or another engine, use the existing project’s input, physics and rendering APIs. A cross-language fixture checks the supplied functions. It cannot validate an editor, hardware driver or device we have not run.

</details>

## Try it in your project

[Look down at 45° and 62°](https://dlcksghl159.github.io/realism-lab/guide/#en/clarity). Can you see the beetle behind the owl? Edit the prompt for your own camera and copy it into your agent. Open `scripts/guide.html` in the installed skill to do the same offline.

[![At 45° the owl hides part of the beetle. Looking down at 62° separates their silhouettes.](web/guide/previews/en.webp)](https://dlcksghl159.github.io/realism-lab/guide/#en/clarity)

```text
$realism-lab The next roof disappears on a fast turn. Keep the jump and the art style.
Try one camera change. Replay the same approach with the HUD on at two frame rates.
Show me the landing before and after, then test a sudden reversal.
```

Take over [the courier’s run](https://dlcksghl159.github.io/realism-lab/pixel/?watch), compare [four camera rules](https://dlcksghl159.github.io/realism-lab/pixel/#study) or pick one of [90 starting prompts](i18n/en/PROMPTS.md). For an existing game, describe the failure in your own words and include the shortest way to reproduce it.

## Where is the waterline?

[![A red buoy and its striped pennant rise on a wave beneath a lighthouse.](docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#en)

[**Orbit in 3D**](https://dlcksghl159.github.io/realism-lab/wake/#en&take=a&s=90&cross=60&t=3.335125&ink=1) · [Watch 32 seconds](https://dlcksghl159.github.io/realism-lab/wake/watch.html#en) · [See the measurements](studies/wake/)

At the marked instant the buoy drops 17.5 cm when we account for the sideways motion of the wave. The sea stays still. Switch to the 2D section and try both methods.

## One bird, three passes

| [![Clay study of the bird and individual feather shapes](docs/media/reed/clay.webp)](docs/media/reed/clay.webp) | [![Colored feathers and sharp reeds](docs/media/reed/color.webp)](docs/media/reed/color.webp) | [![Crisp eye with a softly defocused background](docs/media/reed/lens.webp)](docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| **Clay** · [Silhouette](studies/reed/shape.md) | **Color** · [Moving light](studies/reed/light.md) | **Lens** · [Depth and focus](studies/reed/pupil.md) |

The head, light and camera stay put across these views. First give the bird a neutral material. Restore the feather and eye shaders. Finally integrate light across the lens, focused on the nearer eye. [Rebuild the three images](web/reed/hero.mjs) or [move the light yourself](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage).

[**Turn the bird in 3D**](https://dlcksghl159.github.io/realism-lab/reed/model.html) · Compare how the light falls on the tips of the lower wing. [Download the GLB · 16.3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [Watch the 9 s take](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Download the Blender scene · 23.9 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Open the Blender study](studies/reed/transfer/take.md)

[**Compare two imports in Godot**](https://dlcksghl159.github.io/realism-lab/reed/transfer.html) · At frame 81 the same wing is above the head in one view and flat against the back in the other. [Read the measurements](studies/reed/transfer/godot.md) · [Download the Godot project · 12.3 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [Project tour · 14 s](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[**Watch 24 seconds**](https://dlcksghl159.github.io/realism-lab/reed/film.html) · [Compare three cuts](https://dlcksghl159.github.io/realism-lab/reed/film.html#cuts) · [Inspect the splash](https://dlcksghl159.github.io/realism-lab/reed/film.html#spray) · [Study the game](studies/reed/) · [Test the captions in nine languages](studies/reed/film/editions.md)

## See what changed

| [![Steam locomotive crossing a bridge](docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current) | [![The first customer, the order book and a tray of three garnishes](docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **3D lighting** · [Move the divider](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) across the water. Look below the bridge. Gold marks changed pixels. [Reproduce the test](studies/line/reflection.md). | **Interface** · [Flip between two screens](https://dlcksghl159.github.io/realism-lab/teahouse/#ink). Of 1,680 matched labels, 44 missed our contrast target before the edit and none after. [Inspect the samples](studies/tea/lettering.md). |
| [![Two guards cross blades in a garden](docs/media/court/film.webp)](https://dlcksghl159.github.io/realism-lab/duel/) | [![A courier jumps toward a letter above a rooftop](docs/pixel/postcard.png)](https://dlcksghl159.github.io/realism-lab/frame/) |
| **Combat** · [Would you award the hit?](https://dlcksghl159.github.io/realism-lab/duel/?angle=75) One rule gave a point with 114 mm between sword and mask. [Check the side view](https://dlcksghl159.github.io/realism-lab/duel/?angle=-15). | **Pixel art** · [Remove a one-pixel outline](https://dlcksghl159.github.io/realism-lab/frame/), then halve the image. Both sample points can land in the same pixel. [Check your own screenshot](studies/frame). |

### Where did the diagonal go?

[Open Stick Check](https://dlcksghl159.github.io/realism-lab/look/) and choose **Compare fine aim**. One short circle lost 12 of 360 directions under a separate dead zone on each axis. A single circular mapping kept all 360. Running it twice silenced the entire circle. [Repeat the test in your engine](studies/look/) with the [JavaScript, GDScript and C# examples](skills/realism-lab/references/look.md).

### Can you see the landing?

[**Move the time bar**](https://dlcksghl159.github.io/realism-lab/hud/) until you can see where the feet meet the branch. Switch to the wingtip. Does the same position work? [Try two placements on your own screenshots](studies/hud/) and export the result. [Watch the comparison · 20 s](https://dlcksghl159.github.io/realism-lab/hud/hud.mp4)

[Double the text size](https://dlcksghl159.github.io/realism-lab/cover/#en/200/eye). Can you still see the bird’s eye when the three buttons move?

Which pen reaches the gold mark first? [Reverse the angle](https://dlcksghl159.github.io/realism-lab/pen/#en/60/250/1/1/0/1/0) · Can you tell two dock calls apart? [Change the caller](https://dlcksghl159.github.io/realism-lab/quay/compare.html#en/24)

[Stick Check](skills/realism-lab/scripts/stick.html), [HUD Check](skills/realism-lab/scripts/hud.html) and [Frame Check](skills/realism-lab/scripts/frame.html) come with the skill. Open any of the three HTML files locally. Your input traces and screenshots stay in the tab.

### The pour that turned inside out

[![A celadon pot pouring tea into a cup with mint, after an animation round trip through glTF](docs/teahouse/outward.png)](https://dlcksghl159.github.io/realism-lab/teahouse/#stream)

The file passed validation. Its animation tracked the game. The lower stream still turned black in Blender. [Drag the divider](https://dlcksghl159.github.io/realism-lab/teahouse/#stream) to see why we changed the base mesh. Across 31 frames, inward-facing normals went from 13,609 to zero out of 17,856 checks. The largest change in a sampled vertex position was 0.000047 mm.

[Watch 14 seconds](https://dlcksghl159.github.io/realism-lab/teahouse/#film) · [Move the camera](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [Download the GLB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/yuja-house.glb) · [Rebuild and test in Blender and Godot](studies/tea/kit.md)

<details>
<summary>Two more experiments in The Orchard Line</summary>

### Can you remove 236 keys without breaking the linkage?

[![The Godot railway workbench with the working engine, loaded wagon and playback controls](docs/bench/workshop.webp)](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston)

[Stop the wheel](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) at 47/60 of a turn. Choose **Optimized**, **All keys** or **Pinned**. The same engine looks intact in a wide shot. On the piston, one edit leaves a 1.25 mm gap.

| Native clip in Godot 4.8 | Keys | Largest joint gap across 737 samples |
| --- | ---: | ---: |
| Default optimization at 60 Hz | 311 | 1.2534 mm |
| All imported keys at 60 Hz | 854 | 0.0059 mm |
| Two protected times and quarter turns on the wheels | 618 | 0.0059 mm |

This edit relies on constant-speed wheels. [Test your own markers](skills/realism-lab/references/transfer.md), [check a three-key corner](studies/line/transfer/paths.md) or [compare the material filters](https://dlcksghl159.github.io/realism-lab/bench/#brass).

[Animated GLB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/no27.glb) · [Godot kit](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/rolling-stock.zip) · [1080p60 clip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/turn.mp4) · [Study and raw results](studies/line/transfer/)

### A bigger button can make the wrong move easier

In [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/?play&practice), send the apples to the train. Tap **B**, then **A**. Try the [map](https://dlcksghl159.github.io/realism-lab/line/?practice&map&job=1) and [3D yard](https://dlcksghl159.github.io/realism-lab/line/?practice&3d&job=1). Which parts of a track should respond?

| Target rule | Intended action | Wrong action | No action |
| --- | ---: | ---: | ---: |
| Cargo and empty slots | 631,714 | 220 | 519,020 |
| Nearby target with a clear lead | 979,025 | 5,577 | 166,352 |
| Whole track | **1,068,907** | 15,933 | 66,114 |

We kept the whole track for this puzzle. Undo is cheap. If one wrong move costs 16 missed taps, the middle rule wins. The [1,150,954 test inputs](studies/line/controls.md) are scripted offsets across 12 jobs. The [playtest plan](studies/line/handoff.md) asks how people actually learn the controls.

[Watch the film](https://dlcksghl159.github.io/realism-lab/orchard/#film) · [1080p60 MP4](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/orchard.mp4) · [How we filmed the game and the close-ups](studies/line/film.md) · [Source](web/line)

</details>

## Nine games to take apart

| Play in your browser | Pick a moment | Bring the technique into your game |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/) | [Freeze a wingbeat](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [What the player could see](skills/realism-lab/references/shutter.md) · [Fit a moving wing](skills/realism-lab/references/carrier.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [Serve four days with one switch](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [Player access](skills/realism-lab/references/access.md) · [Puzzle variety](studies/tea/variety.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [Follow the train through a bend](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [Linked motion and rolling wheels](skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [Take over the courier’s run](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [Pixel cameras and ledges](skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [Stop a duel between keys](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [Animation export](skills/realism-lab/references/skin.md) · [Godot and GLBs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.12.0/court-kit.zip) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [Distract the owl one tick later](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [NPC memory](skills/realism-lab/references/actors.md) · [Animated GLBs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.10.0/moonwinder-kit.zip) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [Leave a boat before it turns](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [Moving platforms](skills/realism-lab/references/platforms.md) · [Godot project](https://github.com/dlcksghl159/realism-lab/releases/download/v0.8.0/farwater-godot.zip) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [Keep an arrow off the parcel](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD placement and text](skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [Count the drops already in the air](https://dlcksghl159.github.io/realism-lab/flow.html) | [Player timing and feedback](studies/play/input.md) |

## Research you can use

[Search 1,000 notes](https://dlcksghl159.github.io/realism-lab/library/) from sources in nine languages. Start with [art direction](https://dlcksghl159.github.io/realism-lab/library/?q=art%20direction), [hitstop](https://dlcksghl159.github.io/realism-lab/library/?q=hitstop), [lighting](https://dlcksghl159.github.io/realism-lab/library/?topic=light) or [interface design](https://dlcksghl159.github.io/realism-lab/library/?topic=interface). Search offline from the installed skill folder with `python scripts/notes.py "foot sliding"`. Pick a reading language with `--edition`, or try [a symptom instead of a term](studies/lookup/).

Each note links a source to an exercise, a guide and an example. The review label tells you whether we used a caption segment, an abstract, a technical guide or another kind of material. See [what we tested directly](studies/) for measurements, limits and counterexamples.

### What did our search miss?

We sorted [3,142 headings from six sources](studies/horizon/) and read a sample on **both sides** of the filter. One of the misses sent us into five Godot versions and [1,080 WebGL views of a single icon](studies/horizon/icons/). The larger texture looked better on a flat HUD. Tilt the sign and the result can reverse.

A separate search through [Korean production notes](studies/horizon/studios/) led to a shader that matched over 98% of a drawing and lost 78.57% of a moving shadow. [See the four angles](studies/horizon/studios/sweep.svg) or [try the research method](skills/realism-lab/references/findings.md#choose-what-to-test).

**How should we choose the next test?** In a replay of two games, the choice that came out ahead depended on how many tests we could add. [Compare test budgets](studies/forecast/budget.md) · [Try your own shortlist](skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

<details>
<summary>Find an experiment by symptom</summary>

| Symptom | Reproduce it | Bring it into your game |
| --- | --- | --- |
| A swing passes through an enemy | [Change the sampling rate](https://dlcksghl159.github.io/realism-lab/arc/) | [Check the arc between poses](skills/realism-lab/references/impact.md) |
| Guard looks early but fails | [Move a hitch](https://dlcksghl159.github.io/realism-lab/timing/) | [Trace the warning, press and decision](skills/realism-lab/references/playtest.md) |
| A guard ignores a visible player | [Move the rails](https://dlcksghl159.github.io/realism-lab/sight.html) | [Compare a silhouette and nine checks](skills/realism-lab/references/detection.md) |
| Sound points through a wall | [Listen to both doors](https://dlcksghl159.github.io/realism-lab/echo.html) | [Route a noise and caption its direction](skills/realism-lab/references/hearing.md) |
| A guard sees through walls | [Change a hidden turn](studies/watch) | [Separate observations from guesses](skills/realism-lab/references/actors.md) |
| A companion keeps walking back | [Replay four chases](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) | [Check the old route origin](skills/realism-lab/references/path.md) |
| A jump disappears near an edge | [Delay a press](studies/route/handling.md) | [Queue one press per attempt](skills/realism-lab/references/controls.md#carry-a-short-press-to-a-fixed-tick) |
| A key does two things | [Change a binding](https://dlcksghl159.github.io/realism-lab/route/) | [Resolve conflicts and restore profiles](skills/realism-lab/references/controls.md#change-bindings-safely) |
| The camera snaps into the player | [Measure the turn](studies/route/camera.md) | [Test the lens and recovery](skills/realism-lab/references/camera.md) |
| A short button fits but a letter wraps | [See two header rules](studies/reed/film/editions.md) | [Test label lines and timed text](skills/realism-lab/references/locale.md#check-space-and-time-separately) |
| The objective disappears in sunlight | [See the text samples](studies/route/wayfinding.md#can-the-words-survive-the-light) | [Reserve space and test contrast](skills/realism-lab/references/hud.md) |
| A tire floats | [Scrub the wheel](https://dlcksghl159.github.io/realism-lab/ground.html) | [Measure contact](studies/ground) |
| A moving edge smears | [Compare the fan](https://dlcksghl159.github.io/realism-lab/lab.html#motion) | [Find a bad history sample](studies/motion) |
| A reflection slides | [Isolate the light passes](https://dlcksghl159.github.io/realism-lab/lens.html) | [Check visibility and cost](studies/play/rendering.md) |
| Geometry pops | [Compare 64 views](https://dlcksghl159.github.io/realism-lab/mesh.html) | [Build a triangle budget](skills/realism-lab/references/geometry.md) |
| Metal looks like plastic | [Change one channel](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) | [Audit the material](skills/realism-lab/references/surface.md) |

</details>

## Run the examples locally

The site is already built. Serve it with Python 3.10+ and [open the lab](http://127.0.0.1:4178/).

```sh
python tools/serve.py
```

For development use Node 22 and the locked dependencies. These checks run without starting a browser.

```sh
npm ci
node tests/pixelgrid.mjs
node tests/frame-samples.mjs
python -S tools/check.py
```

[Build instructions](CONTRIBUTING.md) · [Report a problem](https://github.com/dlcksghl159/realism-lab/issues) · [Show a case where the advice fails](CONTRIBUTING.md#report) · [Releases](https://github.com/dlcksghl159/realism-lab/releases)

Maintained by [@dlcksghl159](https://github.com/dlcksghl159) and [contributors](https://github.com/dlcksghl159/realism-lab/graphs/contributors). Code and agent instructions are [MIT](LICENSE). Original writing, artwork and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credits and third-party licenses](ATTRIBUTION.md).
