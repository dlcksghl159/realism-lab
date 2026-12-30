# What the checks measure

[The plan](plan.md) fixes the two motions, lighting, sample grids, references and predictions. The image and cylinder are later questions, each specified before its own run. Sources for the study were consulted on 30 December 2026.

## Check the slide by hand

Write `k = tan a`. The source point `(u,v)` moves to `(u + kv, v)` in a fixed orthonormal plane. The derivative columns are `A = (1,0)` and `B = (k,1)`.

- The thread follows B. An orthogonal frame with A first gives a vertical second axis. This is the type of perpendicular that a [glTF bitangent](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.pdf#page=42) supplies. The experiment asks how to attach a separate feature to the sheared art.
- A slope `(x,y)` must satisfy `x = hᵤ` and `kx + y = hᵥ`. Thus horizontal ribs `h(v)` keep a vertical slope. Turning the ribs gives `h(u)` with slope `(hᵤ, −k hᵤ)`. Square and Follow both drop that second component. Follow always preserves the original scalar strength when turning an arrow.
- In the [hinged frame](https://www.mdpi.com/1996-1944/12/7/1029) challenge, B becomes `(sin a, cos a)`. Now even `h(v)` requires a change in slope length by `1/cos a`. Square points the right way yet its peak normal error reaches **0.186°**. [Full results](relief.tsv)

The numerical reference samples `p + h N`. For our sinusoid the central difference scales the true derivative by `sin(ωδ)/(ωδ)` with `ω = 2π/5`. [The verifier](check.py) uses that independent formula. Halving δ changes the reference normal by less than 0.000004° across both motions. Doubling the pose and material samples changes mean absolute raking error by less than 0.00005. Peak-to-peak response is a separate statistic at the 25 mm mark.

## Compare the pictures

[The CPU renderer](preview.py) looks along N and projects onto the base plane. It varies the normal for lighting only. Each pixel averages four samples at quarter and three-quarter offsets in both directions. All panels use the same synthetic weave, surface mapping, exposure of 1.8 and sRGB conversion. The shadow and trim are decorative. The [comparison strip](pixels.tsv) lies clear of them. Each RGB triple counts once when any channel differs. We independently recompute illumination in that strip and check the stored pixels against it.

## Wrap the cuff

A constant rise has zero derivative. On a cylinder, it still changes the distance around the outside. [Mikkelsen’s displacement equations](https://jcgt.org/published/0009/03/04/paper-lowres.pdf#page=3) include a term for the base normal changing across the surface. At the current total height `H`, use columns `F + H ∂N` for the slope solve. These describe a surface at a locally constant offset. Both columns must remain independent. Here the circumferential component becomes `hᵤ R/(R+H)`. The axial component stays `hᵥ − k hᵤ`.

At +8° on a 35 mm radius, adding a constant 2 mm to the same `h(u)` strip pushes the base formula’s peak error from **0.087° to 1.041°**. Testing only `h(v)` hides this entirely within the numerical resolution. At 350 mm the larger error falls to 0.109°. The corrected normals agree with sampled displaced surfaces within 0.000006° in [all eight cases](roll.tsv). For thick trim on a tight curve, check neighboring displaced positions or model the trim explicitly. This local test says nothing about occlusion or silhouette.

## Check between the marks

For a curve `x(v)` with `|x″| ≤ M`, a straight chord over distance `d` misses by at most `M d²/8`. The interpolation remainder is bounded by `M t(d − t)/2` for `0 ≤ t ≤ d`. Here `M = 2π tan(8°)/50` per mm. Eight spans guarantee at most 0.173 pixel at 2 pixels/mm. At twice that scale the [measured miss](bend.tsv) is 0.315 pixel. Solving for every interior point where the wave’s derivative equals the chord slope puts the continuous maxima within 0.0000004 mm of the sampled ones.

[measure.py](measure.py) prints the numerical tables. To replace the generated files beside the scripts, run `python -B -S studies/drape/rebuild.py --write` from the repository root. The read-only check compares decoded RGB, so zlib versions may produce different compressed bytes.
