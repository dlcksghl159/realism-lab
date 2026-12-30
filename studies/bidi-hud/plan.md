# Can two destinations turn into one call?

Written before rendering the study. The suspected failure follows from the [Unicode bidi rules](https://www.unicode.org/reports/tr9/#Resolving_Weak_Types). Examples and counts below describe fixtures and tests to run.

## Why choose this over another translation pass?

The [locale guide](../../skills/realism-lab/references/locale.md#challenge-the-layout) already asks for isolated fields and a distinction between reading direction and the world. The [line counter](../../skills/realism-lab/scripts/reading.mjs) deliberately groups multiple fragments into one line. The [German study](../hud/headings/) leaves bidirectional runs open. Adding a longer string to any of the [nine editions](../../i18n/) can test width without testing a right-to-left paragraph.

Our [offline search](../../skills/realism-lab/scripts/notes.py) returned p723 for either `bidi` or `rtl`, a proposed test of mirroring and wrapping. Searching `right-to-left` returned p642, about a light going left to right. Both orders contain the same words. Arabic and Hebrew each returned no matches. These are observations of this index and these literal queries. They cannot establish what people search for or how well the games support any language.

## Contract

A dispatcher sends a call with a sender, a two-part gate ID and a countdown. Two docks have the same parts on their signs. One has the mark physically on the left and the number physically on the right. The other has the opposite arrangement. Match the **physical arrangement** across a hyphen. Both signs face the camera. Preserve the original logical sequence and the internal direction of each part. The game never derives the chosen ID from rendered text.

Score the same output against a rival request too. For a **queue** shown to advance in the interface direction, put the first step at the start of the line. This changes the scoring rule in right-to-left interfaces. Neither rule represents a claim about how people prefer to read codes.

## Held inputs

- Use three paragraph settings, English left-to-right and Arabic and Hebrew right-to-left. Cross each with three synthetic caller strings `Maya`, `رنا`, `טל`, three marks `R`, `م`, `ת` and two number strings `27`, `٢٧`. Keep the clock at 00:18. This gives **54 paired contexts**. Within each, compare both possible destinations with everything else identical.
- Keep a separate **nine-pair challenge**. Use each of `HM`, `نور`, `ים` once with each of `105`, `١٠٥`, `۱۰۵`. For zero-based mark and number indices `i,j` use paragraph `(i+j) mod 3` and caller `(i+2j+1) mod 3` in the order above. Include failures even if the primary set passes.
- The logical string is sender, space, middle dot, space, ID, space, middle dot, space, clock. Keep the clock isolated left-to-right throughout. All six methods use the same text, colors and centered 320 × 48 CSS pixel row in Arial with sans-serif fallback, 20 px, no wrapping. Use one drawing pixel per CSS pixel. Record Playwright browser versions and run Chromium, Firefox and WebKit on one host. No remote fonts or game content.
- Start with ordinary inline elements. Next isolate only the caller with `bdi dir=auto` and keep that change in all later methods. Try isolating the entire ID as one automatic field and as one explicit left-to-right field. Finally isolate each part separately with `dir=auto` inside an isolated pair, once with a fixed left-to-right pair and once with the paragraph direction. Keep the hyphen between the parts in the same outer pair.

## Decide before inspecting results

1. Record the logical text and its selected Range text. Measure actual text ranges after fonts load. Check one line using the existing helper. Report spill beyond the card by more than half a CSS pixel. Count any logical change, zero area or unresolved placement separately. Never infer visual order from DOM order alone.
2. Use horizontal centers of the mark, hyphen and number characters. All centers of one part must precede the hyphen and all centers of the other follow it. Preserve left-to-right order inside numbers and Latin marks, right-to-left inside Hebrew and Arabic marks. Equal or interleaved centers cannot certify a match. Use ordinary BMP letters and digits without combining marks. Keep joined text in a single text node per part. Also check sender, ID and clock as groups in the paragraph direction.
3. **Exact collision** means both complete opaque card images have identical RGB pixels while their requested IDs differ. Compare pairs at the same pixel phase. Count matching slot arrangements separately. Unequal pixels need not make cards distinguishable to a player. Confirm nonempty images and inspect examples visually.
4. Change just the caller at fixed ID, clock and paragraph. For each ID and setting, record whether the mark and number exchange sides across the three callers. Compare plain and caller-only rows directly. Report improvements and regressions.
5. Expect at least one exact collision among fitting plain pairs, one incorrect placement with automatic whole-ID isolation and one with explicit whole-ID isolation. Expect at least one caller-induced side change with plain text. A zero count refutes the respective prediction. Recommend the fixed, separately isolated pair for matching signs only if there are no unresolved, wrong, clipped, changed-source or colliding examples and the surrounding groups remain ordered on both primary and challenge sets in all three browsers. Retain disagreements.

## Run an approach

Use twelve steps with descending seconds 12 through 1 and camera X values `−4.4, −3.6, −3.2, −2.9, −2.7, −2.0, −1.3, −0.6, 0, 0.6, 1.2, 2.0` m. Cycle callers in the listed order. In each three-step block fix the paragraph, mark, number and requested dock.

| Steps | Paragraph | Mark | Number | Request |
| --- | --- | --- | --- | --- |
| 1–3 | Arabic | R | 27 | Number on left |
| 4–6 | Arabic | R | ٢٧ | Mark on left |
| 7–9 | Hebrew | ת | 27 | Mark on left |
| 10–12 | English | م | ٢٧ | Number on left |

With X right and Z forward, the mark-first dock is at (−1.2, 4) m and the other at (1.2, 10) m. Show both in an 840 × 420 viewport. Use `420 + 55(X − cameraX)` across the map and `420 + 340(X − cameraX)/Z` in perspective. Test actual projected centers to 0.5 CSS px and the action reached at each center. Check the displayed target and source for all six treatments on this path. Expect the leftmost dock to differ between views on the first four poses. Keep the moving replay separate from the balanced frozen comparisons. Report the real positions even if there is no interaction with text direction.

These tests examine a rendering and input contract. They do not measure reading speed, fluency, assistive output, preference or success rates.
