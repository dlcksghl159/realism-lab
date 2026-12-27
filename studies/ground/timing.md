# What is the cost of an exact support query?

**Written before timing.** We have both geometry results, including point counts and cross-loader checks. The first contact proxy and its denser follow-up missed their stated thresholds. We want to measure the cost of keeping an exact result instead. This test is independent of the two grid decisions.

## Question

On this CPU in Node.js, does the same JavaScript minimum-projection loop run faster on just the convex hull vertices than on all unique rendered positions? How much slower is using all referenced positions, including duplicates along seams and across primitives? An indexed triangle can repeat a vertex many times. Count a particular referenced index once per primitive instance.

A linear functional over a finite point set reaches its minimum on the convex hull. A point inside the hull is a convex combination of hull vertices and therefore cannot give a lower value than all of them. This also holds under a common affine transform. It gives no result about changing the relative pose of different parts.

## Plan

- Include all 378 rigid models in the two cohorts. Prepare three arrays per model, all referenced positions, unique coordinates and hull vertices. Use 64-bit numbers throughout the benchmark, the same units and order of tested objects for each method. Use positions in original reference space. Record element counts and bytes. Exclude file reads, hull construction, rendering, conversions and allocation of inputs from the timed section.
- Use one native process per session, one JavaScript thread, three sessions. After the local render workloads finish, use a fixed 24 directions per session as in the original shallow grid. Warm all methods on each direction first. Check all projected heights against the study ledger. If a method differs by more than 10⁻⁸ D, stop and inspect.
- For each direction, run all six permutations of the three methods. Shuffle blocks reproducibly. In one timed call scan one array per model using the same loop. Accumulate and consume the returned values. Measure elapsed time with a monotonic high-resolution clock. Keep all observations. Each duration is a batch of 378 contact queries for one plane. Use medians, inclusive p95 and paired ratios with session breakdowns. Include separate categories only if reported as exploratory.
- Call the hull method faster for this workload if the median paired ratio hull / unique is below 1 in **every session** with the accuracy check intact. Report the full-reference comparison whether or not removing duplicated coordinates was useful.
- Run on one machine. Repeated sweeps are correlated and favor warm caches. Runtime, memory architecture and compiler can change the outcome. These are CPU timings for a prepared static dataset. No frame-rate, general collision detection, preprocessing break-even or device-independent claim follows.
