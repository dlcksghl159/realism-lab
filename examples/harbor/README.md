# Farwater

[Play the WebGL build](https://dlcksghl159.github.io/realism-lab/harbor/) · [Watch a crossing with sound captions](https://dlcksghl159.github.io/realism-lab/farwater.html#run)

A third-person crossing in Godot 4.8. Board a moving tender, take its power cell, charge it on the rotating crane and light the beacon. Try a second crossing with fewer jumps or a better time. Falling returns you to the last completed stop.

**Open `project.godot` in Godot 4.8 and press F5.** The models, fonts, material atlases, effects and recorded importer settings are included. No add-ons, asset downloads or account required. The first import builds a local `.godot` cache.

| Action | Keyboard or mouse | Standard controller | Touch |
| --- | --- | --- | --- |
| Move | W A S D or arrows | Left stick | Drag on the left |
| Look | Drag or I J K L | Right stick | Drag on the right |
| Jump | Space | A | Jump |
| Use | E | X | Use |
| Aim ahead | C | Y | Aim |
| Walk | Hold Shift | Hold LB | Short drag |
| Return to checkpoint | R | Back | Pause menu |
| Pause | P or Esc | Start | Pause icon |
| Choose or go back | Arrows, Enter, Esc | D-pad, A, B | Tap a row |

The timer starts when you move or jump. Sprint for the double chevron before the first jump. Land on the deck and look for the gold action prompt. A service cabinet is easiest to reach from its open side. The crane can carry you past the far pier. Aim the camera before leaving it.

Open **Pause → Controls** with the device you want to change. Rebind movement and five actions on the keyboard, rebind the five actions on a standard pad or swap the touch sides. Menu controls stay fixed. Conflicting bindings leave the old action intact. If a pad disconnects, use another device to resume. Return sticks to neutral first.

**Options** includes a steady camera, automatic use, guidance, vertical look inversion, sound and water reflections. With automatic use you still move, jump and land. The game activates a nearby station for you. Your first automatic activation puts that run on a separate personal record. Profiles stay on this device when storage is available. A reset in Controls restores bindings for the selected device.

**Photo mode** stops the crossing. Cycle through seven subjects with Q and E, drag to orbit, use W and S to zoom, press Space to hide the controls or F to save a PNG. The native build writes to Pictures. The web build requests a download. Esc returns to the pause menu.

## Read the code

- [Main scene](main.gd) routes events between play, pause and the camera. [Helm](src/helm.gd) maps devices to actions.
- [Crossing](src/crossing.gd) owns the three tasks, timer and recoveries. [Course](src/course.gd) holds rigid supports. Their frame changes drive [the deck motor](deck_motor.gd) and the [planted sole](src/foot.gd).
- [Camera](src/tracker.gd), [dashboard](src/dashboard.gd), [menu](src/menu.gd) and [photo rig](src/photo.gd) consume the same world.
- [World](src/world.gd) renders the [lake](shaders/lake.gdshader). [Shore](src/shore.gd) moves channel markers with the waves. [Sound](src/sound.gd) selects contact cues by surface.

[Research and generation tools](https://github.com/dlcksghl159/realism-lab/tree/main/studies/docks) · [Moving platforms](https://github.com/dlcksghl159/realism-lab/tree/main/studies/landing) · [Credits and licenses](CREDITS.md)
