# Landfall

[Try the landing](https://dlcksghl159.github.io/realism-lab/landfall/) · [Standalone file](index.html) · [Sources and diagnosis](evidence.md) · [Method and data](method.md) · [Initial plan](plan.md) · [Order follow-up](order-plan.md)

A clockwork kingfisher carries a letter between two brass piers. Its actor turns to the signal. Its body still faces the boats. **Which transform is the artist looking at?**

[![A blue and orange kingfisher with a rolled dispatch on its wing faces a brass signal lamp. The red stud on the pier marks the requested heading.](landing.webp)](https://dlcksghl159.github.io/realism-lab/landfall/)

Choose **B** on frame 0 for the view above. Switch to **A** without moving the clock. Both actors face +60°. The old root offset leaves A's body at −60°. That is one way to make the symptom in the [Korean report](https://forums.unrealengine.com/t/topic/2705860). The later exchange also raises a separate possibility, an aiming command that writes the old direction again.

## Three stops worth trying

1. **[The old turn comes back](https://dlcksghl159.github.io/realism-lab/landfall/#source).** A and B draw identical pixels at frame 0. Step to frame 13. A searched using the old direction and chose a turn. Its displayed body is now 15.94° off. At 832 × 454 the projected beak tips differ by 48 pixels from overhead and 10 from the quay. From behind, B's beak is completely hidden.
2. **[A refused jump](https://dlcksghl159.github.io/realism-lab/landfall/#denied).** Compare frames 7 and 8. A resets on the request and snaps 90.29° in one step. B lets the pivot finish, just as it would without the failed request. The ordinary pivot's biggest step is 8.27°.
3. **[Leaving mid-turn](https://dlcksghl159.github.io/realism-lab/landfall/#carry).** The new heading is only 20° across the angle boundary. Transporting the entire old pose preserves the unfinished pivot and misses the target by 76.25°. [Clearing everything](https://dlcksghl159.github.io/realism-lab/landfall/#wing) gets the heading right and drops the wing by 42°. B keeps the letter raised and refreshes only the arrival state.

Each step is 1/60 s. Playback runs slowly. The first sample uses 25% of the interval between updates. The drawing must be within 1° and 1 cm from arrival through frame 24. Those are chosen tolerances. They say nothing about what a player can detect.

## The order mattered in a real engine

A separate [Godot 4.8 test](order.gd) started with the breast turned 16° relative to its parent. We moved the parent to +60° and requested a neutral clip. At the first quarter sample, the actor, the evaluated breast and the interpolated actor could all agree at +60° while the **interpolated breast was still at +72°**.

| After moving and requesting neutral | Interpolated actor | Interpolated breast |
| --- | ---: | ---: |
| Evaluate only | −30° | −18° |
| Reset the parent, then evaluate | +60° | +72° |
| Evaluate, then reset the parent | +60° | +60° |
| Reset, evaluate, reset again | +60° | +60° |
| Reset and defer evaluation one tick | +60° | +76° |

In this rig, applying the child pose with `advance(0)` before `reset_physics_interpolation()` on the parent was sufficient. Repeating the reset gained nothing. [Full trace](order.tsv) · [Godot interpolation guide](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/using_physics_interpolation.html)

**A practical check.** On a confirmed teleport, settle the transform owner and the destination pose before seeding display history. Log the actor, adjusted root, animated body and presented body on the same clock. Check the next writer and the rest of the turn. Repeat with a refused jump. The browser uses an authored pose search. The headless test measures queried Godot transforms. Neither establishes what happened in the reported Unreal project.

## Replay

From the repository root with Python 3.10 or later, run `python -B -S studies/landfall/check.py`. It checks stored observations without an engine or network. [Method](method.md) includes the optional live engine and browser checks.

Original code under the [MIT license](../../LICENSE). Original illustration, motion, data and prose by Realism Lab contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
