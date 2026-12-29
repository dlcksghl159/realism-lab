<a href="https://dlcksghl159.github.io/realism-lab/line/">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="docs/media/line/arrival.webp">
    <img width="100%" src="docs/media/line/realism-lab.jpg" alt="Realism Lab. An open source agent skill for building and testing 2D and 3D games. Play The Orchard Line.">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>Install</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/"><b>Play seven games</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/orchard/#film">Watch 53 seconds</a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/frame/">Check a screenshot</a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/">Search 700 notes</a>
</p>

**Realism Lab** is a game development skill for coding agents. Ask for a playable scene or show it a moment that feels wrong. It works in your engine, follows an input through the game and replays the same move after a change.

Take a jump. Did the player press too late? Did the engine miss a short tap? Did the camera move the ledge? Each calls for a different fix. [Trace the press](skills/realism-lab/references/controls.md), [play the route](https://dlcksghl159.github.io/realism-lab/pixel/?watch) or [test four camera rules](https://dlcksghl159.github.io/realism-lab/pixel/#study).

**New · [The missing turn](https://dlcksghl159.github.io/realism-lab/bench/)** &nbsp; Inspect a moving linkage, [watch the Godot capture](https://dlcksghl159.github.io/realism-lab/bench/#film) or [download the working models](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/rolling-stock.zip).

## Install

Paste this into Codex. You can also [download the skill ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) and read the guides offline.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab using --method git
```

Or install into a project with the [Skills CLI](https://github.com/vercel-labs/skills#quick-start) and Node 22.20 or later. Run this at the project root.

```sh
npx skills add dlcksghl159/realism-lab/skills/realism-lab --agent codex
```

**Try it in your game.** Start with a movement, a decision and a way to try again.

```text
$realism-lab Build a short rooftop delivery route in this project.
Make the landing readable before I jump. Let me retry from the last
mailbox. Replay a late jump at two frame rates and show me what changed.
```

[Choose a prompt](https://dlcksghl159.github.io/realism-lab/#guide) · [Read the skill](skills/realism-lab/SKILL.md) · [Start by genre](skills/realism-lab/references/genres.md) · [Set an art direction](skills/realism-lab/references/direction.md) · [Browse the tools](skills/realism-lab/references/tools.md)

<details>
<summary>Other agents, manual installation and requirements</summary>

- Choose one install method. The two install commands follow the skill folder on `main`. The [ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) and [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) follow the latest release.
- For Codex, extract the folder into `.agents/skills/` in your project or `~/.agents/skills/` for your account. Look for `realism-lab/SKILL.md`. Restart Codex if needed. [Skill locations](https://learn.chatgpt.com/docs/build-skills)
- Other [Agent Skills](https://agentskills.io/specification) clients can use the same folder. Place it at the client's skill path or change the CLI agent flag. See the [supported agents](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).
- The guides, examples in the text and source index work offline. The skill includes [Frame Check](https://dlcksghl159.github.io/realism-lab/frame/), a single HTML file you can open offline. The games, films and engine projects live separately. Individual scripts list their own requirements.
- The examples use browser APIs, Three.js and Godot. In Unity, Unreal or another engine, use the project's own input, physics and rendering APIs. Engine-specific tests and their limits are listed with each [study](studies).

</details>

## Try a change before you ship it

| [![A train crossing a bridge over water](docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current) | [![A courier jumps toward a letter just above a rooftop](docs/pixel/postcard.png)](https://dlcksghl159.github.io/realism-lab/frame/) |
| --- | --- |
| **3D lighting** · [Move the divider](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) across a reflection. Look below the bridge. The gold overlay marks changed pixels. [Read the rendering test](studies/line/reflection.md). | **2D readability** · [Turn off a one-pixel outline](https://dlcksghl159.github.io/realism-lab/frame/), then halve the image. Both sample points can land in the same pixel. [See all four alignments](studies/frame). |
| [![Two lacquered guards meet in the garden](docs/media/court/film.webp)](https://dlcksghl159.github.io/realism-lab/duel/) | [![Map of islands with overlapping targets](docs/pick/cover.webp)](https://dlcksghl159.github.io/realism-lab/pick/) |
| **Combat** · [Would you award the hit?](https://dlcksghl159.github.io/realism-lab/duel/?angle=75) The first rule awarded a point with 114 mm between sword and mask. [Look from the side](https://dlcksghl159.github.io/realism-lab/duel/?angle=-15) or [inspect the moving armor](studies/court/armour.md). | **Controls** · [Tap near a moving target](https://dlcksghl159.github.io/realism-lab/pick/#shutter). Enlarge the hit area. Which missed taps become hits, and which select the wrong object? [Change the price of a mistake](https://dlcksghl159.github.io/realism-lab/orchard/#study). |

### Can you remove 236 keys without breaking the linkage?

[![The Godot railway workbench with the working engine, loaded wagon and playback controls](docs/bench/workshop.webp)](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston)

[Stop the wheel](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) at 47/60 of a turn. Choose **Optimized**, **All keys** or **Pinned**. The same engine looks intact in a wide shot. On the piston, one edit leaves a 1.25 mm gap.

| Native clip in Godot 4.8 | Keys | Largest joint gap across 737 samples |
| --- | ---: | ---: |
| Default optimization at 60 Hz | 311 | 1.2534 mm |
| All imported keys at 60 Hz | 854 | 0.0059 mm |
| Two protected times and quarter turns on the wheels | 618 | 0.0059 mm |

This edit relies on constant-speed wheels. [Test your own markers](skills/realism-lab/references/transfer.md), [check a three-key corner](studies/line/transfer/paths.md) or [compare the material filters](https://dlcksghl159.github.io/realism-lab/bench/#brass).

[Animated GLB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/no27.glb) · [Godot kit](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/rolling-stock.zip) · [1080p60 clip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/turn.mp4) · [Study and raw results](studies/line/transfer/)

### A bigger button can make the wrong move easier

In [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/?play&practice), send the apples to the train. Tap **B**, then **A**. Try the [map](https://dlcksghl159.github.io/realism-lab/line/?practice&map&job=1) and [3D yard](https://dlcksghl159.github.io/realism-lab/line/?practice&3d&job=1). Which parts of a track should respond?

| Target rule | Intended action | Wrong action | No action |
| --- | ---: | ---: | ---: |
| Cargo and empty slots | 631,714 | 220 | 519,020 |
| Nearby target with a clear lead | 979,025 | 5,577 | 166,352 |
| Whole track | **1,068,907** | 15,933 | 66,114 |

We kept the whole track for this puzzle. Undo is cheap. If one wrong move costs 16 missed taps, the middle rule wins. The [1,150,954 test inputs](studies/line/controls.md) are scripted offsets across 12 jobs. The [playtest plan](studies/line/handoff.md) asks how people actually learn the controls.

[Watch the film](https://dlcksghl159.github.io/realism-lab/orchard/#film) · [1080p60 MP4](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/orchard.mp4) · [How we filmed the game and the close-ups](studies/line/film.md) · [Source](web/line)

## Seven games to take apart

| Play in your browser | Pick a moment | Bring the technique into your game |
| --- | --- | --- |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [Follow the train through a bend](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [Linked motion and rolling wheels](skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [Take over the courier’s run](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [Pixel cameras and ledges](skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [Stop a duel between keys](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [Animation export](skills/realism-lab/references/skin.md) · [Godot and GLBs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.12.0/court-kit.zip) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [Distract the owl one tick later](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [NPC memory](skills/realism-lab/references/actors.md) · [Animated GLBs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.10.0/moonwinder-kit.zip) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [Leave a boat before it turns](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [Moving platforms](skills/realism-lab/references/platforms.md) · [Godot project](https://github.com/dlcksghl159/realism-lab/releases/download/v0.8.0/farwater-godot.zip) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [Keep an arrow off the parcel](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD placement and text](skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [Count the drops already in the air](https://dlcksghl159.github.io/realism-lab/flow.html) | [Player timing and feedback](studies/play/input.md) |

## Research you can use

Search [700 notes](https://dlcksghl159.github.io/realism-lab/library/) from sources in nine languages. Start with [art direction](https://dlcksghl159.github.io/realism-lab/library/?q=art%20direction), [hitstop](https://dlcksghl159.github.io/realism-lab/library/?q=hitstop), [lighting](https://dlcksghl159.github.io/realism-lab/library/?topic=light) or [interface design](https://dlcksghl159.github.io/realism-lab/library/?topic=interface). From an installed skill folder, use `python scripts/notes.py "foot sliding"`.

Each note links a source to an exercise, a guide and an example. The review label tells you whether we used a caption segment, an abstract, a technical guide or another kind of material. For measurements we made ourselves, open the [study index](studies). Each result belongs to its test conditions.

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
