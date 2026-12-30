# When a stick changes jobs or hands

A tap on Aim can turn a request to walk forward into a request to look up. Plugging a pad back in can change whose request the game receives. **Check the first command after the change.** A camera can return exactly to its starting angle. Two doors can both open even when each press went to the wrong player.

These are two [game development questions from the Korean reading exercise](../doors/README.md), D03 and D04. We tested original, scripted inputs. No player, game or physical controller was measured.

## One stick, two jobs

[SpecialEffect's walkthrough](https://gameaccess.info/gears-5-single-stick-movement/) describes moving and aiming with one stick and a tap to switch aiming on or off. It leaves a useful implementation question open. What happens to a direction already held on that tap?

Try three markers in a 3D view. Put one straight ahead, another 3° right, a third 3° right and 5° up. Walk forward. Tap Aim once. Keep forward for one tick, then hold the stick 0.6 right and 0.8 up for five ticks. At 60 ticks per second and a full turn rate of 60° per second on each axis, the **same readings** reach three different markers.

| What opens the camera control | Final yaw | Final pitch |
| --- | ---: | ---: |
| Use the direction already held | 3° right | 5° up |
| Wait until the whole stick centers | 0° | 0° |
| Unlock each axis when its own component reaches zero | 3° right | 0° |

The tap selects Aim. It leaves the intended marker unspecified. Try holding a direction for an immediate correction, then keeping a level view during the switch. Give the player a visible mode and a choice of when the stick takes effect. [Short traces and errors](angles.tsv)

### Try a full sweep

![Yaw and pitch after a full sweep. Immediate aim turns eleven degrees right and back. A center requirement prevents movement. Reopening axes independently finishes nine degrees below the start.](sweep.svg)

Each direction lasts five ticks. The first two contribute 5° and 4° upward. Waiting per axis drops both while the vertical component is still held. At due right, vertical input reaches zero. The downward part now gets through. The camera ends **9° low**.

Changing the starting point and direction left an error of 8° to 13° on the more displaced axis in [all 16 sweeps](rim.tsv). Then we rotated the samples, moving each by less than 1% of full travel. No component reached exact zero. The same policy produced **no turn**. Check the actual mapped values, including diagonals, before deciding how to recognize center.

**Try a zoomed view too.** We projected a fixed marker that starts at the center of a 1280 × 720 picture. With immediate control and a 16° vertical field of view, the marker was outside the frame on ticks 9 through 16. It finished exactly at center. At 60° it stayed in frame. [Projection and checks](replay.md)

## Two pads, two doors

Put two 2D characters beside separate doors. Unplug the second pad during Use and press once on the first. Falling back to the remaining device moved both characters and opened both doors in our test. Leaving the empty seat unassigned kept the first character playable.

Now disconnect both identical pads. Return them in either order. Repeat after the players exchange pads. Release and press Use once on each pad, one at a time. Record **which door opened first**. The [four cases](seats.tsv) supply eight presses.

| Reconnect rule | Correct seat | Wrong seat | Withheld | Seat choices |
| --- | ---: | ---: | ---: | ---: |
| Reuse the slot | 4 | 4 | 0 | 0 |
| Recognize the physical pad and restore its previous seat | 4 | 4 | 0 | 0 |
| Leave both unknown | 0 | 0 | 8 | 0 |
| Ask the first, infer the other | 8 | 0 | 0 | 4 |
| Ask each returning source | 8 | 0 | 0 | 8 |

The first two rules open both doors in every case. With the pads returned in reverse order, physical identity works when the players kept their pads. Slot order works when they swapped. Neither observation tells us who is holding a pad.

The last two rows supply correct choices. Inference fails if the second pad is a spare or part of the first player's setup. [Sony's Japanese guide](https://www.playstation.com/ja-jp/support/hardware/connect-multiple-access/) describes combining multiple controllers for one player. A mistaken seat choice can also misroute input. Show the assigned character and offer a way to change it.

## One check for both problems

After a pause, reassignment or reconnect, withhold the first input report. Return with the stick deflected and Use still pressed. Substituting a centered stick and released button for that missing report unlocked **both** commands. Keeping it unknown blocked both until a real release and a fresh movement or press. [Check each control independently](field.md#separate-the-two-releases).

[Try the handoff in a build](field.md) · [Small Python helper](handoff.py) · [Plan and reserved challenges](plan.md)

```sh
python -B -S studies/owners/check.py
python -B -S studies/owners/check.py --start NE --ccw
```

Python 3.10 or later. The second command prints a counterclockwise sweep starting at the upper right. Both checks run offline and leave the files untouched.
