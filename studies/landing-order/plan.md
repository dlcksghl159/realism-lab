# Stair test plan

[Request D01](../doors/probes.tsv) combined two symptoms. Walking beside a stair could start a climb. After the climb, the upper floor could cover both shoes. We read the accounts linked from the [study](README.md) before planning these synthetic tests. No results from the level below had been collected. One author designed the examples and judged the expected actions.

## Test the entrance

Use tile units. Let s run uphill from 0 to 3 and v run across the stair, from −1 to 1. The actor's footprint extends 3/16 tile to either side. Measure u inward from the active landing. Use u = s at the bottom and u = 3 − s at the top. The actor should enter only from a connected support, with room for the whole width at the threshold and an approach no more than 45° off the inward axis. This is a deliberately assisted stair. It keeps the lateral position at entry until the player steps off. Longitudinal travel remains reversible.

Compare three ways of handing over control.

- **Overlap** accepts an update ending in the stair rectangle expanded by the footprint's half-width on each side.
- **Band** checks the support, approach direction and whole width using the end of the update in the first quarter tile inside the opening.
- **Crossing** checks the same conditions where the movement segment crosses the opening. An update ending exactly on it has yet to enter.

Both ends get 16 crossing phases from 0 through 15/16 of an update at each of 1/16, 1/4 and 3/4 tile of inward travel per update. For phase p and distance d, the usual segment runs from u = −pd to u = (1 − p)d. Lateral position follows v = offset + slope × u.

| Path | Offset | Slope | Expected handoff |
| --- | ---: | ---: | --- |
| Center | 0 | 0 | Yes |
| Exact fit | 13/16 | 0 | Yes |
| Diagonal | −1/4 | 3/4 | Yes |
| Moving outward | 25/32 | 1/2 | Yes, with assistance |
| Clips the jamb | 27/32 | −1/2 | No |
| Different support at the same coordinates | 0 | 0 | No |
| Parallel | Move along v instead, at u = −1/10 | | No |
| Short | Stop (1 + p)/16 before the opening | 0 | No |
| Glancing | 0 | 3/2 | No |

Count unwanted handoffs and missed handoffs separately. Also count each accepted path that would leave the permitted width by the end of the update without assistance. Replay a climb from s = −1/2 to 13/8, reverse to the start, climb to 21/4 and return. Try several travel distances including one larger than the stair. Check height, support and leftover travel after each reversal. The six half-tile treads rise a quarter tile each.

## Test what the sprite covers

Use a 64 × 32 diamond and 32 vertical pixels per unit of elevation. The upper deck occupies s = 3 to 5.5, v = −1 to 1, height 0 to 1.5. A rail runs along v = 7/8 to 1 from height 2.75 to 2.875. Its end posts are 1/8 tile wide. Place a new opaque 24 × 40 pixel courier at 17 stops, s = 3.25 to 5.25 in eighths, on lanes v = −1/2, 0, 1/2. Give each pose one vote, even if the player visits it twice. Keep the illustration at s = 4.5 and v = 0.

Measure which occupied actor pixels should show along the viewing ray. Compare this with the visible silhouette after each draw order. Count wrongly hidden marks and wrongly exposed marks separately, including the subset of shoe pixels lost. Test raw foot Y against the deck center, every different result obtainable with a constant offset, the better of two orders independently at each pose, and a split between the deck and the railing. Keep the actor position fixed. A useful repair must preserve intended foreground cover.

## Reserved challenges

After the base tests, keep the same sprite, positions and policies.

- Reclassify the same glancing approaches as deliberate diagonal climbs. See what changes if the approach cone is widened to include them. Reverse in one update from u = −1/8 to 1/8 and back. Compare the endpoints with the two actual segments.
- The base gate uses the painted stair width. Give the front post a solid footprint on the upper edge. Reduce the right boundary there from 1 to 7/8 and check which accepted crossings now hit the post.
- Add a rear curb of height 1/4 above the landing at v = −1 to −7/8. Pack it with the foreground rail, then move just that curb behind the actor. This checks whether separating every prop from the ground is sufficient.
