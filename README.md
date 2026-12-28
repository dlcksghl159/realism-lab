[![Realism Lab. An open source agent skill for building 3D games. Play Farwater.](docs/media/harbor/realism-lab.jpg)](https://dlcksghl159.github.io/realism-lab/harbor/)

<p align="center">
  <a href="https://dlcksghl159.github.io/realism-lab/harbor/"><b>Play Farwater</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/farwater.html#film">Watch 26 seconds</a> &nbsp; · &nbsp;
  <a href="#install"><b>Install the skill</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/#guide">Field guide</a> &nbsp; · &nbsp;
  <a href="https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip">Skill ZIP</a>
</p>

**Realism Lab** helps a coding agent build and playtest 3D games in your project. Ask for a playable scene, or give it a problem you can feel. It follows the action from button press to rendered frame, makes a change and shows where the change helps or hurts.

In our first build, pressing **Use** just before landing on a boat produced a strange result. The game said *Get closer*, then handed you the battery. [Move the press by one tick](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) to see how the controls and the interface got out of sync.

## Install

Paste into Codex.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab using --method git
```

Open your project and try a request like this.

```text
$realism-lab Build a short crossing in my game. Let me jump from a
moving platform, land, pick up a battery and retry if I fall.
Show me what happens if I press Use just before my feet touch down.
Test the camera and the prompt at the smallest supported screen size.
```

[Pick a problem and copy a prompt](https://dlcksghl159.github.io/realism-lab/#guide) · [Read the skill](skills/realism-lab/SKILL.md) · [Browse the guides](skills/realism-lab/references)

<details>
<summary>Manual install, other agents and dependencies</summary>

Download the [skill ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) and [checksum](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256). Extract the folder into `~/.agents/skills/` for your account or `.agents/skills/` inside one project. Look for `realism-lab/SKILL.md`. If needed, restart Codex. [Codex skill locations](https://learn.chatgpt.com/docs/build-skills)

The install prompt follows main using a sparse Git checkout. The ZIP follows the latest release. Other agents that support `SKILL.md` can use the same folder at their own skill path.

The instructions and reference pages work offline. The optional [tools](skills/realism-lab/SKILL.md#use-local-tools-when-they-answer-the-question) list their dependencies. The games, art and research archives stay out of the install. Our playable examples use Godot and Three.js. For other engines, adapt the tests to your own movement, camera and rendering APIs.

</details>

## One landing, two cameras

<a href="https://dlcksghl159.github.io/realism-lab/farwater.html#run">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/harbor/crossing.webp">
    <img src="docs/media/harbor/crossing-preview.webp" width="100%" alt="One crossing, switching between player and film cameras. Board the tender, charge the battery on the crane and switch on the beacon.">
  </picture>
</a>

[**Play Farwater**](https://dlcksghl159.github.io/realism-lab/harbor/) · [Compare six changes](https://dlcksghl159.github.io/realism-lab/farwater.html#compare) · [Open the source](examples/harbor) · [Download the Godot 4.8 project](https://github.com/dlcksghl159/realism-lab/releases/download/v0.8.0/farwater-godot.zip)

**WASD** move · **Space** jump · **E** use · **C** aim ahead · **P** pause, rebind or take a photo. Touch and controller mappings are included. The [player camera](https://dlcksghl159.github.io/realism-lab/farwater.html#run) and [short film](https://dlcksghl159.github.io/realism-lab/farwater.html#film) follow the same inputs.

| Watch | What we changed | What to test next |
| --- | --- | --- |
| [Use just before landing](studies/docks/input.md) | One response per press removed 115 contradictory cues in 288 scripted attempts. | A real miss now takes 200 ms to report. Try a shorter window. |
| [Feet on the boat](studies/docks/gait.md) | During turns and speed changes, saving the planted foot relative to the deck held the sole within 0.005 mm on the test rig. | A straight walk already worked with speed matching. Try a sloped deck or a step. |
| [Trees across the lake](studies/docks/canopy.md) | Three layers won all 48 still comparisons at 176 pixels and lost all 36 motion comparisons. We kept the flat tree. | Pan at your actual viewing distance before adding layers. |
| [A red buoy in the water](studies/docks/water.md) | Clipping submerged parts in the mirror removed a false reflection. | [Time the second camera](studies/docks/budget.md) on your device. The desktop result says little about phones. |

These are measurements from specific scenes. [Rebuild the crossing](studies/docks) or bring a case where a different approach wins. A scripted replay cannot tell you whether people enjoy the game.

## Two more games to learn from

| [![A small courier jumps the conveyor in Last Dispatch.](docs/media/route/crossing.webp)](https://dlcksghl159.github.io/realism-lab/route/) | [![An espresso machine in Morning Shift.](docs/media/play/bar.webp)](https://dlcksghl159.github.io/realism-lab/play/) |
| --- | --- |
| [**Last Dispatch**](https://dlcksghl159.github.io/realism-lab/route/) · [23 s replay](https://dlcksghl159.github.io/realism-lab/dispatch.html) | [**Morning Shift**](https://dlcksghl159.github.io/realism-lab/play/) · [14 s replay](https://dlcksghl159.github.io/realism-lab/media/play/first-pour.mp4) |
| Carry a parcel from bay 01 to 02. Jump the belt or take the bridge, then race your ghost. **WASD** drive, **Space** jump, **E** load, **B** compare lighting. | Pour exactly 12 mL. **Space** starts and stops the pump. Coffee in the air still counts. **1–5** change cameras, **B** compares lighting. |
| [Inspect a doorway](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) where protecting the lens cost up to 1.90 m of camera distance. [Watch the waypoint](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) hide for a full second on one turn. | [Change the clock](studies/play/input.md) and see which pours flip. [Rotate the wireframe](https://dlcksghl159.github.io/realism-lab/mesh.html), [open the GLB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/bar-05.glb) or [see the offline film](https://dlcksghl159.github.io/realism-lab/light.html). |

## What can the guard tell?

| [![A battery behind bars. The silhouette is 67% visible, but all nine checks miss.](docs/media/watch/sight.jpg)](https://dlcksghl159.github.io/realism-lab/sight.html) | [![A knock follows two different paths with a 106 degree bearing gap.](docs/media/echo/doors.jpg)](https://dlcksghl159.github.io/realism-lab/echo.html) |
| --- | --- |
| [**Move the rails**](https://dlcksghl159.github.io/realism-lab/sight.html) · Switch Surface to Spread, then [close a door just before the alert](https://dlcksghl159.github.io/realism-lab/sight.html#timing). | [**Play the knock**](https://dlcksghl159.github.io/realism-lab/echo.html) · Change from five samples to three. The distance gets worse and the direction gets better. |
| [Guard decisions and pursuit](studies/watch) | [Hearing and caption tests](studies/echo) |

## What feels off?

| Symptom | Reproduce it | Bring it into your game |
| --- | --- | --- |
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

[Browse the 25 prompts](https://dlcksghl159.github.io/realism-lab/#guide) · [Study index](studies) · [Read the 300 source notes](https://dlcksghl159.github.io/realism-lab/lab.html#library) · [Contribute a counterexample](CONTRIBUTING.md)

## Run it locally

From a clone, use Python 3.10+ and Node 22. The site is already built.

```sh
npm run test:controls
python -S tools/check.py
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

[Open locally](http://127.0.0.1:4178/) · [Rebuild Farwater](studies/docks) · [Rebuild Last Dispatch](studies/route) · [Rebuild Morning Shift](studies/play) · [Releases](https://github.com/dlcksghl159/realism-lab/releases)

Software and instructions are [MIT](LICENSE). Original writing, models and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credits and third-party licenses](ATTRIBUTION.md).
