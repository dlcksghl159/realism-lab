# Two readers in the Godot catalogue

[Question and rules](../before.md) · [Godot selection](../G.tsv) · [North](north.tsv) · [South](south.tsv) · [Source locations](files.tsv) · [Packet fingerprints](packets.tsv)

Both AI readers received [these instructions](../reading.md) with the same 70 packets in different orders. We asked for line numbers and a plain description of the trigger, response and check. Each context had one list of keys. We kept the routes, rankings and the other reading out of both assignments. The two contexts share a model family and may share errors. This is one pair of readings, not a sample of players.

| North ↓ · South → | Yes | No | Unsure |
| --- | ---: | ---: | ---: |
| Yes | 31 | 8 | 0 |
| No | 1 | 26 | 0 |
| Unsure | 0 | 1 | 3 |

**31 leads, 26 negatives, 13 unresolved.** We kept all the votes. A project could be counted as a lead on two different grounds. Before comparing the search totals we read the proposed tests for the 31 common positives with the project keys alone.

### Did they find the same response?

Count the same initiated process if the two readers identify the same first action and the same continuing response. Allow different second actions and observations. For instance, tilt and height can both show what happened to a second jump. Three cases differ.

| Key | North | South |
| --- | --- | --- |
| P025 | Turn indicator after a roll | Connection dialog after a failed connection |
| P053 | Active hand and its beam | Drag ownership and the camera |
| P057 | Choice of shape on the next step | Delayed removal of a joint body |

That leaves **28**. At P010 one reader watches height and one watches tilt. At P017 one resets and the other adds another falling body. At P026 one repeats the same key while the other tries a different one. Those are three ways two useful reviews can identify the same process without agreeing on what to try next. This secondary grouping is an editorial judgment.

## Find a line

Use a packet key and a source token such as `P001` and `S01` to look up the path in [files.tsv](files.tsv). The path is relative to the [pinned source](https://github.com/godotengine/godot-demo-projects/tree/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e). Numbers start at one. A dash in the source column means there was no eligible script. File coverage records complete, partial and unavailable text. A packet digest covers the reader's copy, including its key, physical line numbers and normalized line endings.

We saved these judgments before running the second catalogue. The denominators here are the examples opened for the audit. They are deliberately unevenly sampled.
