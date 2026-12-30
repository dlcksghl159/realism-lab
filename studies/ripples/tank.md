# Why do the ripples bounce off empty space?

Drop one pebble near the edge of a pool. A second disturbance comes back from the limit of the simulated patch, even though the player sees open water. A uniform fade shortens the original ring too. To isolate the edge, run the same splash in a longer pool and subtract the two traces.

[Overview](README.md) · [Crests and contact](crest.md) · [Sampling](sampling.md) · [Calculation](check.py)

## Decide how many directions a ripple can travel

A side-scrolling river can use a **line** of heights. A tap sends motion left and right. A pool viewed from above needs a **sheet** if a ring should travel around an island. The sheet can drive a 2D distortion texture, a 3D mesh or both. A radial pulse in a sheet also spreads out with distance. Matching the damping constant alone will not match its appearance to a line.

[Prime31’s 2D spring model](https://prime31.github.io/water2d-part1/) ties top vertices to vertical springs and [shares impact across columns](https://prime31.github.io/water2d-part2/). In a Japanese Unity example, [flankids](https://qiita.com/flankids/items/ca0aaa89aa0049aa0429) paints a disturbance texture and uses height differences to perturb the normal. These are useful ways to connect animation and art. The following tests use our own centered wave step. It has no spring pulling each cell toward its original level.

## Build the step

Let `h` be vertical displacement in meters, `c` the desired speed in m/s and `γ` damping in inverse seconds. In a flat patch with no current use

```text
h_tt + 2γ h_t = c² (h_xx + h_zz)
```

Drop `h_zz` for a line. This is a linear wave equation. It gives one continuum speed for every wavelength. It can approximate small long waves over a fixed uniform shallow depth with `c = √(gH)`. Our speed is an animation choice. The model omits advected material, changing depth, wetting and drying, overturning, displacement by hull volume and [deep-water dispersion](crest.md#move-the-crest).

Write `h_tt ≈ (next − 2h + old)/dt²` and `h_t ≈ (next − old)/(2dt)`. Use the centered second difference in each spatial direction too. With uniform square cells,

```text
r = c dt / dx                         d = γ dt
L = left + right − 2 h                on a line
L = left + right + up + down − 4 h    on a sheet
next = (2 h − (1 − d) old + r² L) / (1 + d)
```

[Langtangen and Linge, equation 2.61](https://hplgit.github.io/fdm-book/doc/pub/book/html/._fdm-book007.html#___sec223) use `b = 2γ`. The recurrence above follows by substitution. For rectangular cells split `r² L` into `rₓ² Lₓ + r_z² L_z` with the respective spacings.

- Keep the current and previous fields intact while reading neighbors. Write a fresh target. On a GPU, one option is two textures with two signed channels each. Read `(h, old)` from one, write `(next, h)` to the other and swap. Use exact cell reads, no color conversion. Reserve interpolation for drawing.
- Start a still, flat patch with two zero fields. For an initial shape `h₀` and prescribed centered velocity `v₀`, substitute `old = next − 2 dt v₀` into the recurrence. This gives `h₁ = h₀ + (1−d) dt v₀ + r² L(h₀)/2`. Copying a nonflat shape into both fields doubles the first curvature contribution when undamped.
- Here `c = 1.8 m/s`, `dt = 1/60 s` and `dx = 0.05 m` give `r = 0.60`. Consume elapsed time in fixed steps. Queue impacts once at their simulation ticks. A hitch needs more steps or a deliberate slowdown. One oversized step can violate the stability limit. When moving a camera-centered patch, shift **both** fields by the same whole-cell offset and initialize newly visible cells consistently.

## Stress the shortest wave

A line has two neighbors per cell. A sheet has four. The uniform undamped scheme requires `rₓ² + r_z² ≤ 1` for a sheet, so use margin below `1/√2` on equal cells. The corresponding line limit is 1. See [Langtangen and Linge, equations 2.95–2.102](https://hplgit.github.io/fdm-book/doc/pub/book/html/._fdm-book008.html#wave:pde1:analysis:2D3D). These limits belong to this stencil and time integrator.

Damping here cannot rescue an oversized step. For a checkerboard of alternating signs, `L = −4 D h` with `D` spatial dimensions. Substitute a mode that multiplies by `z` each tick.

```text
(1+d) z² − (2−4 D r²) z + (1−d) = 0
```

At `z = −1` the polynomial is `4(1−D r²)`. If negative, one real root lies below −1 for every finite `d ≥ 0`. At exact equality the undamped checkerboard has a repeated root. A small margin is useful even with perfect frame pacing.

We initialized both fields with alternating ±1, periodic edges and `γ = 1.4 s⁻¹`. Each line has 16 cells. Each sheet has 16 × 16. We ran 60 steps, checking every tick against the scalar recurrence. Values are absolute amplitude divided by starting amplitude.

| Domain | r | Largest through step 60 | At step 60 |
| --- | ---: | ---: | ---: |
| 1D | 0.72 | 1.05 | 0.3477 |
| 2D | 0.60 | 1.814 | 0.4593 |
| 2D | 0.72 | 6.959e+09 | 6.959e+09 |

The stable sheet still overshot its initial value. A clamped texture can hide the unstable case as glitter that never settles. Inspect the unclamped range. For underdamped modes with complex conjugate roots the per-step envelope factor is `√((1−d)/(1+d))` from their product. With small `d` this is close to `exp(−γ dt)`. Start with `γ ≈ ln(2)/halfLife` for such modes. Very slow modes and a spatially varying damper need their own checks.

## Measure speed after stability

A circular disturbance can turn diamond-shaped even when it stays bounded. Switch damping off and launch a standing cosine. For wavenumber components `kₓ,k_z`, the phase advance `Ω` in radians per simulation tick satisfies

```text
sin²(Ω/2) = r² [sin²(kₓ dx/2) + sin²(k_z dx/2)]
```

This comes from substituting a plane wave in the recurrence. Divide `Ω` by `c dt length(k)` to obtain the speed ratio. A value of one matches the requested phase speed.

The script estimates `Ω` independently. It projects 18 successive fields onto the starting cosine, then fits `q[n−1] + q[n+1] = 2 cos(Ω) q[n]` to those projections. Square periodic grids contain five wavelengths across each side for the axial case. Wave indices `(5,0)` and `(3,4)` have equal length, so the oblique comparison changes only direction. The fitted phase advances agree with the equation within 10⁻¹⁰ radians.

| Cells per wavelength | r | Axial ratio | Oblique ratio |
| ---: | ---: | ---: | ---: |
| 4 | 0.60 | 0.92978 | 0.98011 |
| 4 | 0.30 | 0.90721 | 0.95364 |
| 8 | 0.60 | 0.98327 | 0.99531 |
| 16 | 0.60 | 0.99587 | 0.99884 |

**Halving the timestep made the four-cell phase error worse.** The spatial difference still underestimates curvature. The time discretization had partially compensated. More cells per wavelength helped both directions here. Halving cell width over a fixed area and halving the step to preserve `r` costs eight times as many cell updates per simulated second. That is an operation count. Timings depend on the device. A packet’s leading front and peak can differ from this single-frequency phase measurement.

## Give a dent a rim

A localized downward kick changes the mean velocity of a closed patch. The solver damps that motion, leaving a permanent height change. Repeating the same stamp can drain the pool visually.

Use a 48 × 48 sheet with cell centers indexed from 0 to 47, `γ = 1.4 s⁻¹` and the default step. A zero-slope wall copies its adjacent inside cell into the ghost cell just outside. Every interior neighbor exchange cancels in the grid sum. Start flat. For this test set `h₁ = dt V`, prescribing the first **half-step** velocity `V = (h₁−h₀)/dt` directly.

1. Center the impact at `(23.5,23.5)` or `(1.5,23.5)`. Compute Gaussian weights `exp(−distance²/(2σ²))` using cell units. Normalize each kernel to sum to one over the cells that actually exist.
2. Try `−G₂` alone. Then try `G₄ − G₂`. Scale each to a minimum velocity of −1 m/s. This matches the deepest kick while changing the surrounding motion.
3. Check the mean after 180 steps, or 3 s. For constant damping and these walls, `a = (1−d)/(1+d)` and `mean(hₙ) = dt mean(V) (1−aⁿ)/(1−a)` for nonzero damping. The script checks the numerical mean against that expression.

| Center | Kick | Absolute mean offset (mm) |
| --- | --- | ---: |
| Middle | Dent | 4.2429 |
| Middle | Dent + rim | 0.0000 |
| Near wall | Dent | 3.5806 |
| Near wall | Dent + rim | 0.0000 |

Normalize **after clipping** to the wet area. On unequal cells weight by area. A moving solid can legitimately change the level. A volume source, an open edge or spatially varying damping invalidates this closed-patch mean argument. For an actual incoming stream, account for [the arriving volume](../tea/pouring.md) separately.

## Listen for a return

A solid vertical wall can reflect a shallow wave with the same sign. A pinned edge holds its height fixed and inverts the reflected wave. A repeat sampler makes the far side a neighbor. An open patch needs a different treatment. Try a **sponge**, a region where damping increases toward the outer edge. [Carmigniani and Violeau](https://doi.org/10.1016/j.oceaneng.2018.05.068) study how frequency, damping profile and layer length affect absorption in water-wave models. Our scalar test uses its own coefficients.

Send a pulse toward the right edge of a 12 m line. Compare a wall, a pinned edge and three damping layers backed by the wall. These cell-centered edges use a ghost value equal to the last inside height for the wall and its negative for the pinned edge. Keep the interior undamped.

```text
u = (x − 4 m − c t) / σ
h = (1 − u²) exp(−u²/2)
```

Initialize at `t = −dt` and `t = 0` to approximate rightward motion. Record 540 samples at `x = 7.525 m`. Repeat on a 24 m line with the same probe. The two records match within 10⁻⁷ over the first 3 s. Subtract the longer run at each tick to remove the numerical tail. From 4 s up to 9 s, take the **signed sample of largest magnitude** in the difference. Divide by the largest absolute incident sample before 4 s. This measures visible peak return at one point, separate from energy reflection.

For all three layers hold `Σ γᵢ dx/c = 3`. A flat layer uses equal weights. A ramp uses weights `(i+0.5)²` with index zero at its inner edge. Normalize the weights by their sum, then multiply by `3c/dx` to obtain `γᵢ`.

| Right edge | σ = 0.15 m | σ = 0.40 m |
| --- | ---: | ---: |
| Wall | -0.8159 | +0.9974 |
| Pinned | +0.8159 | -0.9974 |
| 1 m flat | -0.1601 | -0.3094 |
| 1 m ramp | -0.0215 | -0.1750 |
| 2 m ramp | -0.0031 | -0.0418 |

The narrow pulse’s strongest sample at a wall was **negative**. Numerical dispersion had reshaped the packet. We also checked the entire return traces of wall and pinned cases. Their sum stayed within 10⁻⁷ of zero. The wider pulse makes the expected polarity obvious. One signed peak alone can misidentify the boundary.

The long ramp bought less return at the expense of more usable water near the edge. Check a second incidence angle and a corner before choosing a sheet border. This test covers normal incidence on a line. For a game with long wakes across a large world, [Yuksel, House and Keyser](https://www.cemyuksel.com/research/waveparticles/waveparticles.pdf#page=1) track wave particles and convert them to a surface. [Jeschke and colleagues](https://visualcomputing.ist.ac.at/publications/2018/WSW/) evolve amplitudes over space, frequency and direction. These alternatives change what the simulation stores. We did not benchmark either.

[Replay every table](README.md#reproduce) · [Check the final pixels](sampling.md)
