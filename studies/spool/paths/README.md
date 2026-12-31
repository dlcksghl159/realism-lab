# How far does a real tap go?

Take a game piece nine pixels to the right and bring it back. Should that start a drag? If it should, a rule that waits for more than 48 pixels is already wrong for this game. **That rule looks excellent on a large set of real movements.**

[Our question before measuring](before.md) · [Data and decisions](reading.md) · [A game test you can repeat](../grip/) · [All 240 results](rates.tsv)

![Touch block one. Increasing the limit from 48 to 64 reduces points read as drags from 42 to 41. The median extra wait relative to six increases from 67 to 83 ms.](movement.svg)

## The task changed the answer

We asked what a game would infer if it saw the movement from a pointing or dragging trial in [Findlater and Zhang’s ASSETS 2020 archive](https://github.com/leahkf/mouseandtouchinput/tree/376fbd0640d99f1ae89d6384a42d51966e4a04f5). The task tells us what someone was asked to do. A failed point, a change of plan or a missed target can look quite different. The test never established what a player meant by an individual motion.

We kept **82,194 of 86,642 attempts**. Across all 40,675 retained drags, 40,664 ended **more than 128 recorded units** from the start. Their maximum displacement had to be at least as large. Every one of the 39,666 drags in the stricter clean subset ended beyond 128. The smallest [target amplitude](targets.tsv) in the drag logs was 172. The usual values were 250 and 500. There was little opportunity to tell which method was best for small motions.

### Choose once

Keep a tap armed through the limit. Cancel it irreversibly for this press when the **largest recorded distance from down** exceeds that limit. Use straight-line distance at each event through release. Replaying the same motions with just the endpoint gives a second reading. XY refers to recorded coordinates. No conversion to physical lengths, CSS pixels or coordinates of a particular game is implied.

Choose among 15 limits using only block 0. For each, average the share of pointing trials called drags and the share of drags called taps. Give the two tasks equal weight and each included trial in a task equal weight. Break exact ties toward the smaller limit. Both measurements chose the same settings. Here are the peak results.

| Records | Limit | Points called drags | Drags called taps | Mean of error rates |
| --- | ---: | ---: | ---: | ---: |
| Desktop · block 0 | **64** | 40 / 9,785 | 4 / 9,721 | 0.225% |
| Touch · block 0 | **48** | 32 / 9,044 | 0 / 8,764 | 0.177% |
| Desktop · block 1 | **64** | 53 / 11,819 | 1 / 11,726 | 0.228% |
| Desktop · try the touch setting | 48 | 54 / 11,819 | 1 / 11,726 | 0.233% |
| Touch · block 1 | **48** | 42 / 10,871 | 0 / 10,464 | 0.193% |
| Touch · try the desktop setting | 64 | 41 / 10,871 | 0 / 10,464 | 0.189% |

**What breaks the near tie?** On touch in block 0, the alternative 64 gives 31 and 1. Both settings make 32 mistakes. A missed drag has slightly more weight because there are fewer drags. Switching to a raw count would tie them. Block 1 contains many of the same sessions. It tests later trials with a locked choice, with no independent sample of new people.

### Watch the path

At a limit of 6, how many points would start a drag? This small value comes from a [constructed example](../grip/), with no claim of comparable scale.

| Pointing trials | Peak | Release only | Crossed and came back |
| --- | ---: | ---: | ---: |
| Desktop · block 0 | 171 | 166 | 5 |
| Desktop · block 1 | 236 | 230 | 6 |
| Touch · block 0 | 879 | 828 | 51 |
| Touch · block 1 | 1,047 | 962 | 85 |

Reading only release improves this particular score. In 15,894 drags the peak was farther than the endpoint, but **zero retained drags** fell into different bins on our grid. All the counted changes are in the pointing task. Zero changes on this grid can coexist with a large error on a deliberate return.

There is a sampling limit too. In block 1, only 2,387 desktop and 1,485 touch pointing contacts had any event between down and up. A path with only two observations cannot reveal a turn. At the other extreme, 162 pointings ended more than 128 units away, including 134 clean trials. Calling these presses taps solely because of the task name would overstate what the records tell us.

## What if a game really needs a short drag?

The next three checks follow the original measurements. An independent AI review suggested the counts for a fixed reference time and the substitution test. We checked both from the aggregate tables.

### One. Price the wait

Replay the first recorded sample beyond each candidate limit, including the release event. For each eligible drag that crossed, subtract the timestamp of its first crossing at 6. Take the median and 90th percentile **of those differences**. The events come from all retained drags in block 1. The paired-session restriction below does not apply.

| Device | Limit | Seen / drags | Median extra | 90th percentile | Over 50 ms extra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | 32 | 11,725 / 11,726 | 35 ms | 74 ms | 3,194 |
| Desktop | **64** | 11,725 / 11,726 | 65 ms | 131 ms | 8,391 |
| Touch | 32 | 10,464 / 10,464 | 49 ms | 99 ms | 4,569 |
| Touch | **48** | 10,464 / 10,464 | 67 ms | 130 ms | 7,379 |
| Touch | 64 | 10,464 / 10,464 | 83 ms | 156 ms | 8,951 |

Against 32 the chosen desktop limit saves four pointing errors and the touch limit saves five. They lose no additional drags. The sets of crossings nest within each other. With the same surviving drags, another 5,197 desktop and 2,810 touch trials pass the 50 ms line **relative to crossing 6**. This does not imply that much time was added relative to 32. Fifty milliseconds is a reporting line we chose. It has no perceptual status here. [All 24 timing rows](onset.tsv).

An event can arrive only at release. No game ran, no display latency was measured and no one saw the response. A wider limit can also change how someone moves. These static replays cannot measure that adaptation.

### Two. Replace six long trips

Imagine a short adjustment a game needs to recognize, from 0 to 40 and back to 0 while held. Give it the intended label “drag”. In **each** device and block, replace six drags beyond the largest limit with that same artificial movement. Keep the number of trials and every pointing result fixed. For peak travel each replacement incurs one additional miss at limits of 40 or more. Release alone misses every artificial drag at every limit.

The **only** lowest-error limit becomes **32** for all four peak comparisons. One replacement already changes the desktop decision in block 0. The other three need six to make 32 the sole winner. The [substitution table](six.tsv) includes the clean and paired restrictions, each changed independently. The release-only ranking stays unchanged throughout. It has no signal with which to rescue the added movements.

This test uses fewer than 0.07% of drags in any main group. Those movements are hypothetical. We chose 40 to fall between two grid values. This demonstrates sensitivity to an omitted job. A deliberate 9-unit drag would still be impossible at 32. A deliberate 9-unit tap and the same movement intended as a drag cannot be separated by distance alone.

### Three. Challenge the sample

- **Which trials?** Restrict the analysis to successes without recorded errors or outlier flags. The desktop choice in block 0 falls to 48 in a four-way tie. Touch rises to 64 in a three-way tie. Switching to endpoints in this touch subset brings the choice down to 48. Some differences are a single trial.
- **Which sessions?** [Omit one session at a time](omit.tsv). The desktop peak choice changes from 64 to 32 in five of 414 omissions. The touch choice changes from 48 to 64 once in 369. A session can have no retained attempt for a particular task. No individuals are listed.
- **Which part of the run?** Also limit to one log for each task and block and just the opening 25 or 30 attempts. Require an included trial in each. This leaves 412 desktop and 361 touch sessions. In block 1 the [touch subset](subset.tsv) loses 203 of 10,871 pointing trials and 12 of the 42 errors at 48. Now 48, 64, 96 and 128 tie. Session selection and truncation changed together.

## What would we do in a game?

Start with the smallest move a player must be able to **keep**, and the furthest slip they must be able to **ignore**. Include a short move each way, a return, a cancellation and the next press. Check actual visible response before release on the target display. A pressed appearance can be immediate while the choice of action is still open. If no limit works for both, try explicit handles, tap to place or a separate drag mode. [Implementation notes](../../../skills/realism-lab/references/selection.md#try-one-more-tap).

[How to reproduce · source credit and limitations](reading.md). The tables and chart adapt [Leah Findlater and Lotus Zhang’s data](https://github.com/leahkf/mouseandtouchinput) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We selected trials, classified trajectories, aggregated counts and computed new comparisons.
