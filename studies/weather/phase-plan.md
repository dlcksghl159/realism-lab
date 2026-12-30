# Is a small area error small enough?

Follow-up after the main experiment. At +0.10 s the Brake case gave 0.039% wrong classifications over the 3D deck using eight poses. The slow edge was displaced 5.625 mm. An artist timing a splash on a fixed prop might care more about the first instant the prop becomes sheltered.

Keep the recorded settings. The main buffer ends exactly at the query time. In a game the most recent sample can be older. Compare regular records of eight positions at 8 Hz and fourteen at 16 Hz. Both store enough to bracket the 0.8 s delay. Slide each sample clock through one period in 0.5 ms increments, with phase zero at the end of braking. Do not change the fall speeds.

1. Find the exact time when the slow class stops reaching the middle of the deck. For each clock placement solve the same event on the interpolated trajectory. Report the range of lateness and how many would still show a hit at the first whole millisecond when the center should be protected. Also check the two adjacent 60 Hz updates if aligned to the stop.
2. Compare the smallest and largest shares of all candidates classified incorrectly in both views, at the original Brake and Bend query times. Check the displacement bound from linear interpolation.
3. The expectation is that the faster clock reduces the worst displacement. A disagreement at any phase rules out treating that sampled trajectory as exact for a centered event. Keep a zero result if neither makes such an error.

This is a deterministic challenge around a known crossing. The clock placements carry no probability model.
