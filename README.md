[![Realism Lab. An open source agent skill for building 3D games. Play The Lacquer Court.](docs/media/court/realism-lab.jpg)](https://dlcksghl159.github.io/realism-lab/court/)

<p align="center">
  <a href="https://dlcksghl159.github.io/realism-lab/court/"><b>Play the duel</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/duel/#film">Watch 37 seconds</a> &nbsp; · &nbsp;
  <a href="#install"><b>Install the skill</b></a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/">Search 400 notes</a> &nbsp; · &nbsp;
  <a href="https://dlcksghl159.github.io/realism-lab/">Open the lab</a>
</p>

**Realism Lab** helps a coding agent build and test games in your project. Give it a scene to make or a moment that feels wrong. It follows the player’s input through movement, animation, camera, sound and UI, then replays the same move to check the change.

[**Would you award this point?**](https://dlcksghl159.github.io/realism-lab/duel/) Both pictures show the same instant. Only the camera moved.

| [![The sword seems to enter the mask](docs/duel/frames/early-a.webp)](https://dlcksghl159.github.io/realism-lab/duel/?angle=75) | [![A visible gap opens up when you look from the side](docs/duel/frames/early-s.webp)](https://dlcksghl159.github.io/realism-lab/duel/?angle=-15) |
| --- | --- |
| **Down the blade** · [Inspect the silhouettes](https://dlcksghl159.github.io/realism-lab/duel/?angle=75&show=masks) | **From the side** · [Try the revised rule](https://dlcksghl159.github.io/realism-lab/duel/?call=b&angle=-15&show=result) |

## Install

Paste this into Codex or [download the skill ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip). The skill fits in one folder. The games and art stay here.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab using --method git
```

Open your game project and try a request like this.

```text
$realism-lab Make one enemy attack I can learn to parry.
Give me time to read the windup with sound off. Record my press,
the first accepted contact and the frame where I saw the hit.
Replay my closest miss from the side. Let me retry from that pose.
```

[Choose from 36 prompts](https://dlcksghl159.github.io/realism-lab/#guide) · [Read the skill](skills/realism-lab/SKILL.md) · [Browse the guides](skills/realism-lab/references) · [See the tools](skills/realism-lab/references/tools.md)

<details>
<summary>Manual install, other agents and dependencies</summary>

Download the [release ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) and [SHA-256 checksum](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256). Extract the folder into `~/.agents/skills/` for your account or `.agents/skills/` in a project. Look for `realism-lab/SKILL.md`. Restart Codex if needed. [Codex skill locations](https://learn.chatgpt.com/docs/build-skills)

The install prompt follows main using a sparse Git checkout. The ZIP follows the latest release. Agents that support `SKILL.md` can use the same folder at their own skill path. You can also use the guides without an agent.

The guides and notes work offline. From the skill folder try `python scripts/notes.py hitstop`. The tools are optional. Our playable examples use Three.js and Godot. For other engines, adapt the tests to the project’s movement, camera, controls and rendering APIs.

</details>

## One duel, three ways to inspect it

<a href="https://dlcksghl159.github.io/realism-lab/duel/#film">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/court/film.webp">
    <img src="docs/media/court/preview.webp" width="100%" alt="Heron turns a sword to catch Ember’s cut on a rain-dark courtyard. Sparks cross the two blades.">
  </picture>
</a>

[**Play The Lacquer Court**](https://dlcksghl159.github.io/realism-lab/court/) · [Captioned film](https://dlcksghl159.github.io/realism-lab/duel/#film) · [1080p60 MP4](https://github.com/dlcksghl159/realism-lab/releases/download/v0.12.0/court.mp4) · [Game source](web/court) · [Experiments](studies/court)

1. **Take over.** Choose **Watch**, pause an exchange and rewind. Try **K** to parry, **J** to cut or **Space** to step. Move with **WASD** or the arrows. The game has touch and controller layouts. The [film](studies/court/film.md) includes the player view and separately rendered close-ups.
2. **Question the call.** In the first rule the game awarded a point with 114 mm of air between sword and mask. The gap disappears in [64 of 216 camera directions](studies/court/view.md) at 960 × 540. Switch to [moving armour](studies/court/armour.md) and inspect the same commands two ticks later.
3. **Open the model.** Move halfway between two keys in [the 3D viewer](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5). Switch to [fitted keys](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/fit/154.5). On the exported pair, [peak sword error](studies/court/skin.md) fell from 36.176 mm to 0.544 mm with a slightly smaller animation.

[Download the Godot project and three GLBs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.12.0/court-kit.zip) · [Use the import helper](skills/realism-lab/references/skin.md) · [Rebuild the models](studies/court#rebuild-the-art)

## What would you change?

| In the game | What we found | Try this in your project |
| --- | --- | --- |
| **Controls** · [A cut after a parry](studies/court/trading.md) | An input sent right after the parry was too early for the reply. | [Keep the press through hitstop](skills/realism-lab/references/feedback.md), then test two quick presses. |
| **UI** · [A step at the edge](studies/court/prompts.md) | Checking future movement removed bad prompts and also hid 315 useful chances to dodge. | [Tap once and compare with waiting](skills/realism-lab/references/playtest.md#should-this-prompt-still-be-on-screen). Count the help you lost. |
| **Animation** · [A planted boot](studies/court/planted.md) | The target stayed still while the ankle missed by 214 mm. | [Measure the contact on the mesh](skills/realism-lab/references/contact.md) during a turn. |
| **Rendering** · [The missing edge](studies/court/edges.md) | A bright blade could vanish against a bright wall. | [Check the last actionable frame](skills/realism-lab/references/clarity.md) with effects off, then on. |
| **Performance** · [The same triangles](studies/court/streams.md) | Different views of one CPU buffer triggered extra uploads. Repacking cut vertex storage by 55.9%. | [Count GPU allocations](skills/realism-lab/references/geometry.md) separately from file size. |

## Four more games to take apart

| [![A clockwork beetle avoids an owl on a workbench](docs/media/moon/film.webp)](https://dlcksghl159.github.io/realism-lab/moon/) | [![A courier boards a boat to restore a beacon](docs/media/harbor/crossing.webp)](https://dlcksghl159.github.io/realism-lab/harbor/) |
| --- | --- |
| [**Moonwinder**](https://dlcksghl159.github.io/realism-lab/moon/) · [Film](https://dlcksghl159.github.io/realism-lab/moonwinder.html#film) · [Animated GLBs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.10.0/moonwinder-kit.zip) | [**Farwater**](https://dlcksghl159.github.io/realism-lab/harbor/) · [Player view](https://dlcksghl159.github.io/realism-lab/farwater.html#run) · [Godot project](https://github.com/dlcksghl159/realism-lab/releases/download/v0.8.0/farwater-godot.zip) |
| Wind three moons and escape. [Drop a bell one tick later](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell), then try **No bell**. A distraction saved 32 of [576 scripted starts](studies/moon/timing.md) and lost 61. | Restore a light across the lake. [Change the camera](https://dlcksghl159.github.io/realism-lab/farwater.html#compare), then watch [a planted foot](studies/docks/gait.md) on a moving deck. |

| [![A courier jumps a conveyor in Last Dispatch](docs/media/route/crossing.webp)](https://dlcksghl159.github.io/realism-lab/route/) | [![An espresso machine in Morning Shift](docs/media/play/bar.webp)](https://dlcksghl159.github.io/realism-lab/play/) |
| --- | --- |
| [**Last Dispatch**](https://dlcksghl159.github.io/realism-lab/route/) · [23 s replay](https://dlcksghl159.github.io/realism-lab/dispatch.html) | [**Morning Shift**](https://dlcksghl159.github.io/realism-lab/play/) · [14 s replay](https://dlcksghl159.github.io/realism-lab/media/play/first-pour.mp4) |
| Carry the parcel. Beat your ghost. [Inspect two faint pixels](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) where the original arrow meets the cargo. | Stop the pump at 12 mL. Coffee in the air still counts. [Change the input clock](studies/play/input.md) or [inspect the machine](https://dlcksghl159.github.io/realism-lab/mesh.html). |

## Did the blade miss at 144 Hz?

[![A brass test arm sweeps over a target. The seven-point test reports a hit at 24 Hz and misses at 144 Hz.](docs/media/impact/arc.jpg)](https://dlcksghl159.github.io/realism-lab/arc/)

[**Step through the swing**](https://dlcksghl159.github.io/realism-lab/arc/) · [Watch 26 seconds](https://dlcksghl159.github.io/realism-lab/arc/#film) · [Move the guard](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [Try a missed warning](https://dlcksghl159.github.io/realism-lab/timing/)

At 24 Hz the blade hits. At 144 Hz it misses. The test follows seven points along straight lines. The real edge turns. Slow the replay to see how the 24 Hz test gets the right answer by accident.

In [197,640 scheduled swings](studies/impact/arc.md) that shortcut missed 8,232 contacts and invented 2,154. Following the rotation fixed both errors on this test set. [Try a moving target](studies/impact/space.md) or [measure the cost in a crowd](studies/impact/crowd.md).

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
npm ci
npm run test:controls
npm run test:angles
python -S tools/check.py
python tools/serve.py
```

[Open locally](http://127.0.0.1:4178/) · [Rebuild The Lacquer Court](studies/court) · [Rebuild Moonwinder](studies/moon/workshop.md) · [Rebuild Farwater](studies/docks) · [Rebuild Last Dispatch](studies/route) · [Rebuild Morning Shift](studies/play) · [Releases](https://github.com/dlcksghl159/realism-lab/releases)

Software and instructions are [MIT](LICENSE). Original writing, models and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [credits and third-party licenses](ATTRIBUTION.md).
