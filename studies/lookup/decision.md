# Keep translated hits first

The [plan](plan.md) asks for the chosen lead among the first four. We found it 39 times on the old shelf. We found it **70 times** after appending English technical matches and **64 times** when promoting those matches. First place went to the chosen note 20, 27 and 16 times respectively. We choose the second list, translated hits first.

- Keep the English catalog’s ID handling and the four existing shortcuts. Give an exact local title precedence.
- Keep the remaining shelf order. If the **entire** normalized query has an additional entry in the glossary, append the English search for its term. Deduplicate by ID. Preserve source language, topic and evidence filters.
- Use the same ordering in the installed script when reading this edition. A source language filter selects original material. Pick a reading edition separately.
- Keep the 39-row glossary and this policy unchanged for the wording test. It contains concepts rather than chosen IDs. A known technical word can still point toward several procedures.

A lead can move down when an alias is preferred. For `자막` the exercise about subtitles from the couch fell from first to fifth. In the other direction, a Portuguese query for camera vibration has the intended note sixth with local priority and second with technical priority. The result on these hand-authored questions is local evidence, with the targets known to the author.

File identifiers below are the first 16 hexadecimal digits of the SHA-256 of the UTF-8 files with LF endings, recorded before running the second table.

```text
plan.md            a60827690ae4e82e
needs.tsv          2c0e1587a684ed45
installed.tsv      7344e85ed8bd50ba
web.tsv            c033b7921850ab91
other-words.tsv    73aac8da0bf07d4a
orders.tsv         8afbf97cef1827f9
phrases.tsv        57e1ab78e56e4616
```
