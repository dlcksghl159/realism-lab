# The missing warning

At 60 Hz a 25 ms cue appeared in **128 of 128** simulated offsets. We moved one long interval from recovery to the start of the warning. **Zero of 128** offsets showed even one picture of it. The two schedules have the same frame count, run duration, average rate, percentiles and worst interval.

[Try the timing bench](https://dlcksghl159.github.io/realism-lab/timing/) · [Use it in your game](../../skills/realism-lab/references/playtest.md) · [Plan](cue-plan.md) · [Data](cues.json)

A launch cue, an eligible command and a handled command are three different observations. A long pose can fix the first one without fixing either of the others.

## What changed?

The guard window is [0, 150) ms. The display samples the current cue state at each scheduled picture. Each picture stays until the next. At 60 Hz the modeled period is 16,667 µs. We drop three adjacent slots starting with the first slot at or after 0, 75 or 225 ms. That gives a single 66,668 µs interval. The active window, animation, sample phase and all other intervals stay matched.

Below, the button is sent 100 ms after the first visible picture. That number is a probe offset. It does not estimate reaction time. If there is no picture the probe sends nothing.

| Cue | Start dropping | Saw at least one picture | Mean lead to closure | Press inside | Next poll inside |
| --- | --- | ---: | ---: | ---: | ---: |
| 25 ms | Recovery | 128 | 141.73 ms | 128 | 128 |
| 25 ms | Middle | 128 | 141.73 ms | 128 | 128 |
| 25 ms | Onset | 0 | 0 ms | 0 | 0 |
| 150 ms | Recovery | 128 | 141.73 ms | 128 | 128 |
| 150 ms | Onset | 128 | 91.73 ms | 0 | 0 |

At 24 Hz a whole 25 ms flash can fit between two ordinary pictures. Even with the hitch in recovery the simulated display misses the warning at 51 of 128 offsets. With a held warning and the gap in the middle, all 128 presses arrive within the window. None reaches a poll before closure. This model samples input only at a display slot. A separate simulation clock, hardware queue or rollback policy can change that result.

The sound comparison adds an independent onset at 20 ms. It provides 130 ms of lead in the missing-picture cases. That is a possible redundancy check. A real player still has to receive, identify and interpret the signal, and the silent route still failed. The [German player report on incoming attacks](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/bopl-battle/) motivated that distinction. [Tokey and colleagues](https://web.cs.wpi.edu/~claypool/papers/frame-stutter-qomex-25/paper.pdf) measured actual tasks with hitches. Our fixture checks delivery only.

## A one-microsecond trap

While checking the same model on a rational clock, we found a fragile result. At 30 Hz, three exactly spaced intervals total 100 ms. Three rounded 33,333 µs periods total 99,999 µs. A button arriving at 100 ms can therefore miss the third poll by **one microsecond** and wait almost another interval. This is a property of the synthetic clock and ordering rule.

We locked a [follow-up](precision-plan.md) before testing the neighboring offsets. The gap is in recovery. The cue lasts 75 ms. Allow a press to reach a simultaneous poll. Each cell is the count handled before closure out of 128 otherwise matched phases.

| Offset after first cue | Rounded period | Exact period | Rounded absolute timestamp |
| --- | ---: | ---: | ---: |
| 99,000 µs | 128 | 128 | 128 |
| 99,999 µs | 128 | 128 | 128 |
| 100,000 µs | 65 | 128 | 128 |
| 100,001 µs | 65 | 64 | 64 |
| 101,000 µs | 65 | 64 | 64 |

If a tied press must wait for the following poll, the exact-period count at 100,000 µs falls to 64. Across **all 10,001 integer offsets from 95 to 105 ms** and the same phases, rounded periods and exact periods disagree in 5,063 of 1,280,128 pairs with same-poll ties. Rounding each absolute timestamp and using exact periods gave identical classifications on this specific grid. Repeating with the 150 ms cue gave the same counts. See the [sensitivity table](precision.json) for both tie rules.

The disappearing cue survived this check. At each of the six rates, starting the gap at onset hid the 25 ms flash at every phase under all three clocks. Holding until closure retained a picture at every phase and gap placement. The clocks still differed by one missed picture at 30 Hz in recovery. Avoid claiming clock-independent precision from one threshold case.

## Two pictures of the same lamp

The browser displays one of two offline pictures according to the last simulated sample. The [Blender model](lamp.py) builds the cast case, fasteners, original lettering, enamel, cable, prismatic lens and light from geometry and procedural materials. Camera, scratches, denoising seed and exposure stay fixed. Only emission changes. Frame statistics use the logical state, so they say nothing about how bright the warning must be for a particular player.

Render both lamp states with Blender 4.5 LTS from the repository root. The second command builds the [field notes desk](desk.py) from the same materials for the search page. Independent GPU renders can vary slightly after denoising and WebP compression. CPU is the default. For the published renders we used Blender 4.5.11 with `--engine OPTIX` after the separator.

```sh
blender -b --factory-startup --python-exit-code 1 --python studies/impact/lamp.py -- --out out/lamp
blender -b --factory-startup --python-exit-code 1 --python studies/impact/desk.py -- --width 2088 --samples 104 --out out/lamp
```

## Replay and limitations

```sh
python -S studies/impact/cue_score.py
python -S studies/impact/precision.py
node studies/impact/cues.mjs
```

[Python](cue_score.py) creates the picture series and uses the [portable reader](../../skills/realism-lab/scripts/cues.py). It verifies the [raw table](cue-runs.json.gz) and 162 grouped rows. [JavaScript](../../docs/timing/model.js) computes the next surviving slot directly. [The independent replay](cues.mjs) checks all 20,736 combinations and checks a second set on a rational clock against [Python fractions](precision.py). Use `--write` on either Python study command to regenerate its outputs.

There are 2,304 schedules, each reused across three cue lengths and three press offsets. These rows are deterministic combinations. They contain no participant data, measured frame times or hardware input measurements. We do not simulate a compositor, scanout, accumulated device lag, motor variability or learning. A queued event that was never presented should remain a missing picture in this check.
