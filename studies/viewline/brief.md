# Which mark does the art brief protect?

Written after [the first probe](initial.tsv), [the second seat](near.tsv) and [the run through the animation](flowers.tsv). The large flower changed our question. In all 960 side views, the fitted plane missed its center by more than one reference pixel while the front plane stayed within one. The fitted plane was chosen for a different goal.

## Decision

Is there one world plane that keeps a **priority mark** close to its true screen position without losing the rest of the drawing? A hypothetical paint artist asks for at most **half a pixel at the large flower** and **three pixels on the sampled paper**. This is a choice for a reference image, not a report about what someone would notice. Keep the original eye and 16 mm of translation. Use both signs.

- First keep an individual plane per pose. Then require **one** plane for the full motion to avoid updating its depth. Preserve the 480 times already sampled. Keep visible points in the source even when one sign would hide them in a particular visit. The constraint is about reprojection of the original rays. There is no promise that every point stays visible.
- Record the extreme source depths and the named target depths. The whole interval between the two extremes must meet the paper budget. Treat a missing target as missing evidence for it. Never recast an invisible flower as a success.
- Report the front plane and the previous fit beside the feasible interval. For an infeasible set name two demands that conflict and the **smallest common multiplier** on the two budgets that permits the whole set. Preserve an independent check of the witness. The diagnosis grants no permission to change a budget.
- Assess a deliberate alternative. The artist asks for the fourth bud as well, with the same half-pixel allowance. It lies away from the flower. Compare only times with the relevant evidence and show the denominator. Do not discard failures from the first brief when a second point disappears.

### Transfer to new conditions

After fixing the method, repeat on an unexamined arc. Use the [taper](../../web/shade/profile.mjs) with a **lower** eye at (0, −64, 560), focal length 736 pixels, a 23 mm lateral slide either way and the same grid. The focal length again holds the front scale. In 181 frames take the turn from −60 to +30 degrees linearly with fold `30 − 26 cos(2π i / 180)` for i from 0 through 180. Keep both art briefs unchanged. Keep newly exposed material outside this correspondence claim.

## Scope

This follow-up was prompted by an observed reversal. The geometry is deterministic and the budgets were chosen after seeing the earlier effect. The independent calculations can show which conditions are compatible. They cannot validate the artist’s priorities, a perceptual threshold or a game-wide rule. A build with a fixed camera, another resolution or different marks needs its own test.
