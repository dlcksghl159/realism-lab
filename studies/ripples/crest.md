# Which point is under the post?

A leaf painted on a wave can move sideways with its vertex. A waterline painted on a fixed piling needs the surface point passing it **now**. Draw both marks at once. The difference is easy to overlook at a crest, where the sideways displacement of a single wave is zero.

[Overview and diagram](README.md) · [Interactive ripples](tank.md) · [Sampling](sampling.md) · [Calculation](check.py)

## Move the crest

Start in meters and seconds, Y up. Let `p = (u,v)` identify a point on the undisturbed XZ plane. Choose a unit direction `d`, wavelength `λ`, amplitude `A`, phase offset `φ` and dimensionless horizontal compression `s`. Use radians.

```text
k = 2π / λ                     θ = k dot(d,p) − ωt + φ
D = −(s/k) sin(θ) d            X = p + D
Y = A cos(θ)                   P = (X.x, Y, X.z)
```

Here `X` is the **pair** of displaced horizontal coordinates. A side view takes `d = (1,0)` and one row. For crossing waves, sum the displacements and heights. Evaluate every phase at the same rest point. Feeding the previous wave’s displaced point to the next makes the order matter.

- **Shape.** Put dots at equal intervals along the rest line. Set `s = 0` for a cosine, then increase it while holding height fixed. Spacing contracts to a local factor `1 − s` at a crest and expands to `1 + s` at a trough. The orbit about the rest point has horizontal radius `s/k` and vertical radius `A` for positive `s`. Setting `s = kA` gives a circle. Our independent radii make this a Gerstner-style art control. [Mark Finch, GPU Gems §1.2.3](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) and [this Japanese Unity walkthrough](https://zenn.dev/nrdev/articles/a1a350e5d7e725) show the bunching and the loop at excessive displacement. Their parameter `Q` corresponds to `s/(kA)` in this convention for a nonzero amplitude.
- **Speed.** For linear gravity waves in still water of constant depth `H`, `ω² = gk tanh(kH)`. A crest travels at `ω/k`. A narrow group of nearby frequencies moves at `dω/dk`. In deep water `ω² ≈ gk`, so long waves run ahead of short ones and the group moves at half the crest speed. For `kH ≪ 1` both speeds approach `√(gH)`. See [Stewart, equations 16.3–16.11](https://www.colorado.edu/oclab/sites/default/files/attached-files/stewart_textbook.pdf#page=288) and [Salmon’s two-wave example](https://www-pord.ucsd.edu/rsalmon/111.textbook.pdf#page=27). A foam patch or drifting leaf needs its own transport rule. The orbit here closes each period.
- **Limits.** We borrow the deep-water clock with `g = 9.81 m/s²`. The art model omits currents, net drift, breaking, shore refraction and wave interactions. For tiny ripples, [Mobley §11.4.2](https://ioccg.org/wp-content/uploads/2022/01/mobley-oceanicopticsbook.pdf#page=466) includes surface tension. A single speed for every splash frequency is a different approximation, explored in [the tank](tank.md).

The main wave uses `λ = 4 m`, `A = 0.20 m`, `s = 0.65` and `φ = 0`. Its period is 1.60061 s and the crest travels at 2.49905 m/s. At one sixth of a period, `p = 0` reaches `x = 0.3584 m` and `y = 0.1000 m`. The surface under `x = 0` is at `y = −0.0243 m`.

## Find the point under the post

Given a fixed horizontal position `q`, solve `p + D(p,t) = q`. Start with `p = q`. Each update replaces `p` by `q − D(p,t)`. [Huw Bowles, GDC 2016, slides 28–33](https://media.gdcvault.com/gdc2016/Presentations/Bowles_Huw_Fixed%20Point%20Iteration.pdf#page=28) walks through this inversion for vector displacement maps. [Crest 4.22.3](https://crest.readthedocs.io/en/4.22.3/user/collision-shape-and-buoyancy-physics.html#collision-shape) also describes the filtered and asynchronous queries a game has to manage.

**Stop on distance.** For unit directions and constant parameters, let `S = Σ |sᵢ|` and `B = Σ |Aᵢ| kᵢ`. A conservative condition is `S < 1`. The derivative of each horizontal displacement has operator norm at most `|sᵢ|`. Consequently the update contracts by at most `S`. If the current point misses horizontally by `e = length(p + D(p,t) − q)`, the remaining error in `p` is at most `e/(1−S)` by the triangle inequality. The vertical miss is bounded by `B e/(1−S)` since `B` bounds the rest-coordinate height gradient. This bound gets loose as `S` approaches one.

```text
p = q
repeat up to the work budget
    compute D and Y together at p, t
    residual = p + D − q
    if length(residual) <= horizontal tolerance
       and B * length(residual) <= (1 − S) * vertical tolerance
        return Y, p, success
    p = p − residual
return failure
```

In a side view, fall back to bisection on `q ± Σ(|sᵢ|/kᵢ)` along the line. For a mesh contact, intersect the actual geometry. Record the fallback and the simulation time used by the draw and the query. Spatially varying directions, shore masks and animated horizontal warps need a fresh derivative bound. At `s = 1` a single crest has zero horizontal derivative. Beyond it, a vertical line can meet several branches.

### A steep crest needs more work

Take 2,048 evenly spaced phases over one period at one fixed post. Compare a direct lookup and two iteration budgets to 50 bisections. All results are millimeters. Each maximum is taken separately. The last column averages the reference height.

| s | Max vertical miss, direct | After 4 | After 12 | Max horizontal miss after 12 | Mean at post |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0.00 | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 |
| 0.65 | 124.527 | 4.356 | 0.047 | 0.640 | -65.000 |
| 0.95 | 173.751 | 34.734 | 8.790 | 99.347 | -95.000 |

**Why did the level drop?** The mean of the labeled vertices is zero. The narrow crest occupies less world width than the trough. Over a period integrate `A cos(θ)` with `dx = (1 − s cos(θ)) dp` and divide by the wavelength. The spatial mean is `−As/2`, also the time mean at our post. To preserve a prescribed mean in this single-wave strip, add `As/2` to both the drawn and queried heights. We keep the original orbit center as zero throughout. Recheck the area with masking, crossed waves or finite shores.

## Ask the drawn surface

### A side view

Hold `s = 0.65`. Draw straight segments between uniformly spaced rest samples. Find the segment straddling the post **after displacement**. The fraction across it is `(q − x₀)/(x₁ − x₀)`. Interpolate its endpoint heights with that fraction. This is where a 2D fill meets a sprite.

We compare that intersection to the continuous wave at 256 phases and eight grid shifts spaced one eighth of a segment apart. Each resolution has 2,048 paired readings.

| Segments per wavelength | Mean absolute gap (mm) | Max gap (mm) |
| ---: | ---: | ---: |
| 4 | 29.48 | 58.58 |
| 8 | 7.83 | 15.22 |
| 16 | 1.99 | 3.84 |
| 32 | 0.50 | 0.96 |

At 100 pixels per meter the 8-segment gap reaches 1.52 pixels before rounding. Extra inverse iterations leave that gap intact. For a visible contact, query the drawn segment or subdivide it. For consistent gameplay across quality settings, keep one simulation surface and measure how far the artwork strays from it.

### A 3D patch

Take a 4 × 4 m rest patch. Add a second wave along `(0.6,0.8)` with `λ = 1.25 m`, `A = 0.035 m`, `s = 0.20` and `φ = 0.73`. The two waves use their own deep-water frequencies. Sample at 0, 0.37, 0.79 and 1.41 s.

Split each cell along AC, then along BD. At the intersection of those two diagonals in XZ, interpolate the height on each edge separately. The script checks convexity and horizontal agreement. With the aligned wave alone, two rows have identical profiles. That easy case hides the effect of the split.

| Cells per side | Aligned max (mm) | Crossing mean absolute gap (mm) | Crossing max (mm) |
| ---: | ---: | ---: | ---: |
| 8 | 0.00 | 25.95 | 41.78 |
| 16 | 0.00 | 8.08 | 12.90 |
| 32 | 0.00 | 2.13 | 3.40 |

The [diagram](contact.svg) shows cell `(0,2)` at 1.41 s on the 8 × 8 grid. Neither split is designated as ground truth. For an arbitrary hit, find a containing **displaced** triangle, compute barycentric weights in XZ and use those same weights on Y. Match the index buffer, level of detail and vertex animation. A bilinear texture sampler can interpolate a third height.

## Light the same shape

A crest moves vertices sideways as well as up. The horizontal derivative `J` maps small rest-plane steps to world-plane steps. Write `g` for the height gradient in rest coordinates and `d dᵀ` for the two-by-two outer product.

```text
J = I − Σ s cos(θ) d dᵀ
g = −Σ A k sin(θ) d
Tu = (J₁₁, g₁, J₂₁)             Tv = (J₁₂, g₂, J₂₂)
N = normalize(cross(Tv, Tu))
```

The order gives +Y on flat water. For a side view, the slope is `Yᵤ / Xᵤ`. In 3D a height-only normal `normalize(−g₁, 1, −g₂)` assumes `J = I`. [Catlike Coding’s Unity example](https://catlikecoding.com/unity/tutorials/flow/waves/) builds tangents through multiple waves. Its amplitude and horizontal radius are coupled.

Now add vertical ripple height `R(X,t)` sampled at displaced world coordinates, perhaps from [a local grid](tank.md). Use `g + Jᵀ ∇R` in the tangents by the chain rule. The tempting sum `g + ∇R` mixes coordinate systems. If the field is intentionally carried by rest coordinates, use `R(p,t)` and its rest gradient together. Test a ring centered on a fixed post while the broad wave moves through it. [Crest’s interaction settings](https://crest.readthedocs.io/en/4.22.3/user/waves.html#adding-interaction-forces) discuss the drift and possible feedback when compensating for displacement.

For the last row use `R = 0.006 sin((2π/0.20)(0.8 X.x + 0.6 X.z − 1.8 t))` in meters. Sample a 32 × 32 grid starting at the origin every 0.125 m at the four times above. The reference crosses central chords of the final positions with rest offsets ±0.00001 m. The full formula agrees within 0.000002° on all 12,288 samples. The first shortcut discards horizontal derivatives. The second keeps them on the large waves but adds the ripple gradient directly.

| Surface | Height only, mean ° | Max ° | Mixed coordinates, mean ° | Max ° |
| --- | ---: | ---: | ---: | ---: |
| One wave | 4.521 | 10.897 | 0.000 | 0.000 |
| Crossing | 4.967 | 19.435 | 0.000 | 0.000 |
| Crossing + ripple | 4.920 | 21.017 | 3.181 | 23.775 |

The mixed shortcut improved the mean and lost the worst case. Check the brightest glint as well as the overall surface. These are normals of a continuous displacement. Normal-only decoration can leave a silhouette flat. For a separate tangent-space material layer see [Mikkelsen’s surface-gradient framework, §§3.2–3.4](https://jcgt.org/published/0009/03/04/paper.pdf#page=9). For a glint that only fails in motion, [change the sampling rate](sampling.md).

[Replay every table](README.md#reproduce)
