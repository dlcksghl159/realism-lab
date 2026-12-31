# The same choice in another language

Pick a decision with a consequence. Put the objective, cost, item, input hint, acceptance and receipt next to one another in each locale. Do they refer to the same item, amount and action? Test the narrowest layout and the player's chosen text size. A language switch can change font metrics, layout, navigation and voice timing during a turn.

## Prepare one transaction

Give the translator a stable key, full sentence, purpose, speaker, audience, screenshot and the meaning of each field. Show one real set of values. Separate a noun meaning a piece of inventory from a verb meaning to keep it. Store IDs in logic and saves. Render labels from those IDs after loading the current language.

- Put the whole phrase in the message catalog. Let translators reorder named fields. Avoid assembling a sentence from nouns and a hard-coded verb. Use the engine's plural and agreement support for the required locales. Test zero, one, two, a large count and any fractional value the game accepts.
- Include counts, prices, game time, controller tokens and names in the test set. Mark fields that must be kept, their types and whether a message permits rich text. Use the actual message parser to compare parsed fields and branches in source and translation. Keep player-supplied names as plain text.
- Format currency, dates and numbers for the selected locale and units. Make rounding match what the rules charge. Check a narrow numeral and a wide one, a negative modifier and a value that changes the label by one digit.
- Decide how subtitles, dubbing, in-world signs, audio descriptions and interface language can differ. Test a missing regional variant and a cold start with the network disconnected. Make sure someone who selected the wrong language can get back to the selector.

## Challenge the layout

| Probe | Watch for | Repair to try |
| --- | --- | --- |
| A longer sentence and the shortest label at double length | Two choices truncate to the same prefix | Let the consequential word wrap. Reflow controls before shortening a name. |
| A long unbroken name, mixed scripts, accents above capitals | Missing glyph, clipped mark, growing row that covers its neighbor | Check the packaged fallback font, line box, shaping and measured row height. |
| Pointer icon or Latin shortcut inside a right-to-left label | Arrow on the wrong edge, number or punctuation drifting into the next field | Test the platform's bidi layout and isolated fields. Mirror reading order separately from world direction. |
| Numbers changing while a row has focus | Jumping column, selection moves when sorting | Reserve room for expected totals. Preserve selection by ID and move it into view after reflow. |
| Text scaling during a confirmation | Action pushed out of reach | Keep the action reachable with the same input. Allow scrolling and verify the focused control is visible above sticky controls. |
| A voiced line longer than the animation | Last word cut, subtitle overlaps the next line, early return of control | Use the localized duration or an advance action. Rehearse pause, interruption and replay. |

Start with a pseudo-locale for stress, including text expansion and marked edges. Exercise actual translations in the shipped font with a fluent reader and on target devices. Expansion does not exercise word choice, natural line breaks, shaping, cultural meaning or reading speed. Avoid splitting a displayed character into code units during typewriter effects.

