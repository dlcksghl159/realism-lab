# Replaying the decisions

[Findings](README.md) · [First plan](plan.md) · [Additional controls](plan-steps.md) · [Source decisions](evidence.md)

From the repository root, run

```sh
python -B -S studies/sound-path/check.py
```

Python 3.10 or later is sufficient. The [model](depot.py) and [check](check.py) work offline and compare the saved records in memory. They do not produce sound, use a game engine or write files.

## What an observation means

The landing runs east and west. One step changes x by 1 with the character's heading held fixed. North is positive y. The character starts at the origin facing north. West and east chutes lie at x = −5 and +5. The service counter is at (0, 2). The lower signs say mail and freight, freight and mail, or both freight. The counter independently says tickets or repairs. A test asks either for the side taking mail on this floor, including neither, or for the actual service label. Six layouts are possible.

In the reserve the two upper signs stand at (−3, 0, 4) and (+3, 0, 4). Their heights are relative to the lower signs and observation point. Their two labels vary independently. Within each side either sign may carry the first of two distinct public identifiers. This gives 6 × 4 × 4 = 96 layouts. The player knows the layout family and the rules. The identifiers are stable within a visit. They carry no level information.

Every response includes the sign's identifier, public label, exact horizontal bearing and exact straight-line distance. No sign geometrically blocks another. Sort nearest first, then by identifier. West uses A0 and A1, east B0 and B1, and the counter C. The range limit includes equality.

- **Nearest** returns one result from any direction.
- **Sector** returns the nearest within 45° either side of the current heading, including the boundary. Turning changes heading by 90°. The separate **ground** variant discards upper signs before selection.
- **Cycle** returns one result per request from the ordered list. Stepping restarts it. **Overview** returns the whole ordered list per request.
- **Kind** filters for mail, or for the service category when asked to identify the service label. It returns only the nearest match.
- **+floor** includes each returned sign's level. All methods explicitly report an empty result.

The route guide is independent. [Its control](boarding.tsv) reflects the first marker between north and south for every flat layout. One request returns the matching direction. This deliberately simple check isolates the question of boarding. The [service control](flat.tsv) uses the exact same sensor and scenery as the mail question. Even a comparison restricted to just the two opposite mail answers leaves [the nearest-only problem](flat-pairs.tsv).

## How the search works

1. Enumerate responses at every allowed position and relevant heading, including each list slot. If two layouts require different answers but match on all those observations, save them as a witness. Legal actions and changes of position do not depend on the layout. Even adaptive choices cannot separate such a pair.
2. Otherwise keep the layouts compatible with everything reported so far. For each position and heading, consider the first request that would split them into smaller groups. Charge for all intervening steps, turns and any identical list entries. Rehearing a known prefix at the same location cannot help an observer with perfect recall. Moving or turning without asking yields no information here, so the shortest route to the next question suffices.
3. At a split, take the cost of the most expensive remaining branch and add the cost to reach the split. Minimize over choices. Once all remaining layouts agree on the answer, charge the steps back to x = 0. Final heading is free. Each request, step or quarter turn costs one. Reporting the answer is free.
4. Validate each command history on every layout. A policy must choose the same next command or answer after exactly the same observations and prior commands. Verify the response and return to the junction. Then use a separate search limited to **one command less** than the reported maximum. It considers individual steps, turns and queries without the shortcut of moving directly to a useful split. It must find no winning strategy. Both searches share the sensor model.

## Read the records

[Flat costs](flat.tsv) · [Flat histories](flat-traces.tsv) · [Flat witnesses](flat-pairs.tsv) · [Flat coverage](flat-coverage.tsv)

[Stacked costs](stacked.tsv) · [Stacked histories](stacked-traces.tsv) · [Stacked witnesses](stacked-pairs.tsv) · [Stacked coverage](stacked-coverage.tsv)

