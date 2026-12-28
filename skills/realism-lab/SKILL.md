---
name: realism-lab
description: Build, playtest and improve 3D games and interactive scenes in the user's engine. Use for playable prototypes, game feel, keyboard, controller and touch input, remapping, input latency, movement and collision, melee attacks, hit detection, moving platforms, NPC perception, spatial audio and directional captions, pursuit, navigation and stealth, third-person cameras, HUD readability, wayfinding, menu UX and accessibility, feedback and sound timing, articulated props, animation clearance and key reduction, foot placement and two-bone IK, character contact, lighting, triangle budgets and LOD, glTF and PBR materials, photorealism, motion artifacts, frame pacing and controlled comparisons. Applies to WebGL, Three.js, Godot, Unity, Unreal and Blender asset work. Skip unrelated web layouts, general coding and image retouching.
---

# Realism Lab

Work in the user's engine, art direction and language. Deliver the improvement or the requested diagnosis, with the smallest useful piece of evidence. Do not depend on this skill's source repository or a network connection.

## Choose a starting point

- **A new game or a new mechanic.** Use [playable development](references/play.md). Pick one player decision, implement its full loop with an end state and a quick retry, and run it. Block out the route, camera and interface together. Test the least convenient supported device. Then improve the [scene](references/build.md) at the distance the player actually sees.
- **An existing game.** Reproduce the reported problem on a saved input sequence or a short route. Separate game state, animation, camera, interface, sound and rendering. Find the earliest stage where the expected result diverges. Make the smallest change that survives the original test and a new case.
- **A reference or design request.** Offer a concrete pattern, what it depends on, an implementation in the user's engine, a failure case and a check. Respect a request for analysis only. Avoid adding unrelated mechanics, libraries or asset packs.

Do not require a photorealistic style. Honor stylized silhouettes, readability, intended timing and deliberate exaggeration. Keep essential feedback in more than one channel. Separate mechanical measurements from a player's judgment of comfort or fun.

## Choose the test

1. Inspect the local project, versions, renderer, target device, available captures and performance constraints. Locate the path from source asset through import settings to the final frame. Respect local project instructions and existing edits.
2. Pick a task the player performs and its usual viewing distance. State a visible failure and a way to disprove the leading explanation. A screenshot supports hypotheses. Request a short path only when motion evidence would change the decision and cannot be captured locally.
3. If starting from nothing, build a small playable or inspectable slice. Include a scale anchor, a near contact, grazing light, a moving viewpoint and a fallback for the intended hardware. Preserve stylization and readability. Use original or cleared assets and record sources. See [building a slice](references/build.md).

## Route from the symptom

Read only the relevant pages. Prefer fixing lost information at its source.

