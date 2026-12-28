# Does a citation leaderboard miss useful leads?

We looked at the same seven publication venues through two sampling routes. One followed citation counts. The other used a seeded draw. Both found material worth inspecting, with surprisingly little overlap among the candidates.

| Route | Distinct DOIs | English signal hit | Hits unique to route |
| --- | ---: | ---: | ---: |
| Seeded sample | 2,341 | 435 | 285 |
| Most cited | 2,341 | 421 | 271 |
| Shared | 947 | 150 | — |
| Union | 3,735 | 706 | — |

**What changed our practice.** Search by failure and include a sample beyond the leaderboard. For example, the sampled route alone led us to an [ocean reflection paper](https://doi.org/10.1007/s41095-021-0204-1) and a [footfall interaction paper](https://doi.org/10.1007/s00371-024-03506-z). At a grazing angle, does the highlight break up before the silhouette? After the character steps off a loose surface, do the motion, sound and footprint agree on the instant of contact? Those questions are ours. The [field notes](https://dlcksghl159.github.io/realism-lab/library/) label the scope of the source material.

## Method

- Use [OpenAlex](https://openalex.org/) primary publication source, DOI and abstract availability. Match on venue and three-year window. Windows start in 2014, 2017, 2020 and 2023. Venues are Computers & Graphics, The Visual Computer, Computer Animation and Virtual Worlds, IEEE TVCG, Computational Visual Media, Computer Graphics Forum and ACM Transactions on Graphics. See [ISSNs and seeds](collect.py).
- Per group take up to 100 records from each arm. Lowercase the DOI, remove the resolver prefix and preserve membership in both lists. Citation order and corpus coverage can change. The [56 request receipts](snapshot/queries.json) record the exact queries and hashes of the local responses at collection.
- Apply the [same regular expressions](analyze.py) to normalized titles and abstract text. Retain only DOI, identifier, group, arm and matched tags in [screen.csv](snapshot/screen.csv). One DOI can have many tags. A row marked `both` belongs to each arm. Search terms, missing abstracts and English wording all influence the result.
- Count the union and intersection on distinct DOIs. For each non-identical group with both lists present, subtract the ranked hit rate from the sample hit rate. Give the 20 such groups equal weight. The mean difference was **+0.7 percentage points**. Eight groups returned identical sets. [All groups and tags](snapshot/summary.json).

A match is a reading lead. We did not read 3,735 full papers or validate the precision and recall of these terms. Venues exclude much production practice, talks and work in other fields. The sample can contain highly cited work. This design cannot show one route produces higher-quality science or infer the prevalence of methods across games.

## Replay from the repository root

```sh
python studies/discovery/analyze.py
```

This verifies counts from the saved labels using the standard library. To run a **new** screen, first review current [API terms](https://developers.openalex.org/). The collector makes 56 requests, caches responses under `.local/discovery` and stops on service errors. Publication metadata may have changed. Keep caches from different dates separate.

```sh
python studies/discovery/collect.py --fetch
python studies/discovery/analyze.py --live-cache
```

The live pass writes a private title queue and a new `derived` directory. The published results contain no abstracts, full text or transcripts.
