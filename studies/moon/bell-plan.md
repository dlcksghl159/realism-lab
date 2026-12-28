# What reaches the two ears?

Every footfall report in the [crossings](hunt.md) was direct. A preliminary 1 mm scan in a 22 cm circle found positions behind cover, but none close enough to send a footfall around a bend with the material rule. Giving the same effect a bigger waveform would change nothing. Test an optional delayed brass chime separately.

## Placement

Use the same game board and disk radius. Sample the entire playable rectangle on a 2 mm square grid from its minimum corner, with no out-of-bounds padding. Keep a point if the disk lies within the floor and clears all blocking footprints, including the two perches. Accept contact. These are geometrically clear poses, without a claim that all are reached from spawn. Listen from both sentry centres. In this game the perch bases block the beetle but have no separate role as cover.

Compare these three propagation budgets with both watchers awake. Use the graph in the [hearing helper](../../skills/realism-lab/scripts/hearing.mjs).

1. A running footfall at this centre, ignoring cooldown, at 22 cm on brass and 10 cm elsewhere.
2. A uniform 22 cm sound to isolate the material gate.
3. A 36 cm chime to put the sound on the far side of larger objects.

Report source-listener pairs out of the full grid. Split arrivals into direct and turned, count straight-line candidates rejected by routed length, and keep an example of the largest angular difference between a turned arrival and the real source. Recheck bent examples against line of sight, bearing and the actual game. The angle is a design consequence, not physical acoustic error.

## In play

If both watchers can receive a bent chime, allow the beetle to leave one at its current location. Give the player a visible delay of 1.5 s to move. Send three impulses at 0.6 s intervals, then allow reuse 6 s from placement. Give current sight priority over a chime and a chime over a coincident footfall. During the watch sleep the sound may play for the player but must not create a report.

Use at least one bent fixture per guard. Leave in different directions after placement. Check only what the guard is allowed to know. Use identical starting patrol clocks. Exclude new sight or other sounds from the hidden comparison and assert that the guard sees the same evidence and turns the same way. Check cooldown, coincident cues, sleeping, restart and the [previous route table](patrol.json) with this optional input unused.
