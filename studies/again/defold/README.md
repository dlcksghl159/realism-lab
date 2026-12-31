# A second read in Defold

[Same rules](../before.md) · [Defold selection](../D.tsv) · [North](north.tsv) · [South](south.tsv) · [Locations](files.tsv) · [Fingerprints](packets.tsv)

Two fresh AI contexts read the 71 packets independently. They had the same instructions as in the [first pass](../godot/) and different orders of keys. All 99 eligible scripts fitted the budget. A directory with no matching script counts among the projects opened.

| North ↓ · South → | Yes | No | Unsure |
| --- | ---: | ---: | ---: |
| Yes | 34 | 0 | 0 |
| No | 1 | 36 | 0 |
| Unsure | 0 | 0 | 0 |

**34 leads, 36 negatives, one disagreement.** Both readers picked the same initiated response in all 34 pairs by the editorial grouping used [in Godot](../godot/#did-they-find-the-same-response). We compared descriptions by packet key before opening the search totals. At P050 the same change in projectile type prompts different checks. One changes the choice again before the next timed shot. The other lets a shot leave first, changes the choice and watches both projectiles. At P062 either turning a wheel back or going another step the same way tests an unfinished zoom.

In P016, distinguishing a series of touches from continuous steering separates the two votes. The readers agree that the bodies receive a target. One requires evidence that a new press is distinguished in the script. The other asks what two separate taps would do. We left it unresolved.

To follow a line, pair a key with the file token and look up the path in [files.tsv](files.tsv). This time paths are relative to the [Defold tree](https://github.com/defold/examples/tree/8c6af7541c9ca10bed5481f82dda3d0a40fd7c39). Keys are local to one collection. The directory ID comes from [frame.py](../frame.py) and [packets.py](../packets.py) provides the mapping.
