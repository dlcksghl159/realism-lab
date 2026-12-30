# Finding the question behind “rumble”

The [horizon count](../horizon/matrix.md) for contact and tactile feedback had three dated streams in 2025 and only one in 2026. The [rule](../horizon/signals.tsv) also catches hit stops and impact effects. Among its [22 notebook matches](../../docs/notebook.json), `n194` concerns vibrating cloth. More useful leads were `p620` on a click joining a sustained texture, `p926` on overlapping cues and `p927` on recording channels. The [marker guide](../../skills/realism-lab/references/markers.md) traces ownership and delivery. The [contact study](../cues/README.md) follows the onset across different clocks. Here we start with an accepted event and ask what a second command does to the first.

## A name can lead away from the API

On the 1,000 English notes, a case-insensitive substring search for `haptic` in the title and exercise (`tag` and `en`) found only `p358`, `p620` and `p927`. The collision with a continuous effect in `p926` surfaced under `vibrat` or by including `keywords`. Even with keywords, none of the 1,000 matched `SDL_RumbleGamepad`, `SDL_RumbleJoystick`, `start_joy_vibration`, `playEffect` or `GamepadHapticActuator`. The notes supplied the scene. A public issue supplied the vocabulary for the next search.

All [three 2026 hits](../horizon/labels.tsv) came from CEDEC. Reading the Japanese descriptions separates [a tactile companion device](https://cedil.cesa.or.jp/cedil_sessions/view/3399), [a pavilion installation](https://cedil.cesa.or.jp/cedil_sessions/view/3360) and [a cross-platform production talk](https://cedil.cesa.or.jp/cedil_sessions/view/3335). The last describes a design problem involving unequal controller capabilities. We used the public description. The slides require a login. Even a direct English match can be incidental. The [2025 service talk](https://cedil.cesa.or.jp/cedil_sessions/view/3096) matches “Rumble” in the product name.

The one Godot hit in the dated cue row was [a report of swapped values](https://github.com/godotengine/godot/issues/110811). Searching for the call name, its two argument names and the code that consumes them led to a stronger test. Would we catch the change if we checked only the sum? Following a request through the adapter also surfaced an independent question. What if the next update sees only the last of two writes?

## Three source boundaries

### Godot to SDL

The [Godot 4.5-stable setter](https://github.com/godotengine/godot/blob/4.5-stable/core/input/input.cpp#L919-L939) and [4.6-stable setter](https://github.com/godotengine/godot/blob/4.6-stable/core/input/input.cpp#L950-L970) replace a per-device record, including a timestamp. The vector has weak first and strong second in [4.5-stable](https://github.com/godotengine/godot/blob/4.5-stable/core/input/input.cpp#L554-L559) and [4.6-stable](https://github.com/godotengine/godot/blob/4.6-stable/core/input/input.cpp#L556-L561). The SDL adapter forwards a record when its timestamp is strictly newer than the last one it handled.

| Pinned SDL adapter | Coordinates sent to SDL, in order |
| --- | --- |
| [4.5-stable](https://github.com/godotengine/godot/blob/4.5-stable/drivers/sdl/joypad_sdl.cpp#L103-L125) | X, Y |
| [4.5.1-stable](https://github.com/godotengine/godot/blob/4.5.1-stable/drivers/sdl/joypad_sdl.cpp#L103-L130) | Y, X |
| [4.6-stable](https://github.com/godotengine/godot/blob/4.6-stable/drivers/sdl/joypad_sdl.cpp#L89-L119) | Y, X |

The [fix and backport](https://github.com/godotengine/godot/pull/111191) explain the intended strong to low, weak to high mapping. Check the precise build before adding a workaround. These adapters multiply duration in seconds by 1,000 and pass it to [SDL_RumbleJoystick](https://wiki.libsdl.org/SDL3/SDL_RumbleJoystick). This is a comparison of source paths. We did not run the engine or assume what happens beyond these arguments.

### SDL command lifetime

- [SDL_RumbleGamepad](https://wiki.libsdl.org/SDL3/SDL_RumbleGamepad) accepts one low and high pair with a shared duration in milliseconds. It replaces the previous effect, stops on zero intensity and needs event processing or joystick updates. [Ordinary rumble and trigger rumble](https://wiki.libsdl.org/SDL3/SDL_GetGamepadProperties) have separate capability flags.
- We model [release 3.4.22’s forwarding call](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_gamepad.c#L3990-L3998) and [joystick state](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_joystick.c#L1933-L1972). An unchanged pair can succeed without a driver write. A successful request can change expiry either way. A nonzero pair with duration zero clears the software expiry in this version. Send a pair of zeroes for a stop.
- [The update loop](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_joystick.c#L2599-L2620) checks the millisecond clock and sends zero when due. [The constants](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_sysjoystick.h#L216-L219) cap timed requests at 65,535 ms and set a 2,000 ms resend interval. Our traces end by 192 ms. No claim about a controller’s own timeout follows.
- An [SDL joystick ID](https://wiki.libsdl.org/SDL3/SDL_JoystickID) changes on reconnect. Tie pending work to that connection and to the application’s current assignment.

### Web application cleanup

The [19 November 2026 Gamepad working draft](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepadhapticactuator-playeffect) describes preemption of a pending effect and asynchronous promise results. [Reset](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepadhapticactuator-reset) operates on the actuator. The draft calls for stopping on document hide and rejecting play and reset in a hidden document. An in-game focus change can happen in a visible document. The application owns that handoff.

After disconnection, a later gamepad can [reuse the same index](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepad-index). Use a fresh connection generation. We model supported valid requests, successful stops and explicitly ordered **application** cleanup after preemption. We make no claim about a browser’s task latency, exact effect reproduction, unsupported calls or which implementations follow this draft.

## What to measure with people

- [Ryu and colleagues, sections 3.3–3.4](https://www.mdpi.com/2076-3417/10/14/4990) used a touch panel with mechanical vibration and electrovibration. Ten participants identified geometry and texture together more accurately with calibrated compensation. Texture alone showed no significant difference in that comparison. That motivates separate questions about the contact and the texture. Their calibration cannot be transferred to our two controller arguments.
- [Gescheider, Verrillo and Pelli](https://pubmed.ncbi.nlm.nih.gov/1737883/) found that a weak ongoing 300 Hz vibration could under some noise conditions aid detection of an increment. Even the sign of a background’s perceptual effect needs an experiment. [Three wrist-cue studies](https://www.sciencedirect.com/science/article/pii/S0953543807000859) found lower recognition under concurrent tasks. Include play as well as isolated cues in a future comparison.
- Include reduced intensity and an off setting. Keep essential information available by another route, as recommended in [Xbox guidance in Korean](https://learn.microsoft.com/ko-kr/xbox/accessibility/xbox-accessibility-guidelines/110) and [English](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/110). A command carrying two different values establishes no human ability to tell them apart.

All examples, diagrams and measurements in this study are original synthetic material. No external signals, traces or code are bundled.
