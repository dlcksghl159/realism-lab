# When three readings differ

The first two AI judges agreed 294 times. They chose D together on 67 displays, P on 68 and X on 159. Ten differences involved D and P. The other eighteen concerned the value of a partial analogy. No item split the two between D and X. Two judges can share a blind spot.

[Full displays](cards.tsv) · [Sand's grades](sand.tsv) · [Fog's grades](fog.tsv) · [The critic's decisions](scrutiny.tsv) · [Questions](briefs.tsv)

## All 28 primary differences

Grades below follow Sand then Fog. The last column records the editorial question I took from each difference. We left both original votes intact.

| Item | Request | Votes | What still has to transfer? |
| --- | --- | --- | --- |
| U002 | N01 | P / D | Moving the camera through snap boundaries can reveal relative motion. To decide about seams, include two neighboring hexes and inspect their shared edge. |
| U016 | N02 | X / P | A useful separation of cloth response starts from excess brightness. The reported patch is dark. |
| U020 | N03 | P / D | An apparent sound path through a door can be correct without giving a player a direction in mono. |
| U022 | N03 | X / P | Level affects audibility. The player can already hear the game. |
| U029 | N03 | P / X | Panning a mono buffer creates stereo differences. It cannot by itself demonstrate one-ear localization. |
| U041 | N04 | D / P | Reset prediction on arrival. Does the first visible body frame actually face the requested direction? |
| U057 | N06 | P / X | A landmark's useful time window gives an observation, though combat effects never change. |
| U059 | N06 | P / X | A conversation and a crowded fight both divide attention. The speaker test offers no change to party effects. |
| U067 | N06 | X / P | Disabling history helps with ghosting. Clutter from several simultaneous actions can remain. |
| U070 | N07 | P / D | Playing contact and anticipation cues under reduced effects changes the signal. The question asks whether the step itself reads as a strike. |
| U071 | N07 | P / X | A static accent can survive at play size while the movement reads as an ordinary walk. |
| U080 | N07 | P / X | A complete return stroke is relevant. The given observation concerns clearance of articulated armor. |
| U103 | N09 | P / X | A capture behind an occluder and room lighting through a doorway can fail for unrelated reasons. |
| U120 | N11 | X / P | Testing whether someone can interpret a visible mark assumes the mark still appears after the field of view changes. |
| U132 | N12 | P / X | Environmental teaching could explain a puzzle without showing how to place numbers on the map. |
| U146 | N13 | P / X | Repeated identities can expose a missing release. Gain can still be wrong for an equal drag. |
| U187 | N16 | P / X | A wing can drift between stored poses. The suspected change here is the binding of one separate animation. |
| U208 | N18 | P / D | Compact monochrome shapes could distinguish three ranks. An ingredient key alone cannot test reading an enemy before targeting. |
| U210 | N18 | P / D | Changing one sign's requested meaning could reveal a swapped rank cue. The third reviewer counted this transfer. |
| U225 | N19 | P / X | A profile can disappear after an update. Finding it gives no measurement of which part saturates early. |
| U247 | N21 | P / D | Remembering which item stayed selected could help confirmation. The player also needs to recognize a specific color. |
| U257 | N22 | P / D | Walking in both directions is a useful control. The key contrast is which object is in front inside and outside the marked region. |
| U280 | N24 | P / X | A replay supplies repeatable input. There is no measurement of the controller response. |
| U286 | N25 | X / P | Looking at a running cycle gives a baseline for feet. A restarted shot can leave the feet correct. |
| U290 | N25 | P / X | An old callback is a plausible mechanism. The proposed history test does not inspect the walk-and-shoot clip under repeat fire. |
| U297 | N26 | D / P | Normal, UV and joint data are valuable during an upload audit. The two compared buffers need to isolate the animated material path. |
| U308 | N26 | P / X | Changing light direction could expose a normal problem. Substituting a leaf's radial normal does not test the character. |
| U318 | N27 | P / D | Testing a turn curve at a fixed maximum may affect effective rotation speed. The third reviewer accepted that observation. |

## A stricter pass can disagree in either direction

[The stricter requirement](demand.tsv) was proposed after reading the original votes. This pass changes both the evaluator and the question. Of the original 67 shared direct results, the new critic accepted 43. The critic also accepted U210 and U318 above, and **U311** (P / P). That last passage contrasts a held turn with a step alternative. A change of input style can modify the amount of camera rotation a person experiences, though it need not expose an adjustable speed. The evidence does not measure discomfort.

How many questions still have at least one result that all three readers accept?

| Route | Original pair | Critic alone | All three | Lost from original pair |
| --- | ---: | ---: | ---: | --- |
| A | 6 | 4 | 4 | N03, N05 |
| B | 6 | 3 | 2 | N03, N08, N14, N18 |
| C | 5 | 3 | 2 | N05, N08, N14 |
| D | 6 | 5 | 4 | N05, N08 |
| E | 23 | 21 | 20 | N04, N05, N21 |

One example per new gap in the union of all routes helps explain why the distinction matters.

- **N04.** U034 clears interpolation history at a teleport. Compare the visible **orientation** as well as the simulated and rendered positions.
- **N05.** U053 measures time to rejection. U045 checks an ongoing direction with a second tap. Keep both inputs active during a **rejected hold** and reverse movement before the release.
- **N14.** U162 and U155 check conversion and attempted sends. Check the location of the unfinished text and the candidate panel during composition.
- **N21.** U238 gives a stable identity to a selected item without relying on color. Nothing in the test identifies which swatch the artist called purple.

There are also accepted items to question. U198 concerns the outline of a pickup. Can the artist use that to distinguish the *remaining opening* on a map? U261 compares a scene and its health bars under a filter. That can separate draw stages, but a disappearing world could have a cause outside post-processing. A yes here is permission to inspect, with no guarantee of success.
