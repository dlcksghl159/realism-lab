# The Realism Lab homepage

[English](https://dlcksghl159.github.io/realism-lab/) · [한국어](https://dlcksghl159.github.io/realism-lab/index.ko.html) · [All editions](../../i18n/) · [Cover comparison](../../studies/reed/cover/)

The homepage is static HTML. A visitor can read the introduction, play a game, follow an example or find the installation instructions with JavaScript turned off. The [page script](../../docs/front.js) adds the material comparison, lesson selection, copy buttons and installation switch. When a visitor changes language it carries the selected example, render pass, installation choice and section across pages.

## Edit a page

- Use [index.html](index.html) for shared structure and [words](words/) for titles, labels, alternative text and descriptions. The English catalog defines the required keys. Put a single dash in `hero.middle` to leave the opening of the second line empty.
- Translate link text inside the brackets. Keep the key before the vertical bar. Move the whole pair when the word order changes. `[skill]` and `[folder]` stand for literal commands or paths.
- The [directory](../prompts/directory.json) supplies the stable order and IDs of the 90 examples. The [English lessons](../../docs/lessons.js) include their first checks. Add a short reproducible check under the same ID in [methods](methods/) for each translation. Titles and full commands come from the [prompt catalog](../prompts/).
- A label marked **EN** leads to an English destination. The other eight games keep their original controls. The [Reedlight](../reed/) camera, film, viewer and transfer example have their own catalogs.
- For the live comparison, edit [cover.json](cover.json), [study.html](study.html), [study.js](study.js) and [study.css](study.css). The [builder](../build-cover.mjs) takes the preview markup, fonts and CSS directly from the generated pages. The preview has a fixed internal width. Its outer display may scale down on narrow screens.

## Build and check

From the repository root with the development dependencies installed, use two terminals. In the first run

```sh
npm run build:home
npm run serve
```

In the second run

```sh
npm run test:home
npm run test:home:wide
node tests/front.mjs
python -m unittest discover -s tests -p "test_editions.py"
```

Set `LAB_ENGINE` to `firefox` or `webkit` to repeat a browser check in another engine. Set `LAB_URL` to point the tests to another site, including a trailing slash. Use `node tests/home.mjs ko ja` for a quick check of two editions. The [cover study](../../studies/reed/cover/) explains the landmarks and the two grids. [The preview test](../../tests/home-pair.mjs) also exercises the keyboard, restored links, fast language switches and a failed image request.

Run `npm run build:prompts` if the prompt data changed. This also rebuilds the field guide, homepage and comparison. Commit the generated files with the sources. A check-only run of both builders uses `node web/build-home.mjs --check` and `node web/build-cover.mjs --check`.

### Regional type

[Home typography](../../tools/home_type.py) shares the pinned sources and license of [Reedlight](../../tools/reading_type.py). Install FontTools with WOFF support and Brotli. If the upstream font cache is empty, run `python tools/reading_type.py --fetch` once. It rebuilds the game's fonts as well. Review any changed outputs before committing.

Run `python tools/home_type.py` after changing CJK text or a language name. Add `ko`, `ja`, `zh-Hans` or `zh-Hant` to rebuild just one edition. Home contains the body text, Mast contains the headline and Labels contains just the regional language name and abbreviations. The last set lets a player recognize their language even if the current page uses another writing system. See [font credits](../../ATTRIBUTION.md).

### Review the result

Check the longest label in every comparison state. Open the language menu with the keyboard. At 320 pixels, double the text size, check the face of the bird and follow the switch below it. At desktop width check the longest line of the headline against the bill. An automated pass covers geometry and behavior. Ask a fluent reader to review tone, terms and line breaks.
