# A timing test with a known answer

[Why measure this turn?](README.md) · [Reference cases](cases.tsv) · [Drawing](turn.svg) · [Python replay](check.py)

A parcel can fit in both end poses and hit a post in between. The reverse mistake also matters. Part of the parcel can stick out past a post in plan view while the part crossing the wall fits easily.

Run this from the repository root with Python 3.10 or later. It reads local files, needs no packages and writes nothing.

```sh
python -B -S studies/threshold/sources/check.py
```

## Rebuild the motion

Use game units and seconds. Look down on a flat floor with +x to the right and +z up the page, into the next room. The wall occupies the two rays `z = 0, |x| ≥ c` with `c = 0.62`. **Touch counts as a hit.** The line has zero thickness. In 3D the same answer holds for an upright box and vertical walls whose height ranges overlap throughout.

The parcel is a rigid rectangle with local coordinates `−a ≤ u ≤ a` and `−b ≤ v ≤ b`, where `a = 0.60` and `b = 0.20`. Keep the carrier out of the collision test. The center moves at `V = 1` from `t = −2.5` to `t = 2`. Continue the prescribed motion through a hit to measure the overlap. A solver that stops or slides would follow a different path.

Use radians. Positive yaw turns the parcel's forward axis toward +x. Set `ω = π/3` radians per second. A larger lead `L` starts the same one-second turn earlier.

```text
R = √(a² + b²)
α = atan2(b, a)
θ = clamp(α + ω (t + L), 0, π/3)

x = u cos θ + v sin θ
z = V t − u sin θ + v cos θ
```

The horizontal half-width is `h = a cos θ + b sin θ = R cos(θ − α)`. The turn starts at `−L − α/ω`. At `t = −L` the rectangle is widest, at **18.43495°**. Its width grows from 1.20000 to 1.26491, then falls to 0.94641. In all four cases the center crosses the wall at `t = 0`.

## Find the exact blocking interval

A point touching either post lies at least `c` to one side of the center. Its distance from the center is at most `R`. The remaining possible displacement along z is therefore at most `q = √(R² − c²)`. That restricts contact to `|t| ≤ q/V`.

Contact also needs `h ≥ c`, so `|θ − α| ≤ δ` where `δ = acos(c/R)`. Those angles lie strictly inside the turn. The widest pose must occur within `δ/ω` seconds of contact. Combining the two time limits gives a necessary condition.

```text
|L| ≤ q/V + δ/ω ≈ 0.3147312757 seconds
```

It is sufficient too. For a nonnegative lead inside that interval, find `d` between 0 and `q` such that

```text
L = F(d) = d/V + asin(d/R)/ω
```

This function increases continuously from zero to the stated limit. At `t = −d/V` the angle is `α + asin(d/R)`. Substituting the corner `(−a, −b)` gives `x = −√(R² − d²)` and `z = 0`. It reaches the left post. For negative lead use `−d` instead of `d` in the substitution. The same corner reaches the post after the center crosses. Mirroring the yaw exchanges left and right.

## Measure the smallest gap

For every lead from 0 through 1, the equation for `d` still has a solution within this turn. At the end angle, `F(R sin(π/3 − α))` exceeds 1. The same corner gives the greatest absolute x reached by any point **on the wall line** over the entire trip.

- At `|t| ≥ d/V`, the distance along z uses up at least `d` of the available reach, so the radius bound limits `|x|` to `√(R² − d²)`.
- At `|t| ≤ d/V`, the yaw has already reached `α + asin(d/R)`. The horizontal half-width can only decrease or stay fixed.

Subtract that greatest reach from `c` to obtain the signed lateral gap. This measures room on the wall line. A shortest distance to a post in the plane would be a different quantity. The time in `worst_s` gives a pose attaining the minimum. First contact can occur earlier.

## What the two shortcuts compute

**Center pose.** At `t = 0` the exact half-length cut by the wall is `min(a/cos θ, b/sin θ)`. For nonnegative leads the second term limits it. The last lead marked as a hit is `(asin(b/c) − α)/ω ≈ 0.0064019091` s.

**Outer box.** Test the whole axis-aligned bounding box at every instant. A hit needs both `h ≥ c` and `|V t| ≤ D(θ)`, where `D(θ) = a sin θ + b cos θ` is the half-depth. From `α − δ` to `α + δ` the depth increases, so the last possible lead is `δ/ω + D(α + δ)/V ≈ 0.6617512837` s. For leads from 0 to `δ/ω` the box overlaps at `t = 0`. For larger leads up to the limit, take `t = δ/ω − L`. Both box conditions still hold there even if the parcel misses the post.

## Test an actual command

Suppose a button press starts the turn immediately. The widest pose arrives `α/ω ≈ 0.3072491470` seconds later. The first turn start that causes a hit occurs at `−α/ω − F(q) ≈ −0.6219804228` seconds. A start after `−α/ω + F(q) ≈ +0.0074821287` seconds clears again.

Press `k` ticks before the center crossing at 60 Hz. Set `L = k/60 − α/ω` and compare the full sweep with the poses at every integer tick. The sampled verdict changes twice before the true switch.

| Ticks early | Smallest gap | Continuous motion | Contact samples |
| ---: | ---: | --- | --- |
| 35 | −0.0028754 | Hit | None |
| 36 | −0.0016818 | Hit | One at −7/60 s |
| 37 | −0.0004178 | Hit | None |
| 38 | +0.0009167 | Clear | None |

These gaps are deliberately small. Before comparing verdicts, check the project's rounding, collision allowance and timing of the first moving frame.

## Move the observation times

Case B uses `L = F(0.10)`. Check the four edges against the wall every sixtieth of a second. The samples at `n/60` find one hit, at `n = −6`. The samples at `(n + 0.5)/60` find none. Both grids observe the identical motion.

The replay checks the formula by independently intersecting the four edges with the wall at the predicted worst poses and probing intermediate times. It also checks both sides of all three positive boundaries, the reference rows and the drawn coordinates. The proof provides the continuous result. A finite set of pose checks alone cannot establish it.

For a production comparison, record whether the engine checks translation, rotation or both. [Box2D's collision manual](https://box2d.org/documentation/md_collision.html) distinguishes fixed rotations from sweeps where even a small rotation can miss a grazing contact. This sketch runs no engine. Wall depth, rounded corners, moving hinges, pitch, a different pivot or an intentional collision allowance all change the problem.
