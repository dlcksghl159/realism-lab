# A prompt in context

[Illustrated reader](../guide/) · [Field guide](../../i18n/en/GUIDE.md) · [증상별 점검 안내서](../../i18n/ko/GUIDE.md) · [Browse the prompts](https://dlcksghl159.github.io/realism-lab/prompts/) · [Read on GitHub](../../i18n/en/PROMPTS.md) · [한국어](../../i18n/ko/PROMPTS.md) · [All nine editions](../../i18n/README.md)

Give a coding agent one scene and a visible failure. Keep the player's goal, the game's rules and its art direction intact. The examples are written to be edited. Read the linked demo or study to see why a particular check is there.

## Change an entry

- The [directory](directory.json) sets the order, English titles and illustrations for both the [home page](../home/) and the prompt browser. The [English lessons](../../docs/lessons.js) supply the longer commands and source links. Keep an existing ID even when a better title comes along. The same ID works on the front page, in every edition, in the GitHub document and on a shared link.
- [Translation files](words/) have interface text, 15 topic names and, outside English, one title and one command per ID. Leave out the `$realism-lab` prefix. Preserve the action, constraints, comparison and difficult cases. Use the device and engine terms a developer in that language would use. Keep feedback about a translation with the language tag and entry number.
- The [field guide sources](field/) pair one local symptom and one reproducible check with each technical reference in the installed skill. Keep the keys in the [reading order](field.mjs). The nine groups each point to two examples in this language. A prompt links back to one check or, if several causes fit, to the relevant group. Keep the `check-` and `guide-` anchors stable across editions.
- Run `npm run build:prompts` to print the Markdown and HTML. Review both. The [reader](../../docs/prompts/guide.js) and [styles](../../docs/prompts/guide.css) are plain source files. Run `npm run serve`, then `npm run test:prompt-library` in a second terminal with Playwright installed. Use `LAB_ENGINE=firefox` and `LAB_ENGINE=webkit` to check the other desktop engines.

## A menu can change before the command does

1. In Korean, search for **ㅋㅁㄹ 벽**. The camera issue is number 26. A composition session can contain an Enter keystroke used to finish a character. Keep selection still until the editor commits the text. See [composition events](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionend_event) and [keyboard state](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing).
2. Step quickly through the results. One early test updated browser history while filtering and for every item in a burst. Playwright WebKit 26 on Windows rejected a write after 100 calls within ten seconds. [History writes can be limited](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState). The reader combines rapid changes, and computes sharing links from the currently selected command immediately. Try copying before the address bar catches up.
3. Switch languages on number 52. Its spray example should lead to the corresponding film edition. Return and move to the next example while a clipboard write is still pending. The previous confirmation should never label the new text. If [copying fails](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText), select the command or show the plain link for manual copying.
4. Try the smallest viewport with enlarged text. A language popover once ran past the screen at 320 CSS pixels and 150% text size. Anchor it within the header and check the edges of the choices themselves.

## What we checked

On Windows we ran Chromium, Firefox and WebKit under Playwright. Per engine, the test opens 90 entries in each of nine languages, compares the copy payload, illustration path, language links and study target and field guide link with the source, then checks the camera example at 16 combinations of window and text size per language. That makes 810 entries and 144 layout checks per engine. Each edition also exposes all 90 entries with scripts off.

The interaction checks use Korean for text composition, search by initial consonant, focus, history, delayed clipboard responses, copy failures and the touch sequence. They do not exercise every device with every language.

[Automated checks](../../tests/prompts-web.mjs) use a simulated clipboard, composition events, desktop engines and emulated touch. They check consistency and common interaction failures. They cannot judge a translation's idiom, platform input methods or comfort on a real device.
