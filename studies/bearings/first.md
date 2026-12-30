# Putting the camera three metres to starboard

[Plan](plan.md) · [All small turns](turns.tsv) · [Counts](first.tsv) · [First calculation](first.py)

A light lies along a ray 0.6 left, 0.8 forward from the camera. Its image lies beyond a 60° horizontal field. From a camera three metres to the right of the vessel's pivot, place it two metres away. Now place it eight metres away instead. The camera should turn left both times. The target moves from x = **+1.8 m** to x = **−1.8 m** relative to the vessel. The wheel should turn right, then left.

### What would more angles have told us?

Counts below include only points outside the current view. A larger centered sweep includes the old axial cases, but the other chosen bearings need not be integral degrees. Treat the counts as separate runs.

| Vessel test | Commands | Wrong with perspective division alone | With the true camera bearing | With the bearing rotated into vessel axes | With the actual target from the mast |
| --- | ---: | ---: | ---: | ---: | ---: |
| Centered | 22 | 14 | 0 | 0 | 0 |
| Centered, 1° steps | 598 | 362 | 0 | 0 | 0 |
| Swivel right 90° | 22 | 14 | 14 | 0 | 0 |
| Camera to starboard | 22 | 14 | 7 | 7 | 0 |

The eye task takes the same bearings in all three rigs. Keeping the true camera bearing gives zero errors on that task. For the wheel, changing **orientation** catches a camera-only rule. It leaves two rules tied. Translating the camera without changing the directions separates them.

The signed division baseline reports the side of the projected center. It returns blank at the eye plane and calls a centered image ahead. Two blanks per range count as failures, as does a straight-behind target mistaken for straight ahead. We require a distinct report of a half turn when either side is valid. The independent check compares the target's alignment after equal and opposite turns in world space. It uses the same positions. This verifies the sign calculation, not this task as an interpretation of a game.

### Five pairs demand a different observation

Group the starboard trials by **exact camera direction**, before any arrow rounding. Five of eleven off-screen groups have different correct steering commands. Every split is a left/right reversal. Even an oracle that knows which direction-only rule works most often on each ray must make at least five mistakes in the 22 cases if it commits to one answer. Flagging all ten members of those pairs avoids an incorrect recommendation in this list. It is not proof that the remaining rays are safe at other distances.

With the vessel pivot and target position available, computing two turns is cheap. Displaying two competing arrows is another matter. Name the active control first. Measure hesitation, overcorrection and first turns if testing two concurrent cues with readers. We have no such observations.

Run `python -B -S studies/bearings/first.py` with Python 3.10+. It compares 144 small decisions and 1,440 sweep decisions with the saved tables. The sweep saves summaries. The order of the twelve smaller rays is in `bearings()`. The [plan](plan.md) sets aside a combined offset and yaw, coarser range data and delayed steering.
