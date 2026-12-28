# Six slides against two walls

A follow-up to [the corner replay](corner-plan.md). At the lower speeds 28 of 576 replays reached the move iteration cap at least once, in 968 ticks before repeating ankle rules. All trajectories still had a nonoverlapping start. A spot check of seed 26 at 60 Hz showed the same two opposite-facing constraints returning in turn. Exhausting a budget does not prove penetration or a visibly stuck player.

[Box2D's mover](https://box2d.org/documentation/md_character.html) describes collecting contact planes. [Unreal movement](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/GameFramework/UMovementComponent/SlideAlongSurface?application_version=5.5) accounts for a second wall. [Godot CharacterBody3D](https://docs.godotengine.org/en/4.5/classes/class_characterbody3d.html#class-characterbody3d-property-max-slides) exposes a slide limit. These are design references. This experiment runs our own XZ disk mover only.

## A case with an answer

Put a disk of radius 1 at the origin, touching a vertical wall with normal (−1, 0) and the upper right corner of a second axis-aligned box with normal (cos a, sin a). Test a = 5, 10, …, 85 degrees. Try 72 input headings 5 degrees apart at distances 0.001, 0.02, 0.06 and 0.12. Try both box orders. Use the existing default skin of 0.00001. Start each trial fresh.

Choose the closest straight displacement satisfying both initial tangent half-planes. The allowed sector spans heading 90° through 90° + a. For an input inside that arc, keep it. Otherwise use the nearer boundary ray with length scaled by the positive part of the cosine, or zero when both projections point away. This is a local velocity constraint, not the exact path around a curved obstacle. Check error over 0.0001 units, peak error, order sensitivity, overlap deeper than 0.000001 units and iteration exhaustion.

Compare six passes of the current disk slide, the same at 24 passes and a new six-pass version that projects against the active contact planes together. Keep the same swept disk primitive. Treat a stationary result for a valid outward displacement as a fault. Use fresh trials so stale contact memory cannot help.

## Unseen schedules

Run the existing corner room at both speed sets, three rates and seeds 193 to 384. Same controller. Compare the three mover choices in independent replays. Count exhausted or failed ticks, trials affected, contacts, maximum centre penetration and peak path difference from the six-pass original. Record the start and intended motion on the first exhaustion for inspection. No shoe correction can affect this test. Report changes in travel even if exhaustion goes away. Further changes after seeing these results need a separate check. Keep the old mover for its published replays.
