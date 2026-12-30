# A clay cart crosses the kiln yard

[The German question](https://forum.giants-software.com/viewtopic.php?t=79386) asks for roughly two or three times the road distance. The indexed wording describes the vehicle ceasing to leave new prints. The quoted starting distance is a guess. Direct opens failed. I will keep the replies about implementation and general visibility separate from the question. This is an original drawing rule, with no claim about that game's code.

## Two different commissions

1. Leave new paired prints across the first 2, 4 or 6 metres of dry paving after leaving wet clay. Keep spacing and initial opacity fixed. In each forward run require every requested row, no later row and zero births on a dry-only control. A stop should leave no new prints.
2. Keep the entire requested strip legible in an overhead shot when the axle reaches 7 metres. Count rows with both latest marks at least half opaque. Also record the first gap, the last surviving row and what happened to the first mark. Half is an art check. No observer threshold is known.

## Before measuring

Use two independently loaded tires rolling without slip. Circumference 2 m, ten blocks, one imprint at each 0.2 m cell centre. The first road centre is 0.1 m past the seam. Report the last new centre and the far edge of its cell separately. Start fully loaded from a complete turn on wet clay. A dry print cannot reload a wheel.

- Run at 1 and 2 m/s, then 2 m/s with a two-second stop at 1.6 m. Compare changing only mark lifetime, allowing new marks for 1, 2 or 3 seconds after exit, and spending 2, 4 or 6 m of actual travel. Also try a separate supply for each tread block, giving it one, two or three transfers on contact with clay. These are constructed rules. No material constants are inferred.
- Marks start opaque, fade linearly over the last second of four and then disappear. Lifetime-only multiplies those four seconds and leaves a two-metre source. Also combine long history and longer travel. Preserve birth records even when no mark survives.
- At 2 m/s drive to 2 m, reverse to 1 m and continue to 7 m. Compare distance travelled, current position and repeated contact by the same block. Count repeat writes, unique road cells and interruptions. A position gate may satisfy a desired end point and spend more material. Do not score the return as a straight trip.
- For storage, hold lifetime at 12 s and the source at three times the original setting. Compare unlimited history, a shared oldest-first limit of 40 individual imprints, and 40 distinct road cells refreshed on a revisit. Count records and lost visible cells separately. No graphics timing claim.

## Reserve

After the main runs, replace the full clay approach with a wet strip only 0.6 m long immediately before the seam, under just one tire. Keep the other tire dry. Test the final new mark, gaps and false marks on the clean side. Compare whole-wheel carry with local pickup by the touching blocks. A matching final distance alone may give the artist the wrong pattern.

Keep the controls, traces, original comparison art and a read-only Python replay. Document later changes before testing them.
