# When a real hit looks like a miss

The game shows the contact pose for a short hold. In the first win, the original body capsule awarded a touch at tick 209. At that pose the two triangle meshes were 114.385 mm apart, even counting the arms. Playing the same swing through the hold without reactions reduced the gap to about 15 mm at 210 and produced intersection at 211. The fallacy was assuming good continuous collision detection implied a good target.

## What can score

For this training game, aim at the belt, coat, helmet or shoulder guards. An outstretched wrist or a horsehair plume alone should not lose a point. The visual reference is the actual cut steel against geometry carried by those five rigid joints. Keep the blade-versus-blade parry query separate. Do not redefine the rules to make every point of the costume damageable.

## Compare on common motion first

- Freeze the animation inputs, weapon motion and distance for each case. Let both actors play through the cut without stopping or reacting. Compare the current vertical capsule, a thinner one, a few zones following the torso and helmet and a version with shoulder plates. Compare the effect of tapering the last portion of the weapon. Measure query work as well as fit.
- The visual reference checks triangle intersection at eight substeps per 120 Hz action tick in the same inclusive active interval. Count a long contact when at least four samples intersect. Also report shorter contacts. An unsampled graze can still occur. Report untouched cases claimed by a proxy in their own column. Report the mesh distance, timing difference and contact-marker discrepancy at each proxy's first claim. These measurements use the on-screen rig in memory, before rendering.
- First try a regular grid of distances, offsets, moves and still defender poses. Look for cases where position alone cannot fix the discrepancy. Make a choice before evaluating independent moving defenders. Reserve 768 mixed approaches from seed 91073 and a doubled sampling check on every sixteenth route. Use the same active pose interval for the reference and the sweep. Never condition a new attack on a previous hit.
- Seek fewer claims over 30 mm from the scoring surfaces without losing sustained visual contacts, especially during side steps. Keep a policy that clears at least 98% of the long reference contacts as a goal, not a guarantee. Count false claims, missed short touches and incomplete queries. Prefer the least work that also fits the held attacks. Publish failed options.
- In a separate live pass, watch for a different parry winner, an earlier hit during a dodge, a newly missed counter, follow-through inside the coat, exhausted query budget, loss of a valid input and a change in time to win. The grid alone cannot decide the rule. Keep the old setup for reproducing prior comparisons.

## Decision after the stationary grid

Select **rim** before looking at motion. A broad cylinder under a hollow shoulder explains several early claims. Fit the top with a rounded cap and the trailing plates with smaller transverse strips. Keep the five-segment tapered sword. With eight triangle substeps the grid gave 282 of 283 contacts with at least four positive samples. Two shorter contacts were missed, two additional claims were made and no claimed pair was over 30 mm apart at first contact. The shorter shoulder missed seven contacts from that first group. Adding shapes to the protruding fasteners gave one more unconfirmed claim without finding the remaining long contact.

Keep the development choices in the same report. Also check every segment with a conservative swept box and without it. Require exact equality of the returned first claim and the uncertainty flag. Report narrow-phase samples and avoided samples separately. Count four positive samples as planned, even if they do not form a contiguous run. Record the longest run to expose any difference. The onset reported by the triangle test has a resolution of 1/8 action tick, about 1.04 ms of simulation time.
