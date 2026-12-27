# Can a turning deck hand a player to a second deck?

The [stationary fixture](README.md) favoured an explicit rigid step for precise horizontal carry on a rotating surface. A game needs to combine that step with input, collision and loss of contact. This follow-up tests an actual controller in a generated project. This file precedes the first transfer run.

## Shared fixture

Reuse both Godot 4.8 backends at 24, 30, 60, 90, 120 and 144 Hz. Warm up for 12 ticks and observe for 3.5 s. Use the same 1.8 m capsule, 0.35 m radius, gravity 9.8 m/s², snap length 0.18 m, sole origin, initial Y of 3 mm and synchronised horizontal box decks. Read physics transforms at the same tick as the character. Unless otherwise stated use a 20 m square deck centred at world zero with top at Y = 0. Timings refer to the committed motion, starting at t = 0. Each method receives the same input and collides only with the set, never with another actor.

1. **Engine** uses normal floor carry and full leave velocity. Apply the requested walk velocity each grounded step. On launch use a 5 m/s vertical kick instead of gravity and preserve the resulting horizontal velocity in the air.
2. **Incremental** takes one finite rigid step of the previously touched deck at the character's actual point. Turn built-in platform carry off and move through the solver. Give the departing character the resulting horizontal velocity once. Reacquire the support from contacts after movement.
3. **Anchor** is a diagnostic control for the wall case. Keep the first local anchor fixed, aim at the corresponding world point every grounded tick and submit this velocity through collision resolution. This can satisfy the painted mark after a block by silently undoing the player's displacement.
4. **No handover** uses the same explicit carry while grounded, then strips the inherited horizontal component from the next air step. A diagnostic control for leaving a moving support.

## Cases and primary checks

| Case | Input | What would pass |
| --- | --- | --- |
| Walk | Deck yaw 1.125 t. Start at local XZ (1.6, 0). Take each finite difference of local path (1.6, 0.8 sin(2.2 t)) in the current physical basis. | Peak XZ error against the intended local path ≤ 5 mm. No lost floors. |
| Wall | Start at the origin. Deck moves at 1.6 m/s along +X for 1.5 s, then returns at the same speed until 3 s and holds. A static wall starts at X = 1.5 m. No input. | Centre never exceeds X = 1.15 m by over 2 mm. Follow the retreat from the collision-limited point to within 10 mm. No lost floors. |
| Cross, both directions | A and B are 4.5 m wide along X, 20 m deep. Centres X = 0 and 5.5 m. Along Z, A moves at +1.25 m/s and B at −0.85 m/s. Jump at 0.5 s towards the other centre at 4.8 m/s along X. Then stop on landing. | Depart immediately, horizontal speed within 0.01 m/s of input plus the old deck during free flight, land on the other deck, stay supported and drift ≤ 5 mm in XZ relative to the landing point on it. |
| Run off | As for A, with a static catch floor at −1.5 m. Walk along +X at 2.3 m/s until falling. | Leave, reach the catch floor and stop. Midair Z velocity within 0.01 m/s of 1.25 after departure. No later return to A. |
| Tangent | Stand at (2.4, 0) on a deck with yaw 1.125 t. Jump at 0.5 s with zero input. | Report the difference between departure speed and the exact tangent at the intended mark and the XZ position error 0.5 s after the last grounded sample. No winner required. |

Run engine and incremental on all six paths. Run anchor only at the wall and no handover on both crossings, run off and tangent. Count all attempts. Report normal gaps even when floor flags succeed. For the wall, report the maximum X, X when the deck finishes advancing and final X. The reference is a 2.4 m retreat from the actual X at reversal. For the crossings, track support identity, last grounded, departure and first return ticks, free flight speeds and peak relative drift after first return. Ignore XZ during landing resolution in the speed check. For run off, measure free flight from the step after the first lost floor until the first return.

These targets apply to this level, in metres and seconds. No sloped, scaled, pitching or vertically moving supports, root motion, air steering, skin deformation, touch input, perceptual thresholds or frame interpolation are covered here. Keep any misses visible. After a failed attempt, any change to a method or evaluation gets its own disclosed rerun.
