# The crowd still looks alive. Where did the warning go?

An animator wants one character to raise a sign for two frames. The crowd renderer can update four poses per frame. The next question is easy to forget. **When will the sign go down?**

![In a two-view example, two of five signs never appear with a distance rule. Protecting starts leaves old signs on. Also scheduling releases clears all but one stale frame.](signs.svg)

[Reuse the scheduler](../../../skills/realism-lab/scripts/pose_budget.py) · [Question and controls](plan.md) · [Replay](#reproduce) · [How we picked this question](../)

## Read one burst

Five actors must show a sign on frames 6 and 7. In the first two rows of the figure actors 00 and 05 are useful to the two different views. The two points of interest are synthetic and sampled six frames ago. All actors remain in view.

- Distance only. Two actors never get sampled with their signs up.
- Protect the start. Four signs arrive immediately and the fifth on the next frame. Two remain in the displayed pose well after the cue expires.
- Protect both changes. At frame 8 there are five releases competing for four slots. One stale sign lasts one extra frame. For a strict deadline a schedule alone cannot solve this case.

The diagram covers the first burst. In all seven bursts of this particular 3D path, the distance rule misses 30 of 35 signs. Protecting starts alone brings the count to zero but displays an obsolete sign in **1,023 actor-frames**. Adding release work brings the stale count down to **7**. One actor-frame means one cached state on one frame, counted once even when two players share it. It says nothing about how long someone looked.

## Why we tried it

[Work on foveated crowd animation](https://doi.org/10.1145/3728306) studies what animation-rate reductions people detect under particular viewing conditions. [Albert and colleagues](https://research.nvidia.com/sites/default/files/pubs/2017-09_Latency-Requirements-for/a25-albert.pdf) studied the effect of latency on foveated image quality. [A CHI PLAY study](https://hcirxiv.org/2026.pacm-chiplay.13/) describes shifts of attention among regions of a card game. [One OpenXR report](https://github.com/godotengine/godot/issues/110927) gives a reason to test unavailable input. [GDQuest’s two-camera example](https://github.com/gdquest-demos/godot-4-split-screen-coop) suggests a shared-world case.

These sources pose different questions. None establishes that a particular event in our simulation will be noticed. We test an earlier condition. Was it in the data available for display at all?

## Six policies under the same pose budget

| Which poses update first | Missed signs | Late starts | Active samples lost | Stale samples | Oldest pose in frames | Focus tip RMS | All tips RMS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Oldest | 7,120 | 9,584 | 42,304 | 40,736 | 11 | 6.94 px | 7.04 px |
| Near the point of interest | 12,893 | 3,399 | 67,107 | 73,596 | 159 | 4.20 px | 14.46 px |
| Protect starts, then near | 2,464 | 7,840 | 17,248 | 416,814 | 159 | 2.78 px | 14.40 px |
| Protect both edges, then near | 2,464 | 7,840 | 17,248 | 12,320 | 159 | 2.88 px | 14.03 px |
| Protect both, reserve one free slot for age | 2,464 | 7,840 | 17,248 | 12,320 | 27 | 3.37 px | 12.78 px |
| Near plus a separate current mark | 0 | 0 | 0 | 0 | 159 | 4.20 px | 14.46 px |

Each policy sees the same **21,504** sign requests in 384 cases. A late start is a sign shown at least once but after its first intended frame. A missed sign never reaches the cache during its interval. A cached sign from an earlier event can be both stale and missing the new one. Tip motion is independent of the sign. For each case take RMS screen displacement from the fully updated pose in the current view, then average those per-case results equally. The first column of distances follows the currently important actor in each view. The second covers the cast.

**Follow-up after the first run.** Giving every remaining slot to nearby actors left some cached poses untouched through the end of the 160-frame trace. We added the one-slot age reserve after seeing that result. It reduced the worst pose age here and cost about half a pixel of mean focus error. The reserve can starve if every slot is occupied by transitions. It has no universal age guarantee.

**The extra mark is a control.** We drew no pixels. Giving the indicator the current simulation value every frame makes it correct by construction and adds work outside the pose budget. It does nothing for a stale silhouette. Check actual raster cost, occlusion, contrast and whether the player can tell who owns the mark. If a pose is the only honest way to signal a threat, the animation itself needs a slot.

## A lower bound and a surprise

A burst of `N` visible actors lasting `D` frames with `B` updates per frame allows at most `D × B` distinct first refreshes. At least `max(0, N − D × B)` signs must be missed when each sign requires a fresh pose. In this fixture every protected policy attained that lower bound for every burst. Bursts are separated. This does not prove optimality for arbitrary overlapping jobs, different costs, occlusion, prefetch or presentation skips.

Even with a **current** point of interest, distance alone missed 3,677 of 5,376 requests. The focus tip had zero error in this condition. Dropping the signal for seven frames around each burst reduced misses to 1,673. When distance was unavailable the rule fell back to oldest-first and visited more actors. Depth and camera position matter, but an accurate steering signal can still be the wrong way to schedule a cue. The missing interval was aligned to bursts deliberately.

## Transfer it to an actual scene

1. **Name what is allowed to get stale.** Keep the simulation, input, collision and event ledger at their intended clocks. Trace a 2D sprite holding a warning frame or a 3D character lifting a tool. Freeze only cosmetic animation. Check whether attachments, shadows, reflections, sounds or hit queries accidentally follow that cache.
2. **Build the eligible set per view.** Test visibility and who is allowed to know. A second camera may see a different actor. Share a skeletal evaluation only when rigs, time and pose agree. Draw identifiers per view. Do not expose an occluded opponent to another player through a shared overlay.
3. **Track onset and withdrawal.** Pair event ID with actor lifetime. Queue a release when a previously visible sign ends, a prediction is cancelled or an entity is replaced. Invalidate a cache on view or pool reuse. Discard a missed start after expiry. Never replay a gameplay event to repair its presentation.
4. **Try the worst handoff.** Let the point of interest cross the screen, become unavailable and return. Recheck the first and last frame under low and irregular throughput. In a headset use runtime tracking validity and sample time. Preserve a fully usable alternative. This study needs no player data.
5. **Ask a person a concrete question.** Who raised a warning? Is it still active? Ask before showing the trace. Check a reduced-motion setting and a second signal channel. The answer may change with crowd density and task.

The [Python helper](../../../skills/realism-lab/scripts/pose_budget.py) returns actor indices. Build one row per eligible actor. Use distance in the same units per view, such as a fraction of viewport height. Translate stable IDs to rows before ranking. Use `None` for an unavailable distance.

```python
from pose_budget import refresh

# Actor 2 needs an update by frame 42. The spare slot visits the oldest pose.
last = [39, 32, 40, 41]
squared = [64, 900, None, 1]
assert refresh(2, last, squared, {2: 42}, reserve=1) == [2, 1]
```

## Reproduce

```sh
python -S studies/horizon/attention/check.py
```

The [checker](check.py) rebuilds the [rows](results.tsv) and [figure](chart.py). [The simulator](replay.py) pairs flat XY projections and perspective views at positive depth. One or two cameras observe the same 24 actors or a second layout of 19 with a different phase. Each has a moving root and a scalar oscillating tip. Root and view advance even when a tip is held. The cast size and phase change together. Pixel distances use a 960 × 540 design space per view.

Every case has 160 display samples. Seven groups of 5 or 11 signs start 20 frames apart and last 2 or 8 frames. The budget is 2, 4 or 8 poses. In each group the first one or two actors are the scripted points of interest. The focus proxy is 0, 2 or 6 frames old, or 3 frames old with a gap on frames 5 through 11 of each 20-frame period. No sensors, user trials, GPU timings, network delay or skipped display frames enter the model. Equal slot count assumes equal work per pose. More tests should vary cost, visibility and the timing of the focus relative to the event independently.
