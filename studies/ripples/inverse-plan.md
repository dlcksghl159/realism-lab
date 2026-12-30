# Can a sharper wave break a working inverse?

The [post](crest.md) has a unique horizontal inverse if the sum of absolute steepnesses stays below one. We want to know whether we can **find** that point with a small budget. We will treat the stress cases as conditioning tests. They are poor models of ordinary ocean waves.

## Pilot and revision

At 16,384 mid-bin phases of the 4 m wave, plain Newton could leave the orbit by many wavelengths. A safeguard required a 25% residual drop on a full Newton step and fell back to one fixed-point step otherwise. It missed the tolerance within 24 steps in 82 cases at steepness 0.995. Trying up to nine successively smaller Newton moves removed those failures on the same data. We inspected steepness 0.65, 0.95, 0.97, 0.985, 0.995, 0.999, 0.9999, 0.99999 and 0.9999999 during development.

## Tests after the revision

1. Retain 0.65, 0.95, 0.985, 0.995 and 0.9999 as pilot controls. Test the original safeguard and the new search. Count failed queries, actual surface evaluations including rejected proposals and the largest height discrepancy from an independent bracket.
2. Use two **new** directions separated by 2°, 30° and 85°. Use wavelengths 3.7 m and 0.93 m, vertical amplitudes 0.18 m and 0.044 m. Give the first wave 70% of the compression budget and the second 30%. Set the total to 0.78, 0.96, 0.997 or 0.99997. Use 257 phases focused around the crest of the first wave and 17 offsets around the crest of the second. Rotate both directions away from the coordinate axes. Generate the world query by projecting a known label through this surface. The known label and height are our reference. These are crest stress cases, not uniformly selected water points.
3. Keep the pilot limit of 24 major steps and also try four. Report failures even where the initial estimate looks good. Separate a failure to **certify** the tolerance from a measured height miss. Count the field evaluations per call, excluding lighting, mesh lookup, and draw calls. Avoid hardware-time comparisons from these counts.
4. Intervene on the coordinate origin. Start with the 2° case at the two largest total compressions. Translate the surface and post together by X offsets of 10 km and 10,000 km with Z offsets of −0.375 times X. Reuse the local wave phase. Track false passes as well as failures. A bound in real arithmetic can be misleading if coordinate precision is already spent.

Use metres, 0.1 micrometre horizontal and vertical tolerances and 64-bit JavaScript arithmetic. Retain direct sampling and the original fallback as controls even if another treatment wins. Report the largest terms and failures separately for each condition. Only the pilot informed the revised step rule. A new adjustment after seeing the other cases requires a new test.