If two views move from side by side to stacked on a phone, refer to stable labels such as A and B. Keep the comparison labels and settings unambiguous when a user swaps or isolates one side. Save a link to a nondefault moment, change language, reopen the link on another layout and check both the moment and the active side. [Try one frame of the wing study](https://dlcksghl159.github.io/realism-lab/reed/transfer.html#clock/82/b).

## The label changes when I skip

Use the same font, scale, width and baseline for instant display, completed reveal and skip. On every path check the actual mark against its base. Even with the same width a joined word can break. Compare a Thai pair like ท่า and ที่. Move it down one line. A single upward shift that clears the vowel can leave a tone floating over another letter. Keep a real word with a mark below the base too.

In [five short examples](https://github.com/dlcksghl159/realism-lab/tree/main/studies/above/), drawing one grapheme at a time matched the intact words. More strings disclosed differences in spacing and Arabic joins. Check both sides of the boundary in the final game font. Ask a fluent reader to transcribe at play size.

- For stable layout, shape the line in context, keep its final wrapping and reveal mapped glyph groups together. Include the whole join, ligature or icon where needed. Keep the reading order in mixed directions. In [Godot](https://docs.godotengine.org/en/stable/classes/class_textserver.html#enum-textserver-visiblecharactersbehavior), compare trimming before shaping and showing the mapped characters after shaping. Check for a wrap just before the last word.
- For a typing effect, redraw the full growing prefix. Check unexpected changes to earlier text. Compare the **last** frame to a fresh full draw. Skip should reach that same result immediately. Preserve access to the whole message for assistive technology without announcing every piece.

```js
import { revealStops } from './scripts/reading.mjs'
const text = 'ที่ A'
const ends = revealStops(text, 'th') // [0, 3, 4, 5]
const first = text.slice(0, ends[1]) // ที่
const joined = revealStops('حفظ', 'ar', [[0, 3]]) // [0, 3]
```

Use the final plain string after substitution. The stops are UTF-16 offsets from the start, including zero and the end. Each optional range includes its start and excludes its end. A range removes any stop strictly inside it. Use source ranges from the actual layout or translator-approved spans. Use these boundaries to time the reveal. Draw the line with its context intact. Preserve the engine's mapping between source and glyphs. [Grapheme boundaries](https://unicode.org/reports/tr29/) alone cannot recover it.

## Give two choices opposite meanings

Find two actions a player must tell apart. In [Signal Quay](https://dlcksghl159.github.io/realism-lab/quay/compare.html#en/24), the docks have two physical plates. A number on the left means a different destination from the same number on the right. Hold the caller, clock and camera still and swap only the requested dock. Capture the actual rendered calls.

- If the two images are identical, the call alone cannot disambiguate the actions. If they differ, **match both to their signs**. In [54 cases](https://github.com/dlcksghl159/realism-lab/tree/main/studies/bidi-hud/) automatic direction on a whole ID kept every pair distinct but exchanged both meanings in 36 cases.
- Keep stable IDs for commands. Set the message direction for its language. For fixed physical slots, isolate each slot’s contents, then group the slots in their specified order. In HTML use nested `<bdi>` elements. Leave prose order to translators.
- [Move the camera](https://dlcksghl159.github.io/realism-lab/quay/#en/2/map/sign). Recheck the requested ID against both controls when their projected order reverses. Test focus order and the spoken prompt with a fluent reviewer.
- [Cross a minute](https://dlcksghl159.github.io/realism-lab/quay/clock.html#en/61/1/ar). With Arabic-Indic digits, spaces around a separator can move minutes into the seconds slot. Exercise 61, 60, 59 and 58 with asymmetric values. Try padding for visual space.

### A readable menu opens a box with two unreadable choices

Capture the exact strings in each newly visible state, including Cancel, Replace and the return after an error. Follow the route with the release fonts on a clean device. Inspect actual glyph runs, placement and the backing file for each script. Include both strings in any font subset. Keep a copy with known omissions as a control. A load check can succeed and a fallback can make two captures pixel-identical.

In [Berry Hill](../scripts/rowan.html#zh-Hant/fixed) select 換一排. Keep the row with 保留這排, then open the dialog again and reset with 重新開始. Verify both outcomes and focus. A [deliberately incomplete file](https://github.com/dlcksghl159/realism-lab/blob/main/studies/rowan/labels.md) hid four omissions behind a fallback in three browsers. Change the fallback design and compare each word before attributing the failure to a font.

## Run the return trip

1. Open the shop, change quantity, sort it and open the confirmation. Switch language in place if supported. Otherwise save the selection and relaunch. Record the logical item and focused control before and after.
2. Navigate to cancel and back using keyboard, controller and touch independently. Compare the visible label, accessible name, narration, input icon and the action that fired. Check the [menu](menus.md) and [inventory](inventory.md) together.
3. Take a screenshot at each extreme. Inspect both outer overflow and inner clipping. A canvas can fit perfectly while its last line is clipped. Check world-space labels at the furthest playable camera. Include the frame while the controller hint or error banner is changing.
4. Log the build, locale, fallback, font, display, safe area, UI scale, input and tested string keys. List actual locale reviews separately from simulated inputs.

### When two shades have the same name

Give each shade a local name and a stable public code. Include two shades that share a name. Save one, change the lamp, reorder the swatches, switch languages and return. Leave unavailable choices identifiable and ask the player to choose any replacement.

Reorder the **renderer’s** paint rows separately. Check the restored portrait against an independent paint sample under the same light. In [the moth keeper’s palette](https://dlcksghl159.github.io/realism-lab/swatches/) the selected codes and chips could all be correct while [24 of 72 portraits](https://github.com/dlcksghl159/realism-lab/tree/main/studies/swatches/) used the wrong hair paint. Resolve the public code against the current paint list at the last handoff.

### Change the language while waiting for a result

Try a photo or another action that finishes in the background. Hold its completion, open the language menu over the guide, complete the action, wait longer than the message lifetime and return. The result should appear once, in the active language, for its full visible duration. If the player already read part of it, preserve the remaining time. Check a second result replacing the first while the menu is open.

Keep the decision under a stable ID. Resolve it for the current language on display. For a document or image the user is already exporting, freeze the language and data together when export starts. Reopen an old record and confirm that switching languages leaves its original data intact. Test a pointer selection followed by the next keyboard shortcut as well as an all-keyboard return to the opener.

Store the event and its values separately from the sentence. During [one courier step](https://github.com/dlcksghl159/realism-lab/tree/main/studies/postman/#change-languages-during-a-step), switch languages before landing, after the refund and while paused in replay. Check the exact tile and amount, how many refunds occurred, the current animation and whether arrow keys still belong to the open language selector.

[Compare a moving target against the final labels](hud.md#check-the-shot-under-the-controls). The [Reedlight journal experiment](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reed/field#keep-the-photo-when-the-words-change) includes a delayed photo, switched export and older records.

### When Enter chooses a word

Use a local receiver, no real posts. Choose a candidate with Enter. Release, read the field and count attempted sends. Compare selecting by another route and then pressing a fresh Enter. Type an ordinary letter immediately after conversion. Repeat across focus changes and a held key.

Keep draft changes separate from commands. Log the field session, order within the tick and which press the input method consumed. Preserve that decision through repeats and release. Some hosts lose the ownership signal. When accidental sends matter, try a distinct, keyboard-reachable Send control and check for an implicit submission path. The [keyboard study](https://github.com/dlcksghl159/realism-lab/tree/main/studies/route-test/) includes conflicting histories with identical visible events. A timer alone cannot distinguish them.

Try [Mountain post](https://dlcksghl159.github.io/realism-lab/ime/) with a sample word. Count requests at the game command, including any default button click or form submit before key release. Check focus and the draft after every step. In [a scripted form](https://github.com/dlcksghl159/realism-lab/tree/main/studies/ime-field/) the final word was correct even when the browser had attempted to submit a preview. Supplying a carriage return in the input driver changed three counts from zero to one. Retest on the intended keyboard.

### If the candidate list is missing or far away

Establish that this input method offers choices for a harmless sample in a plain field. Keep focus, window mode and the same unfinished word. Test the **draft, caret, candidate panel and final edit** separately. A clean commit can coexist with a missing panel.

1. Move the whole field. If the caret moves but the submitted anchor holds still, invalidate it after layout, scroll, viewport and camera changes. Test the first frame after refocus.
2. Move the caret **inside** the unfinished word. Use the current insertion boundary from text layout. Project both ends of the caret through the final transform and convert once into the host’s origin and units. Try a different display scale. With no composition cursor, use the platform’s native field or document the fallback.
3. If the submitted location is right, check which layer has responsibility for drawing the choices. Keep the entire list visible. A host may flip it above the field. Verify one committed insertion and a separate cancellation with no edit.

In [Cloud Pass](https://dlcksghl159.github.io/realism-lab/caret/) dividing the projected spelling equally works face on. At 55° it misses the interior cursor by 9.62 CSS pixels even with correct line endpoints. [48 geometry probes and platform contracts](https://github.com/dlcksghl159/realism-lab/tree/main/studies/caret/) cover a simulated list. A real input method still needs its own run.

## Check space and time separately

A control can fit its box while its last letter drops onto another line. A caption can fit one line and still leave too little time to read. A third failure appears when two individually reasonable messages compete for the same second.

For a short label expected to stay on one line, inspect the actual rendered fragments after fallback fonts load. In a browser, select the **text** with a Range and pass its [client rectangles](https://developer.mozilla.org/en-US/docs/Web/API/Range/getClientRects) to [labelLines](../scripts/reading.mjs). For vertical text pass `true` as the second argument. In an engine, prefer the shaped line index if available. A glyph quad, one script run and a whole line are different units. The helper groups nearby fragment centers on the cross axis. It is a heuristic for flat, unrotated, single-style labels. Ignore hidden labels. Check unusual baselines, ruby text, projected labels and intentional line breaks by eye.

For timed text, log the fully visible string after substitution and the interval in **milliseconds** where it is usable. Use one ID per message. Include punctuation and spaces. Exclude markup. Decide what counts as a repeat if a subtitle stays on screen across updates. Do not grant the whole fade or typewriter animation to a word that appears at the end.

```js
import { labelLines, readingWindows } from './scripts/reading.mjs'

// Two pieces of one line, then the last glyph below them.
const boxes = [[0, 0, 28, 15], [28, 1, 19, 14], [0, 18, 7, 15]]
console.assert(labelLines(boxes.map(([left, top, width, height]) =>
  ({ left, top, width, height }))) === 2)

// Deliberately slow test rate. Both cues fit separately.
const result = readingWindows([
  { id: 'radio', text: 'North', startMs: 0, endMs: 600 },
  { id: 'door', text: 'Close', startMs: 200, endMs: 800 },
], { locale: 'en', perSecond: 10 })
console.assert(result.rows.every(r => !r.tight))
console.assert(result.overlaps[0].slackMs === -200)
```

`perSecond` is a project assumption in grapheme clusters per real second. Use a speed agreed with the team or sweep a range and ask readers. [Segmentation](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) keeps combined characters together. A cluster is a counting unit. Its meaning, width and reading effort depend on the script and context. Optional `speed` is media seconds per real second, default 1. `overheadMs` adds a fixed real-time allowance per message, default 0. Leave both at their defaults for logs that already measure real exposure and include the desired overhead.

The tool subtracts an assumed reading time from the available interval. Negative slack flags a case to review. In each group of overlapping messages it also looks for a window with insufficient shared time for at least two cues **wholly inside it**. It reports the largest shortfall per group. The reader in this model can switch instantly. A comfortable experience might need much more space. Scan a representative passage at a time. Work grows quadratically with the largest connected group. Test stricter assumptions, an interrupted line, a second caption channel and faster playback. Reserve a critical cue, abbreviate without dropping its meaning, move a secondary message to the journal or allow a player-controlled pause. Keep the original timing when stretching one line would tell the player about a sound too early.

When switching languages in place, preserve focus, the current object, media time, caption visibility and the chosen example. Test rapid consecutive requests and a switch while paused. Check the **active cue and its language** after the last request completes. A visible checkmark and a successful file fetch do not tell you what the player can read.

## A title fits but the end breaks off

Put the longest compound in a real control with its icon. Look for a lone letter, an isolated unit, an unexpected word break or punctuation on the next line. Count visible characters on the last line and inspect the actual breaks. Use shaped clusters and layout fragments. A rectangle enclosing all fragments can span two lines. Compare the shipped font and its fallback. Verify the image at play size.

Try a shorter phrase and a discretionary break approved for that language. Test the two changes separately, including speech, copy and search. In [our German example](https://github.com/dlcksghl159/realism-lab/tree/main/studies/hud/headings/) the shorter title and the same title with a soft hyphen both wrapped in 39 of 156 layouts. Only the second kept the compound together at its intended boundary in every wrapped case. These counts apply to one fixture.

## Engine leads

- In Godot inspect [translated messages and placeholders](https://docs.godotengine.org/en/stable/tutorials/i18n/internationalizing_games.html) and [pseudolocalization](https://docs.godotengine.org/en/4.8/tutorials/i18n/pseudolocalization.html).
- In Unreal inspect [text format arguments](https://dev.epicgames.com/documentation/unreal-engine/text-localization-in-unreal-engine), [string tables](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-string-tables-for-text-in-unreal-engine) and [localized assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/asset-localization-in-unreal-engine). Test the packaged culture after relaunch.
- For game voice and timing, see [Microsoft's localization guide](https://learn.microsoft.com/en-us/globalization/localization/localize-games). Check the version in the project before changing a pipeline.
