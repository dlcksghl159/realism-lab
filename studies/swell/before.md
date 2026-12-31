# Can a moving view reverse the small waves?

A side-scroller follows a boat. Fine ripples run left and broad crests run right. Should the artist give them separate headings? Hold the view still. Then move it across the same water.

Measure **signed motion in a height field** using a 2D section or a strip from the 3D displacement pass before lighting. We infer nothing about perception, actual cameras, reflections or foam. This idealised game model is **unsuitable for marine prediction or navigation**. [Sources and prior knowledge](search.md)

## Freeze the sample

Use 2023 at [South Hatteras 41002](https://www.ndbc.noaa.gov/station_history.php?station=41002) first. Save its results and freeze the implementation before opening [West Oregon 46002](https://www.ndbc.noaa.gov/station_history.php?station=46002). Repeat unchanged even if the Atlantic comparison fails. Report the sites separately.

- On every UTC date choose the density timestamp nearest noon within 45 minutes, earlier on ties. Join other tables at that exact time. Leave gaps unfilled.
- Give each date four equally weighted screen-right bearings `β = 0°, 45°, 90°, 135°` clockwise from north. Each site has **365 dates and 1,460 scheduled pairs of scales** per camera condition. These are repeated views of the same dates. Count calendar months and distinct dates as well.
- Check the [annual tables](search.md#the-archive) against the [46 signal bins](https://www.ndbc.noaa.gov/faq/wavespectra.shtml). Ignore the 0.020 Hz noise band. For centre frequencies 0.0325–0.0925, 0.100–0.350 and 0.365–0.485 Hz use widths 0.005, 0.010 and 0.020 Hz respectively.
- Missing or duplicate rows, malformed values, nonfinite numbers and missing codes including 999 leave the affected comparison unknown. Require `0 ≤ density < 999` in m²/Hz, angles from 0° to 360° and archived radii from 0 to 100. Ignore directions and radii at zero density, and an angle if its radius is zero. The fixed view needs only density and the first moment. The moving view also needs the second. Flag and omit a moving pair if any used bin has `n < m² − 10⁻¹⁰`. Count exclusion reasons per table. Never zero-fill.
- If retrieval fails, retry once and then try the station history link to the same file. Record source, retrieval date and digest. A failed file or unrecognised frequency grid leaves its dependent comparisons unknown. Keep the remaining tests. Do not replace a site or year.

## Calculate the reference

Assume independent random phases, linear deep-water dispersion, no current and an isotropic Gaussian blur of the height field. Blur before taking the section with standard deviations `σ = 2 m` and `12 m`. Set the camera speed `U` along screen right to 0 and +7 m/s.

For each bin use [variance](https://www.ndbc.noaa.gov/faq/wavecalc.shtml) `E = density × width`, angular frequency `ω = 2πf`, wavenumber `k = ω²/9.81` and squared amplitude response `P = exp(−σ² k²)`. For `R1` and `R2` multiply **both** archived radii by 0.01. Use degree cosines. [NDBC](https://www.ndbc.noaa.gov/faq/measdes.shtml) reports bearings **from** the source. The first projected moment changes sign on reversing direction. The squared projection survives either choice of the second bearing.

```
m = −R1 cos(α1 − β)
n = (1 + R2 cos(2(α2 − β))) / 2
D(U,σ) = Σ E P (ω k m − U k² n) / Σ E P ω k
```

For a component with projected direction cosine `c`, the phase along the moving strip is `kc(x + Ut) − ωt + phase`. The mean negative product of spatial and temporal height derivatives contributes `E P kc(ω − Ukc)`. Averaging `c` and `c²` over directions gives `m` and `n`. Positive means rightward. Keep the sign even when the eye overtakes a crest. The denominator gives a common scale across camera speeds.

## Decide what to change

Before division require `4√(Σ E P) ≥ 0.25 m` at both scales. Call `D ≥ 0.10` right and `D ≤ −0.10` left. Tabulate low signal, weak signs and unknowns separately. Bound the scheduled count of clear reversals by counting none or all of the unknown pairs as reversals. Score ordered sign pairs only when both reference signs are clear. A reversal requires two opposite clear signs.

1. **Choose headings at rest.** Compare a single group of frequencies with two groups split at 0.125 Hz. In each group replace every `m` with its mean weighted by `Eωk` before either blur. Empty groups contribute nothing. Both approximations preserve unblurred motion. Charge one error per mismatched pair, including a weak prediction. Count corrected and newly broken pairs, missed reversals and false reversals. One shared direction cannot reverse at rest.
2. **Check the camera.** For the full reference, compare pairs clear at both speeds. Count reversals gained, lost, retained and absent when tracking. Report the actual sign pairs too. A new reversal calls for a stationary replay before editing the water. It cannot identify the original distribution of wave directions.

Give each scored pair equal weight. Each decision requires at least 365 clear pairs spanning 183 distinct dates per site. Below that give counts only. Call an event recurring if it occurs on at least five dates in at least three calendar months at **each** site.

Recommend the split only for recurring fixed-view reversals if it also recovers at least half the reversed pairs exactly and lowers the error rate over all scored pairs by at least one percentage point at each site. Apply the recurrence check separately to camera gains. These are design choices.

Run two sensitivity checks. First change only the blur widths to 3 and 9 m. Then restore the widths and raise only the sign margin to 0.20. Neither changes the primary decision.

## Independent strip check

On a periodic 128 m strip combine a rightward cosine of amplitude 1 m and wavelength 128 m with a cosine of amplitude 0.5 m and wavelength 16 m. Set zero initial phases and speeds `±√(9.81 λ / 2π)`. Test both short-wave directions, both camera speeds and both primary widths.

Sample 512 evenly spaced positions at times −1/30, 0 and +1/30 s. Translate the sample positions by `Ut`. Convolve the heights directly with a unit-sum Gaussian over integer offsets through six standard deviations, wrapping indices. Average the negative product of centred space and time differences at zero. Compare with the analytic numerator using `E = amplitude²/2`, `β = 90°`, both archived radii 100 and both bearings 270° for right or 90° for left. Require absolute disagreement below 0.01 times the analytic denominator and matching clear signs. Stop interpretation on failure.

Also test equal opposing beams at one frequency with screen right due east. East–west and north–south both give `m = 0`. The former gives `n = 1`, the latter `n = 0`. This catches a mistaken square of the mean.
