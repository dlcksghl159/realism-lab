# Passages chosen without the questions

After [both searches were fixed](https://github.com/dlcksghl159/realism-lab/commit/40e20920d4c59c39a701f13fb3eb5dbf9159025c), we ran each local phrase once for its suggestions. A replay checks equality. All 22 returned an empty list. In the installed edition, the query writers used the note reader 21 times and guide search once. We kept the empty lists in both arms. The other search used both English fragments in the same section.

The [match record](../matches.json) keeps paths, line ranges, cleaned displays, opaque codes and the order in which a selector saw them. A preflight check caught one path to a local cache. We removed it before any reader saw the passage, preserving every code and position. The four selectors received only a shuffled set of excerpts for each request and the request itself. They saw no choices about what to measure. Each had a separate AI context.

> For each request pick the one unchanged passage most useful for testing what the maker reports or explicitly pass if none is useful. No choices means pass.

| Search | Candidates | Picks | Requests without a pick |
| --- | ---: | ---: | ---: |
| [Korean, guides](ko-p.tsv) | 24 | 4 | 7 |
| [Korean, reports](ko-q.tsv) | 21 | 2 | 9 |
| [Japanese, guides](ja-p.tsv) | 28 | 7 | 4 |
| [Japanese, reports](ja-q.tsv) | 19 | 2 | 9 |

These totals include controls. A selection alone earns no evidence credit. [Rebuild the input files](../query/) first, then run `node studies/borrow/retrieve.mjs` to compare the search with this record. Run `python -X utf8 -B -S studies/borrow/packets.py` to assemble the six decision packets. The two bare packets contain the identical cards without a passage.
