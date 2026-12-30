# Skiff checks

A revealing path goes four metres east, then eight north with a six-metre gap. The first fleck belongs two metres into the northbound leg. The second belongs exactly at that leg's end, still pointing north even if a westward move comes next. Measuring a chord from the last fleck loses the corner.

- The symptom checks include several deposits in a single move, a speed change across updates, a hitch longer than the lifetime and a pass in the opposite direction. Correct positions alone can still leave a bright patch of identically aged flecks.
- Transfer checks combine real corners with a later update, a pause with diagonal motion, a mid-batch cut, and a reversal with fractional spacing. The location and age of each expected mark are calculated from the specified path and travel times.
- Preservation covers exact steps, the instant of expiry while idle, short legs straddling an update, and old marks remaining after a relocation. Repeated reads check that rendering itself does not advance the simulation.

The visible outputs are the anchor, unit heading and opacity of each arrow in draw order. Either a remaining-distance counter or a cumulative path with timed distance samples can produce them. The checks do not measure the cost of long replays, the artwork of each arrow, or the appearance of blending where arrows overlap.

## Preflight

The pause now interrupts a partly completed gap. A further 24 legs each end on the 500th fleck at 0.1 m spacing. With a 25 ms lifetime only that endpoint and the previous fleck should remain. A separate run puts a fleck exactly at its expiry time after a fast pass. This probes repeated addition across frames, well before a 10,000-move replay ends. The reference indexes crossings from the start of each move.
