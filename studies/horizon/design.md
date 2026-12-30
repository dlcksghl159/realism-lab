# How a question earns an experiment

Which visible, audible or tactile failures in a 2D or 3D game should we try next? Which ones would we overlook by reading our own notes, searching for particular techniques, or looking only at polished productions?

This is a scoped search for test ideas. A first pass over collection formats identified accessible indexes and date ranges. We set the following boundaries before choosing terms from the program lists. This document travels with the results. It has no independent registration or second blind reviewer.

## Collect before searching for solutions

| Stream | Unit of observation | Bias we expect |
| --- | --- | --- |
| [GDC](https://gdcvault.com/browse/gdc-25/) and [CEDEC](https://cedil.cesa.or.jp/cedil_sessions/search?event=756) | A distinct visible session heading within one event | Successful projects, sponsors, uneven publication, shortened titles and repeat sessions |
| [I3D](https://i3dsymposium.org/2025/papers.html) | A paper program entry, including invited work | Rendering research with unusually clear metrics |
| [PACM HCI](https://doi.org/10.1145/3748619) | A research record in the CHI PLAY issue, via [Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) | Research framing and older data than some product reports |
| [Godot](https://github.com/godotengine/godot/issues) | A public issue with a bug label in one of twelve production topics | One engine, users willing to report, duplicate causes, newest hundred in each slice |
| [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) | One distinct destination on the full list | Published guidance and English wording. A reminder of people who may never reach a first frame |

Take the whole visible indexes for 2025 and 2026, including unrelated items. Exclude a journal editorial. For issues take the first nine months of each year, ordered by creation time descending within label. Keep the newest 100 in each query or all if fewer. Collapse overlaps by issue number. For GDC, collapse presentations and slides by normalized displayed title per year. A truncated prefix can merge different talks. Preserve the archive IDs and number of records grouped. Keep languages separate where interpretation differs. Deduplicate guidelines by destination. Do not turn a guidance item into a vote for frequency.

The [earlier discovery comparison](../discovery/) started with publication venues and citation ranking. Use other routes this time. Keep the existing 1,000 notes out of the initial extraction. In 2025 headings, inspect common terms by stream and a deterministic draw that ignores topic words and popularity. Include rarely seen questions. Write a frozen English/Japanese screen. Reapply it to 2026 to ask which leads recur and inspect unmatched entries independently. Preliminary access checks exposed some 2026 titles. Treat this as a time split for discovery, with no claim of blind validation.

## Put each promising topic through three tests

1. **Find an observation.** Name the player, action and moment of failure. Open the actual source for decisions. A heading or issue report alone is a lead. Follow a reference to a different discipline, language or production context. Ask whether the technique also has a plausible failure mode.
2. **Check the shelf.** Search the English exercises and their keywords with the same screen, then read related notes, technical guides and experiments. A zero match often means a different name. A hundred mentions can still leave the exact question untested. Separate a proposed trial, a reproducible model, a captured device result and a player observation.
3. **Choose a next action.** Prefer a problem that blocks perception or input, an unresolved transfer between 2D and 3D or conflicting recommendations. Tie-break by how cleanly we can hold a second case constant, then by expected effort. Preserve at least one case that a popularity sort or purely numerical benchmark would discard. Route questions needing a person, native hardware or a specific project to that kind of evidence. Publish exclusions and revisions with their reason.

No one number measures game quality. Keep a small portfolio of different failure modes. Record the same intervention at normal speed, an adverse case, and the condition for changing the decision. Keep rules, art direction and challenge fixed when they belong to the creator.

## Where the method comes from

[Systematic mapping in software engineering](https://doi.org/10.14236/ewic/EASE2008.8) motivates classifying research questions before selecting techniques. The [PRISMA scoping checklist](https://www.prisma-statement.org/scoping) informed our record of inclusion, charting and limitations. [Campbell’s guidance on gap maps](https://doi.org/10.1002/cl2.1125) prompted us to name both the intervention and what evidence would answer the question. [Wohlin’s snowballing guidelines](https://doi.org/10.1145/2601248.2601268) motivate following a lead in both directions. This small engineering exercise borrows those ideas without claiming a systematic review.

[Designing Game Feel](https://arxiv.org/abs/2011.09201) offers three useful lenses for a second reading. What carries a sense of physical behavior? How is a consequence emphasized? What support helps a player act? Add a fourth question of our own. Whose experience is missing from the measurement?
