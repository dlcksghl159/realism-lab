[![Realism Lab. An open source agent skill for building 3D games. Play Moonwinder.](docs/media/moon/realism-lab.jpg)](https://dlcksghl159.github.io/realism-lab/moon/)

<p align="center">
  <a href="https://dlcksghl159.github.io/realism-lab/moon/"><b>Play Moonwinder</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/moonwinder.html#film">Watch 37 seconds</a> &nbsp; · &nbsp;
  <a href="#install"><b>Install the skill</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/">Search 400 notes</a> &nbsp; · &nbsp;
  <a href="https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip">Skill ZIP</a>
</p>

**Realism Lab** is an open agent skill for building and testing 3D games in your own project. Start with a scene you want to play or a moment that feels wrong. The skill helps your agent trace it from input to screen, change one thing and replay the same move.

In Moonwinder, a clockwork owl hears a bell and catches you. [Drop it one tick later](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) and you get home. Did the distraction work? Try **No bell**.

## Install

Paste into Codex.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab using --method git
```

Open your project and try a request like this.

```text
$realism-lab Build a playable stealth encounter in my level.
Let me walk quietly, throw a decoy and slip past one guard.
Show me what the guard heard, even with the sound off.
Replay the same route without the decoy. Check the camera and
captions at the narrowest screen size my project supports.
```

[Choose from 36 prompts](https://dlcksghl159.github.io/realism-lab/#guide) · [Read the skill](skills/realism-lab/SKILL.md) · [Browse the guides](skills/realism-lab/references)

<details>
<summary>Manual install, other agents and dependencies</summary>

Download the [skill ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) and [checksum](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256). Extract the folder into `~/.agents/skills/` for your account or `.agents/skills/` inside one project. Look for `realism-lab/SKILL.md`. If needed, restart Codex. [Codex skill locations](https://learn.chatgpt.com/docs/build-skills)

The install prompt follows main using a sparse Git checkout. The ZIP follows the latest release. Other agents that support `SKILL.md` can use the same folder at their own skill path.

The guides and field notes work offline. From the installed folder, try `python scripts/notes.py hitstop`. See [the tool list](skills/realism-lab/references/tools.md) for optional dependencies. The games, art and research archives stay out of the install. Our playable examples use Godot and Three.js. For other engines, adapt the tests to your own movement, camera and rendering APIs.

</details>

## Did it hit?

[![A brass test arm sweeps over a target. The seven-point test reports a hit at 24 Hz and misses at 144 Hz.](docs/media/impact/arc.jpg)](https://dlcksghl159.github.io/realism-lab/arc/)

[**Step through the swing**](https://dlcksghl159.github.io/realism-lab/arc/) · [Watch 26 seconds](https://dlcksghl159.github.io/realism-lab/arc/#film) · [Move the guard](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [Try a missed warning](https://dlcksghl159.github.io/realism-lab/timing/)

At 24 Hz the blade hits. At 144 Hz it misses. Why? The test follows seven points along straight lines. The real edge turns. Slow the replay to see how the 24 Hz test gets the right answer by accident.

In [197,640 scheduled swings](studies/impact/arc.md) that shortcut missed 8,232 contacts and invented 2,154. Following the rotation fixed both errors on this test set. [Try a moving target](studies/impact/space.md), [measure the cost in a crowd](studies/impact/crowd.md) or [decide what happens when guard and contact coincide](studies/impact/windows.md).

## What gave you away?

<a href="https://dlcksghl159.github.io/realism-lab/moonwinder.html#film">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/moon/film.webp">
    <img src="docs/media/moon/moonwinder-preview.webp" width="100%" alt="A wind-up beetle crosses a clockmaker’s desk under the eyes of two mechanical owls.">
  </picture>
</a>

[**Play Moonwinder**](https://dlcksghl159.github.io/realism-lab/moon/) · [Player camera](https://dlcksghl159.github.io/realism-lab/moonwinder.html#run) · [Source](web/moon) · [Build the workshop](studies/moon/workshop.md) · [Download the animated GLBs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.10.0/moonwinder-kit.zip)

Wind three moons and make it home. **WASD** move · **Shift** creep · **E** wind · **Q** drop a bell · **M** map · **P** photo. [Touch and controller guide](https://dlcksghl159.github.io/realism-lab/moonwinder.html#keys). Choose **Explore** for a quiet look around.

[Tick 83](https://dlcksghl159.github.io/realism-lab/moon/?drop=83) and [tick 84](https://dlcksghl159.github.io/realism-lab/moon/?drop=84) put the bell less than a millimetre apart. The second drop falls just beyond one owl’s hearing range. The same route also works without a bell. Across [576 scripted starts](studies/moon/timing.md), a drop at 0.75 s saved 32 runs and lost 61 compared with keeping it.

| Compare the same moment | Decision to take back to your game |
| --- | --- |
| [Focus](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=focus#compare) | Soft backgrounds hide the owl’s gaze. Save the wide aperture for photos. |
| [Camera](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) | Keep the lens clear and [check what covers the player](studies/moon/framing.md) as the screen narrows. |
| [Hinge](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) | A lid clears the knee at both ends. [Test the arc in between](studies/moon/fit.md). |
| [Reflection](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) | Track the reflection down to the feet. [The closer match on average](studies/moon/polish.md) still lost 11 of 120 comparisons. |

[Inside Moonwinder](studies/moon) · [Trace a missed press](studies/moon/pulse.md) · [Check a menu with a controller](studies/moon/navigation.md) · [Measure startup](studies/moon/start.md)

## One landing, two cameras

[![A courier boards a boat to bring power to the beacon. Watch the crossing through the player camera.](docs/media/harbor/crossing.webp)](https://dlcksghl159.github.io/realism-lab/farwater.html#run)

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

## Find a test for your game

Search [400 field notes](https://dlcksghl159.github.io/realism-lab/library/) by symptom, source or topic. Try [hitstop](https://dlcksghl159.github.io/realism-lab/library/?q=hitstop), [sliding feet](https://dlcksghl159.github.io/realism-lab/library/?q=foot%20sliding) or [interface design](https://dlcksghl159.github.io/realism-lab/library/?topic=interface). Each note links a source to a test you can try and a guide in the skill.

Check the review label. A paper abstract, a caption segment and a production report give different kinds of evidence. The [study index](studies) lists the experiments we ran ourselves.

<details>
<summary>Find a test by symptom, from missing jumps to sliding reflections</summary>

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

[Browse the 36 prompts](https://dlcksghl159.github.io/realism-lab/#guide) · [Study index](studies) · [Filter by topic](https://dlcksghl159.github.io/realism-lab/library/) · [Contribute a counterexample](CONTRIBUTING.md)

## Run it locally

From a clone, use Python 3.10+ and Node 22. The site is already built.

```sh
npm run test:controls
python -S tools/check.py
python tools/serve.py
```

[Open locally](http://127.0.0.1:4178/) · [Rebuild Moonwinder](studies/moon/workshop.md) · [Rebuild Farwater](studies/docks) · [Rebuild Last Dispatch](studies/route) · [Rebuild Morning Shift](studies/play) · [Releases](https://github.com/dlcksghl159/realism-lab/releases)

Software and instructions are [MIT](LICENSE). Original writing, models and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credits and third-party licenses](ATTRIBUTION.md).
