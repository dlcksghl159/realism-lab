[![Realism Lab · An open agent skill for building 3D games. Play Morning Shift in your browser.](docs/media/play/realism-lab.jpg)](https://dlcksghl159.github.io/realism-lab/play/)

<p align="center">
  <a href="https://dlcksghl159.github.io/realism-lab/play/"><b>Play the game</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/light.html">Watch the film</a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/#guide">Field guide</a> &nbsp; · &nbsp;
  <a href="#install">Install</a> &nbsp; · &nbsp;
  <a href="https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip">Skill ZIP</a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/lab.html">Interactive experiments</a> &nbsp; · &nbsp;
  <a href="https://github.com/dlcksghl159/realism-lab/releases">Releases</a>
</p>

**Realism Lab** helps a coding agent build and playtest a 3D game in your project. Start with one playable loop or bring a specific problem, like a late jump, an unreadable HUD or a reflection that slides across a wall.

## Install

Paste this request into Codex.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab using --method git
```

Open your game project. In the next turn, try a request like this.

```text
$realism-lab Build a short playable delivery route in my game.
Let me pick up a package, cross a narrow doorway and hand it over.
Test the camera at the door, make the goal readable in sunlight
and show me the hardest part before and after your changes.
```

<details>
<summary>Without Git, project installs and other agents</summary>

Download the [skill ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) and [checksum](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256). Extract the single folder under `~/.agents/skills/` for your account or `.agents/skills/` inside one project. Choose one location. Look for `realism-lab/SKILL.md`. If the skill has yet to appear, restart Codex. [Codex skill locations](https://learn.chatgpt.com/docs/build-skills)

The installer prompt uses a sparse Git checkout of [the skill on main](skills/realism-lab). The ZIP follows the latest release, which can trail main. Other compatible agents can use the same folder at their own skill path.

The [instructions](skills/realism-lab/SKILL.md) and [guides](skills/realism-lab/references) work offline. Optional tools list their own dependencies. The website, games and source assets stay out of the skill package.

</details>

## Stop at 12 mL

[![A silent browser replay. The gauge rises, coffee falls and the surface ripples. Click for the full 14-second run with controls.](docs/media/play/preview.webp)](https://dlcksghl159.github.io/realism-lab/media/play/first-pour.mp4)

In [**Morning Shift**](https://dlcksghl159.github.io/realism-lab/play/), add 12 mL to a waiting cup. Stop a little early. Coffee already in the air still counts.

Press **Space** to start and stop, **1–5** to change cameras, or **B** to compare lighting. On a phone, tap the controls and drag the scene. The [14-second replay](https://dlcksghl159.github.io/realism-lab/media/play/first-pour.mp4) uses the WebGL game at fixed time steps.

**Why do identical inputs get different scores?** We replayed 138,240 deliberately close calls under five delay patterns. Reading the clock inside each handler flipped 38,592 decisions. Full-precision event times preserved every one. Rounding to 1 ms brought back 4,435 flips. [Inspect the assumptions and replay the test.](studies/play/input.md)

## From a still to a moving shot

[![Watch the 21-second Cycles film and explore its lighting.](docs/media/light/light.jpg)](https://dlcksghl159.github.io/realism-lab/light.html)

In the [21-second film](https://dlcksghl159.github.io/realism-lab/media/light/morning-shift.mp4), look at the needle under glass, the shadows of the raised lettering and the swirl inside the cup. We rendered it offline in Blender. The game above uses a separate real-time renderer.

**Where does the shortcut break?** Blending four recorded lighting states beat the nearest state in all 30 view-level summaries, yet 134 of 540 individual bounce-light targets got worse. [Move the light](https://dlcksghl159.github.io/realism-lab/light.html#window), [run the dye experiment](https://dlcksghl159.github.io/realism-lab/flow.html#transport) or [reproduce the tests](studies/light).

## Where would you spend 365,000 triangles?

[![Inspect the espresso machine at the same camera position in wireframe and in the game.](docs/media/play/triangles.webp)](https://dlcksghl159.github.io/realism-lab/mesh.html)

[Rotate the mesh](https://dlcksghl159.github.io/realism-lab/mesh.html) or [jump to its weakest shot](https://dlcksghl159.github.io/realism-lab/mesh.html?pose=breakfast-1&mode=2). Keeping extra triangles on the controls helped the dial and hurt five of eight early views. Spending them where the visible surface changed cut mismatched rays by a median **97.61%** against uniform simplification on 64 new views of this room. [How we counted](studies/play/geometry.md) · [Get the machine](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/bar-05.glb) · [Try your own scene](skills/realism-lab/references/geometry.md)

**Does it hold up in motion?** [Scrub the metal highlights](https://dlcksghl159.github.io/realism-lab/lens.html#motion). On one track a filter reduced color error by 37% but made the change between frames 15% less accurate. We [kept the engine filter](studies/play/highlights.md).

## Take one technique

| What you notice | Try it | Use it in your game |
| --- | --- | --- |
| A jump disappears near an edge | [Check the input clock](studies/play/input.md) | [Buffer and consume one press](skills/realism-lab/references/play.md#input-and-timing) |
| The camera sees through walls | [Trace the near plane](skills/realism-lab/references/play.md#camera) | [Test a doorway and a turn](skills/realism-lab/references/play.md#movement-and-collision) |
| A target disappears in sunlight | [Try five views](https://dlcksghl159.github.io/realism-lab/play/?view=dial) | [Review the HUD](skills/realism-lab/references/play.md#interface) |
| The gauge turns black under glass | [Change the light](https://dlcksghl159.github.io/realism-lab/light.html#glass) | [Inspect shadow paths](studies/light/dial.md) |
| A liquid loses detail | [Compare the wake](https://dlcksghl159.github.io/realism-lab/flow.html#cup) | [Audit the return path](studies/light/dye.md) |
| A tire floats above the floor | [Scrub a wheel turn](https://dlcksghl159.github.io/realism-lab/ground.html) | [Measure the support gap](studies/ground) |
| Blades leave a trail | [Compare motion histories](https://dlcksghl159.github.io/realism-lab/lab.html#motion) | [Find a bad history sample](studies/motion) |
| Light leaks under the counter | [Isolate the lighting passes](https://dlcksghl159.github.io/realism-lab/lens.html) | [Check visibility and cost](studies/play/rendering.md) |
| Geometry pops when you move | [Compare 64 views](https://dlcksghl159.github.io/realism-lab/mesh.html) | [Build a triangle budget](skills/realism-lab/references/geometry.md) |
| Metal looks like plastic | [Change one channel](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) | [Audit the material](skills/realism-lab/references/surface.md) |

[![A box lifts a rolling tire while the mesh stays in contact. Open the frame controls.](docs/media/ground/turn.webp)](https://dlcksghl159.github.io/realism-lab/ground.html)

At frame 22, an empty corner of the rotating box lifts the tire **124 mm**. At frame 45 the two methods agree. A single screenshot could have hidden the bug.

## Run it locally

The browser demos are already built. From a clone with Python 3.10+ and Node.js 22, run these checks and serve [the site](http://127.0.0.1:4178/).

```sh
node tests/shot.mjs
node studies/play/input.mjs
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

[Game source](web/bar) · [Rebuild the demo](studies/play) · [Research index](studies/README.md) · [300 reading notes](https://dlcksghl159.github.io/realism-lab/lab.html#library) · [Contribute a counterexample](CONTRIBUTING.md)

Software and instructions are [MIT](LICENSE). Original writing, models and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credits and third-party licenses](ATTRIBUTION.md).
