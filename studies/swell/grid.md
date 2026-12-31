# When the short wave meets the camera

**The first check stopped the study.** In the [original plan](before.md#independent-strip-check) every gap had to be below 0.01. [Seven of eight passed](strip.tsv). All eight directions agreed. The opposite beams also passed. Both 2023 archives remain unopened at this addendum.

With the short wave running left, the eye moving right at 7 m/s and a 2 m blur, the continuous score was −1.6888233139. The strip gave −1.6784890180. The gap **0.0103342959** failed. The score can exceed one in magnitude because the denominator stays fixed as the eye moves.

The short crest travels almost 0.40 m across the view in one frame. That is 1.6 sample spacings. Estimating slope and change from pairs of neighbouring samples slightly weakens both. For this crest the two factors are 0.998394 and 0.995894. The discrete blur changes the squared response by less than three parts per billion. A designer could preserve the direction and still measure a weaker cue in the capture.

## Explaining the original miss

We derived this check **after** seeing the miss. For a component travelling right or left set `q = ±k` and `ν = ω − Uq`. Its phase in the strip is `qx − νt`. Subtract samples on opposite sides of a point. The cosine difference identity replaces each derivative multiplier with a sine divided by its step.

For spacing `dx`, time step `dt` and integer offsets `|j| ≤ 6σ/dx`, define

```
w(j) = exp(−(j dx)² / (2σ²))
B    = Σ w(j) cos(q j dx) / Σ w(j)
C    = Σ over components of E B² [sin(q dx) / dx] [sin(ν dt) / dt]
```

Symmetric weights cancel the sine part of each blur. The two wavelengths fit exactly one and eight cycles on the strip. Their cross terms average to zero over the sampled period. This predicts the sampled numerator `C` directly. All eight original measurements agree to within 10⁻¹⁰ of the continuous divisor.

## One new test before the observations

Keep the original failure. Run the same eight cases **once more** with 1,024 points across 128 m and a 1/60 s step. Keep the same physical blur widths and camera speeds. Use the original continuous divisor for both error tests. Require all of the following before opening the Atlantic data.

- Every refined gap to the continuous result must be below **0.01**.
- Every sampled numerator on both grids must differ from its discrete prediction by less than **10⁻¹⁰ times the divisor**.
- All clear signs and both opposing-beam checks must agree.

Stop on any failure. All sea comparisons in the first plan stay fixed. The two changes together cannot isolate the effect of either step size alone.

Run `python -B -S strip.py` here to verify the saved failure. [Source](strip.py) · [Shared equations](signal_math.py)
