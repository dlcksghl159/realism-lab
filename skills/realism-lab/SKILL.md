---
name: realism-lab
description: Refine how a 2D or 3D game looks, reads and responds in play. Use for game art direction, photorealism, stylized scenes, pixel art, assets, lighting, materials, rendering, visual effects, animation, physical contact, camera, controls, game feel, gamepad and touch, UI, HUD, menus, sound cues, accessibility, game UX and frame pacing. Works in existing games and playable prototypes. Skip unrelated UI, general code, business strategy and standalone game rules.
---

# Realism Lab

Work in the user's language and engine. Start from the experience the creator wants. Preserve the game's rules, challenge, pacing and visual identity unless the request calls for changing them. A frightening corridor can stay dark. Let the player find the handle at the intended moment.

## Choose a moment

Inspect the project, version, target displays and devices, build instructions and existing changes. Preserve unrelated edits. Pick one moment where a player needs to see, act or understand a result. Name what must remain unchanged.

- **“Make this look and feel better.”** Use the [close review](references/polish.md) at actual play size and speed. Choose the first visible or felt problem. Trace it through camera, motion, HUD, input and response. Keep only the checks that affect this moment.
- **Art direction or a new scene.** Define the mood, first read and next shift of attention. Try two [visual directions](references/direction.md) when the choice is open. Carry one through a moving view with the HUD on. Build from [scale, materials and light](references/build.md). For a new interaction make the creator's action [playable](references/play.md) with a way to retry. Use [genre conventions](references/genres.md) as context.
- **A specific defect.** Reproduce it. Follow a command from device to visible, audible or tactile response. For an image defect, follow the asset through import, shading, lighting and display. Start with the [symptom index](references/diagnosis.md) if the cause is unclear.
- **A reference or review.** Explain what gives one detail its effect, when it fails, what it costs and how to try it in this engine. Leave files alone for analysis-only requests. Use [prior findings](references/findings.md) as leads. Search [offline notes](references/playtest.md#find-a-relevant-test) from the skill directory, e.g. `python scripts/notes.py --edition ko "카메라 떨림"`. Keep the original symptom and a working case. Try technical terms separately. If the match is weak, [read around it in the guide](references/playtest.md#read-the-neighboring-tests) and check one alternative. Ask what could still fail if the test passed. Distinguish what was reviewed, what was tried and what remains a hypothesis.
- **An open research question.** [Choose the next study](references/scouting.md). With play logs, [choose one place or moment](references/visits.md). Compare unfamiliar leads with [existing tests](references/findings.md#choose-what-to-test). Seek a lead the first pass missed, a player or device it excluded and a case that could reverse the advice. Reuse existing work when it already answers the question. Before collecting results for rival choices, [check whether the answers could matter](references/scouting.md#could-the-result-change-the-choice). When ranking tests, [show which choices depend on ties](references/scouting.md#when-the-last-slot-is-tied). When several causes fit, [choose measurements that separate them](references/findings.md#pick-the-next-measurement).

## Pick the relevant guide

Follow only the links needed. Match the project's units, handedness, update order and rendering pipeline.

| Player experience | First check | Guides |
| --- | --- | --- |
| A scene feels weightless or too clean | Establish scale and grounding. Move a light across one surface. | [Space and light](references/space.md) · [PBR and glTF](references/surface.md) · [High or hollow?](scripts/raised.html) · [Pouring liquids](references/pouring.md) · [Water and weather](references/environment.md) · [Boat camera](scripts/current.html) · [Reflections](references/mirror.md) |
| The still looks good but motion breaks | Check a reversal, a change in distance and a newly revealed edge. | [Overlapping surfaces](references/layers.md) · [A blink under hair](scripts/blink.html) · [Geometry and LOD](references/geometry.md) · [Temporal artifacts](references/temporal.md) · [Measurement](references/evidence.md) |
| A sprite jitters or a landing looks wrong | Follow one foot and a fixed ledge through a slow pan and resize. | [Pixel art and cameras](references/pixels.md) · [Jump timing](scripts/upbeat.html) · [Boot contact](scripts/footing.html) · [Movement](references/play.md#movement-and-collision) |
| The view hides the goal or the menu traps focus | Repeat the return trip with the narrowest display and one input device at a time. | [Camera](references/camera.md) · [Speed and fog](scripts/veil.html) · [Steering by sight](scripts/twins.html) · [Lens and blur](references/optics.md) · [Scene readability](references/clarity.md) · [HUD](references/hud.md) · [HUD Check for layout](scripts/hud.html) · [Frame Check for contrast](scripts/frame.html) · [Menus](references/menus.md) · [Localization](references/locale.md) |
| A tap opens the wrong item | Check the visible region, candidate order, intended action on a gap and the pose at input. | [Picking and drag](references/selection.md) · [Carry a spool](scripts/spool.html) · [Tap or drag?](scripts/travel.html) · [Visible IDs](references/visible.md) |
| A color or tiny change is hard to read | Compare the same row through cover at play size. Keep the player's own mark visible. | [State and selection](references/access.md#see-the-whole-row) · [Berry Hill](scripts/rowan.html) |
| A player cannot reach an action or loses context | Trace the whole trip with their input, including failure, recovery and changing settings. | [Accessible play and switch input](references/access.md) |
| Aiming drifts or zoom changes the turn | Trace a diagonal through each input layer and take a snapshot between two turns. | [First-person controls and zoom](references/look.md) · [Stick Check](scripts/stick.html) |
| The action feels late or repeats | Follow one press across a tick, pause and retry. | [Input and remapping](references/controls.md) · [Movement](references/play.md#movement-and-collision) |
| A photo, scan or replay disagrees with the view | Pair the stored image with the correct pose and surface coverage, then reverse completion order. | [Photo mode and scoring](references/shutter.md) · [Video seeks](references/shutter.md#when-the-player-rewinds-a-clip) |
| A character slides or loses footing | Track a planted point in its support's local coordinates. | [Contact](references/contact.md) · [Stride and wall response](references/stride.md) · [Platforms](references/platforms.md) |
| A wrist folds or a hand drifts | Check the elbow, socket and prop on a quick reversal. Test tracked objects against a fixed point outside the rig. | [Grip and secondary motion](references/animation.md) · [Tracking recovery](references/camera.md#check-an-anchor-outside-the-rig) |
| A model looks weightless or its wheels slide | Fit the supports, inspect the tightest bend and check the actual contact geometry. | [Miniatures and linked motion](references/miniatures.md) |
| A moving part clips or drifts | Inspect attachment points between keys and after import. | [Clearance](references/clearance.md) · [Animation export](references/keys.md) · [Compare imports](references/transfer.md) · [Lost turns](references/linear.md) · [Skinned meshes](references/skin.md) · [Blend shapes](references/morphs.md) · [Separating rigid motion](references/carrier.md) |
| A footfall, sound, haptic or particle effect repeats or disappears | Check the interval between updates and which animation owns the cue. | [Animation events and audio clocks](references/markers.md) · [Particles leaving a surface](references/release.md) |
| A swing misses, hits twice or beats a guard | Compare the moving shapes, then the time and order of damage. | [Contact query](references/impact.md) · [Combat rules](references/strike.md) · [Impact and hitstop](references/feedback.md) · [Listen to a crossing](scripts/chime.html) |
| A warning feels late or a tutorial does not stick | Compare the cue, decision, input and consequence. Test a second attempt without coaching. | [Teaching](references/teaching.md) · [Playtesting](references/playtest.md) · [Replay](references/replay.md) |
| A guard seems unfair | Compare what was visible or audible with what the actor knew. | [Detection](references/detection.md) · [Hearing and captions](references/hearing.md) · [Memory](references/actors.md) · [Pursuit](references/path.md) |
| A route or hint is hard to read | Trace the first view of a landmark from two approaches, then repeat without a hint. | [Level layout](references/levels.md) · [Practice and variety](references/variety.md) |
| Two offers look identical or an inventory price is unclear | Trace one transaction into its preview, receipt and next available action. | [Price and consequence](references/economy.md) · [Inventory](references/inventory.md) |
| Undo looks complete but an old result returns | Interrupt before acceptance, during presentation and after one restore. | [Undo and saves](references/history.md) · [Choice callbacks](references/stories.md) |

## Make and test the change

1. State the intended player outcome and one observation that would change your mind. Save the failing view, input trace or current build if available. A screenshot alone cannot verify how a control feels in motion.
2. For implementation, change the real project in a reversible way. Compare the same input, pose, camera, lighting, exposure, dimensions, quality settings and seed except for the intended change. If several changes travel together, label the bundle.
3. Run at normal speed and size, then check a counterexample. Try an interruption, an edge case or another device layout. Keep essential information in more than one channel. Test the muted route, readable text, a way to reduce disruptive motion and a way back from failure where relevant.
   If an effect spans a pause, finish or restart, [test its last frame](references/feedback.md#when-the-score-freezes) and [try a real input between ticks](references/replay.md#what-the-tick-replay-skips). Check the final score and what keeps moving.
4. Check cost on the path the player uses. Distinguish a measured frame interval from an estimate or offline render. Report actual hardware, simulated input and untested devices honestly. A repeatable trace cannot tell you how comfortable, readable or satisfying the moment is. Record player observations separately.
5. Keep a fix that survives the comparison. Scope or revert your own experimental change if it causes a worse problem. Use original or cleared assets and retain their sources. When references are supplied, name the qualities to preserve and apply them to the requested scene.

## Use local tools when they answer the question

When someone wants to browse examples or draft a request, [open the field guide](scripts/guide.html) in a browser. It works offline in nine languages. Its images illustrate a chapter. Search `node scripts/start.mjs --guide --edition en "two controllers"` for the same short checks. For motion, try [Wake](scripts/wake.html). Pause on a crest, turn the view and compare contact, cloth, tracking or a focus change in 2D and 3D. Use captures from the project for a decision.

The [tool catalog](references/tools.md) lists optional scripts, dependencies and examples. Resolve paths from this skill directory, even when the game lives elsewhere. Use the project's environment and available captures. There is no setup, repository checkout or network requirement for the guides. Do not install globally, fetch assets or upload a project just to use this skill. If a tool is unavailable, use an engine view or a manual check and state its limits.

For manual lookup, join the [English notes and sources](references/field-notes.jsonl) to a reading table by ID. The [glossary](references/phrases.tsv) and [search shortcuts](references/editions/shortcuts.tsv) give alternative words.

**Exercise translations** · [한국어](references/editions/ko.tsv) · [日本語](references/editions/ja.tsv) · [简中](references/editions/zh-Hans.tsv) · [繁中](references/editions/zh-Hant.tsv) · [Español](references/editions/es.tsv) · [Português](references/editions/pt-BR.tsv) · [Deutsch](references/editions/de.tsv) · [Français](references/editions/fr.tsv)

**33 short checks** · [Topics](references/starts/index.tsv) · [English](references/starts/en.tsv) · [한국어](references/starts/ko.tsv) · [日本語](references/starts/ja.tsv) · [简中](references/starts/zh-Hans.tsv) · [繁中](references/starts/zh-Hant.tsv) · [Español](references/starts/es.tsv) · [Português](references/starts/pt-BR.tsv) · [Deutsch](references/starts/de.tsv) · [Français](references/starts/fr.tsv)

## Return a decision

Lead with what the player can see or do and what changed. Give the artifact or file path, a short way to try it, one observation under matched conditions and a remaining risk. Name any unmeasured costs or missing checks that matter to the decision. Keep the answer proportional to the task.
