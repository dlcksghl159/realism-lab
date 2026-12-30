# Auditing Wake’s numerical captures

Run the [read-only verifier](numerical.py) from the repository root with Python 3.10 or later.

```sh
python -B -S -O studies/wake/numerical.py
```

It checks 4,734 rows across nine tables with the standard library. Checks cover condition order, counts, units, extrema and agreement between tables. A final fingerprint check catches other edits, allowing CRLF or LF. Inspect the named row and compare with the archived capture before updating a fingerprint. This command runs no JavaScript, rendering or benchmarks.

## What counts as one sample?

- [Framing](framing.tsv) has eight projections of 73,920 poses per version. Lost nodes, width violations and possible overlay obstructions count views and can overlap. `view` still inherits the pin clock. `pin` changes the drive. Both match the corresponding minimum center clearance at 1,030 × 726 in [history](history.tsv).
- [History](history.mjs) checks both views for mesh clipping and one world tip per tick for root mean square error. Each clock compares shared times with its own 12 Hz run. Even where 30 Hz interpolation and continuous drive coincide, those baselines can differ. Here 120 Hz tests sensitivity to the simulation tick rate. The [pennant solver comparison](limit/README.md) varies substeps and passes within a tick.
- [Chords](chords.tsv) uses 3 named and 17 extra probes per frame. [Refinement](refine.tsv) uses the center plus 25 moving probes. Python solves the periodic camera lag, counts cells and checks all 13,176 [known labels](forward.tsv) by fixed-point inversion. At each reported worst probe the signed height must agree within the 0.04 mm endpoint budget plus rounding. Adaptive rows omit subdivision depth, so the check requires a match at one permitted span. Unsampled points remain open.
- [Line construction](line-cost.tsv) records 12 paired batches on Node v22.17.0, Windows x64. Python reconstructs the shuffled schedule and checks repeated sums, counts and durations. The median paired saving for `slope` over `local` was 62,177 µs per 320 lines. Subtracting their individual medians gives 64,026 µs. These intervals exclude browser rendering.

## Which side of a change does the marker reach?

The [first pass](microsecond.tsv) stops 1 µs before a switch. The [revised replay](peaks.tsv) stops within a few floating-point steps. Both include 8 s for manual paths without a switch there. The worst gap to the old search with endpoints grew from 0.0000584 to 0.0026509 mm.

The fittings share a plane. Its second axis follows a 901 mm rise and 25 mm depth change. Let `D` be the initial displacement from the goal and `V` the initial velocity divided by ω. After elapsed time `t`, set `u = ωt`. The displacement is `(D + u(D + V)) exp(−u)`. Python projects onto the segment and checks signed errors, candidate peaks and neighboring dense indices. A finite derivative scan near the start supplements the analytic candidates. This checks the recorded cases without proving completeness for arbitrary paths.

After a mismatch in [interior turns](turns.tsv), we tested both branches of the [old ternary search](sampled.mjs) whenever **both probes** read below 10⁻⁹ mm. They can straddle a peak. Every stored result matches a branch. At 60 Hz the same 50 of 2,880 histories miss by over 1 mm under every tested choice. At 15 Hz the capture has 214 misses. Across per-row choices 206 always miss and 61 more can miss. Even taking each row’s best branch leaves worst gaps of 10.3892387 and 23.1666351 mm respectively.

## Optional follow-up on the pin

An independent replay with a tighter sea inverse disagreed on whether the centerline left the [shot with a hidden control](history.md). To isolate sensitivity, we returned to the [runtime](../../web/wake/motion.mjs) and moved only the pin input by −1 or +1 nm at 1 s of each cycle. The mast moved about 0.805 nm. When the 90 Hz pin read the nearest 12 Hz travel sample, the largest tip shifts over 96 ticks were 344.03 and 328.31 mm. Mesh clips changed from four views to zero and two respectively. Continuous drive at 90 Hz kept both shifts below 0.000001 mm. Keep exact clipping counts tied to the capture.

For this exploratory test, pass the block to `node --input-type=module` on standard input from `studies/wake`. Columns give pin Hz, drive, input and mast changes in nm, worst tip shift in mm and clipped views. We used Node v22.17.0 on Windows x64.

```js
import { createTrial, positionAt, contact, anchor } from '../../web/wake/motion.mjs'
import { lens, xyz, norm, sub } from '../../web/wake/space.mjs'
import { meshEdge } from './history.mjs'

for (const hz of [60, 90]) for (const path of ['nearest', 'continuous']) {
  const base = []
  let pin
  for (const nm of [0, -1, 1]) {
    const move = t => t === 1 ? nm * 1e-9 : 0
    const clock = ({ subject }) => ({
      hz, subject: t => (path === 'nearest' ? subject : positionAt)(t) + move(t)
    })
    const run = createTrial({ trial: 'camera', s: 62, angle: 60, rate: 12 }, clock)
    const p = xyz(contact(run.sea, 1, positionAt(1) + move(1)).pose, anchor)
    if (!nm) pin = p
    let peak = 0, clipped = 0
    for (let i = 0; i < 96; i++) for (const take of [false, true]) {
      const f = run.sample(i / 12, take)
      const tip = f.ribbon.at(-1)
      if (!nm) base[i] = tip
      peak = Math.max(peak, 1000 * norm(sub(tip, base[i])))
      if (meshEdge(f, lens(1030, 726, f.camera), 1030, 726) < 0) clipped++
    }
    console.log(hz, path, nm, 1e9 * norm(sub(p, pin)), peak, clipped)
  }
}
```
