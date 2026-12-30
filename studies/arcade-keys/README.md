# Beacon Run

[Play the cabinet](https://dlcksghl159.github.io/realism-lab/arcade-keys/) · [Open the standalone file](index.html) · [Plan](plan.md) · [Source trail](sources.md)

**Check the next command.** In this little harbor, two launch keys could trade places and leave the same boat, score and flare. Restoring the first menu item could give one perfectly valid activation on the wrong row. Both mistakes survived a simpler check.

## Switch languages during a round

The page opens in English. Use the globe menu or open a link such as [한국어](https://dlcksghl159.github.io/realism-lab/arcade-keys/?lang=ko). The `lang` parameter accepts `en`, `ko`, `ja`, `zh-Hant`, `zh-Hans`, `fr`, `de`, `pt-BR` and `es`. A switch translates the current result, action history and picture description in place. It keeps the draft letter, any conflict and the active binding. The arrow beside the menu returns focus to the last game control. The language controls come after the test controls in Tab order.

## A one-hand route

The left-hand example assumes an English QWERTY layout. From a fresh page, press Tab to reach Left, then S twice to highlight Launch key. Press E twice to set C. Press W and E to enter the cabinet. Hold D and tap C. Try K. Leave with Q and return with E. Hold A and try the two launch keys again. The cabinet remembers the boat and the binding. The pier has its own position.

Try the same sequence with **Compare inputs → Cabinet reads K only**. Return to game restores the selected row. Stop testing turns off the comparisons. Reload clears this session. The game also accepts any single A–Z letter except A, D, E and Q through Custom letter. Try D to see the conflict. The presets and Back remain available.

Use separate taps for the same game. Choose Play cabinet, Right, Launch, Left twice, Launch, Right three times and Launch. There is no timer. A standard pad uses the D-pad, lower face button and right face button. Release the buttons when connecting. An unsupported mapping leaves the page controls available.

## What did the same two keys do?

In [eight cabinet visits](keys.tsv), the replay steered one lane, kept that direction down and tried C then K. The same direction also moved the pier boat after leaving. Each line below covers two visits under one setting.

| Shown key | Cabinet reads | C launches | K launches | Total |
| --- | --- | ---: | ---: | ---: |
| K | Saved | 0 | 2 | 2 |
| K | Factory | 0 | 2 | 2 |
| C | Saved | 2 | 0 | 2 |
| C | Factory | 0 | 2 | 2 |

The two C profiles matched before the key pair, diverged after C and matched again **on the water** after K. The status messages and action history still distinguish the routes. Even the correct total and final illustration cannot certify the remap. Check the input received while steering, the action read by the cabinet and the shot counter after **each** key. If no event arrived, a lookup change cannot explain that absence.

## What did the click interrupt?

Highlight Launch key on the pier. Click the water, move down and confirm. That should open Call keeper once. Select the middle reply in that conversation and repeat. The keeper should sign off. Change the blank-space setting to **Allow blur**, then **Go to first**, for two different failures. The yellow diamond marks the remembered row. The mint outline follows real focus. Tab or an ordinary button can recover.

| Background policy | Intended third item | Wrong item | No activation |
| --- | ---: | ---: | ---: |
| Keep focus | 12 | 0 | 0 |
| Allow blur | 0 | 0 | 12 |
| Go to first | 0 | 12 | 0 |

The [60 traces](focus.tsv) cross two layers, two navigation devices and three policies. Per policy there were eight mouse clicks, four taps and eight controls. Both a click on the picture and a click in the narrow gap between commands counted as background. All 24 controls reached the correct third item with no click or with hover alone.

In Chromium the unguarded press produced `pointerdown → mousedown → blur → mouseup → click` among the events recorded. The middle marker survived blur. Acting on click alone was already late. With Keep focus, the game cancels the primary mouse-down default on inert parts of the cabinet while a game button has focus. Normal click activation, Tab and the editable field keep their own routes. The touch replay also produced mouse events on this browser.

**Where this fails.** In an extra browser probe a one-use guard covering the whole cabinet kept focus inside a text field after a background click. The scoped guard let that field blur. A host editor may depend on that blur to commit an edit. If an overlay should dismiss on a background hit, preserve its dismissal. In an engine, inspect the selection owner and hit handler before copying an input setting.

## One letter, two jobs

[Four entry histories](history.tsv) kept the scene and focused Launch button matched in each pair. Set W as Launch. Use W to reach Play cabinet and E to enter. A repeated W delivered while the original W was still down made zero shots. A fresh W made one. The pad replay compared the same pressed sample with and without a neutral sample after entry. It also produced zero and one respectively. Both pairs accepted the next fresh press. The screen cannot show whether a sampled button was released between visits.

## Reproduce

Run from the repository root.

```sh
python -B -S studies/arcade-keys/check.py
node studies/arcade-keys/replay.mjs
node studies/arcade-keys/languages.mjs
```

Python 3.10 or later checks the recorded tables against an independent schedule and compares the catalogue keys and placeholders across languages. It reads files only. The optional Node runs require Playwright and its Chromium binary. Both open the local file and check for page errors and external requests. The English replay checks all rows. Add `--print` to that command to print fresh observations without writing files.

The language replay checks the first Tab, a remap while on the pier, firing while steering, a return visit, a full round, a click on the water and a conversation with the keeper. It switches languages during play and during a key conflict, then checks the result and focus. Across nine languages, two widths and seven states per width, the run checked 126 screens and made 1,962 individual control and label checks. The same controls recur across screens. These checks cover behavior and fit in the tested browser. Translation quality and keyboard reach need review by players on their own devices.

- **Key rows.** Each trial uses the displayed profile and one lookup. The primary pair starts on visit one with D and returns with A. The delivered field records browser keydowns. The two delta fields count accepted shots. Each pair shares three image comparisons. The last covers only the sea. Earlier frames cover the interior of the cabinet with a 12 CSS pixel inset to omit the curved casing. The separate experiment controls remain outside the crop.
- **Focus rows.** The replay records focus before a press, while the mouse is down and after the click. A dash means no active game control or no matching event. Touch was sampled as a tap, hence `na` for the intermediate focus read. The events column lists only the monitored event types. The next column names the destination after one Down. The accepted column and count refer to the ensuing confirmation.
- **History rows.** A star marks a repeated keyboard event. `after_release` includes a new press following release. In each pair the visible labels and focused control match exactly before the test input.
- **Frame comparison.** One early unchanged K pair differed by one 8-bit level on seven pixels at a rounded button corner. The final check uses software rendering, fixed crops at 1280 × 970, exact initial text and focus, and at most one level of difference per channel at every pixel. The comparison is within the same browser run. It measures a specific display region, with no inference about what a person noticed.

The run used Playwright 1.58.2 and Chromium 145.0.7632.6. It also checked conflicts, held Enter and Space, ordinary pointer controls, keyboard exit, controller interruption and recovery, a full round and retry, and individual controls with the root font set to 200% at 320 and 375 CSS pixels. Keyboard, mouse and touch were browser-driven. Pad samples were injected at `navigator.getGamepads`. Window interruption was simulated. Physical devices, rollover, alternative keyboard layouts, screen readers, other browsers and player comfort remain open. These are constructed trials of the two mechanisms, with no estimate of how often either occurs in shipped games.

Original code follows the repository [MIT license](../../LICENSE). Original writing, data and illustration © 2026 Realism Lab contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
