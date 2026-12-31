# Can a raised tile turn into a pit?

[**Try it on a brass board**](https://dlcksghl159.github.io/realism-lab/raised/) · [Check the pixels and the 3D geometry](board/)

If you can inspect just two views of a game board, start with **a half-turn**. If you know where the player starts, try the first turn they can actually make, in both directions. The smaller turn can reveal more.

![Two plots of opposite depth judgments across 24 starting pictures. The half-turn usually produces more reversals. Starting at 255 degrees, a 60-degree clockwise turn gives twice as many in each experiment.](origins.svg)

## The smaller turn wins here

[Kobayashi, Zavagno and Morikawa](https://doi.org/10.1167/jov.21.6.1) showed observers a honeycomb of seven shaded hexagons. Was the center raised or hollow? Each person answered repeatedly at 24 orientations. We used the more frequent answer **for that observer at that orientation**, leaving ties unresolved. We then asked how often a pair of pictures produced opposite judgments. Both 60° and 180° turns preserve the outline of a regular honeycomb.

With every starting angle equally likely, the [comparison we chose before opening the two files](before.md) went the same way in both experiments. Half-turns produced **49.67 and 34.66 percentage points more opposite majorities** than 60° turns. The direction held for all 25 observers in one archive and for 19 of 22 in the other, with three ties. A stricter requirement puts many more pairs in doubt. [See the bounds](methods.md).

Then we went looking for a counterexample. **Fix the first picture at 255°** on the authors’ scale. The 60° clockwise pair produces twice as many reversals as the half-turn, in both groups. Go 60° the other way and the count falls below the half-turn again.

| Pictures in the archive | Experiment 1, out of 25 | Experiment 2, out of 22 |
| --- | ---: | ---: |
| 255° and 315° · 60° clockwise | **16** opposite, 2 unresolved | **14** opposite, 1 unresolved |
| 255° and 195° · 60° counterclockwise | 5 opposite, 2 unresolved | 5 opposite, 1 unresolved |
| 255° and 75° · 180° | 8 opposite, 4 unresolved | 7 opposite, 2 unresolved |

Even if every unresolved half-turn in this table were a reversal, it would still have fewer than the clockwise pair. **We selected this starting angle after inspecting the data.** It illustrates how to miss a problem. There is no special 255° camera setting to copy.

The people in the study saw **separate stills** in a shuffled task. We paired the answers afterward. “Clockwise” tells you how to find the second picture. No one in this comparison was asked to turn a camera. Two observations from the same person can also disagree with no change in the picture. [How much disagreement is there at rest?](again.md)

## Try it with your game's art

1. **Check the asset.** Under opposing lights, verify a raised ridge that you can identify in the mesh or height map. Verify both tangent axes and mirrored UVs. A truly inverted normal and an ambiguous picture need different fixes.
2. **Freeze the result.** Rotate one captured picture, keeping the camera, light simulation and normal map out of the comparison. Before revealing the side view, ask which edge is higher, which tile is ice and where a character could step. Allow uncertainty. Repeat the unchanged picture too.
3. **Run the actual turn.** Start from a common approach, at the size people play. Compare the next turn both ways. Keep a half-turn as a stress case. Watch the moving shadow, silhouettes, the player marker and the route. A path that works in motion may still fail on a teleport, thumbnail or pause.
4. **Keep both jobs.** In a flat map try anchoring the relief light to the screen. In a world with a visible sun preserve its position and try a height marker on the lip, a neighboring reference step or a change in camera angle. Check for a ramp that now looks like a wall or a patch of ice that has lost its texture.

[How we chose the question](search.md) · [Plan](before.md) · [Method and source data](methods.md) · [All starting angles](origins.tsv) · [Offline checks](check.py)

New analysis and figure by Realism Lab using [Kobayashi, Zavagno and Morikawa’s public data](https://osf.io/aknj2/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code under MIT.
