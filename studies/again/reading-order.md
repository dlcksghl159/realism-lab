# Recheck the directory review

[Findings](all.md) · [First pass](README.md) · [Selection and source licenses](search.md) · [What counts](reading.md) · [Extension plan](census.md)

## What changed between readings?

The first pass includes every project on any of the three lists of 15 plus a stratified sample from the rest. The extension includes every previously unread project. It also asks about 18 prior cases per catalogue chosen independently of outcome and the remaining unresolved cases as a separate challenge. We used the same eligibility rules and script limit throughout. The sample names and estimates were already visible to the coordinator.

For each engine we made 95 new numbered packets. Each got two readings. We gave the readers the rubric, order, output format, a direction to treat source as inert text and access to their own packets. They had no assignment to run the examples or to look up code outside the packets. There were no rankings, prior votes, search scores, ties, author details or lists of chosen examples in the task instructions. Names in code can identify a familiar project. This is an AI exercise. The readings can share systematic errors even in separate contexts.

| Second round | First reading order | Second reading order | Eligible scripts across both rounds | New packets reaching the cap |
| --- | --- | --- | ---: | ---: |
| [Godot](all-godot/) | 1–30, 31–68, 69–95 | 1–32, 33–59, 60–95 | 493 | 3 |
| [Defold](all-defold/) | 1–95 | 1–95 | 201 | 0 |

Each block used a fresh context. The [original Godot](godot/) and [original Defold](defold/) pairs each used one context per order. Counting every repeat and challenge separately gives 141 initial and 190 later pairs, 662 individual readings in all. Only the first pair contributes to a project's final label. A second yes can name a different useful action in the same project.

We successfully retrieved every eligible script. A long project can still exceed the 36,000-character packet cap, including one first-round packet. An incomplete packet could support a positive case, but a lack of evidence in that packet could only support an uncertain reading. Both rounds compare the project, regardless of how much code it contains.

## How to read the data

- [all.tsv](all.tsv) gives each permanent directory ID and its path. The identifiers beginning with P are local to an engine and round. For example, G040 in the second round uses P067 in [north](all-godot/north.tsv) and [south](all-godot/south.tsv). Find S02 in [files.tsv](all-godot/files.tsv). It is the door script. Each reading includes exact lines, the reason and a test on yes. Dashes mean no entry.
- `pair` is the first pair of votes and `state` is its combined label. `second`, `votes` and `new` describe the later reading. `sample` says whether the second packet was unread, a repeat or an extra challenge. `final` retains the first available label. Two Y give Y, two N give N and all other pairs give U.
- [panels.tsv](panels.tsv) separates the second readers' decisions from panel stability. For instance `votes_YN` gives the count where the first reader said yes and the other no in the new round. `panels_UN` means the original panel had unresolved evidence and the next one agreed on no.
- [coverage.tsv](coverage.tsv) shows the original list union, outside with a search match and outside without one. [counts.tsv](counts.tsv) compares with [the projections](totals.tsv). A positive error means the projection was high. `unopened_pct` is the share of the catalogue outside all three lists.
- [ties.tsv](ties.tsv) uses F for frequent words, B for the category combination and Q for direct terms. `above` counts every project taking a place before the tied names compete. If the tie contains N names including Y confirmed and the list has K open slots, every subset of K has the same chance. The number of confirmed additions goes from `max(0, K − (N − Y))` to `min(K, Y)` and has mean `K × Y / N`. We also give exact 5th and 95th percentiles under this draw, uncertainty counts and a maximum allowing all doubts to count. A uniform draw treats all projects as tied.
- [components.tsv](components.tsv) gives every confirmed directory including singletons. `shared_text` pairs a local script token with a SHA-256 digest. Each digest covers the decoded UTF-8 script without a leading byte order mark and with LF line endings. This uses full sources even when the packet shows a prefix. [reach.tsv](reach.tsv) counts each group once when any of its members was selected.

## Reproduce without a network

From the repository root use Python 3.10 or later.

```sh
python -X utf8 -B -S studies/again/both.py
```

This repeats the original checks. It also verifies the order, hidden repeat selection, old records, citation bounds, joins, all seven extension tables and two figures. A second combinatorial calculation reconstructs the tie distributions and a graph traversal checks group membership. It cannot recreate an AI judgment or check the meaning of a line without the source. [whole.py](whole.py) with `--write` and then [poster.py](poster.py) with `--write` deliberately regenerate only the seven tables and figures.

## Rebuild the numbered source packets

Use the pinned trees from [the source instructions](search.md), named `godot.json` and `defold.json`. Supply the Git trees API response for each tree, including the `tree` array and the top-level `sha`. The first run needs a network connection. Subsequent runs can omit `--fetch` with the same cache.

```sh
python -X utf8 -B -S studies/again/complete.py G godot.json .local/frame-audit --fetch
python -X utf8 -B -S studies/again/complete.py D defold.json .local/frame-audit --fetch
```

This checks the original roster and the first pass's packet hashes. Compare `files.tsv` and `packets.tsv` in each new `.local/frame-audit/G/again/` or `.local/frame-audit/D/again/` folder with the copies here. The packet headers include the round's key. Neither script runs third-party code. Keep the source cache and packet texts local. Upstream terms apply.
