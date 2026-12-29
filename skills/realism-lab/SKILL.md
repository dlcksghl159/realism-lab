---
name: realism-lab
description: Make, design, playtest and improve 2D or 3D games in the user's engine. Use for prototypes, game feel, controls, movement, combat, AI, puzzles, levels, first-person camera, gamepad and touch, sound, game UI and UX, HUD, menus, accessibility, pixel art, animation, physical contact, photorealism, art direction, assets, lighting, materials, rendering or performance. Includes guides and optional tests for Godot, Unity, Unreal, Three.js, WebGL, Blender and glTF. Skip unrelated UI, image retouching and general coding.
---

# Realism Lab

Work in the user's language, existing engine and chosen art direction. Keep the task playable or inspectable at the intended camera distance. A stylized game may need stronger shapes, more space or different timing to make an action clear.

## Start with the player

Inspect the project, version, build instructions, target devices and existing changes. Find the scene, control path or asset responsible. Preserve unrelated edits. Match the scope of the request.

- **New game or mechanic.** Define one player choice, the consequence and a way to try again. Build the smallest complete [playable loop](references/play.md) first. Use the [genre examples](references/genres.md) if the request is open. Put the route, camera, controls and readable feedback in the same build. Let the player finish, recover and try a different approach.
- **Art and interface.** Pick the mood, the first thing to notice and a moment when attention should shift. Try two [visual directions](references/direction.md) at game size when the choice is open. Carry one through a moving view, active HUD, interruption and return. Use [scene construction](references/build.md) for scale, assets and lighting.
- **Existing problem.** Reproduce one failure. Trace a command through simulation, animation, camera, audio, UI and display until you find the earliest disagreement. For an image defect, trace the source asset through import, material, light and output. Start from the [symptom index](references/diagnosis.md) if the cause is unclear.
- **Design, reference or review.** Describe one usable pattern, what makes it work, its cost, where it breaks and how to test it. Use the requested engine's terms. Leave project files alone for analysis-only requests. Use [prior findings](references/findings.md) as leads. For a source or a test idea search the [offline notes](references/field-notes.jsonl) with `python scripts/notes.py "hitstop"` from the skill directory. Read only relevant matches. Label proposed tests and cite the scope reviewed.

## Pick the relevant guide

Load only what the task needs. Each link opens an offline guide. Follow the project conventions if its units, handedness, tick order or rendering pipeline differ.

