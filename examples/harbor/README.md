# Farwater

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

The pause menu includes keyboard bindings, steady camera, automatic use, guidance, vertical look inversion, sound, water reflections and photo mode. In photo mode switch views, orbit, zoom or hide the controls. Save PNG writes to Pictures in the native game or requests a download on the web. Settings and best time stay in the local user profile.

## Read the code

- [Main scene](main.gd) routes events between play, pause and the camera. [Helm](src/helm.gd) maps devices to actions.
- [Crossing](src/crossing.gd) owns the three tasks, timer and recoveries. [Course](src/course.gd) holds rigid supports. Their frame changes drive [the deck motor](deck_motor.gd) and the [planted sole](src/foot.gd).
- [Camera](src/tracker.gd), [dashboard](src/dashboard.gd), [menu](src/menu.gd) and [photo rig](src/photo.gd) consume the same world.
- [World](src/world.gd) renders the [lake](shaders/lake.gdshader). [Shore](src/shore.gd) moves channel markers with the waves. [Sound](src/sound.gd) selects contact cues by surface.

[Research and generation tools](https://github.com/dlcksghl159/realism-lab/tree/main/studies/docks) · [Moving platforms](https://github.com/dlcksghl159/realism-lab/tree/main/studies/landing) · [Credits and licenses](CREDITS.md)
