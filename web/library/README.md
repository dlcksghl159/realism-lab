# Field notes in your own language

Try [light on fabric in English](https://dlcksghl159.github.io/realism-lab/library/?note=p886#results) or [비스듬한 조명 아래 천 주름](https://dlcksghl159.github.io/realism-lab/library/ko.html?note=p886#results). Read the exercise, follow its source and try one change in a scene you can play again. The source line says how much we reviewed. A timestamp may identify a short section of automatic captions. The exercise is our proposal. The [experiment reports](../../studies/) document runs with recorded results.

## Find something you can test

- Open the reading language at the top. The source filter limits the language of the original material. These choices are independent.
- Search in the selected language, by a creator name, by an English term or by ID. Press `/` to focus the search. Enter moves from search to the results. Move with the up and down arrows. Enter opens the selected record and Escape returns to its row.
- A glossary adds technical matches after local ones. On an empty search you may see a button for partial matches. This separates notes that share some characters from full results. Inspect the matching letters and the action described. [See the comparison and failures](../../studies/lookup/). The installed skill provides the same option with `python scripts/notes.py --partial --edition ko "발이 밀려요"`.
- Changing language keeps the filters, the active record and the search order. A URL with `in=ko` continues to interpret the existing query in Korean. Typing a new query uses the language on screen.
- The share button copies a link to one record in the current edition. It omits the search string. The prompt button includes the exercise, the stable ID and the relative guide path in the installed skill. If automatic copying fails, the selected text is available for manual copying.
- The short check is a related example in the illustrated guide. The technical article describes the broader topic in English. Download the translated table for offline reading. Join it to the [source index](../../docs/notebook.json) by `id` to work with citations locally.

## Change one translation

The [original catalog](../../docs/notebook.json) owns source names, URLs, review scopes, languages, example links and skill guide IDs. Each [translation table](../../docs/library/text/) has a UTF-8 header with three tab-separated fields, `id`, `title` and `test`. Each record takes one line. Preserve the order and identifiers, even if they skip a number. Keep the test short enough to use during a playthrough. Retain fixed conditions, measurements and exceptions.

Change labels, example names and prompt wording in [words](words/). Keep placeholders and keys. The [template](index.html) builds a separate document for each edition. A reader only requests the original catalog and the tables needed for the current view. No external translation API is involved.

```sh
python tools/readings.py --write
npm run build:library
npm run check:lookup
python -m unittest discover -s tests -p test_library_editions.py
python tools/serve.py
```

In a second terminal, run `npm run test:library`. The tests compare every rendered title, test, original, destination, evidence label and copyable prompt with its source. They also check input composition, keyboard use, stale clipboard replies, a broken download, the last four-digit row number and layouts at two text sizes. Set `LAB_ENGINE` to `firefox` or `webkit` to repeat the browser tests. Set `LAB_URL` to use a different site. Browser simulations do not cover physical assistive devices or native-speaker review.

## Add an edition or update the originals

Use an existing [language tag](../reed/editions.json). Add both the table and its matching word file. Include the edition link in the [language directory](../../i18n/), that edition’s introduction and its [homepage search example](../home/words/). For a CJK edition, use [the pinned font sources](../../tools/reading_type.py) and run `python tools/library_type.py` with the tag after editing any labels or exercises. The homepage uses its own [font build](../../tools/home_type.py).

When the original exercises change, inspect the changed IDs in the diff. Update every affected translation before refreshing the revision in [the checks](../../tests/test_library_editions.py). The digest is the SHA-256 of UTF-8 lines formed from the original `id`, `tag` and `en`, separated by tabs and joined with LF with no final newline. A passing check only confirms structural agreement.

[Contribution guide](../../CONTRIBUTING.md#language-editions) · [Credits](../../ATTRIBUTION.md)
