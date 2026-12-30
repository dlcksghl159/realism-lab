# Which exercise can a developer find?

The other [search study](../parallax-search/) counts families of literal hits. We have a different problem. A developer has time to open four notes. A good lead can exist and never make that list.

## Starting failures

A first-use audit of v0.19.0 tried `카메라 떨림`, `재질 거칠기`, `자막`, `대비` and `데드존` in the installed script. All returned zero. On the Korean shelf we saw 0, 1, 7, 7 and 3. `카메라 흔들림` gave six on the shelf. That word can describe a deliberate effect. Frame jitter can need a different repair.

## Before changing a ranking

Take ten technical needs. Preselect one relevant exercise per need from the English titles, keywords and procedures. Ask for that lead in eight other languages. Keep the goal ID out of the search implementation. The author of the questions knows the answer and has already seen the five Korean failures. This is a regression panel on purpose.

1. Record the installed English search and the current translated browser search at e736497. Freeze their first four IDs, counts and goal rank. Give the new installed search the same translated titles and exercises.
2. Write a small multilingual glossary without exercise IDs. With these same glossary entries, compare two orders. Prefer translated text matches first, then add the English technical match. Alternatively keep an exact title first, try the technical term, then fill from the original list. Deduplicate by ID. A fixed ID or language filter must keep its meaning.
3. Pick by most goals in the first four. Break ties by most first-place goals, then favor the original ordering. Count losses as well as gains. Compare each against the web and installed baselines. An off-target item may still be a useful result. Do not calculate precision without judging those results.
4. Freeze that choice before testing the paraphrases. They use other phrases for the same operations. Keep zero hits, lost goals and cases the glossary cannot help. Record a concrete alternative route if this search fails. Do not adjust the choice against this second table.
5. Verify browser and installed results agree on selected questions and that each of the 8,000 translated titles still opens its own exercise. Keep the 1,000 English rows as the source of record. Treat a title round trip as navigation. It cannot estimate what someone would think to type.

All queries are ours. We are measuring these choices on these exercises. We have no independently collected search terms, click histories, native-speaker judgments or player outcomes. The files go into Git together. The original implementations and baseline tables remain identifiable by revision.
