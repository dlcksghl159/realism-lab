# What would you check after the picture looks right?

A bridge lights up when the pointer lands on it. The first hit is right at every point we tested. Leave the pointer alone and **the target alternates forever** across much of the bridge.

What suggested testing the second pick? A graphics test showed us when to change the picture. Its original bug report told us what still had to work.

![Four picks with a stationary pointer alternate between bridge and channel as the highlight appears and disappears. Below, identical striped maps require opposite choices in the gaps.](picks.svg)

## Where the question came from

We [picked twelve numbered regressions](plan.md) in Mapbox GL JS v1.13.0 by rank, before reading titles or scenes. We looked for ten concrete changes, first in issue titles and then in scene settings. Four changelog lines named a sampled issue. None added a change.

- [Issue 2533](https://github.com/mapbox/mapbox-gl-js/issues/2533) could suggest loading a patterned fill. The [scene](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%232533/style.json) first creates a plain layer, then changes it. The report says the pattern appeared **and the map stopped responding**.
- [Issue 3010](https://github.com/mapbox/mapbox-gl-js/issues/3010) gives the opposite warning. The title calls for a zoom change. The [scene](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%233010/style.json) holds one zoom level. A still can isolate a bad endpoint while leaving the route to it untested.

Counting each change once per issue gave six unique to scenes, one unique to a title and two shared. Of the six, **only the edit in 2533** had explicit support in its opening report. Give titles more credit for implied steps and even that extra lead disappears. [See every pair and rejection](records.md).

## Try the next pick

In our own game model, a player sends a unit across a bridge or along the water below. Test the current artwork every tick. An opaque bridge pixel picks the bridge and turns its highlight on. A clear pixel picks the channel and turns the highlight off.

Hold the pointer in a stripe that clears on hover. Two observations fully determine this two-state rule.

| Starting plain | Starting highlighted | If the pointer stays there |
| --- | --- | --- |
| Bridge | Bridge | Settles on the bridge. |
| Channel | Channel | Settles on the channel. |
| Bridge | Channel | Toggles every tick. Waiting for a stable result fails. |
| Channel | Bridge | Keeps the old target. Approaching from the other side changes the order. |

In our [160 × 100 test](probe-plan.md), **3,024 of 6,912** deck addresses toggled on the flat map and **1,882 of 4,744** on the perspective board. Reverse the planks and gaps and the flat count holds. The board count rises to **2,270** as gaps move nearer the camera. The [continuous area check](area-plan.md#result) found a larger change in the same direction. Pixel counts tell us nothing about where players aim.

## Which fix survives?

[All four rules passed](base.md) when hover only changed color. Three passed the painted bridge. We then ran the three reserved challenges without changing the rules.

| Surface | Current artwork | Whole rectangle | Shape saved at load | Current physical pieces |
| --- | --- | --- | --- | --- |
| Paint on a solid bridge | Alternates | Correct | Correct | Correct |
| Real openings | Correct | Blocks water | Correct | Correct |
| Glow spans real openings | Depends on arrival | Blocks water | Correct | Correct |
| A closed deck opens during play | Correct | Blocks water | Blocks water | Correct |

With the highlight on, **all 16,000 RGB pixels** agree between Paint and Real openings in each view. Every gap needs the opposite order. Each failure in the table affects exactly those gaps. The last column follows the design directly. It checks whether projecting physical pieces and casting back from the display agree.

## Spend the next test well

1. When [choosing what to study](../../skills/realism-lab/references/scouting.md), pair a summary with the smallest test. Record the action before the saved frame. Use the original report to identify what must still work afterwards.
2. If you have a [static target check](../../skills/realism-lab/references/selection.md#does-the-target-match-the-decision), let the first pick change the picture. Repeat at the same address from both initial states. Log target IDs and the action a press would take.
3. If that passes, give decorative holes a real counterpart. Update the picking shape with an opening action. Preserve it when only focus changes. Make the distinction visible to the player too.

For a 2D button, [a Japanese account of building a star-shaped control](https://qiita.com/MATU0055/items/2e1a306496d76bf8bfbe) illustrates the cost of accepting the entire rectangle. [Godot 4.4](https://docs.godotengine.org/en/4.4/classes/class_texturebutton.html) provides a separate click mask and hover texture. Check exactly which alpha a tool reads. [Unity's Japanese 2017.3 reference](https://docs.unity3d.com/ja/2017.3/ScriptReference/UI.Image-alphaHitTestMinimumThreshold.html) describes sprite alpha and excludes the graphic tint.

For a 3D board, [Three.js describes](https://threejs.org/manual/pages/picking.html) how a ray can hit a transparent part of a mesh and how a separate pass can draw object IDs. Check which cutouts that pass honors. With a [ray query](https://threejs.org/docs/pages/Raycaster), inspect the next candidate behind a rejected hit. Our model places only the channel behind the bridge.

Pointer capture or picking only on movement can change the sequence. [Pointer Events 3, section 4.1.4](https://www.w3.org/TR/2026/REC-pointerevents3-20260630/#boundary-events-caused-by-layout-changes) describes boundary events after layout moves a hit target under a stationary pointer. Changing pixels inside a canvas need not change its layout. Our game tick models no device latency or player response.

## Replay

From the repository root, use Python 3.10 or newer. Both commands are offline and read-only. The second prints the full table.

```sh
python -B -S studies/traces/check.py
python -B -S studies/traces/probe.py
```

[Check the sample and scores](check.py) · [See all 80 rows](results.tsv) · [Rebuild the diagram on stdout](figure.py) · [All studies](../)

The check recomputes the sample, comparisons, projection, trajectories, image equality and figure. It cannot independently validate manual judgments. No upstream project was run.
