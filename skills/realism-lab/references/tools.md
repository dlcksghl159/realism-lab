# Optional tools in this skill

Resolve `scripts/` from the [skill root](../SKILL.md), one directory above this file. Use Python 3.10+ and the project's existing environment. All tools are local and opt-in. See [input formats and examples](evidence.md) before preparing data.

| Tool | Purpose | Extras |
| --- | --- | --- |
| [`scripts/guide.html`](../scripts/guide.html) | Browse 62 guides and 33 exercises, compare nine image pairs, adjust a stick angle and tailor a request from 90 examples | Browser, opens offline in nine languages |
| [`scripts/start.mjs`](../scripts/start.mjs) · [ranking](../scripts/find.mjs) · [guide lists](../scripts/reader.mjs) | Try `node scripts/start.mjs "camera jumps in tunnel"` for three possible first checks. Add `--edition fr` or `--json`. Use `--guide` or `--prompts` to search the reader's two lists separately. Search words can match an unrelated problem. [Comparison plan](https://github.com/dlcksghl159/realism-lab/tree/main/studies/first-route/) | Node 22 |
| [`scripts/browse.mjs`](../scripts/browse.mjs) | [Read the actual English checks around a match](playtest.md#read-the-neighboring-tests) with `node scripts/browse.mjs --guide camera`. Use `--read camera:1 --near 1` to include the next section. | Node 22 |
| [`scripts/viewcard.mjs`](../scripts/viewcard.mjs) | Test an image on a flat card against a translated pinhole view. `limit(f, pixels, near, far)` uses a focal length in pixels and returns travel in scene units. [Use `fitPlane` for marks with different tolerances](geometry.md#fit-an-image-to-a-moving-view). Check newly visible surfaces separately. | JavaScript module |
| [`scripts/notes.py`](../scripts/notes.py) | [Search local field notes in nine editions by problem, source or ID](playtest.md#find-a-relevant-test) | None |
| [`scripts/decisions.mjs`](../scripts/decisions.mjs) | [Find how many deals one policy can win from visible clues](economy.md#check-a-small-decision-tree) | JavaScript module |
| [`scripts/rowan.html`](../scripts/rowan.html) | [Compare four signs of ripe fruit](access.md#see-the-whole-row) through foreground leaves and a smaller grid. Try [both dialog actions](locale.md#a-readable-menu-opens-a-box-with-two-unreadable-choices) | Browser, offline in nine languages |
| [`scripts/sky.html`](../scripts/sky.html) | [Photograph a kite from a moving tram](camera.md#when-a-centered-subject-is-hidden). Change tracking priority, try manual aim and shift the roof while holding the camera still. | Browser, offline in nine languages. The town needs WebGL 2 |
| [`scripts/glass.html`](../scripts/glass.html) | [Turn a load through a door](clearance.md#turn-through-an-opening) and [inspect the order](camera.md#read-the-sign-before-the-turn) across 2D and 3D views | Browser, offline in nine languages |
| [`scripts/twins.html`](../scripts/twins.html) | [Choose a first turn](camera.md#which-way-should-the-arrow-point) for the helm and the camera. Keep the same arrow, move one pivot or move the light during the wait | Browser, offline in nine languages |
| [`scripts/bearing.mjs`](../scripts/bearing.mjs) | [Compare a camera turn with a steering command](camera.md#which-way-should-the-arrow-point) and check multiple possible ranges | JavaScript module |
| [`scripts/pleat.mjs`](../scripts/pleat.mjs) | [Fit two paper spans on a taper](surface.md#fold-a-painted-strip) and [bound a beam behind a screen](space.md#when-a-screen-reveals-a-subject-too-soon) | JavaScript module |
| [`scripts/rolling.mjs`](../scripts/rolling.mjs) | [Roll a rigid tread](space.md#roll-a-tread-without-sliding) along a flat floor, including stops and reversals | JavaScript module |
| [`scripts/pen.html`](../scripts/pen.html) | [Time contact on a tilted board](animation.md#time-the-hand-and-draw-the-stroke) and inspect a missing stroke sample | Browser, offline in nine languages |
| [`scripts/rays.py`](../scripts/rays.py) | [Compare beacon spacing](hud.md#move-the-viewer) from an assumed seat and look point | None |
| [`scripts/wake.html`](../scripts/wake.html) | Compare [water](environment.md#read-the-line-that-was-drawn), [cloth](animation.md#give-the-pin-its-own-clock), [camera](camera.md#follow-a-target-between-samples) and [focus](menus.md#reverse-a-moving-highlight) in the same shot | Browser, offline in nine languages. 3D needs WebGL 2 |
| [`scripts/chime.html`](../scripts/chime.html) | [Check a crossing](feedback.md#a-hit-that-nobody-played) with a tap, a gap, silence or steady sound. Follow a marked piece to check its path | Browser, offline in nine languages |
| [`scripts/current.html`](../scripts/current.html) | [Read the ripples](environment.md#which-way-do-the-ripples-run) from shore and from a moving boat, then reverse one wave in 2D or 3D | Browser, offline in nine languages |
| [`scripts/encounter.mjs`](../scripts/encounter.mjs) | [Check wave direction at rest, in motion and under finite sampling](environment.md#which-way-do-the-ripples-run) | JavaScript module |
| [`scripts/swell.mjs`](../scripts/swell.mjs) | [Find the surface under a point, its normal and its speed](environment.md#put-a-marker-on-a-moving-crest) | JavaScript module |
| [`scripts/follow.mjs`](../scripts/follow.mjs) | [Follow resolved motion](camera.md#follow-a-target-between-samples), integrate a speed ramp or [isolate lag on an ornament](selection.md#does-easing-move-the-drop) | JavaScript module |
| [`scripts/response.mjs`](../scripts/response.mjs) | [Retarget a moving highlight without crossing its goal](menus.md#reverse-a-moving-highlight) | JavaScript module |
| [`scripts/strand.mjs`](../scripts/strand.mjs) | [Drive a flexible 2D or 3D attachment](animation.md#pin-a-strand-to-a-moving-hand) | JavaScript module |
| [`scripts/cue_window.py`](../scripts/cue_window.py) | [Find repeated signals that could look identical through an obstruction](clarity.md#when-the-second-glimpse-repeats-the-first) | None |
| [`scripts/cue_pair.py`](../scripts/cue_pair.py) | [Check whether two small signals survive separately](clarity.md#did-the-right-light-change) | None |
| [`scripts/slices.py`](../scripts/slices.py) · [sample](../scripts/slices.tsv) | [Which checks would you miss by keeping three frames?](visits.md#which-frames-should-i-open) Count distinct problems, ties and unexamined opportunities | None |
| [`scripts/visits.py`](../scripts/visits.py) · [sample](../scripts/visits.tsv) | [Find the most incidents, affected IDs and highest rate. Check gaps and ties](visits.md) | None |
| [`scripts/moments.mjs`](../scripts/moments.mjs) | [Choose a minimum list of pictures that detects or distinguishes known defects](scouting.md#which-picture-would-change-your-mind) | JavaScript module |
| [`scripts/setting-pairs.mjs`](../scripts/setting-pairs.mjs) | [List every minimum set of replays covering the legal pairs of options](scouting.md#test-two-options-together) | JavaScript module |
| [`scripts/assignments.py`](../scripts/assignments.py) · [sample](../scripts/assignments.tsv) | [Could the results change the choice?](scouting.md#could-the-result-change-the-choice) Compare one test per case and a limit on observations | None |
| [`scripts/shortlist.py`](../scripts/shortlist.py) · [scores](../scripts/shortlist.tsv) · [outcomes](../scripts/shortlist-hits.tsv) | [Compare tied research priorities before and after opening the results](scouting.md#when-the-last-slot-is-tied) | None |
| [`scripts/distinguish.py`](../scripts/distinguish.py) · [example readings](../scripts/distinguish.tsv) | [Choose checks that distinguish possible causes](findings.md#pick-the-next-measurement) | None |
| [`scripts/first_try.py`](../scripts/first_try.py) · [blank tally](../scripts/first_try.tsv) | [Compare first attempts, repeat attempts and switches separately](playtest.md#is-the-first-attempt-the-question) | None |
| [`scripts/pose_budget.py`](../scripts/pose_budget.py) | [Spend a limited number of pose updates on visible transitions](clarity.md#budget-the-end-of-a-warning) | None |
| [`scripts/pour.mjs`](../scripts/pour.mjs) | [Keep emission, flight and fill in step](pouring.md) | JavaScript module |
| [`scripts/variety.mjs`](../scripts/variety.mjs) | [Test rules of thumb, count opening patterns and build practice cycles](variety.md) | JavaScript module |
| [`scripts/carrier.py`](../scripts/carrier.py) | [Fit rotating parts and shared shape changes, then test fresh poses](carrier.md) | NumPy |
| [`scripts/surface_points.py`](../scripts/surface_points.py) | [Bind fine detail to a deforming triangle and check the lift](layers.md#fine-detail-slips-over-the-surface) | NumPy |
| [`scripts/normal_field.py`](../scripts/normal_field.py) | [Drive local normals from relative shape keys](carrier.md#the-outline-matches-but-the-highlight-moves) | Blender 4.5, bundled NumPy |
| [`scripts/morph_clip.gd`](../scripts/morph_clip.gd) | [Sample a rigid hierarchy directly and preserve morph normals](carrier.md#a-moving-prop-in-godot) | Godot 4.8 |
| [`scripts/morphs.mjs`](../scripts/morphs.mjs) | [Fit additive position targets and change the base shape](morphs.md) | JavaScript module |
| [`scripts/stock.mjs`](../scripts/stock.mjs) · [`stock.gd`](../scripts/stock.gd) | [Explain a shortage when players can choose substitutes](inventory.md#show-a-shortage-a-player-can-check) | JavaScript module or Godot 4 |
| [`scripts/stick.html`](../scripts/stick.html) | [Check a controller or an exported trace](look.md#compare-a-trace-offline) | One browser file, gamepad optional |
| [`scripts/hud.html`](../scripts/hud.html) | [Test two control layouts on up to eight of your own frames](hud.md#compare-two-layouts-with-local-screenshots) | Browser, opens offline in nine languages |
| [`scripts/frame.html`](../scripts/frame.html) | [Inspect two screenshots, their values and contrast](direction.md#compare-screenshots-offline) | Browser, opens offline |
| [`scripts/pixelgrid.mjs`](../scripts/pixelgrid.mjs) | [Project a moving sprite or fit an integer frame to a display](pixels.md#a-small-calculation) | JavaScript module |
| [`scripts/layers.mjs`](../scripts/layers.mjs) | [Separate covered detail, enclosed gaps and exterior changes between part masks](layers.md) | JavaScript module |
| [`scripts/aperture.mjs`](../scripts/aperture.mjs) | [Separate lens samples and shutter time](optics.md) | JavaScript module |
| [`scripts/optics.mjs`](../scripts/optics.mjs) | [Match framing, blur radius and padded targets to the active sensor](optics.md) | JavaScript module |
| [`scripts/shutter.mjs`](../scripts/shutter.mjs) | [Measure a feature through partial occlusion in a tagged RGBA8 image](shutter.md#test-the-feature-the-player-cares-about) | JavaScript module |
| [`scripts/cadence.mjs`](../scripts/cadence.mjs) | [Check repeated motion](temporal.md#when-a-wheel-turns-backwards), exposure taps and visible mask overlap | JavaScript module |
| [`scripts/periodic.mjs`](../scripts/periodic.mjs) | [Fit the last sampling phase of wind, water or particles to a loop](temporal.md#close-a-loop) | JavaScript module |
| [`scripts/release.mjs`](../scripts/release.mjs) | [Inherit a moving point’s velocity and sample its flight](release.md) | JavaScript module |
| [`scripts/conform.mjs`](../scripts/conform.mjs) | [Place event cues on a retimed edit](markers.md) | JavaScript module |
| [`scripts/playhead.mjs`](../scripts/playhead.mjs) | [Collect points crossed in a clip, loop or reverse traversal](markers.md) | JavaScript module |
| [`scripts/signals.mjs`](../scripts/signals.mjs) | [Pass committed events to sound, effects and UI](feedback.md#one-event-several-clocks) | JavaScript module |
| [`scripts/hitstop.mjs`](../scripts/hitstop.mjs) | [Pause local actors and cap the age of a queued reply](feedback.md#hitstop-and-commands) | JavaScript module |
| [`scripts/prompts.py`](../scripts/prompts.py) | [Test tapping a button against waiting in the same state](playtest.md#should-this-prompt-still-be-on-screen) | None |
| [`scripts/cues.py`](../scripts/cues.py) | [Compare the warning, press and handling deadline](playtest.md#measure-the-opportunity) | None |
| [`scripts/sight.py`](../scripts/sight.py) | [Pick points on the actual surface](detection.md#choose-surface-points-offline) | NumPy |
| [`scripts/footprint.mjs`](../scripts/footprint.mjs) | [Build a flat warning mesh with shared corners](detection.md#draw-the-warning) | JavaScript module and a radial fragment test |
| [`scripts/elbow.mjs`](../scripts/elbow.mjs) | [Keep a grip and find elbow angles that miss a set of balls](clearance.md#keep-the-wrist-and-turn-the-elbow) | JavaScript module |
| [`scripts/exposure.mjs`](../scripts/exposure.mjs) | [Integrate nine observations and confirm a first alert](detection.md#make-the-last-tick-count) | JavaScript modules |
| [`scripts/hearing.mjs`](../scripts/hearing.mjs), [`scripts/pan.mjs`](../scripts/pan.mjs) | [Trace a sound and pan one mono cue](hearing.md) | JavaScript modules, Web Audio for playback |
| [`scripts/witness.py`](../scripts/witness.py) | [Check two hidden routes](actors.md#fork-a-recording) | None |
| [`scripts/track.mjs`](../scripts/track.mjs), [`track_xz.gd`](../scripts/track_xz.gd), [`TrackXZ.cs`](../scripts/TrackXZ.cs), [`track_xz.hpp`](../scripts/track_xz.hpp) | [Finite memory for delivered reports](actors.md#one-example-of-finite-memory) | JavaScript, Godot 4.8, C# or C++17 |
| [`scripts/route_queue.gd`](../scripts/route_queue.gd) | [Keep a valid route while waiting for the next](path.md#godot-queue-example) | Godot 4.8 |
| [`scripts/frame.mjs`](../scripts/frame.mjs) | Bound a browser timestamp at entry or resume | JavaScript module |
| [`scripts/look.mjs`](../scripts/look.mjs) · [`look.gd`](../scripts/look.gd) · [`Look.cs`](../scripts/Look.cs) | [Trace stick direction, zoom, turns and gestures](look.md) | JavaScript module, Godot 4 or C# |
| [`scripts/reading.mjs`](../scripts/reading.mjs) | [Check line fragments, short cues and overlapping messages](locale.md#check-space-and-time-separately) and [choose reveal stops](locale.md#the-label-changes-when-i-skip) | JavaScript modules with Intl.Segmenter |
| [`scripts/input.mjs`](../scripts/input.mjs) | Ordered local action timestamps and pause accounting | JavaScript modules |
| [`scripts/turns.mjs`](../scripts/turns.mjs), [`checkpoint.mjs`](../scripts/checkpoint.mjs) | [Undo a turn, test a late save and recover a local session](history.md) | JavaScript modules, IndexedDB for the optional browser adapter |
| [`scripts/carriage.mjs`](../scripts/carriage.mjs) | [Fit supports and pivots to a curved route](miniatures.md#fit-the-supports) | JavaScript module |
| [`scripts/puzzle.mjs`](../scripts/puzzle.mjs) | [Find shortest openings, trapped paths and lessons a player can skip](levels.md#audit-a-small-decision-graph) | JavaScript module |
| [`scripts/blink.html`](../scripts/blink.html) | [Inspect a blink](layers.md#an-eye-behind-the-fringe), move the pupil under the lashes, turn both ways and compare the same pixel in a paired lens | Browser, offline in nine languages |
| [`scripts/upbeat.html`](../scripts/upbeat.html) | [Compare three jumps](play.md#trade-time-across-a-jump), adjust the pose, step through clearance or shuffle the takes and judge them without labels | Browser, offline in nine languages |
| [`scripts/veil.html`](../scripts/veil.html) | [Ride through fog](camera.md#which-layer-carries-the-speed), change the view, judge a distance and check the frames two identical captures can miss | Browser, offline in nine languages |
| [`scripts/raised.html`](../scripts/raised.html) | [Turn a relief](surface.md#a-bevel-reads-as-a-pit), compare frozen and relit views, then try a step. See opposite shapes give the same pixels | Browser, offline in nine languages |
| [`scripts/travel.html`](../scripts/travel.html) | [Try to drag the pin back to its start](selection.md#is-the-smallest-move-in-the-test). Keep the same path and change how you judge the release | Browser, offline in nine languages |
| [`scripts/retime.mjs`](../scripts/retime.mjs) | [Retime a gesture](play.md#trade-time-across-a-jump), lock the landing and inspect playback speeds between any pair of marks | JavaScript module |
| [`scripts/shade.html`](../scripts/shade.html) | [Fold a printed lantern](surface.md), [aim a beam across a screen](space.md#when-a-screen-reveals-a-subject-too-soon) and compare a moving view with five Cycles stills | Browser, offline in nine languages. The film needs a connection |
| [`scripts/spool.html`](../scripts/spool.html) | [Hold the paper label](selection.md#keep-the-point-that-was-grabbed) through a turn. Try a drop at the edge, a cancelled drag and a second tap | Browser, offline in nine languages |
| [`scripts/pin.mjs`](../scripts/pin.mjs) | [Keep a point under the pointer](selection.md#keep-the-point-that-was-grabbed) as a prop rises and turns, then check the gap at the table limit | JavaScript module |
| [`scripts/pickup.mjs`](../scripts/pickup.mjs) | [Check a tap and a drag together, including the next press](selection.md#try-one-more-tap) | JavaScript module |
| [`scripts/selection.mjs`](../scripts/selection.mjs) | [Measure visible edges and commit a tap once](selection.md) | JavaScript module |
| [`scripts/visible.mjs`](../scripts/visible.mjs), [`visible_id.gd`](../scripts/visible_id.gd), [`VisibleId.cs`](../scripts/VisibleId.cs), [`visible_id.hpp`](../scripts/visible_id.hpp) | [Query a visible ID patch for the requested pose](visible.md) | JavaScript, Godot 4.8, C# or C++17 |
| [`scripts/intent.mjs`](../scripts/intent.mjs) | [Keep one terminal result per interaction](controls.md#when-a-press-is-still-pending) | JavaScript modules |
| [`scripts/bindings.mjs`](../scripts/bindings.mjs), [`scripts/ticks.mjs`](../scripts/ticks.mjs) | [Conflict checks, fixed ticks and buffered jumps](controls.md) | JavaScript modules |
| [`scripts/twist.mjs`](../scripts/twist.mjs) | [Plan the turn of a hand along a moving grip](animation.md#anticipate-a-turn) | JavaScript modules |
| [`scripts/footing.html`](../scripts/footing.html) | [Compare three performances](animation.md#when-an-idle-drifts-away) at 48 px and follow a sole across a moving desk | Browser, offline in nine languages |
| [`scripts/mooring.mjs`](../scripts/mooring.mjs) | [Compare a drawing with its collision body across several loops](animation.md#when-an-idle-drifts-away) | JavaScript module |
| [`scripts/bootstep.mjs`](../scripts/bootstep.mjs) | [Reflect a run phase and compare the visible direction, toe and heel separately](stride.md#inspect-the-first-drawing) | JavaScript module |
| [`scripts/stride.mjs`](../scripts/stride.mjs), [`scripts/planes.mjs`](../scripts/planes.mjs) | [Plan steps, redirect a foot, solve two links and resolve contacts](stride.md) | JavaScript modules |
| [`scripts/motor.mjs`](../scripts/motor.mjs) | [Sweep and slide a disk on a flat plane](controls.md#stop-at-the-surface) | JavaScript modules |
| [`scripts/radiance.mjs`](../scripts/radiance.mjs) | [Check a linear panorama, rough reflections and RGB9_E5 packing](surface.md#small-offline-reference) | JavaScript module, offline |
| [`scripts/mirror.mjs`](../scripts/mirror.mjs) | [Reflect a camera and crop a planar capture](mirror.md) | JavaScript module, OpenGL clip coordinates |
| [`scripts/boom.mjs`](../scripts/boom.mjs), [`scripts/lead.mjs`](../scripts/lead.mjs), [`scripts/cover.mjs`](../scripts/cover.mjs) | [Near-plane clearance, recovery and static coverage](camera.md) | JavaScript modules |
| [`scripts/bearing.gd`](../scripts/bearing.gd), [`scripts/waypoint.gd`](../scripts/waypoint.gd) | [Project and place a direction cue](hud.md#stop-a-waypoint-flipping-near-the-camera) | Godot 4.8, perspective |
| [`scripts/scan.mjs`](../scripts/scan.mjs) | [Select commands with one switch](access.md#try-the-clock) | JavaScript module |
| [`scripts/focus.mjs`](../scripts/focus.mjs) | [Directional focus, return paths and stick repeats](menus.md#check-the-graph) | JavaScript module |
| [`scripts/marker.mjs`](../scripts/marker.mjs) | [Fit a label around other controls](hud.md#place-one-world-marker) | JavaScript module |
| [`scripts/landmarks.mjs`](../scripts/landmarks.mjs) | [Check a projected landmark under the controls](hud.md#check-the-shot-under-the-controls) | JavaScript module |
| [`scripts/mattes.mjs`](../scripts/mattes.mjs) | [Prepare frozen DOM text for a contrast check](hud.md#check-the-background-under-the-letters) | Node with a Playwright page |
| [`scripts/hud.py`](../scripts/hud.py) | [Check contrast under glyphs in captured frames](hud.md#check-the-background-under-the-letters) | NumPy, Pillow |
| [`scripts/ink.py`](../scripts/ink.py) | [Compare scaled type or icon masks to an area-reduced reference](hud.md#check-the-glyphs-at-display-size) | Pillow |
| [`scripts/skin_tracks.gd`](../scripts/skin_tracks.gd) | [Rebuild a matching skinned clip at original key times](skin.md#check-a-resampled-skeleton-in-godot) | Godot 4.8 |
| [`scripts/mask-gap.mjs`](../scripts/mask-gap.mjs) | [Measure overlap or the closest pair of pixel centres](clarity.md#measure-a-gap-on-screen) | JavaScript module |
| [`scripts/rigid_player.gd`](../scripts/rigid_player.gd) | [Reset a reused rigid model without moving its owner](keys.md#restart-a-rigid-action-in-godot) | Godot 4.8 |
| [`scripts/rigid_tracks.gd`](../scripts/rigid_tracks.gd) | [Complete silent components on private full-body actions](keys.md#check-a-missing-component) | Godot 4.8 |
| [`scripts/marker_compare.py`](../scripts/marker_compare.py) | [Compare two marker captures](transfer.md) after a change in export, import or playback | Python standard library |
| [`scripts/linear.mjs`](../scripts/linear.mjs), [`scripts/linear_track.gd`](../scripts/linear_track.gd) | [Check a lost turn and preserve timed positions](linear.md) | JavaScript module or Godot 4 |
| [`scripts/keys.mjs`](../scripts/keys.mjs) | [Choose keys by local angle or marker position and preserve events](keys.md#choose-which-keys-to-keep) | JavaScript module |
| [`scripts/swing.mjs`](../scripts/swing.mjs) · [`scripts/swing.gd`](../scripts/swing.gd) · [`scripts/swing_gate.gd`](../scripts/swing_gate.gd) | [Trace a turning capsule and filter candidates](impact.md#trace-the-active-span) | JavaScript or Godot 4.8 |
| [`scripts/ball-contact.mjs`](../scripts/ball-contact.mjs) | [Verify first contact of two moving discs or spheres, including a graze](impact.md#did-a-tiny-gap-spend-the-hit) | JavaScript with BigInt |
| [`scripts/strike.mjs`](../scripts/strike.mjs) · [`scripts/StrikeLedger.cs`](../scripts/StrikeLedger.cs) · [`scripts/strike_ledger.hpp`](../scripts/strike_ledger.hpp) · [`scripts/strike_ledger.gd`](../scripts/strike_ledger.gd) | [Order contacts, spend one hit per actor and stop on a wall or parry](strike.md) | JavaScript for queries, C#, C++17 or Godot 4.8 for integer spans |
| [`scripts/shells.mjs`](../scripts/shells.mjs) | [Bound nested surfaces around a fixed pivot](clearance.md#nested-rigid-parts) | JavaScript module |
| [`scripts/clearance.py`](../scripts/clearance.py) | [Sample evaluated mesh pairs and list unchecked pairs](clearance.md#sample-surfaces-in-blender) | Blender 4.5.11 |
| [`scripts/gltf_audit.py`](../scripts/gltf_audit.py) | Descriptor signals, UVs, tangents and anisotropic widths | None |
| [`scripts/allocate.py`](../scripts/allocate.py) | Pick one measured geometry level per group under a triangle cap | None |
| [`scripts/silhouette.py`](../scripts/silhouette.py) | [Separate a blocked target from a weak edge](clarity.md#measure-one-frame) | Pillow for PNGs, standard library for buffers |
| [`scripts/visibility.py`](../scripts/visibility.py) | Score matched depth and ID passes and build a [tier table](geometry.md#measure-from-captures) | NumPy |
| [`scripts/ground.py`](../scripts/ground.py) | Rigid glTF plane gap, optional placed copy or support points for [`scripts/support.mjs`](../scripts/support.mjs) | NumPy, optional SciPy for hulls |
| [`scripts/relief.py`](../scripts/relief.py) | Sample the gap under an extruded logo or type on a named carrier | Blender with Python |
| [`scripts/advect.mjs`](../scripts/advect.mjs) | Transport a periodic scalar field with a supplied displacement grid | WebGL 2 with float targets |
| [`scripts/coat.glsl`](../scripts/coat.glsl) | [Blur a planar reflection by hit height and angle](environment.md#reflections-at-contact) | GLSL ES 3.00 |
| [`scripts/light_match.py`](../scripts/light_match.py) | Rank captured or baked lighting states from paired gray and chrome probe crops | NumPy, Pillow for PNG |
| [`scripts/alpha_mips.py`](../scripts/alpha_mips.py) | [Check alpha loss and half-pixel motion on an atlas tile](evidence.md#surface-files) | NumPy, Pillow |
| [`scripts/compare.py`](../scripts/compare.py) | Inspect two matching captures in an offline wipe, optionally conceal labels | Pillow |
| [`scripts/sequence.mjs`](../scripts/sequence.mjs) | [Stream matched RGBA8 frames](temporal.md#edges-that-brighten-or-disappear) and compare error, temporal change and local contrast | JavaScript module |
| [`scripts/cutout.mjs`](../scripts/cutout.mjs) | [Build and check cutout mask mip levels](temporal.md#shrinking-cutouts) | JavaScript module |
| [`scripts/edge_filter.glsl`](../scripts/edge_filter.glsl) | [Test a local contrast filter](temporal.md#edges-that-brighten-or-disappear) on linear RGB before tone mapping | GLSL ES 3.00 |
| [`scripts/repeat_delta.py`](../scripts/repeat_delta.py) | [Check if a signed change repeats in the same pixels](evidence.md#two-matched-pairs) | NumPy, Pillow |
| [`scripts/temporal.py`](../scripts/temporal.py) | Score aligned RGB frames and signed change against a supplied reference, optionally inside masks | NumPy, Pillow |
| [`scripts/framing.mjs`](../scripts/framing.mjs) | [Resize a chase view](camera.md#top-down-and-touch) or [fit a group with HUD margins](camera.md#frame-two-or-more-actors) | JavaScript module |
| [`scripts/frames.py`](../scripts/frames.py) | Check paired intervals and tails, including frame-budget misses | None |
| [`scripts/seat.py`](../scripts/seat.py) | [Fit props along a chosen axis on a triangulated surface](clearance.md#stack-props-on-a-curved-surface) | NumPy |
| [`scripts/contacts.py`](../scripts/contacts.py) | [Measure local slip and clearance from world markers or local coordinates](evidence.md#planted-markers) | None |
| [`scripts/deck_motor.gd`](../scripts/deck_motor.gd) | [Sweep horizontal carry on a turning deck, with a handover test](platforms.md#godot-sample) | Godot 4.8 |

Keep two helper modules beside the scripts that import them. [`scripts/controls.py`](../scripts/controls.py) validates capture and timing metadata. [`scripts/mesh_read.py`](../scripts/mesh_read.py) loads local, uncompressed rigid geometry for support checks.

Do not install dependencies globally, upload a project, fetch assets or publish captures just to run the skill. When a tool is unavailable, use an equivalent engine view or manual check and name the limitation.
