# Can two agreeing input logs both miss the attempt?

Recorded on 30 December 2026 after the [source review](reading.md) and before generating any switch placements. This is a local design note from one assistant. There are no player records, measurements of devices or outside registration.

## Decision

A game's optional label overlay should appear while moving diagonally. Test two replacements for its current binding. Which two diagonals would you test first? There are four required situations. Favoring one affects only the order of study. We will always check all four before deciding whether a candidate covers the requirement.

The current action is **M**. The proposed replacements are **X** and **Y**. These letters and the direction names are symbols for switches. They say nothing about printed key positions. Other assignments stay unchanged. Try the same operation in a 2D map and a 3D view. The input condition is the same, so count it once.

## Construct the missing record

Use a complete rectangular grid of switches with no isolation between closed contacts. Start with three rows and three columns. Place M at the first cell. Assign N, S, W, E, X and Y in that order to every ordered selection of six distinct remaining cells, in row-major order. Other cells contain unused switches. A global relabeling of rows and columns can move any M to the first cell. Counting all labeled placements under this restriction gives equal weight to the original assignments up to a constant. These are mathematical cases. Equivalent reports and symmetry copies do not supply independent evidence.

Use four contexts in order NW, NE, SW and SE. Hold the vertical switch, add the horizontal switch, add the action, release the action first, then release the other two in reverse order. Observe all six changes without noise, delay, repeat or loss after the device. A single switch and any pair report. Three switches on three corners of a two-by-two rectangle produce an ambiguous connection pattern. In that case retain the first two reported keys and omit the third while all three are down. All other triples report. This last-key policy is a modeling choice.

1. Compare the reported changes and action starts for a blocked attempt and for no attempt while both directions are held. Keep the timing of the direction changes the same. If either log can distinguish those cases, explain the extra observation.
2. Score one full success only if both directions and the overlay arrive together. Count a lost direction as a failure even if the overlay appears. Also put the action down before both directions as a check on the observation rule. Release in reverse order.
3. Controls include a device that reports every triple and one that accepts only the first two keys. In every known test, include the requested attempt even if it produces no report. A prompt alone would not verify a physical press.

## Two equal shortlists

For each placement generate a baseline with M requested once on every diagonal. The person selecting the next checks gets all four pairs of directions and whether the action was reported. They are not given physical switch states.

- **Reported first.** Choose two diagonals with as many M reports as possible.
- **Silent first.** Choose two with as few M reports as possible.
- **Any pair.** As a reference, take each of the six possible pairs equally often.

Each shortlist tries both X and Y in both chosen contexts, four new attempts. The initial comparison takes the cases where exactly two M requests appeared. This makes the first two lists disjoint and removes order ties. Also compare across **all** placements. Give every equally eligible pair for a list equal weight within that placement. Report how many placements have no distinction between the first two lists.

Give X and Y a point per successful context. A strict lead in the two selected contexts suggests a priority. A tie defers. Compare it against all four contexts and show all five possibilities.

| Two contexts | All four | Reading |
| --- | --- | --- |
| Strict | Same leader | Correct priority |
| Strict | Other leader | Reversal |
| Strict | Tie | Unsupported lead |
| Tie | Strict | Missed distinction |
| Tie | Tie | Both tied |

Favor a method over the other only if it has more correct priorities and no more reversals or unsupported leads, both in the initial comparison and across all placements, and again in the held-out family. Show the raw outcomes even if neither qualifies. A less bad choice can still fail a required diagonal.

## Can the remaining uncertainty be resolved?

For each shortlist in the two-report subset, group placements with the same four M reports and identical X and Y reports in the chosen contexts. Distinguish a possible tie from both strict orders still being possible. Try the first group that admits opposite winners with an apparent early lead. Prefer the reported shortlist, then the silent shortlist, then an early tie if necessary. Break ties by the four-character report strings in NW, NE, SW, SE order with 0 before 1, then by switch placements. If no group qualifies, keep that result and look for a pair using the M reports alone.

Also bound the remaining score difference without assuming anything about wiring. For a partial X minus Y score of d with r contexts left, use d − r to d + r. Test how often a third context certifies a strict lead by excluding zero. Average uniformly over the two possible third checks. Verify every early decision against the remaining context. Full coverage of one binding requires all four successes.

## Hold back another grid

Run the three-by-three family first. Save its tables, chosen example and interpretation before generating results for a three-by-four grid. Use the same rules with the larger grid. This is a holdout of simulated configurations. Both families have the same electrical and reporting assumptions. An independent calculation should reconstruct the reports from connectivity and audit the tables. Keep the practice test useful even if the two ranking methods tie or fail.
