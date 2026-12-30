# The shoulder camera sees one side first

A courier has to turn a load before carrying it through a door. The order is on a small sign in the next room. The courier fits. The eye point fits. **Can you see the order in time?**

Offset the camera 0.55 units to the right. The left sign comes fully into view 1.182 s before the crossing. Put the same order on the right and the near post hides some of it until **2.374 s after**. A wider lens holds on to a sign for longer but brings neither into view earlier. The corner is still behind the post.

![Two timelines for a right shoulder camera. The left order comes into view before both decisions, the right comes late and the central repeat stays in view. The narrow frame loses the left sign between the two decisions.](sight.svg)

*Green means every corner fits inside the camera frame and clears the opening. It says nothing about recognition. The right and left rows show separate runs. Repeat moves a copy of the same instruction to the middle.*

[Why we picked these tests](camera-plan.md) · [Two turn rules](sources/turn.md#test-an-actual-command) · [16:9 readings](wide.tsv) · [Choice before changing the frame](camera-choice.md) · [4:3 readings](narrow.tsv)

## Three ways to lose a shot

**The body fits, the view clips.** All 30 camera paths fit as points. At 16:9, only 18 rectangles on the near plane fit as they cross the wall. At a 0.55 offset, a 48° horizontal lens with a near distance of 0.10 leaves 0.0255 units clear. Increase that distance to 0.25 and the rectangle extends **0.0413 units** into a post. The sight lines to the signs have stayed the same. This is one geometric check on clipping. An engine may probe a boom, change the lens or move the camera before reaching this position.

**The middle of the target is visible, a critical edge is missing.** At a 0.35 offset, the left sign’s center appears at −0.849 s. The square clears the post only after −0.535 s. A load starting its turn at −0.700 s passes. One starting at −0.500 s hits. A center ray cannot tell us if the mark we need is on the exposed part.

**The cue appears early and leaves early.** We kept the vertical angle, including when cropping to 4:3. With the 0.55 offset and the original 48° lens, the narrower frame starts to cut into the left sign at −0.669 s. That is **47 ms before** the contact limit. It remains possible to react earlier. A test looking at just the last legal input could also miss the opportunity that was there.

## Choose the action first

Take one second to turn 60°. One delivery requires finishing by the crossing. For that rule, start at or before −1 s. Another allows the turn to finish afterward but requires starting by the crossing. For that rule, the supremum is −0.6219804 s, excluded because touching the post counts as contact. We use the limiting pose to check visibility. No transition in our grid falls exactly there.

| Within the same 60 side trials | Wide | Narrow |
| --- | ---: | ---: |
| Whole sign at −1 s | 12 | 12 |
| Whole sign at the contact limit | 12 | 6 |
| Whole sign at −1 s and a clear near plane | 2 | 4 |
| Whole sign at the end of the shot | 30 | 12 |

The smaller frame helps camera clearance and loses more of the order. The sign appears somewhere during all 60 attempts in either frame. **Any time during the run** is a very weak test.

We chose a centered camera with a 48° horizontal angle at 16:9 and a near distance of 0.25. Put a duplicate instruction at the same depth above the path, keeping the destination sign. The central square remains visible in both frames from the start, 1.5 seconds before the earlier deadline. It is only about 16 pixels wide in a 640 × 360 view at the start. Check the real symbol and the cost of covering the center of the scene. The information can be repeated only if the game intends the player to have it.

## Rebuild the sight lines

Time `t` is zero when the load center reaches the wall. The eye is `D = 2.6 − t` units behind the wall. A sign lies `Z = 3.2` units beyond it. For camera offset `a` and sign corner `x`, the ray crosses the wall at

```text
X = (Z a + D x) / (Z + D)
```

When `D ≥ 0` require `|X| < 0.62`. The vertical crossing lies between the eye and the sign, safely inside this opening. When `D < 0` the wall is behind the eye. For a level camera also require `|x − a| ≤ (Z + D) tan(horizontal angle / 2)`, with the vertical counterpart and the near test. Use all four corners. These constraints describe a convex opening and a flat, parallel sign.

Run `python -B -S studies/threshold/verify_camera.py` from the repository root. [The calculator](framing.py) intersects half-spaces. [The check](verify_camera.py) bisects direct ray and angle tests, samples the trajectory at 120 Hz and probes both sides of each boundary. The tables report signed near-plane gaps, first and last times for center and whole sign, time behind the posts, time lost to framing, the overlap of those losses, and the two deadlines minus **first** full visibility. A post entry is an open bound. A frame exit includes the endpoint. Check the exit too.

This rig has a level, translating camera and a constant eye height of 1.4. A turning camera, a moving door, a prop in front of the sign or an irregular opening needs another check. For a real shot, compare a mask of the instruction in isolation with its visible pixels after depth, cropping and controls. Separate a covered symbol, a late input and an unrecognized instruction in play.
