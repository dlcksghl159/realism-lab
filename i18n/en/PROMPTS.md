**English** · [한국어](../ko/PROMPTS.md) · [日本語](../ja/PROMPTS.md) · [简体中文](../zh-Hans/PROMPTS.md) · [繁體中文](../zh-Hant/PROMPTS.md) · [Español](../es/PROMPTS.md) · [Português (Brasil)](../pt-BR/PROMPTS.md) · [Deutsch](../de/PROMPTS.md) · [Français](../fr/PROMPTS.md)

# Game prompts

[**Browse on the web**](https://dlcksghl159.github.io/realism-lab/prompts/) · [Install the skill](../../README.md#install) · [Field guide](GUIDE.md) · [Realism Lab](../../README.md)

Use these prompts in a game project after installing Realism Lab. Edit the scene, input device or target frame rate to match your game.

<a id="contents"></a>

## Contents

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [Start here](#topic-design) | [3D world](#topic-world) | [NPCs](#topic-npc) |
| [2D & sprites](#topic-paper) | [Aim](#topic-turn) | [Choices](#topic-choices) |
| [Puzzles](#topic-yard) | [Sound](#topic-sound) | [Access](#topic-access) |
| [Gameplay](#topic-play) | [Photography](#topic-capture) | [3D motion](#topic-motion) |
| [Camera & UI](#topic-ui) | [Rendering](#topic-graphics) | [Combat](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   Start here

<a id="q-prototype"></a>

### 01   Polish one moment

```text
$realism-lab Polish one moment in my game.
Keep its rules and visual identity.
Find the first problem with the image, controls or feedback at play speed.
Compare one change with the original
at the same camera and test a reversal.
```

[Read the guide](../../skills/realism-lab/references/polish.md) · [Field guide](GUIDE.md#check-polish) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#prototype)

<a id="q-look"></a>

### 02   Find an art direction

```text
$realism-lab Find two visual directions for the first encounter.
Show both at play distance with the HUD on.
Carry one through movement, a failure and the retry.
Keep one counterexample where the other version works better.
```

[Read the guide](../../skills/realism-lab/references/direction.md) · [Field guide](GUIDE.md#check-direction) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#look)

<a id="q-screen"></a>

### 03   Design the first screen

```text
$realism-lab Build the first usable screen in my game.
Show me the decision and its cost.
Check focus, long text, one-handed navigation
and the way back from an unavailable action.
Capture the result at my smallest target size.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/frame/) · [Field guide](GUIDE.md#check-menus) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#screen)

<a id="q-tutorial"></a>

### 04   Teach one move

```text
$realism-lab Teach one action through the level layout.
Build an unfamiliar follow-up without the
hint and try to finish without using that action.
Give me a short plan to test it with a new player.
```

[Read the guide](../../skills/realism-lab/references/teaching.md) · [Field guide](GUIDE.md#check-teaching) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#tutorial)

<a id="q-pair"></a>

### 05   I lose track of my partner

```text
$realism-lab Replay a handoff in my co-op
game from both views with voice muted.
Show who has the item before, during and after an interruption.
Keep the rules fixed.
Note what needs a two-person test.
```

[Read the guide](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [Field guide](GUIDE.md#check-clarity) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#pair)

<a id="q-speed"></a>

### 06   The corner comes too soon

```text
$realism-lab Keep the track and car handling.
Mark the first view of the exit and the last useful braking point.
Compare one camera change at two speeds,
with a rival in front and camera tilt reduced.
```

[Read the guide](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [Field guide](GUIDE.md#check-levels) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#speed)

↑ [Contents](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D & sprites

<a id="q-snap"></a>

### 07   A sprite jitters during a pan

```text
$realism-lab Reproduce the wobble in my sprite camera.
Hold a foot still on the screen.
Compare rounding world positions with rounding after camera subtraction.
Test a negative coordinate, a slow pan and a resize.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Field guide](GUIDE.md#check-pixels) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#snap)

<a id="q-edge"></a>

### 08   I miss the edge of a roof

```text
$realism-lab Test a short and a held jump on the tightest gap.
Mark the takeoff window and try both ends from rest and at full speed.
Report the input conditions each hint assumes.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [Field guide](GUIDE.md#guide-interface) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#edge)

<a id="q-stamp"></a>

### 09   A pickup fades into the sky

```text
$realism-lab Compare my pickup with no border and two outline widths.
Try full size and half size over the brightest frame.
Explain what the measured contrast can
tell us and what still needs a player.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/frame/) · [Field guide](GUIDE.md#check-clarity) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#stamp)

<a id="q-tiles"></a>

### 10   The tiles have seams

```text
$realism-lab Trace one seam through the tile
draw, atlas border and final display scale.
Check a negative world position and the smallest zoom.
Preserve the collision grid and show where the gap first appears.
```

[Read the guide](../../skills/realism-lab/references/pixels.md) · [Field guide](GUIDE.md#check-pixels) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#tiles)

<a id="q-attachment"></a>

### 11   An accessory shakes loose

```text
$realism-lab Attach my accessory to a named anchor in each sprite pose.
Compare walking, turning, landing and a mirrored frame at two zoom levels.
Mark the largest unintended separation.
```

[Read the guide](../../skills/realism-lab/references/pixels.md) · [Field guide](GUIDE.md#check-animation) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#attachment)

<a id="q-hint"></a>

### 12   The controls hide a landing

```text
$realism-lab Give the touch layout a safe view of the next landing.
Check two touches in both orders, a canceled gesture,
a resize during a jump and a held button on resume.
```

[Read the guide](../../skills/realism-lab/references/controls.md) · [Field guide](GUIDE.md#check-clarity) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#hint)

↑ [Contents](#contents)

<a id="topic-yard"></a>

## 13 – 18   Puzzles

<a id="q-first"></a>

### 13   A hint hides the next move

```text
$realism-lab Replay the first two moves of my puzzle.
Keep the solution and difficulty.
Find where a hint obscures a changed tile or arrives too late.
Compare one change and repeat with the hint off.
```

[Read the guide](../../studies/line/puzzles.md) · [Field guide](GUIDE.md#check-teaching) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#first)

<a id="q-target"></a>

### 14   A tap selects the wrong item

```text
$realism-lab Replay direct taps, near
misses and deliberate gaps on my busiest layout.
Count wrong actions separately from no action.
Reverse candidate order and vary the cost of a wrong choice.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/pick/) · [Field guide](GUIDE.md#check-selection) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#target)

<a id="q-costs"></a>

### 15   The target is too small

```text
$realism-lab Compare the actual selectable
object and a larger region for this action.
Count correct, wrong and missed choices under the same offsets.
Show where increasing the cost of a wrong tap reverses the decision.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [Field guide](GUIDE.md#check-selection) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#costs)

<a id="q-markers"></a>

### 16   A fast move loses its sound

```text
$realism-lab Trigger my movement cues exactly
once through slow frames and a speed change.
Compare the old and new event traces,
including seek, resume and an interrupted animation.
```

[Read the guide](../../studies/line/events.md) · [Field guide](GUIDE.md#check-markers) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#markers)

<a id="q-undo"></a>

### 17   Undo repeats a reward

```text
$realism-lab Add undo and redo for one real move.
Interrupt during animation, branch
after undo and restart from a checkpoint.
Verify board state, currency, turn counter and one-time effects.
```

[Read the guide](../../skills/realism-lab/references/history.md) · [Field guide](GUIDE.md#check-history) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#undo)

<a id="q-rails"></a>

### 18   The wheels slide on a curve

```text
$realism-lab Track both axles and the connecting rod on my tightest curve.
Measure slip and contact at speed, then reverse across the join.
Keep the real mesh and the collision proxy separate.
```

[Read the guide](../../skills/realism-lab/references/miniatures.md) · [Field guide](GUIDE.md#check-miniatures) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#rails)

↑ [Contents](#contents)

<a id="topic-play"></a>

## 19 – 24   Gameplay

<a id="q-controls"></a>

### 19   My jump never happens

```text
$realism-lab Reproduce a missed jump.
Test short taps at 30, 60 and 120 Hz, then delay delivery.
Show lost, late and unintended jumps before and after one fix.
```

[Read the guide](../../studies/route/handling.md) · [Field guide](GUIDE.md#guide-interface) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#controls)

<a id="q-interrupt"></a>

### 20   Two warnings cover each other

```text
$realism-lab Replay two simultaneous cues on
my smallest screen with captions and large text.
Keep the urgent action legible.
Test a long binding, a touch thumb and an interruption.
Report hidden text, overlaps and response time.
```

[Read the guide](../../studies/moon/navigation.md) · [Field guide](GUIDE.md#guide-feedback) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#interrupt)

<a id="q-interaction"></a>

### 21   A failed action still works

```text
$realism-lab Trace a Use press from just
before landing to its last eligible tick.
Count contradictory messages and accidental actions after pause.
Report what a real miss costs in time.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [Field guide](GUIDE.md#check-feedback) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#interaction)

<a id="q-bindings"></a>

### 22   Remapping breaks a control

```text
$realism-lab Test binding conflicts,
cancellation, reset and reconnect in this project.
Update the actual control prompts.
Make sure a menu press never triggers a gameplay action.
```

[Read the guide](../../skills/realism-lab/references/controls.md) · [Field guide](GUIDE.md#check-controls) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#bindings)

<a id="q-deck"></a>

### 23   I slide off a moving deck

```text
$realism-lab Walk straight off a moving platform and jump from its edge.
Compare support, relative drift, departure speed
and landing position across tick rates and a turn.
```

[Read the guide](../../studies/landing/transfer.md) · [Field guide](GUIDE.md#check-platforms) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#deck)

<a id="q-loop"></a>

### 24   I lose the goal after a retry

```text
$realism-lab Replay a success, a failure and a retry during feedback.
Check when the goal, result and next action become readable.
Fix one stale cue without changing checkpoint or reward rules.
```

[Read the guide](../../skills/realism-lab/references/feedback.md) · [Field guide](GUIDE.md#check-play) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#loop)

↑ [Contents](#contents)

<a id="topic-ui"></a>

## 25 – 30   Camera & UI

<a id="q-framing"></a>

### 25   A prop hides the player

```text
$realism-lab Sweep the player's outline across
the nearest occluder in portrait and landscape.
Compare the centre ray with edge visibility.
Adjust framing, then measure preview
time and inspect the first obstructed frame.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [Field guide](GUIDE.md#check-clarity) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#framing)

<a id="q-camera"></a>

### 26   The camera clips through walls

```text
$realism-lab Record an inside corner,
a low doorway and a turn beside a wall.
Compare a center ray with a camera sweep.
Count clipped corners and time the return to normal distance.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [Field guide](GUIDE.md#check-camera) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#camera)

<a id="q-readability"></a>

### 27   The HUD disappears in sunlight

```text
$realism-lab Check the HUD over bright and dark gameplay.
Keep one action and one goal readable at
phone size, 200% text zoom and without color.
Preserve keyboard and touch controls.
```

[Read the guide](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [Field guide](GUIDE.md#check-hud) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#readability)

<a id="q-marker"></a>

### 28   The marker covers my character

```text
$realism-lab Replay one jump and a sharp turn.
Keep the waypoint off my character and the controls.
Count overlaps, hidden frames and
abrupt moves, then show the worst transition.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [Field guide](GUIDE.md#check-clarity) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#marker)

<a id="q-glyph"></a>

### 29   Small text looks blurry

```text
$realism-lab Capture the smallest key prompt in
portrait and landscape at two pixel densities.
Compare font rasterization at fixed display size.
Report both sharper and worse cases, and check text fit after a rebind.
```

[Read the guide](../../studies/docks/type.md) · [Field guide](GUIDE.md#check-hud) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#glyph)

<a id="q-focus"></a>

### 30   I get stuck in a menu

```text
$realism-lab Complete the options flow using only the controller.
Restore focus after Back, let a second device recover from
disconnect, and check that closing the menu cannot fire a gameplay action.
```

[Read the guide](../../skills/realism-lab/references/menus.md) · [Field guide](GUIDE.md#check-menus) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#focus)

↑ [Contents](#contents)

<a id="topic-world"></a>

## 31 – 36   3D world

<a id="q-hinge"></a>

### 31   Armor clips mid-animation

```text
$realism-lab Check one articulated part through a complete
cycle, including imported in-between poses and the return.
Measure clearance with units.
Keep the silhouette and recheck the nearest joint after one change.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [Field guide](GUIDE.md#check-clearance) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#hinge)

<a id="q-gait"></a>

### 32   The feet skate in a turn

```text
$realism-lab Compare speed-matched
strides and a planted foot on a moving platform.
Measure local slip through a straight walk and a turn.
Check toe-off, a step off the edge and the knee at full extension.
```

[Read the guide](../../studies/docks/gait.md) · [Field guide](GUIDE.md#check-stride) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#gait)

<a id="q-contact"></a>

### 33   Objects float above the floor

```text
$realism-lab Find one prop that floats or sinks.
Measure the signed support gap over a turn.
Test a fitted shape before changing the shadow, and show the worst pose.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/ground.html) · [Field guide](GUIDE.md#check-space) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#contact)

<a id="q-surface"></a>

### 34   Metal looks like plastic

```text
$realism-lab Audit the material on a hero prop.
Keep the camera, exposure and light fixed.
Change one channel, capture the
difference and recheck from a grazing angle.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [Field guide](GUIDE.md#check-surface) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#surface)

<a id="q-budget"></a>

### 35   The silhouette pops at a distance

```text
$realism-lab Compare two mesh levels on a repeatable camera route.
Check the most visible mismatch and one contact.
Keep the triangle cap fixed and test a new angle after the change.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/mesh.html) · [Field guide](GUIDE.md#check-geometry) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#budget)

<a id="q-skyline"></a>

### 36   The skyline loses its shape

```text
$realism-lab Keep the terrain triangle count fixed.
Compare the skyline from the landing point and two new viewpoints.
Measure walkable surface errors separately before choosing the mesh.
```

[Read the guide](../../studies/docks/ridge.md) · [Field guide](GUIDE.md#check-geometry) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#skyline)

↑ [Contents](#contents)

<a id="topic-turn"></a>

## 37 – 42   Aim

<a id="q-deadzone"></a>

### 37   Small diagonals vanish

```text
$realism-lab Measure drift with the stick at rest.
Compare a circular and a per-axis dead
zone using the same trace in my game.
Count missed turns and show where an intentional diagonal first changes.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [Field guide](GUIDE.md#check-look) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#deadzone)

<a id="q-aimzoom"></a>

### 38   Zoom breaks my aim

```text
$realism-lab Compare two sensitivity rules
at my widest and narrowest field of view.
Test a short correction near the reticle
and a fast turn to the same world target.
Show the tradeoff before tuning the default.
```

[Read the guide](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [Field guide](GUIDE.md#check-look) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#aimzoom)

<a id="q-delta"></a>

### 39   A mouse turn depends on FPS

```text
$realism-lab Log pointer deltas and stick samples separately.
Reproduce a turn at two draw rates with one long frame.
Check total angle, peak step, paused
input and the first turn after focus returns.
```

[Read the guide](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [Field guide](GUIDE.md#guide-camera) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#delta)

<a id="q-pinch"></a>

### 40   The pinch drifts off target

```text
$realism-lab Keep the object under my
pinch during a moving two-finger zoom.
Try a second touch near a control, a
canceled touch, a resize and a zoom limit.
Check the remaining finger for an unintended swipe.
```

[Read the guide](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [Field guide](GUIDE.md#guide-camera) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#pinch)

<a id="q-catchup"></a>

### 41   One hitch swings the camera

```text
$realism-lab Force three simulation
steps before one draw and aim during the gap.
Count applications of the input, record the direction used
for the action and verify that the reticle agrees with it.
```

[Read the guide](../../studies/look/) · [Field guide](GUIDE.md#guide-camera) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#catchup)

<a id="q-railaim"></a>

### 42   The stick drifts off a ledge

```text
$realism-lab Compare two input curves on
a narrow walkway and a fine camera turn.
Keep the same raw trace.
Record drift from the ledge and the smallest deliberate turn.
Give the two actions separate settings if the evidence supports it.
```

[Read the guide](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [Field guide](GUIDE.md#guide-interface) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#railaim)

↑ [Contents](#contents)

<a id="topic-sound"></a>

## 43 – 48   Sound

<a id="q-doorway"></a>

### 43   Sound points through a wall

```text
$realism-lab Trace two paths from a sound to the listener in my level.
Move one door and compare the apparent direction, gain and caption.
Draw the route and name the approximation.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Field guide](GUIDE.md#check-hearing) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#doorway)

<a id="q-sync"></a>

### 44   A splash sounds early

```text
$realism-lab Measure a visual contact and
the onset of its effect at two playback speeds.
Log the event time, scheduled sample and first visible frame.
Keep audio hardware latency separate.
```

[Read the guide](../../studies/reed/film/sound.md) · [Field guide](GUIDE.md#check-contact) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#sync)

<a id="q-cue"></a>

### 45   A footstep disappears

```text
$realism-lab Preserve every intended footstep across a hitch.
Cover a loop boundary, a pause, a seek,
an exact endpoint and a reverse traversal.
Show that each audible cue fires once.
```

[Read the guide](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [Field guide](GUIDE.md#check-markers) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#cue)

<a id="q-caption"></a>

### 46   The cue needs a caption

```text
$realism-lab Turn one essential sound into an
actionable visual cue with direction and duration.
Try it with the sound muted, while
turning and during two overlapping events.
Check that the caption obeys the same visibility rules.
```

[Read the guide](../../skills/realism-lab/references/hearing.md#render-and-caption) · [Field guide](GUIDE.md#check-access) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#caption)

<a id="q-doorloop"></a>

### 47   A hum switches sides

```text
$realism-lab Stabilize the apparent
source direction near two similar openings.
Count route changes during a slow crossing, then close the active route.
Measure any delay before the new path takes over.
```

[Read the guide](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [Field guide](GUIDE.md#check-hearing) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#doorloop)

<a id="q-cutcue"></a>

### 48   A sound repeats at a cut

```text
$realism-lab Match an effect to this retimed camera edit.
Mark source time, output frame and audio sample.
Test an event exactly at a cut and
another one repeated from a different angle.
```

[Read the guide](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [Field guide](GUIDE.md#check-markers) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#cutcue)

↑ [Contents](#contents)

<a id="topic-capture"></a>

## 49 – 54   Photography

<a id="q-expose"></a>

### 49   Save the shot I saw

```text
$realism-lab Build a photo mode for my game.
Save the last completed draw without the HUD.
Test a turn, a blink and a resize at release.
Show me the saved image and the exact view used for scoring.
```

[Read the guide](../../studies/reed/shutter.md) · [Field guide](GUIDE.md#check-shutter) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#expose)

<a id="q-pupil"></a>

### 50   Keep the subject in focus

```text
$realism-lab Build a focus test for my camera.
Put a bright background behind a dark
subject and a narrow obstacle near the lens.
Compare two apertures with fixed
exposure and repeat in portrait orientation.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [Field guide](GUIDE.md#check-optics) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#pupil)

<a id="q-stroke"></a>

### 51   A wing seems to stop

```text
$realism-lab Test a fast repeated motion at
three frame rates and on a frame with a hitch.
Trace the phase of one visible point.
Try a timing change and a shading change
separately, then compare the result in motion.
```

[Read the guide](../../studies/reed/cadence.md) · [Field guide](GUIDE.md#guide-transfer) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#stroke)

<a id="q-spray"></a>

### 52   A drop sticks in midair

```text
$realism-lab Make this effect separate cleanly from its moving parent.
Include rotation at the release point.
Freeze the object, move the camera alone and check the
particle against the surface on both sides of contact.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/reed/film.html#spray) · [Field guide](GUIDE.md#check-release) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#spray)

<a id="q-join"></a>

### 53   The edit jumps

```text
$realism-lab Take the hardest camera transition in this game.
Compare a cut and a continuous move on identical simulation frames.
Track an eye or a handle through both
and check the first moment I can act again.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/reed/film.html#cuts) · [Field guide](GUIDE.md#guide-camera) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#join)

<a id="q-carriers"></a>

### 54   The model folds on export

```text
$realism-lab Compare a single moving mesh with a grouped rig.
Use the same source poses, a fixed shape budget and fresh sample times.
Show the worst tip error and any flipped normals.
Measure the file size and try the target reader.
```

[Read the guide](../../skills/realism-lab/references/carrier.md) · [Field guide](GUIDE.md#check-carrier) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#carriers)

↑ [Contents](#contents)

<a id="topic-graphics"></a>

## 55 – 60   Rendering

<a id="q-mirror"></a>

### 55   Reflections look painted on

```text
$realism-lab Keep roughness, light and camera fixed.
Compare a distant probe with a local
reflection at a contact point and a raised edge.
Check which angles got worse, off-screen objects and frame cost.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [Field guide](GUIDE.md#check-mirror) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#mirror)

<a id="q-bounce"></a>

### 56   My room looks flat

```text
$realism-lab Compare one environment map
with a local reflection and indirect light.
Remove one contribution at a time.
Show a moving edge and the worst camera angle, then check the GPU cost.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/lens.html) · [Field guide](GUIDE.md#guide-space) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#bounce)

<a id="q-water"></a>

### 57   The water reflects the wrong thing

```text
$realism-lab Check a planar reflection from low, high and oblique views.
Isolate submerged geometry and confirm that
a clip keeps every visible part above water.
Test the regular view and shadow pass too.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [Field guide](GUIDE.md#check-environment) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#water)

<a id="q-trees"></a>

### 58   Trees shimmer when I move

```text
$realism-lab Compare flat and layered foliage at the actual pixel height.
Match alpha cutoffs, scrub a short pan and
evaluate still coverage and frame changes separately.
```

[Read the guide](../../studies/docks/canopy.md) · [Field guide](GUIDE.md#check-temporal) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#trees)

<a id="q-history"></a>

### 59   Moving objects leave trails

```text
$realism-lab Replay the same movement with history on and off.
Compare the actor, its background and the first frame after it stops.
Report ghosting and flicker separately.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [Field guide](GUIDE.md#check-temporal) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#history)

<a id="q-cost"></a>

### 60   A cheaper effect is still slow

```text
$realism-lab Record alternating
performance samples on a repeatable game route.
Compare GPU work, full frame intervals and missed budgets.
Include the worst scene, the image tradeoff and any untested hardware.
```

[Read the guide](../../studies/docks/budget.md) · [Field guide](GUIDE.md#check-evidence) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#cost)

↑ [Contents](#contents)

<a id="topic-npc"></a>

## 61 – 66   NPCs

<a id="q-bell"></a>

### 61   A guard ignores a decoy

```text
$realism-lab Reproduce a missed distraction.
Vary source position and tick independently.
Log the path and hearing limit, then
separate delivery, turning and capture.
Compare with no sound across patrol phases.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [Field guide](GUIDE.md#check-hearing) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#bell)

<a id="q-eyes"></a>

### 62   The guard sees through walls

```text
$realism-lab Replay two hidden exits behind the same wall.
Hold cues and seed fixed.
Find the first differing aim, marker, path request or body step.
Check that the guard reacts when it sees me again.
```

[Read the guide](../../studies/watch/README.md#two-hidden-turns) · [Field guide](GUIDE.md#check-detection) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#eyes)

<a id="q-sight"></a>

### 63   A visible target disappears

```text
$realism-lab Compare a chest ray, a grid
and visible surface samples at the same cover.
Log complete misses with half the silhouette exposed.
Rotate the view and count alert changes, too.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [Field guide](GUIDE.md#check-detection) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#sight)

<a id="q-suspicion"></a>

### 64   I get caught behind cover

```text
$realism-lab Record the last fresh observation and the first alert.
Shift the sampling clock, then compare
confirmation on alert with refreshing on door motion.
Report missed detections and peak ray cost.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [Field guide](GUIDE.md#check-actors) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#suspicion)

<a id="q-reset"></a>

### 65   An NPC moves after a restart

```text
$realism-lab Delay a path reply across a reset.
Record request, return, activation and motion after reset.
Reject stale replies and prove a fresh goal still works.
```

[Read the guide](../../studies/watch/moving.md) · [Field guide](GUIDE.md#check-replay) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#reset)

<a id="q-chase"></a>

### 66   My companion keeps turning back

```text
$realism-lab Replay a moving target with delayed paths.
Compare cancellation, a distance threshold, restarting and a swept join.
Measure reversals, time to catch up and cuts through cover.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [Field guide](GUIDE.md#check-path) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#chase)

↑ [Contents](#contents)

<a id="topic-choices"></a>

## 67 – 72   Choices

<a id="q-wager"></a>

### 67   A choice feels like a guess

```text
$realism-lab Find one choice in this project that can feel like a guess.
Compare the legal moves and the information the player has at commitment.
Try one extra clue and replay both outcomes without a hint.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [Field guide](GUIDE.md#check-economy) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#wager)

<a id="q-shortage"></a>

### 68   A craft locks the next task

```text
$realism-lab Reproduce one crafting or
shopping decision that blocks the next task.
Find the smallest group competing for the remaining items.
Show the shortage before payment, then try an alternative and a refund.
```

[Read the guide](../../skills/realism-lab/references/inventory.md) · [Field guide](GUIDE.md#check-inventory) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#shortage)

<a id="q-practice"></a>

### 69   Two orders look the same

```text
$realism-lab Take two similar orders or objectives from my game.
Make their one important difference
readable at a glance without relying on color.
Test long text, a narrow screen and a rapid switch.
```

[Read the guide](../../skills/realism-lab/references/clarity.md) · [Field guide](GUIDE.md#check-genres) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#practice)

<a id="q-tactic"></a>

### 70   A disabled option looks usable

```text
$realism-lab Find a disabled action that looks active.
Keep the eligibility rule.
Make the reason clear with touch, keyboard and controller.
Check that the cue and focus update as the action becomes available.
```

[Read the guide](../../skills/realism-lab/references/menus.md) · [Field guide](GUIDE.md#check-menus) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#tactic)

<a id="q-promise"></a>

### 71   A choice leaves no trace

```text
$realism-lab Use two existing branches of a later scene.
Make the earlier choice clear in one line, prop or journal entry.
Keep the story fixed.
Test undo, replay and an old save with no choice on record.
```

[Read the guide](../../skills/realism-lab/references/stories.md) · [Field guide](GUIDE.md#check-stories) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#promise)

<a id="q-invite"></a>

### 72   A link replaces my save

```text
$realism-lab Test entering an
invitation or replay over an unfinished level.
Compare cancel and accept through a reload, a repeated link and a bad ID.
Keep the old checkpoint until the new start is accepted.
```

[Read the guide](../../skills/realism-lab/references/history.md) · [Field guide](GUIDE.md#check-history) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#invite)

↑ [Contents](#contents)

<a id="topic-access"></a>

## 73 – 78   Access

<a id="q-switch"></a>

### 73   Play with a single switch

```text
$realism-lab Make the main route playable with one button in this project.
Include failure, undo, changed settings and the last screen.
Test a held press and interrupted focus.
Report simulated coverage and what still needs a person.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [Field guide](GUIDE.md#check-access) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#switch)

<a id="q-large"></a>

### 74   Some labels get cut off

```text
$realism-lab Test the smallest supported
display with larger text and long translated labels.
Reflow one crowded screen while keeping the
active value, consequence and way back together.
Check keyboard and touch.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [Field guide](GUIDE.md#check-locale) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#large)

<a id="q-paperink"></a>

### 75   Text disappears in motion

```text
$realism-lab Find a moment where moving scenery hides an instruction.
Measure the background behind the glyphs if possible.
Compare two local fixes at the same camera time,
then retest an unedited scene and disabled controls.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [Field guide](GUIDE.md#check-hud) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#paperink)

<a id="q-reader"></a>

### 76   Menus advance too soon

```text
$realism-lab Trace the longest message,
scroll, skip and resume in this game.
Let me control reading speed with my existing input.
Check focus after opening settings, returning and finishing the last line.
```

[Read the guide](../../studies/tea/switch.md) · [Field guide](GUIDE.md#check-access) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#reader)

<a id="q-quiet"></a>

### 77   The game moves too much

```text
$realism-lab Add a reduced-motion route to one existing sequence.
Keep decisions and cues intact when the
camera stops or a transition is skipped.
Test switching mid-action, pausing and retrying with sound off.
```

[Read the guide](../../skills/realism-lab/references/access.md) · [Field guide](GUIDE.md#guide-interface) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#quiet)

<a id="q-words"></a>

### 78   An alert relies on sound

```text
$realism-lab Reproduce one timed warning with sound muted.
Preserve identity, urgency and direction where relevant.
Compare the time left to act, caption
collisions and the behavior behind cover.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Field guide](GUIDE.md#check-feedback) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#words)

↑ [Contents](#contents)

<a id="topic-motion"></a>

## 79 – 84   3D motion

<a id="q-seating"></a>

### 79   A prop floats above a dish

```text
$realism-lab Seat a loose prop on a curved surface in this scene.
Compare a pivot placement and a triangle contact fit.
Show the contact from a low angle.
Check the exported mesh, a simpler LOD and whether the pose could tip.
```

[Read the guide](../../studies/tea/placement.md) · [Field guide](GUIDE.md#check-space) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#seating)

<a id="q-jet"></a>

### 80   A pour feels weightless

```text
$realism-lab Follow one moving effect from release to impact in my game.
Keep the timing of the visible path, sound and amount received consistent.
Check pause, slow playback, a missed
target and skipping without paying twice.
```

[Read the guide](../../studies/tea/pouring.md) · [Field guide](GUIDE.md#check-pouring) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#jet)

<a id="q-fold"></a>

### 81   A moving surface turns black

```text
$realism-lab Inspect a deforming object after export.
Compare positions and normals in the
source and target engine at the same times.
Try a different base pose if appropriate.
Check the nearest view, two times between keys and the cost.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/reed/model.html#poses) · [Field guide](GUIDE.md#check-morphs) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#fold)

<a id="q-joints"></a>

### 82   Linked parts drift apart

```text
$realism-lab Reduce a rigid animation
in this project without losing a contact.
Compare all keys, automatic reduction and a
few protected events in the actual destination.
Report the worst gap and the frame it occurs on.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [Field guide](GUIDE.md#check-keys) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#joints)

<a id="q-flare"></a>

### 83   Gloss hides the action

```text
$realism-lab Separate color, roughness, normal detail and
reflection in the material that draws the most attention.
Keep exposure fixed.
Show a comparison at game distance, in motion and under a second light.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [Field guide](GUIDE.md#guide-space) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#flare)

<a id="q-warmup"></a>

### 84   One animation hitches once

```text
$realism-lab Capture the first use and the next use of one frame hitch.
Follow the worst gap into the game, UI and rendering work around it.
Compare two likely causes separately.
Report startup and memory costs alongside frame timing.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [Field guide](GUIDE.md#check-evidence) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#warmup)

↑ [Contents](#contents)

<a id="topic-combat"></a>

## 85 – 90   Combat

<a id="q-swing"></a>

### 85   A fast swing misses

```text
$realism-lab Replay one attack at two sample rates and start phases.
Overlay the tested shape and the actual weapon.
Count missed contacts and false hits on the inside of the turn.
Propose the cheapest fix that preserves the safe dodge.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/arc/) · [Field guide](GUIDE.md#check-impact) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#swing)

<a id="q-dodge"></a>

### 86   A clean dodge takes damage

```text
$realism-lab Save a dodge just outside the weapon.
Compare broad-phase candidates with
confirmed contact, including vertical separation.
Test a near hit, a near miss and the
first tick after invulnerability ends.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [Field guide](GUIDE.md#check-impact) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#dodge)

<a id="q-double"></a>

### 87   One blow hits me twice

```text
$realism-lab Log attack, actor, part and time through one damaging beat.
Reverse the candidate order, add a
second collider and replay after a cancel.
Keep intentional multi-hit attacks working.
```

[Read the guide](../../skills/realism-lab/references/strike.md) · [Field guide](GUIDE.md#check-strike) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#double)

<a id="q-graze"></a>

### 88   A graze changes after import

```text
$realism-lab Reproduce a grazing hit in the target engine.
Compare the original pose with the numbers that reach collision.
Separate input rounding from the query
itself, and preserve any unresolved time window.
```

[Read the guide](../../studies/impact/space.md) · [Field guide](GUIDE.md#check-transfer) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#graze)

<a id="q-many"></a>

### 89   A crowded fight stalls

```text
$realism-lab Measure one swing against
small and large groups in open and tight spaces.
Compare direct checks with a filter covering the motion of both sides.
Track lost hits, survivors, setup and total time.
```

[Read the guide](../../studies/impact/crowd.md) · [Field guide](GUIDE.md#check-evidence) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#many)

<a id="q-parry"></a>

### 90   A late guard saves me

```text
$realism-lab Replay one attack with guard
opening just before, on and after contact.
Log hit, parry or uncertainty.
Check that a late block cannot erase earlier
damage, then test cancellation at the boundary.
```

[Open demo](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [Field guide](GUIDE.md#check-strike) · [Browse on the web](https://dlcksghl159.github.io/realism-lab/prompts/#parry)

↑ [Contents](#contents)
