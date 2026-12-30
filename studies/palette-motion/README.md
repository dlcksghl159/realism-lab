# Which dots should move with the sign?

![An original 32-color pixel-art race. A red coupe approaches a sunset bend. The chevrons carry orange paint and the lap meter stays at the top left.](bend.png)

**Try two closer inks before moving the checker.** Follow the same painted points from frame to frame. With a checker fixed to the screen, 54.26% of these matches changed palette entry. The rate stayed exactly the same after an ink swap. The root mean square color jump fell from **30.24 to 10.95** on a 0–100 linear RGB scale.

[Auxence's racing devlog](https://auxence.itch.io/girlfriend-racing/devlog/1430925/how-i-try-to-give-the-game-a-pixel-art-look) describes matching a 32-color HUD to a 3D race through lighting, outlines and a final palette pass. Our [D07 question](../doors/probes.tsv) asks what happens on a bend. The [transparency study](../print-screen/address.md) tracks individual mask decisions. Here every dot is opaque. We can keep those decisions identical and change how much each switch costs.

## Pick the paint

Aim halfway between `#AA3344` and `#FFAD42` in linear light. Two orange swatches in the same 32-color set were designed near that mix. We allowed one dot of shade error across 4 × 4 patches. One dot is the change in a patch average when one pixel swaps between the original inks. For this paint we preferred smaller jumps within that allowance.

| Pattern on the bend | Tracked switches | RGB jump | Shade error in dots |
| --- | ---: | ---: | ---: |
| Nearest solid | 0% | 0.00 | 2.574 |
| Original inks, screen | 54.26% | 30.24 | 0 |
| Original inks, surface | 29.81% | 22.42 | 0.652 |
| Closer inks, screen | 54.26% | 10.95 | 0.323 |
| Closer inks, surface | **29.81%** | **8.12** | 0.400 |
| Closer inks, rounded center | 33.86% | 8.65 | 0.323 |

The first choice under our [plan](plan.md) was the surface checker with `#CC7143` and `#EA9543`, shown above. Multiply its depth by **1.65** and the shade error rises to 1.078 dots. The projected center wins that comparison. Then we looked at the individual steps.

## Catch the bad frame

![Crops follow the far sign from frame 40 to 41. The rounded center switches all 699 matched pairs, surface switches 359, and screen, step and vote each switch zero. Bar charts show the full turn.](phase.svg)

The center moves from x = 112.38 to 110.76 pixels. Round the positions separately and the checker moves one pixel. All 699 matching samples moved **two** pixels left. The checker reverses across the matched patch. Seven of the 48 transitions have a complete reversal.

Two [follow-up rules](phase-plan.md) use the same close inks. Each retains the screen grid's 0.323-dot shade error.

- **Step.** Round the displacement on each axis. Advance the pattern by that integer step. Tracked switches on the far sign fall from 27.16% to **6.32%**. The RGB jump drops from 7.75 to 3.74.
- **Vote.** For a half-tone checker, swap phase only if doing so saves more matches than it breaks. This gives **6.18%**. For an authored shot, store one bit per frame.

Both rules remember the path. Recomputing the step on every third frame disagreed with the saved sequence at 8 of 17 poses, including the last. For a replay, preserve the chosen phase on seeks. Test a camera cut separately.

## Protect the HUD

The mixed bar under LAP has 48 pixels. Moving its threshold with the sign's rounded center changed **all 48 on 27 of 48 steps**. Every solid HUD pixel stayed exact. Keep a fixed origin for the bar or composite the authored pixel layer last.

On the far sign, Step also changes 59.87% of stationary screen samples. A fixed screen checker changes none. [4kbomb’s desk game](https://welshrich.itch.io/by-safe-hand/devlog/1791439/why-my-game-uses-the-dither-that-looks-worst-in-a-screenshot) kept one for short camera glides between stationary views. Decide which marks must hold still. These are software samples of the board and HUD. The surrounding scenery illustrates one pose. We measured no player responses.

[Method, sources and quarter-tone challenge](method.md) · [Measurements](results.tsv) · [Phase bits](phase.tsv)

Run `python -B -S studies/palette-motion/check.py` from the repository root with Python 3.10+. It checks the tables and both figures offline without writing files.