| Observation | First test | Next |
| --- | --- | --- |
| Goal, retry or tutorial is unclear | Give a fresh player the goal. Observe the first action and first recovery without explaining the controls. | [Game loop and playtest](references/play.md) |
| Slow response, missed tap, unwanted double action | Separate event, handler, tick, decision and presentation. Replay with a delayed edge. | [Input edges and timing](references/controls.md#carry-a-short-press-to-a-fixed-tick) |
| The UI reports a miss and then the action succeeds | Track one press through eligibility, expiry, cancellation and consumption. | [Pending commands](references/controls.md#when-a-press-is-still-pending) |
| A binding is lost or both the menu and player act | Trace the owner and profile for one action, then repeat after cancel and reload. | [Change controls](references/controls.md#change-bindings-safely) |
| Snags on stairs, slide at corners, jump changes by frame | Log desired movement and actual sweep. Test a slope, edge and moving support. | [Movement](references/play.md#movement-and-collision) |
| Camera cuts through walls or hides the goal | Plot the near-plane corners and recheck the smoothed pose. | [Camera clearance](references/camera.md) |
| HUD is hard to read | Check the brightest and darkest backgrounds, enlarged text and simultaneous alerts. | [Text and prompts](references/hud.md#check-the-background-under-the-letters) |
| Menus lose focus or Back lands on the wrong control | Replay one return trip, then audit the active layer with arrows alone. | [Menu navigation](references/menus.md) |
| Waypoint hides the player or jumps across the screen | Project the carried item and arrow. Count gaps as well as overlaps. | [Place a marker](references/hud.md#place-one-world-marker) |
| A guard ignores a visible target or detects a player after cover | Compare actual exposed pixels with sight checks. Shift a peek by every sensing phase. | [Partial cover and alert timing](references/detection.md) |
| An attack or search light reaches outside its warning | Project a binary reference. Inspect false safe samples, shared edges and depth. | [Warning footprint](references/detection.md#draw-the-warning) |
| The quiet route feels riskier | Separate movement speed from sound reports and replay the patrol at several starting phases. | [Compare routes](references/detection.md#test-two-ways-across-the-same-room) |
| A sound points through cover or jumps between doors | Test the apparent direction, the guard’s goal and a muted run. Interrupt the route with a closed door. | [Hearing and direction](references/hearing.md) |
| A guard tracks through a wall or forgets a noise | Change only the hidden route. Compare aim and UI until the next observation. Check response separately. | [NPC evidence](references/actors.md) |
| Chasing actor stalls, steps back or moves after reset | Compare the submission pose with the pose on reply. Keep the target moving and the requests delayed. | [Path following](references/path.md) |
| A swing misses between frames or reaches past a guard | Replay the active span, including the start, against a moving target. Compare contact time and decisions at several frame phases. | [Rotating attacks](references/impact.md) |
| Weak impact, late sound, implausible reaction | Record contact, state, sound, pose, aim and recovery on a common timeline. | [Feedback and actors](references/play.md#feedback-sound-and-animation) |
| Feet slip or a prop separates after export | Reload the clip. Measure joint separation and planted markers between keys and again after removing keys. | [Animation export](references/keys.md) |
| Detail vanishes or a mesh pops at distance | Check imported counts, object IDs, depth and support at the switch and on a new camera route. | [Geometry budget](references/geometry.md) |
| Looks miniature, weightless or too clean | View a known-size reference and the unlit silhouette. Trace one load-bearing contact. | [Geometry and lighting](references/space.md) |
| Prop floats, clips or hops when rotated | Check signed distance to the real support. Compare the original box, a fitted proxy and the transformed vertices. | [Rigid contact](references/space.md#measure-rigid-contact-before-changing-light) |
| Raised text casts a second outline or sinks into a curved label | Trace from the rear of the lettering to its intended backing. Inspect residuals after a rigid move. | [Small relief](references/space.md#check-attached-detail) |
| Black mirror, glowing corner, flat light | Lock exposure, separate diffuse and specular, move the reflected source off camera. | [Geometry and lighting](references/space.md) |
| Light changes in jumps, doubled shadows, black dial under glass | Freeze the receiver. Separate display transforms, probe placement, visibility and transmission. | [Light states and glass](references/space.md#reuse-lighting-without-duplicating-shadows) |
| Swirling detail disappears, clips or rings | Return a known field to the starting pose. Check transport before adding detail. | [Transport](references/temporal.md#when-the-surface-pattern-moves) |
| Plastic metal, wrong relief, missing holes | Check channel roles and normals at mip zero. Read local glTF descriptors if present. | [Surface intake](references/surface.md) |
| Wrong brushed reflection, rotating streaks | Check the tangent frame, a quarter turn and a new light before fitting another lobe. | [Directional response](references/surface.md#when-the-reflection-stretches-along-a-surface) |
| Square leaves, shrinking tree line, waxy plants | Split near opacity, distance filtering, backlight and motion into separate checks. | [Surface intake](references/surface.md) |
| Constant wet gloss or reflections swimming | Separate porous darkening, water coverage and reflection validity. | [Water and landscape](references/environment.md) |
| Glints, trails, ghost limbs, disocclusion | Compare stationary and moving clips, history reset and velocity passes. | [Motion stability](references/temporal.md) |
| Sliding on a lift, missing a ferry, thrown off a turntable | Check the support frame, then carry, departure and reacquisition. Give motion one owner. | [Platforms](references/platforms.md) |
| A lid, lever or armor plate clips only while moving | Check the path between keys, a known bad pose and a connection that must survive the fix. | [Joint clearance](references/clearance.md) |
| Feet snap in a turn or the player sticks in a corner | Save the movement left after collision. Check the velocity on the next tick and measure the solved ankle, including during a reversal. | [Steps and wall response](references/stride.md) |
| Sliding feet, stiff characters, late impacts | Inspect markers relative to the support, clip phase, contacts and response timing. | [Embodiment](references/contact.md) |
| High FPS but judder, spikes, expensive candidates | Capture matched frame intervals, CPU submit and GPU time separately. | [Measurement](references/evidence.md) |

If symptoms overlap, order checks by reach and reversibility. Repair a broken UV set before changing a shader. A perfect still does not clear a temporal failure. For a production change look for a second scene, a different asset or a contrary lighting angle.

## Make and test the change

- For implementation requests, modify the real project with a reversible patch or a variant. Save the original view first. For analysis alone, leave source assets untouched.
- Lock the scene, replay, pose, camera, light, exposure, output transform, dimensions, random seed and quality settings outside the stated treatment. Test one lever per pair. Mark grouped changes as bundles and isolate a contributor before assigning cause.
- Match the target runtime. Judge the frame at normal speed and size, then inspect a crop and one stress case. Compare with a physical reference, higher-quality render or declared artistic goal as appropriate. Document what the reference cannot prove.
- Recheck cost on the actual path. Label offline renders, analytic simulations, descriptor hints and measured timings separately. Keep a cheap fallback. If evidence disagrees, report the regression and scope or revert only your own experimental change. Never turn one successful preset into a universal default.

## Use local tools when they answer the question

Run scripts relative to this skill directory. Use Python 3.10+ and the project's existing environment. All tools are local and opt-in. See [input formats and examples](references/evidence.md) before preparing data.

| Tool | Purpose | Extras |
| --- | --- | --- |
| `scripts/sight.py` | [Pick points on the actual surface](references/detection.md#choose-surface-points-offline) | NumPy |
| `scripts/footprint.mjs` | [Build a flat warning mesh with shared corners](references/detection.md#draw-the-warning) | JavaScript module and a radial fragment test |
| `scripts/exposure.mjs` | [Integrate nine observations and confirm a first alert](references/detection.md#make-the-last-tick-count) | JavaScript modules |
| `scripts/hearing.mjs`, `scripts/pan.mjs` | [Trace a sound and pan one mono cue](references/hearing.md) | JavaScript modules, Web Audio for playback |
| `scripts/witness.py` | [Check two hidden routes](references/actors.md#fork-a-recording) | None |
| `scripts/track.mjs`, `track_xz.gd`, `TrackXZ.cs`, `track_xz.hpp` | [Finite memory for delivered reports](references/actors.md#one-example-of-finite-memory) | JavaScript, Godot 4.8, C# or C++17 |
| `scripts/route_queue.gd` | [Keep a valid route while waiting for the next](references/path.md#godot-queue-example) | Godot 4.8 |
| `scripts/input.mjs` | Ordered local action timestamps and pause accounting | JavaScript modules |
| `scripts/intent.mjs` | [Keep one terminal result per interaction](references/controls.md#when-a-press-is-still-pending) | JavaScript modules |
| `scripts/bindings.mjs`, `scripts/ticks.mjs` | [Conflict checks, fixed ticks and buffered jumps](references/controls.md) | JavaScript modules |
| `scripts/stride.mjs`, `scripts/planes.mjs` | [Plan alternating steps, solve two links and resolve simultaneous contacts](references/stride.md) | JavaScript modules |
| `scripts/motor.mjs` | [Sweep and slide a disk on a flat plane](references/controls.md#stop-at-the-surface) | JavaScript modules |
| `scripts/boom.mjs`, `scripts/lead.mjs`, `scripts/cover.mjs` | [Near-plane clearance, recovery and static coverage](references/camera.md) | JavaScript modules |
| `scripts/bearing.gd`, `scripts/waypoint.gd` | [Project and place a direction cue](references/hud.md#stop-a-waypoint-flipping-near-the-camera) | Godot 4.8, perspective |
| `scripts/focus.mjs` | [Directional focus, return paths and stick repeats](references/menus.md#check-the-graph) | JavaScript module |
| `scripts/marker.mjs` | [Fit a label around other controls](references/hud.md#place-one-world-marker) | JavaScript module |
| `scripts/hud.py` | [Check contrast under glyphs in captured frames](references/hud.md#check-the-background-under-the-letters) | NumPy, Pillow |
| `scripts/ink.py` | [Compare scaled type or icon masks to an area-reduced reference](references/hud.md#check-the-glyphs-at-display-size) | Pillow |
| `scripts/rigid_player.gd` | [Reset a reused rigid model without moving its owner](references/keys.md#restart-a-rigid-action-in-godot) | Godot 4.8 |
| `scripts/keys.mjs` | [Choose keys by local angle or marker position and preserve events](references/keys.md#choose-which-keys-to-keep) | JavaScript module |
| `scripts/swing.mjs` · `scripts/swing.gd` · `scripts/swing_gate.gd` | [Trace a turning capsule and filter candidates](references/impact.md#trace-the-active-span) | JavaScript or Godot 4.8 |
| `scripts/shells.mjs` | [Bound nested surfaces around a fixed pivot](references/clearance.md#nested-rigid-parts) | JavaScript module |
| `scripts/clearance.py` | [Sample evaluated mesh pairs and list unchecked pairs](references/clearance.md#sample-surfaces-in-blender) | Blender 4.5.11 |
| `scripts/gltf_audit.py` | Descriptor signals, UVs, tangents and anisotropic widths | None |
| `scripts/allocate.py` | Pick one measured geometry level per group under a triangle cap | None |
| `scripts/visibility.py` | Score matched depth and ID passes and build a [tier table](references/geometry.md#measure-from-captures) | NumPy |
| `scripts/ground.py` | Rigid glTF plane gap, optional placed copy or support points for `scripts/support.mjs` | NumPy, optional SciPy for hulls |
| `scripts/relief.py` | Sample the gap under an extruded logo or type on a named carrier | Blender with Python |
| `scripts/advect.mjs` | Transport a periodic scalar field with a supplied displacement grid | WebGL 2 with float targets |
| `scripts/coat.glsl` | [Blur a planar reflection by hit height and angle](references/environment.md#reflections-at-contact) | GLSL ES 3.00 |
| `scripts/light_match.py` | Rank captured or baked lighting states from paired gray and chrome probe crops | NumPy, Pillow for PNG |
| `scripts/alpha_mips.py` | Predict alpha-test area loss and local occupancy error | NumPy, Pillow |
| `scripts/compare.py` | Inspect two matching captures in an offline wipe, optionally conceal labels | Pillow |
| `scripts/temporal.py` | Score aligned RGB frames and signed change against a supplied reference, optionally inside masks | NumPy, Pillow |
| `scripts/framing.mjs` | [Keep a player and preview in frame through a resize](references/camera.md#top-down-and-touch) | JavaScript module |
| `scripts/frames.py` | Check paired intervals and tails, including frame-budget misses | None |
| `scripts/contacts.py` | [Measure local slip and clearance from world markers or local coordinates](references/evidence.md#planted-markers) | None |
| `scripts/deck_motor.gd` | [Sweep horizontal carry on a turning deck, with a handover test](references/platforms.md#godot-sample) | Godot 4.8 |

Do not install dependencies globally, upload a project, fetch assets or publish captures just to run the skill. When a tool is unavailable, use an equivalent engine view or manual check and name the limitation.

## Return a decision

Lead with the visible finding and the actual change. Include the artifact or precise file locations, matched conditions, one result, a counterexample or limit, and the keep/reject decision. Report unmeasured costs plainly. If useful, include a short reproduction command. Keep the depth proportional to the request. For research questions, give source links alongside hypotheses and separate experiments run here from [prior evidence](references/findings.md).
