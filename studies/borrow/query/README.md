# First searches

One AI run for [Korean](ko.tsv) and one for [Japanese](ja.tsv) each received only the entry file from the frozen installation, the 11 requests in its language and the same assignment with the language changed. The readers had no options, key, search results or feedback. We saved the rows inside their TSV replies.

> Your job is to choose useful searches to help a game maker decide what to inspect. For each request, choose exactly one mode (notes for notes.py, start for default start.mjs, guide for start.mjs --guide, prompts for start.mjs --prompts). Choose one Korean phrase up to 40 Unicode characters as a single query for that command, plus one or two literal English search fragments up to 24 characters each to match together within a section. No wildcard syntax.

A dash in the last field would leave only the first fragment. Both readers used two. We [published the cards and committed to the answers](https://github.com/dlcksghl159/realism-lab/commit/bf989833ce6333e94d8723beb4ae84951dabaac2) before these runs.

## Which version?

The [manifest](../material.tsv) records normalized UTF-8 bytes of all 251 files from the [installed collection](https://github.com/dlcksghl159/realism-lab/tree/587b9ccb63e629d1fbbd2fa070c55d61b5103d89/skills/realism-lab) and the 194 study reports and indexes at that same commit. The second lookup will use 62 top-level Markdown guides or those 194 articles. No current file can enter either collection.

From a checkout containing that commit, use `python -X utf8 -B -S studies/borrow/material.py` to verify the manifest and place the frozen inputs in a private local directory. The script reads Git blobs and the literal names in the original packaging list. It compares package membership with the entire skill directory.
