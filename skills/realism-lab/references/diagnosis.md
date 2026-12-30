# Find a test by symptom

Return to the [main workflow](../SKILL.md) after choosing the most relevant test. Start where information is first lost. If a comparison needs code, see [optional local tools](tools.md).

| Observation | First test | Next |
| --- | --- | --- |
| State is clear up close but becomes hard to read | Shrink the view while keeping one chosen object behind a branch. Check state and selection separately. | [Berry Hill](../scripts/rowan.html#en/small) · [Pixels](pixels.md#keep-two-messages-on-one-object) |
| Settings read fine but a dialog shows squares | Capture the two action labels, check shipped glyphs and swap the fallback. | [Translated choices](locale.md#a-readable-menu-opens-a-box-with-two-unreadable-choices) |
| Rewatching or restarting changes a result | Check a snapshot, the first applied tick, random streams and side effects. | [Replay and takeover](replay.md) |
| Goal, retry or tutorial is unclear | Give a fresh player the goal. Observe the first action and first recovery without explaining the controls. | [Game loop](play.md) · [Teaching](teaching.md) |
| Following the prompt still fails | Probe a fresh tap and a no-press branch at the same boundary. | [Prompt coverage](playtest.md#should-this-prompt-still-be-on-screen) |
| Fine aim disappears | Compare the unshaped pair with the action value and the final rate. Repeat at a second zoom. | [First-person look](look.md) |
| A tap chooses a neighbour | Try the same point with reversed order. Test disabled slots and deliberate empty taps. | [Target selection](selection.md) |
| A hidden item opens after a camera pan | Compare the displayed view, ID pass, requested pose and returned item generation. | [Visible objects](visible.md) |
| Slow response, missed tap, unwanted double action | Separate event, handler, tick, decision and presentation. Replay with a delayed edge. | [Input edges and timing](controls.md#carry-a-short-press-to-a-fixed-tick) |
| The UI reports a miss and then the action succeeds | Track one press through eligibility, expiry, cancellation and consumption. | [Pending commands](controls.md#when-a-press-is-still-pending) |
| A binding is lost or both the menu and player act | Trace the owner and profile for one action, then repeat after cancel and reload. | [Change controls](controls.md#change-bindings-safely) |
| Snags on stairs, slide at corners, jump changes by frame | Log desired movement and actual sweep. Test a slope, edge and moving support. | [Movement](play.md#movement-and-collision) |
| Camera cuts through walls or hides the goal | Plot the near-plane corners and recheck the smoothed pose. | [Camera clearance](camera.md) |
| HUD is hard to read | Check the brightest and darkest backgrounds, enlarged text and simultaneous alerts. | [Text and prompts](hud.md#check-the-background-under-the-letters) |
| Menus lose focus or Back lands on the wrong control | Replay one return trip, then audit the active layer with arrows alone. | [Menu navigation](menus.md) |
| Waypoint hides the player or jumps across the screen | Project the carried item and arrow. Count gaps as well as overlaps. | [Place a marker](hud.md#place-one-world-marker) |
| A guard ignores a visible target or detects a player after cover | Compare actual exposed pixels with sight checks. Shift a peek by every sensing phase. | [Partial cover and alert timing](detection.md) |
| An attack or search light reaches outside its warning | Project a binary reference. Inspect false safe samples, shared edges and depth. | [Warning footprint](detection.md#draw-the-warning) |
| The quiet route feels riskier | Separate movement speed from sound reports and replay the patrol at several starting phases. | [Compare routes](detection.md#test-two-ways-across-the-same-room) |
| A sound points through cover or jumps between doors | Test the apparent direction, the guard’s goal and a muted run. Interrupt the route with a closed door. | [Hearing and direction](hearing.md) |
| A guard tracks through a wall or forgets a noise | Change only the hidden route. Compare aim and UI until the next observation. Check response separately. | [NPC evidence](actors.md) |
| Chasing actor stalls, steps back or moves after reset | Compare the submission pose with the pose on reply. Keep the target moving and the requests delayed. | [Path following](path.md) |
| A swing misses between frames or reaches past a guard | Replay the active span, including the start, against a moving target. Compare contact time and decisions at several frame phases. | [Rotating attacks](impact.md) |
| A counter misses after a heavy hit | Hold the pose, then shift a press through the pause. Compare both clock ages when the reply opens. | [Impact and hitstop](feedback.md) |
| A parry erases an earlier hit or a second collider deals damage again | Reverse the candidate order. Clip to the active time and carry the same actor ledger between steps. | [Resolve one strike](strike.md) |
| Weak impact, late sound, implausible reaction | Record contact, state, sound, pose, aim and recovery on a common timeline. | [Feedback and actors](play.md#feedback-sound-and-animation) |
| A wrist folds, a hand twitches or a sleeve pokes out | Lock the prop. Track the elbow and wrist across a turn. Recheck between frames. | [Hands on props](animation.md) |
| Feet slip or a prop separates after export | Reload the clip. Measure joint separation and planted markers between keys and again after removing keys. | [Animation export](keys.md) |
| Detail vanishes or a mesh pops at distance | Check imported counts, object IDs, depth and support at the switch and on a new camera route. | [Geometry budget](geometry.md) |
| Looks miniature, weightless or too clean | View a known-size reference and the unlit silhouette. Trace one load-bearing contact. | [Geometry and lighting](space.md) |
| Prop floats, clips or hops when rotated | Check signed distance to the real support. Compare the original box, a fitted proxy and the transformed vertices. | [Rigid contact](space.md#measure-rigid-contact-before-changing-light) |
| Raised text casts a second outline or sinks into a curved label | Trace from the rear of the lettering to its intended backing. Inspect residuals after a rigid move. | [Small relief](space.md#check-attached-detail) |
| Black mirror, glowing corner, flat light | Lock exposure, separate diffuse and specular, move the reflected source off camera. | [Geometry and lighting](space.md) |
| Light changes in jumps, doubled shadows, black dial under glass | Freeze the receiver. Separate display transforms, probe placement, visibility and transmission. | [Light states and glass](space.md#reuse-lighting-without-duplicating-shadows) |
| Swirling detail disappears, clips or rings | Return a known field to the starting pose. Check transport before adding detail. | [Transport](temporal.md#when-the-surface-pattern-moves) |
| A part moves after import, a door no longer latches, a platform cuts a corner | Compare two named points through export and import at matching times. Include a return and a pause. | [Marker comparison](transfer.md) · [Path reduction](linear.md) |
| Plastic metal, wrong relief, missing holes | Check channel roles and normals at mip zero. Read local glTF descriptors if present. | [Surface intake](surface.md) |
| Wrong brushed reflection, rotating streaks | Check the tangent frame, a quarter turn and a new light before fitting another lobe. | [Directional response](surface.md#when-the-reflection-stretches-along-a-surface) |
| Square leaves, shrinking tree line, waxy plants | Split near opacity, distance filtering, backlight and motion into separate checks. | [Surface intake](surface.md) |
| Constant wet gloss or reflections swimming | Separate porous darkening, water coverage and reflection validity. | [Water and landscape](environment.md) |
| A fan runs backwards, a wheel stops or a wing disappears | Compare the continuous turn, the presented interval and the visible silhouette. Test a missed frame. | [Repeated motion](temporal.md#when-a-wheel-turns-backwards) |
| Glints, trails, ghost limbs, disocclusion | Compare stationary and moving clips, history reset and velocity passes. | [Motion stability](temporal.md) |
| Sliding on a lift, missing a ferry, thrown off a turntable | Check the support frame, then carry, departure and reacquisition. Give motion one owner. | [Platforms](platforms.md) |
| A lid, lever or armor plate clips only while moving | Check the path between keys, a known bad pose and a connection that must survive the fix. | [Joint clearance](clearance.md) |
| Feet snap in a turn or the player sticks in a corner | Save the movement left after collision. Check the velocity on the next tick and measure the solved ankle, including during a reversal. | [Steps and wall response](stride.md) |
| Sliding feet, stiff characters, late impacts | Inspect markers relative to the support, clip phase, contacts and response timing. | [Embodiment](contact.md) |
| High FPS but judder, spikes, expensive candidates | Capture matched frame intervals, CPU submit and GPU time separately. | [Measurement](evidence.md) |

If symptoms overlap, order checks by reach and reversibility. Repair a broken UV set before changing a shader. A perfect still does not clear a temporal failure. For a production change look for a second scene, a different asset or a contrary lighting angle.
