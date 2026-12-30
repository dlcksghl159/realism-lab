# A unique waterline can still be expensive to find

A sharp crest almost folds onto itself. Moving the label a long way can move the surface under a post very little. The inverse still exists. A full Newton step can now put the trial point several waves away.

At compression 0.995 the first safeguard **missed its stopping target 82 times in 16,384 tries**. In 80 of those cases the height itself also missed. Shortening a rejected step before falling back solved all of them. The next question is whether that survives a different surface, a tight budget and a different coordinate origin.

[Plan and pilot](inverse-plan.md) · [Module](../../skills/realism-lab/scripts/swell.mjs) · [Conditions](conditions.mjs) · [All 79 rows](inverse.tsv) · [Water guide](../../skills/realism-lab/references/environment.md#put-a-marker-on-a-moving-crest)

## What to do in a game

Use `label(u, v, seconds)` for a point that travels with the grid. Use `at(x, z, seconds)` for contact under a world position. Pick a local coordinate frame. Pass the same phase and time to the renderer. Check `ok` and have a fallback for an unresolved contact. A solved continuous surface can still disagree with [the rendered triangle](crest.md#ask-the-drawn-surface). Check the pixel error, the consequence of a miss and the cost on the target device before setting a tolerance.

A rising patch can pass a fixed post while its vertex moves sideways. At the post, `rise` is the vertical rate of the surface there. For an object moving over it add `dot(gradient, horizontalVelocity)`. For material motion, `velocity` follows the label instead. The supplied normal is Y up. The [derivative checks](../../tests/swell.mjs) move the post both ways on each axis and move time forward and backward, independently of the analytic derivative.

## Why shorten a step?

Let `F(p)` be the [displaced horizontal location](crest.md#move-the-crest) of label `p`. At a requested position `q` the residual vector is `r = F(p) − q`. With unit directions `d` the Jacobian is

```text
J = I − Σ s cos(θ) d dᵀ
S = Σ |s|                     B = Σ A k
```

Every directional stretch is at least `1 − S`. We enforce `S < 1`. Thus a residual of length `R` gives a label error bound of `R / (1 − S)` and a height bound of `B R / (1 − S)` in exact arithmetic. The check uses both the horizontal residual and the height bound. The second can be very loose if waves arrive at right angles. It also assumes an accurate evaluation of the field.

Both versions solve the 2 × 2 Newton system `J Δ = r`. The first tries `p − Δ` once. If the new residual exceeds 75% of the old one, it uses `p − r`. That fallback shrinks the residual to at most `S R` because the horizontal displacement alone has derivative norm bounded by `S`. With S near one this guarantee buys little.

The revision tries `p − f Δ` with `f = 1, 1/2, …, 1/256`. Accept the first residual at most `(1 − f/4) R`. If none qualifies use the same fallback. This uses the idea of [backtracking in Boyd and Vandenberghe, section 9.2](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf#page=478) with a residual test and a finite search. The fractions here are our choices. Count each candidate field evaluation, including rejected ones.

## A different surface

We tried two oblique waves at three angular separations and four compression budgets. For each pair we prescribed 257 × 17 phases near their crests, projected a known point to the displaced surface, and asked the solver to recover its height. Each phase is a cubic function of its grid coordinate so very small angles are common. Direct sampling uses the requested horizontal position as the label.

| Method on the same 52,428 local positions | Could not certify | Height wrong by more than 0.1 µm | Largest height error | Most field reads |
| --- | ---: | ---: | ---: | ---: |
| Direct sample | 52,410 | 51,214 | 40.931 mm | 1 |
| Original safeguard, 24 steps | 488 | 480 | 5.148 mm | 49 |
| Shorter steps, limit of four | 5,248 | 2,002 | 0.082 mm | 11 |
| Shorter steps, limit of 24 | 0 | 0 | 0.0254 µm | 12 |

All 480 actual misses of the first safeguard occurred at a 2° separation. At 30° and compression 0.99997 the four-step version failed its bound 312 times, even though every measured height passed. There were no false passes here. The 0.1 µm target is deliberately stringent for a numerical check. The study says nothing about where a person will see a seam. Field reads are a work count. The methods do not spend the same time per read.

## Translate the same test

Place the ideal label at `(D, −0.375 D)` in XZ. Subtract `k dot(d, label)` from each initial phase so the intended surface at the new point is unchanged. Keep the projection in local coordinates until the final translation. The inverse now has to recover small differences between large numbers.

At 2° separation, total compression 0.99997 and `D = 10,000,000 m`, the revised method on Node went from **12 to 124** field reads in the worst case. One of 4,369 queries used up all 24 steps without passing the bound. Even that run had no measured height over tolerance. A coordinate translation can change how much work a careful stopping rule requests.

| Windows runtime | Rows differing from the saved Node table | Maximum reads for this translated case | Uncertified with the revised 24 steps |
| --- | ---: | ---: | ---: |
| Node 22.17.0 | 0 | 124 | 1 |
| Chromium 145.0.7632.6 | 0 | 124 | 1 |
| Firefox 146.0.1 | 9 | 46 | 0 |
| WebKit 26.0 | 9 | 46 | 0 |

Every differing row involved a translated origin. The last two readers matched each other at the recorded precision. We have not isolated the arithmetic operation responsible. We tested JavaScript numbers on one host. A shader, a half-precision buffer and a networked transform need their own checks. Try [moving a camera test to a different origin](../tracking/#translate-the-entire-test) too.

## Reproduce

Node 22 can run the first two commands offline. The second covers the single wave at 6,144 phases, gradients on another 2,048 crossing samples and the camera checks. Browser runs use the repository’s development dependencies, Playwright browser binaries and `LAB_ENGINE` set to `chromium`, `firefox` or `webkit`.

```sh
node studies/ripples/inverse.mjs
node tests/swell.mjs
node studies/ripples/inverse.mjs --browser --diff
```

The first command checks local results within rounding allowances and reports changed rows, including the translated stress cases. Add `--diff` to see them or `--exact` to require every printed digit. A fresh table takes `--write` in Node. The 525,376 calls per runtime include controls and repeated positions. They are not separate observations of players.