Case names give the layout family, question, sensor, range and reversible limit in steps **per side**. In the cost tables, **worst** is the smallest worst-case command count. Other counts give one such branch's breakdown. They are not optimized separately. The **signs** column includes repeated reports, with an empty result counting zero. Coverage gives the minimum and maximum number of different side signs ever reportable per layout across all allowed positions and requests. It excludes the counter. A sign can be reportable and still have ambiguous meaning.

- A world name such as **wt23** starts with the mail side (w, e or a for absent) and service label (t or r). The next digit marks upper mail signs. Add 1 for west and 2 for east. The final digit marks which sides give the upper sign the earlier identifier, with the same weights.
- In scripts, **w** and **e** are steps, **L** and **R** are quarter turns and **?** requests a reading. Histories show steps and turns interleaved with responses. For instance, `A1:mail@-1,0/25` means sign A1 marked mail, due west at squared distance 25. The pair before the slash is the horizontal vector reduced to its smallest integer components. A comma after a squared distance starts another report in the same overview.
- The [contact trace](contact.tsv) is a separate scripted visit. Entering an inclusive radius of two emits the sign's cue. **repeat** 0 suppresses later entries for the same sign. **entries** and **reported** retain step numbers. The service sign starts in range. Return cues are counted after the initial one. No claim of optimal movement is made for this trace.

### An ambiguity with complete coverage

In **wt23**, boarding-floor mail is west. The upper east sign also says mail. Both upper signs have the earlier identifier on their side. In **et10**, boarding-floor mail is east. The upper west sign also says mail. Both lower signs now have the earlier identifier. From the junction the full [ordered result](stacked-pairs.tsv) is identical.

| Identifier | Public label | Horizontal direction | Distance |
| --- | --- | --- | ---: |
| C | Tickets | North | 2 |
| A0 | Freight | West | 5 |
| A1 | Mail | West | 5 |
| B0 | Mail | East | 5 |
| B1 | Freight | East | 5 |

If stable identifiers encoded the level, the pair would separate immediately. If the world had no upper signs, the ambiguity would vanish. If an upper object were hidden by the lower one, reporting it could disclose information. The scene deliberately exposes both to isolate the association.

## Where rounding matters

This [extra test](distance-plan.md) followed the stacked comparison. Keep the same two layouts above and walk one step west. Only the counter and west signs remain in range. The lower west sign is 4 away. The upper west sign is √20 away, about 4.47. Here are the two west entries after omitting the unchanged counter.

| Response | West mail on boarding floor · wt23 | East mail on boarding floor · et10 |
| --- | --- | --- |
| Exact list | A1 mail 4, A0 freight √20 | A0 freight 4, A1 mail √20 |
| Exact order with rounded report | A1 mail 4, A0 freight 4 | A0 freight 4, A1 mail 4 |
| Exact order, report only mail rounded | A1 mail 4 | A1 mail 4 |
| Round both order and report | A0 freight 4, A1 mail 4 | A0 freight 4, A1 mail 4 |

The [matching responses](rounding-pairs.tsv) include the centre and eastern step too. A full list can use the known ordering rule to resolve the middle comparison. A single mail result cannot. An explicit floor helps a mail search until both levels carry mail and an upper sign wins the tie. The **wt33** and **et33** records show this case at both ends of the landing.

[Costs](rounding.tsv) use suffix **report** for whole-unit responses and **order** for whole-unit sorting as well. In these traces `/u4` denotes a reported distance of four units. Range eligibility always uses the original squared distance. For integer squared distance d² and n = floor(√d²), round up exactly when d² > n² + n. The half-unit boundary squared ends in a quarter, so an integer squared distance cannot land on it.

## Limits

The cases are constructed, including equal distances, deterministic tie orders, multiple exact headings, known sign positions and an exact return by counting steps. No perception, unfamiliar controls, memory cost, collision, latency, cue duration, filters for hidden objects or reliance on a particular hearing device was measured. A spoken overview can take longer than several brief requests. A filter can disclose the answer to a search puzzle. Validate eligibility with the game's author, then test discovery and recovery with players using their chosen settings. The [player evidence](evidence.md) motivates this check without calibrating any exposure or effort threshold.
