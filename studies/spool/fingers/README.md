# The table has it. Does the hand?

Try this in a pickup animation. Watch the base of the prop until it stops moving. Cover the hand. Now uncover it. Did you miss a pose in which one finger had already left?

We went looking for a length of time to try **after support**. In 3,528 published lifts, a 100 ms beat fits before the first digit lets go in 2,321 cases. Count up to the last release instead and you gain 555. **Both counts clear half.** Try 200 ms and that choice of finger changes the answer.

[Plan before the measurements](before.md) · [How we counted](method.md) · [Four ways to lower a spool in a game](../settle/)

![At 200 ms, 43.1% of lifts still have both digits, while 59.6% still have at least one. Three drawings illustrate the states. The one-finger pose is sampled more often at higher draw rates.](fingers.svg)

## Keep the three clocks separate

- **Support.** Move the prop to its support. If the table moves, let the prop travel with it.
- **Performance.** While the wrist follows through, try letting each fingertip leave in turn. Compare with letting go as one. Mark which finger is actually visible at the game camera. A closed fist can hide the entire change.
- **Control.** Commit the player's choice once on the agreed event. Test a fresh grab on the very next tick. A finger still finishing its motion must be able to return without pulling the object through the table.

For a close shot, try a brief hold with both fingers followed by a staggered release. For a small sprite, test whether a single drawing or the wrist passing the edge tells the story as well. In either case leave an unmistakable result on screen. A quick change in finger shape is a poor place to put the *only* confirmation of a move if the drawing can disappear.

## Where the times came from

[Luciw, Jarocka and Edin](https://doi.org/10.1038/sdata.2014.47) recorded people lifting an object with thumb and index finger, then replacing it. We used their [public event tables](https://doi.org/10.6084/m9.figshare.988376). Each of the twelve files contributes 294 lifts. Here the median time to the first release is **176 ms**, to the last **229 ms**, and the median time **between** them is **18 ms**. Subtracting those two medians would give 53 ms. Compute the difference within each lift first.

The authors' [detector](https://github.com/luciw/way-eeg-gal-utilities/blob/c81320ab5da20de83b09ec62167200abdcf8c88c/Utilities/WEEG_FindEvents.m#L390-L404) starts looking for release at replacement. These are labels on force signals. They cannot tell us how often a finger left earlier, when daylight appeared between skin and object or what a viewer saw.

| Required time | Both digits | At least one | Extra cases | Files crossing half |
| ---: | ---: | ---: | ---: | ---: |
| 50 ms | 2,504 | 3,069 | 565 | 1 |
| 100 ms | 2,321 | 2,876 | 555 | 3 |
| 150 ms | 1,992 | 2,576 | 584 | 4 |
| 200 ms | 1,521 | 2,104 | 583 | 8 |

Each column uses the same 3,528 lifts. In the last column, the first definition falls short of half the lifts in a file and the second reaches half. The majority rule helps us choose a pose to illustrate. It says nothing about the best timing for a player.

## How can six pictures fit in less than 100 ms?

Put the first draw right on contact. At 60 Hz the sixth draw comes **83⅓ ms** later. With this alignment 2,390 lifts yield six pictures of both fingers engaged. Only 2,321 give a full 100 ms. Omit the first draw and 2,315 still give six. Exact release belongs to the following pose.

Now look for just the **one-finger** pose. It has positive duration in 3,321 lifts. At 30 Hz, skip the first available picture *of that pose* and only 693–716 lifts still show it. Move the skipped picture to the start of support instead, and 1,657–1,783 still do. A claim about dropping a frame needs to say which frame.

[Starting phases and ranges](phases.tsv) · [How to repeat the analysis](method.md#repeat-the-run)

The game on the [sewing table](../settle/) uses a six-tick **descent before the release command**. The present records describe the period **after physical support begins**. Matching numbers do not make those two events the same. These data cannot choose a drag threshold or justify delaying a player's next command.
