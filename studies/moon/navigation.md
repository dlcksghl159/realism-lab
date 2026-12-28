# Help → Play → Watch

Focus Help in the [game](https://dlcksghl159.github.io/realism-lab/moon/). Move Up to the wide Play button. Where should Down take you?

The first version landed on Watch. Its title passed the usual check that every control was reachable. We kept the layout and tested a more specific expectation. Can players undo the last directional move with the opposite input? The second question came from putting the same game in a short landscape window. Can a control receive focus and still be off screen?

## The return trip

Use the real [HTML](../../web/moon/index.html), fonts, [control builder](../../web/moon/pages.js) and CSS. Replace the 3D bootstrap with a [layout fixture](layout.js). Measure 13 scopes from title through photo mode with the controller legend, at 22 viewport sizes and two text settings. For each of 572 layouts, record the actual initial control and all enabled controls with layout boxes. Coordinates use 1/64 CSS pixel in content space. Focus each one, reveal it and check the visible bounds of the viewport or scroll area within one pixel.

In the first capture, all 11 partly hidden targets were at **480 × 320**. Four photo controls exceeded the available space at both text sizes. The three run choices also overflowed with large text. Changes to the toolbar and short dialog rules brought that count to zero out of 3,992 in [the second capture](menus.json). This check covers the control itself. An outline can extend beyond that box.

On the second set of rectangles, compare three rules. Try all four directions on every candidate. Count a move only if focus changes. Test the opposite arrow immediately.

| Rule | Moves from a fresh selection | Opposite misses the source | Controls unreachable from entry |
| --- | ---: | ---: | ---: |
| Closest centre inside a 90° cone | 9,247 | 2,097 | 0 |
| Rectangle gap, cross-axis penalty | 11,121 | 3,157 | 0 |
| Same rectangle rule with one step of memory | 11,121 | 50 | 0 |

The rectangle rule admits more diagonals. It also has a higher rate of failed reversals than the simpler baseline. The large change on the last row comes from **remembering the source**, by construction. All 50 exceptions lead to the photo slider where Left and Right adjust the value. Check the group that owns the action before making a link reciprocal. A player who expects Down from Play to always land on Watch might prefer a fixed link.

[focusMap](../../skills/realism-lab/scripts/focus.mjs) allows explicit links to override memory. The [game](../../web/moon/ui.js) drops the remembered move on a new focus owner, pointer input, activation or resize. With history, a control is no longer enough to describe a state. From the real entry, [walk](visit.mjs) every reachable combination of source, destination and incoming direction. A failed step clears history. Walk edges in reverse from all states on the entry control to count states with no route home. Leave Tab, bumpers and Back out of this test. Check sequential navigation separately.

| Windows browser engine | Reachable states | States with no arrow path home | Missed reversals |
| --- | ---: | ---: | ---: |
| Chromium | 17,537 | 0 | 50 |
| Firefox | 17,547 | 0 | 60 |
| WebKit | 17,568 | 0 | 50 |

These are per-layout graph counts. The automated routes in [moon.mjs](../../tests/moon.mjs) separately open a modal, cancel, swap bindings, save, reload and disconnect a simulated standard controller. The game also waits for a neutral controller sample after changing owners. A button held through a dialog change must not confirm the next action. Actual hardware, OS focus behavior, narration and player expectations still need testing.

## When the owl hears you

What happens if a warning, sound caption and prompt arrive while your thumbs are on the screen? Stage six message combinations using the [HUD](../../web/moon/hud.js) for keyboard, touch and controller at the same sizes and text settings. Include the assisted tour, winding lock and recovery. These are deliberately constructed states. They do not estimate how often a player encounters them.

Require the expected controls and message roles first. Inspect all 6,012 measured rectangles across 792 cases. Flag an edge violation over one CSS pixel, two boxes overlapping by more than one pixel on both axes, or any overlap with the middle 6% of width by 15% of height. For a pair of round touch controls use circle distance with one pixel of tolerance. The central reserve is a small project-specific guard around the actor's pivot. Its boundary does not cover the whole beetle, warning cone or path.

| First capture | Cases |
| --- | ---: |
| Opening or recovery cue across centre | 38 |
| Interaction prompt across centre | 35 |
| Map against warning | 18 |
| Caption against replay controls | 14 |
| Action against caption | 6 |
| Cue against caption | 3 |

Some cases had several defects. **108 of 792** cases failed at least one test. Put the caption and prompt in a shared stack, give the warning its own space at narrow widths and adapt short landscape layouts. [The same checks](messages.json) then flagged zero cases on Chromium. Fresh Firefox and WebKit runs also flagged zero. This does not measure reading time, contrast, text inside each box, translation, safe areas on real phones or occlusion by fingers.

## Reproduce

Run from the repository root. Both Python checks work offline with the standard library. [menus_score.py](menus_score.py) independently reconstructs the directional graph and return paths with integer costs. [messages_score.py](messages_score.py) rejects missing cases and checks intersections. The two initial archives retain the measurements from [the earlier UI](https://github.com/dlcksghl159/realism-lab/tree/e930d14/web/moon).

```sh
python -S studies/moon/menus_score.py
python -S studies/moon/messages_score.py
node tests/focus.mjs
```

For fresh layouts, install the locked npm dependencies and Playwright browsers, build the game and serve `docs` at `http://127.0.0.1:4178/`. Select an installed browser with `LAB_ENGINE` and use its name in both Python commands. The optional `--check` switch on the collector requires the exact Chromium geometry recorded here. Font rasterizers, system settings and browser builds may differ. `--report` writes local measurements without replacing the archives.

```sh
node studies/moon/visit.mjs --report
python -S studies/moon/menus_score.py --report chromium
python -S studies/moon/messages_score.py --report chromium
node tests/moon.mjs
```

The questions came from [Xbox focus guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112), [input accessibility](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107), [Windows directional strategies](https://learn.microsoft.com/en-us/windows/apps/develop/input/focus-navigation) and [caption guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104). The cost function, measurements and cutoffs are local choices. [Use the approach in another game](../../skills/realism-lab/references/menus.md).