| Player experience | First check | Guides |
| --- | --- | --- |
| A sprite jitters or a landing looks wrong | Follow one foot and a fixed ledge through a slow pan and resize. | [Pixel art and cameras](references/pixels.md) · [Movement](references/play.md#movement-and-collision) |
| A market stalls or a choice feels like a guess | Find two indistinguishable situations that need opposite moves. Follow one payment into the next turn. | [Decisions and game economies](references/economy.md) · [Inventory and crafting](references/inventory.md) |
| Undo loses an item or a saved game resumes twice | Interrupt before acceptance, during presentation and after one restore. | [Undo and saves](references/history.md) · [Story choices and callbacks](references/stories.md) |
| A level is confusing or a puzzle can be skipped | Test the cheapest route, the route without the intended mechanic and recovery. | [Level design](references/levels.md) · [Practice and variety](references/variety.md) |
| Aiming drifts or zoom changes the turn | Trace a diagonal through each input layer and take a snapshot between two turns. | [First-person controls and zoom](references/look.md) · [Stick Check](scripts/stick.html) |
| The action feels late or repeats | Follow one press across a tick, pause and retry. | [Input and remapping](references/controls.md) · [Movement](references/play.md#movement-and-collision) |
| A model looks weightless or its wheels slide | Fit the supports, inspect the tightest bend and check the actual contact geometry. | [Miniatures and linked motion](references/miniatures.md) |
| A photo or scan disagrees with the view | Pair the stored image with the correct pose and surface coverage, then reverse completion order. | [Photo mode and scoring](references/shutter.md) |
| A tap opens the wrong item | Check the visible region, candidate order, intended action on a gap and the pose at input. | [Picking and drag](references/selection.md) · [Visible IDs](references/visible.md) |
| A player cannot reach an action or loses context | Trace the whole trip with their input, including failure, recovery and changing settings. | [Accessible play and switch input](references/access.md) |
| The view hides the goal or the menu traps focus | Repeat the return trip with the narrowest display and one input device at a time. | [Camera](references/camera.md) · [Lens and blur](references/optics.md) · [Scene readability](references/clarity.md) · [HUD](references/hud.md) · [Menus](references/menus.md) · [Localization](references/locale.md) |
| A swing misses, hits twice or beats a guard | Compare the moving shapes, then the time and order of damage. | [Contact query](references/impact.md) · [Combat rules](references/strike.md) · [Impact and hitstop](references/feedback.md) |
| A footfall, sound, haptic or particle effect repeats or disappears | Check the interval between updates and which animation owns the cue. | [Animation events and audio clocks](references/markers.md) · [Particles leaving a surface](references/release.md) |
| A warning feels late or a tutorial does not stick | Compare the cue, decision, input and consequence. Test a second attempt without coaching. | [Teaching](references/teaching.md) · [Playtesting](references/playtest.md) · [Replay](references/replay.md) |
| A guard seems unfair | Compare what was visible or audible with what the actor knew. | [Detection](references/detection.md) · [Hearing and captions](references/hearing.md) · [Memory](references/actors.md) · [Pursuit](references/path.md) |
| A character slides or loses footing | Track a planted point in its support's local coordinates. | [Contact](references/contact.md) · [Stride and wall response](references/stride.md) · [Platforms](references/platforms.md) |
| A wrist folds or a hand drifts | Check the elbow, socket and prop on a quick reversal. | [Grip and secondary motion](references/animation.md) |
| A moving part clips or drifts | Inspect attachment points between keys and after import. | [Clearance](references/clearance.md) · [Animation export](references/keys.md) · [Compare imports](references/transfer.md) · [Lost turns](references/linear.md) · [Skinned meshes](references/skin.md) · [Blend shapes](references/morphs.md) · [Separating rigid motion](references/carrier.md) |
| A scene feels weightless or too clean | Establish scale and grounding. Move a light across one surface. | [Space and light](references/space.md) · [PBR and glTF](references/surface.md) · [Pouring liquids](references/pouring.md) · [Water and weather](references/environment.md) · [Reflections](references/mirror.md) |
| The still looks good but motion breaks | Check a reversal, a change in distance and a newly revealed edge. | [Overlapping surfaces](references/layers.md) · [Geometry and LOD](references/geometry.md) · [Temporal artifacts](references/temporal.md) · [Measurement](references/evidence.md) |

## Make and test the change

1. State the intended player outcome and one observation that would change your mind. Save the failing view, input trace or current build if available. A screenshot alone cannot verify how a control feels in motion.
2. For implementation, change the real project in a reversible way. Compare the same input, pose, camera, lighting, exposure, dimensions, quality settings and seed except for the intended change. If several changes travel together, label the bundle.
3. Run at normal speed and size, then check a counterexample. Try an interruption, an edge case or another device layout. Keep essential information in more than one channel. Test the muted route, readable text, a way to reduce disruptive motion and a way back from failure where relevant.
4. Check cost on the path the player uses. Distinguish a measured frame interval from an estimate or offline render. Report actual hardware, simulated input and untested devices honestly. A mechanically consistent result still needs a player to judge comfort, clarity and fun.
5. Keep a fix that survives the comparison. Scope or revert your own experimental change if it causes a worse problem. Use original or cleared assets and retain their sources. When references are supplied, name the qualities to preserve and apply them to the requested scene.

## Use local tools when they answer the question

The [tool catalog](references/tools.md) lists optional scripts, dependencies and examples. Resolve paths from this skill directory, even when the game lives elsewhere. Use the project's environment and available captures. There is no setup, repository checkout or network requirement for the guides. Do not install globally, fetch assets or upload a project just to use this skill. If a tool is unavailable, use an engine view or a manual check and state its limits.

## Return a decision

Lead with what the player can see or do and what changed. Give the artifact or file path, a short way to try it, one observation under matched conditions and a remaining risk. Name any unmeasured costs or missing checks that matter to the decision. Keep the answer proportional to the task.
