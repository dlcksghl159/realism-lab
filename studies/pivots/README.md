# Orchard shift

[Try the sidestep](https://dlcksghl159.github.io/realism-lab/pivots/) · [Try the cab](https://dlcksghl159.github.io/realism-lab/pivots/#cab) · [Reading](reading.md) · [Plan](plan.md)

![Overhead rover stepping right while aiming down. A tilted cab view shows a hexagonal bolt to the right of its expected ring.](preview.webp)

**Turn one frame while leaving another fixed.** Point the rover south. Its left now lies to the right on the screen. Look 90° across a cab and roll the head 30°. A wrongly ordered 80 mm seat lift still measures 80 mm, including **40 mm across the seat**.

## Two quick experiments

1. **[Who owns left?](rover.md)** In Sidestep choose Down and A. Switch to Screen X. Both moves are perpendicular. Only the first goes to the rover’s left. Set Steps to one to isolate the request. Try Near and raise the count again. Orbit can preserve the range only by changing the first step.
2. **[Where did the bump go?](seat.md)** In Cab ride keep the crest and choose Head first. Switch between Turn and Turn + tilt. Watch the hexagonal bolt separate from its ring. Choose Seat first, switch vehicles and turn seat travel off. The eye keeps turning as you step through the frames. Try Slot 2 with travel on. A copied setting works in one vehicle and loses the seat in the other.

The [Brazilian maker](https://gmbr.forumeiros.com/t22912-movimento-seguindo-o-mouse) and [German driver](https://forum.giants-software.com/viewtopic.php?t=185422) supplied the situations behind [F10 and F12](../first-route/questions.tsv). The orchard, controls, geometry and input traces are original constructions. These are tests for developers. We did not run either reported game or measure a player.

## Carry it onto a roof

For a drone sliding left at constant clearance, identify the **surface’s** oriented unit normal `n` and the unit look vector `f`. In this right-handed world, +Y up and forward along −Z, `normalize(n × f)` gives left. Check the cross product length before normalizing. We hold position below 0.001. That is a test policy for a nearly vertical look relative to the roof. A controller might instead retain a recent tangent after reprojecting it onto the current surface.

The [reserved cases](roof.tsv) use three banks, three headings, four elevations and four rules. Each command requests one metre. The expected side comes from painted roof axes in [the calculation](roof.py). Eighteen views per rule have a defined direction under the chosen threshold.

| Rule | Correct left out of 18 | Moved in the 18 unresolved views |
| --- | ---: | ---: |
| Oriented roof normal, normalized result | 18 | 0 |
| World up | 9 | 12 |
| Flipped roof normal | 0 | 0 |
| Raw roof cross product | 9 | 0 |

On the 30° bank, looking straight along a level ridge, world up sends **0.5 m** of that one-metre move away from the roof. The flipped normal preserves speed and clearance while reversing the side. At 75° elevation the raw cross product moves just 0.259 m. Change the rule if left should follow a rolled camera or gravity. On a real surface check normal continuity, loss of contact and the swept clearance too.

## Run locally

Choose a language in the header or open a link such as [the cab in German](https://dlcksghl159.github.io/realism-lab/pivots/?lang=de#cab) or [the sidestep in Brazilian Portuguese](https://dlcksghl159.github.io/realism-lab/pivots/?lang=pt-BR). The language codes are `en`, `ko`, `ja`, `zh-Hant`, `zh-Hans`, `fr`, `de`, `pt-BR` and `es`. Switching languages keeps both experiments in place. A fresh link opens the selected study at its starting settings.

Open [index.html](index.html) directly with its neighboring scripts and stylesheet. It makes no network requests. Tap the field or focus it and press the arrows. Shift with an arrow gives finer aiming. A and D select matched runs from the same start. In the focused cab view left and right change phase and Space switches travel. Every action has a visible control or a pointer equivalent. Reset view restores the current experiment.

Run from the repository root. The first two commands use only Python 3.10 or later and the standard library. The last optionally checks the browser with the repository’s Playwright and Chromium.

```sh
python -B -S studies/pivots/check.py
python -B -S studies/pivots/check.py --trace
node studies/pivots/test.mjs
```

The first command checks the five stored tables and extra counterexamples without writing files. The second prints all 1,404 paired eye measurements. The tolerance is one millionth in px, mm or degrees, a numerical allowance. The browser exposes a subset of the rules. The [test](test.mjs) compares 48 steps and 624 cab conditions against Python, checks the material at projected bolt centers when visible and exercises keyboard and simulated touch. It compares canvas pixels before and after switching languages with a custom aim or a mid-ride frame. We checked both modes in nine languages at 320, 390, 768, 900, 1280 and 1440 CSS pixels with 100% and 200% root text.

The [overhead drawing](orchard.js) uses a cached ground plate. The [cab](cab-art.js) builds rigid geometry and a [software renderer](lens.js) clips and depth-tests triangles at 1600 × 1000 on demand. Hide Guide marks for the plain version. We kept the guides initially visible because the original axle and expected bolt position otherwise disappear. This was a solo visual review. The comparison above joins two 800 × 500 captures, saved as WebP. The numerical records precede compression.

On one AMD Ryzen 5 7500F run in headless Chromium 145, 50 warm cab draws took 32.4 to 53.1 ms each, median 41.8 ms. The interval covers drawing through the canvas write, excluding UI updates, readback, presentation and the first geometry build. It measures an inspection tool. Engine budgets, display latency, actual phones, trackers and motion comfort remain open.

Original code [MIT](../../LICENSE). Original art, observations and writing [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Realism Lab. External sources retain their own terms.
