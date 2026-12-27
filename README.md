[![Realism Lab. An open source agent skill for building 3D games. Play Last Dispatch.](docs/media/route/realism-lab.jpg)](https://dlcksghl159.github.io/realism-lab/route/)

<p align="center">
  <a href="https://dlcksghl159.github.io/realism-lab/route/"><b>Play Last Dispatch</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/dispatch.html">Watch 23 seconds</a> &nbsp; · &nbsp;
  <a href="#install">Install</a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/#guide">Field guide</a> &nbsp; · &nbsp;
  <a href="https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip">Skill ZIP</a> &nbsp; · &nbsp;
  <a href="https://github.com/dlcksghl159/realism-lab/releases">Releases</a>
</p>

**Realism Lab** helps a coding agent build and playtest 3D games in your project. Give it a scene to build or a problem you can feel. A jump vanishes. A doorway swallows the camera. A waypoint hides the character. The skill walks through the failing moment, tries a fix and checks what got worse.

Two playable games, a [field guide](https://dlcksghl159.github.io/realism-lab/#guide) and [reproducible studies](studies) show how that works. Use the guides in your engine or read them on their own. The browser examples run in WebGL 2.

## Install

Paste into Codex.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab using --method git
```

Open your game project and try a request like this.

```text
$realism-lab Build a short delivery route in my game.
Let me pick up a parcel, cross a narrow doorway and hand it over.
Test the camera at the door and keep the goal readable in sunlight.
Show me the hardest moment before and after your changes.
```

<details>
<summary>Manual install, project scope and other agents</summary>

Download the [skill ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) and [checksum](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256). Extract its folder into `~/.agents/skills/` for your account or `.agents/skills/` inside one project. Look for `realism-lab/SKILL.md`. If needed, restart Codex. [Codex skill locations](https://learn.chatgpt.com/docs/build-skills)

The prompt installs [the skill on main](skills/realism-lab) with a sparse Git checkout. The ZIP follows the latest release. Other compatible agents can use the same folder at their own skill path.

The [instructions](skills/realism-lab/SKILL.md) and [guides](skills/realism-lab/references) work offline. Optional tools list their dependencies. The site, games, art and research archives stay out of the skill package.

</details>

## One parcel, two routes

[![Two runs from the game. An orange courier jumps the belt, then takes the bridge while racing the cyan ghost. Open the full replay and frame controls.](docs/media/route/relay.webp)](https://dlcksghl159.github.io/realism-lab/dispatch.html)

[**Play Last Dispatch**](https://dlcksghl159.github.io/realism-lab/route/). Collect at bay 01 and deliver to 02. Jump the conveyor or take the bridge. On the next trip, race your ghost.

**WASD** drive · **E** handle parcel · **Space** jump · **C** face target · **B** compare lighting · **P** change controls. Touch and standard gamepad controls are built in.

| Look here | What changed | What it cost |
| --- | --- | --- |
| [Turn under the sign](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) | Extra collision geometry removed 456 near-plane failures on the test pan. | The camera pulled in up to 1.90 m farther. [Replay the casts](studies/route/camera.md) |
| [Watch the arrow](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) | Reserving room for the player removed 1,920 overlaps in 12,564 eligible frames. | The release guide hid for a full second on one turn. [Check the gaps](studies/route/wayfinding.md) |
| [Drag across the floor](https://dlcksghl159.github.io/realism-lab/dispatch.html?light=136#light) | A separate filter test cut mean lighting error by about a third across three sun angles. | Two angles got slightly worse near dark contacts. [Inspect the samples](studies/route/lighting.md) |

These measurements come from the depot. They give you a test to try in your game. Whether the result feels better needs a playtest.

## What feels off?

| Symptom | Reproduce it | Bring it into your game |
| --- | --- | --- |
| A jump disappears near an edge | [Delay a press](studies/route/handling.md) | [Queue one press per attempt](skills/realism-lab/references/controls.md#carry-a-short-press-to-a-fixed-tick) |
| A key does two things | [Change a binding](https://dlcksghl159.github.io/realism-lab/route/) | [Resolve conflicts and restore profiles](skills/realism-lab/references/controls.md#change-bindings-safely) |
| The camera snaps into the player | [Measure the turn](studies/route/camera.md) | [Test the lens and recovery](skills/realism-lab/references/camera.md) |
| The objective disappears in sunlight | [See the text samples](studies/route/wayfinding.md#can-the-words-survive-the-light) | [Reserve space and test contrast](skills/realism-lab/references/hud.md) |
| A tire floats | [Scrub the wheel](https://dlcksghl159.github.io/realism-lab/ground.html) | [Measure contact](studies/ground) |
| A moving edge smears | [Compare the fan](https://dlcksghl159.github.io/realism-lab/lab.html#motion) | [Find a bad history sample](studies/motion) |
| A reflection slides | [Isolate the light passes](https://dlcksghl159.github.io/realism-lab/lens.html) | [Check visibility and cost](studies/play/rendering.md) |
| Geometry pops | [Compare 64 views](https://dlcksghl159.github.io/realism-lab/mesh.html) | [Build a triangle budget](skills/realism-lab/references/geometry.md) |
| Metal looks like plastic | [Change one channel](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) | [Audit the material](skills/realism-lab/references/surface.md) |

## Stop at 12 mL

[![The machine in Morning Shift. Open the game and try the shot.](docs/media/play/bar.webp)](https://dlcksghl159.github.io/realism-lab/play/)

In [**Morning Shift**](https://dlcksghl159.github.io/realism-lab/play/), add 12 mL to a cup. **Space** starts and stops the shot, **1–5** change cameras and **B** changes lighting. Stop a little early. Coffee in the air still counts. [Watch the 14-second run](https://dlcksghl159.github.io/realism-lab/media/play/first-pour.mp4).

- **The clock.** Reading the time inside a delayed handler flipped 38,592 of 138,240 deliberately close calls. Original timestamps preserved every decision. Rounding to 1 ms brought back 4,435 flips. [Check the timing](studies/play/input.md).
- **The machine.** Where would you spend 365,000 triangles? [Rotate the wireframe](https://dlcksghl159.github.io/realism-lab/mesh.html), [see the worst view](https://dlcksghl159.github.io/realism-lab/mesh.html?pose=breakfast-1&mode=2) or [download the GLB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/bar-05.glb).
- **The light.** [Watch the 21-second offline film](https://dlcksghl159.github.io/realism-lab/light.html), [inspect the pressure gauge](https://dlcksghl159.github.io/realism-lab/light.html#glass) or [follow a swirl in the cup](https://dlcksghl159.github.io/realism-lab/flow.html#cup). The [moving highlight test](studies/play/highlights.md) explains why we kept a cheaper filter.

## Run it locally

From a clone, use Python 3.10+ and Node 22. The site is already built.

```sh
npm run test:controls
python -S tools/check.py
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

[Open locally](http://127.0.0.1:4178/) · [Rebuild Last Dispatch](studies/route) · [Rebuild Morning Shift](studies/play) · [Research index](studies) · [300 reading notes](https://dlcksghl159.github.io/realism-lab/lab.html#library) · [Contribute a counterexample](CONTRIBUTING.md)

Software and instructions are [MIT](LICENSE). Original writing, models and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credits and third-party licenses](ATTRIBUTION.md).
