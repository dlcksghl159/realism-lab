# Checking the swatch, the receipt and the portrait

[The study](README.md) · [Interactive portrait](https://dlcksghl159.github.io/realism-lab/swatches/) · [Recorded plan](plan.md)

## What changed the question

- **A shade may be missing.** In a [German player discussion](https://eu.forums.blizzard.com/de/wow/t/lila-hautfarbe-bei-draenei-hilfe/153005) the person asking for help wanted numbers and written colors. Replies mentioned highlights, local light and a dark green that some thought was black. The player later explained why getting the intended appearance mattered. These are reported experiences. They establish neither a canonical shade list nor what another player will see. Here the artist deliberately specifies which choices count as purple and which count as black, then removes black in a separate condition.
- **A color choice can be a recipe.** A [Japanese player’s hair-color walkthrough](https://chimolog.co/black-desert-hair-color/) marks the input chips and discusses base and tip colors, coverage and shine. This is a useful counterexample to communicating one number. Save all influential layers when there are several. The moth keeper has one selectable color per region and fixed accents.
- **The preview has its own light.** A [producer’s account of revising a character creator](https://na.finalfantasyxiv.com/lodestone/topics/detail/0ed1311044488224fe336cc7af51c138e6a3d3cf) describes a blue environment that made skin tone hard to judge and a second lighting option that retained the original setting. That suggested an explicit switch. Our two illustrations use an authored transfer and make no claim about that production renderer.
- **Color vocabulary and identity have separate jobs.** The [React Aria team’s account](https://react-aria.adobe.com/blog/accessible-color-descriptions) explains why raw channels and large lists of obscure color names presented difficulties and how a smaller translated vocabulary could describe a continuous picker. The twelve chips here permit hand-authored captions. A descriptive name can still apply to two entries. The exploratory RGB rule below is our own and differs from the team’s OKLCH approach.
- **The binding continues past the menu.** [Filament Games’ interview with its developers](https://www.filamentgames.com/blog/color-blindness-accessibility-in-video-games) describes linking a swatch across UI elements, lighting and materials. It helped motivate our deliberately repacked art table. The fault is synthetic. The interview provides no evidence of this fault in their tool.

## What each test knows

The [catalog](catalog.tsv) records the artist’s order, public code, English caption, family and unlit sRGB triplet. Each choice is scoped to skin or hair. The number 08 alone can mean rose skin or black hair. A pair such as `S51-H08` preserves both roles. The same short name appears twice in every locale. This is a stress case, even if a real team would give one shade an additional descriptor.

**New choice.** The [visible-text test](readings.tsv) examines the captions available before making a choice or seeing a saved receipt. In chips-only mode the reader has the two group titles and no written color evidence. With no lookup, all 36 pairs remain possible and none can be certified. For the name condition, group entries with identical captions. A pair is possible if its group contains a requested combination. It is certified when every member qualifies. A singleton additionally identifies an exact shade. The code condition includes the names. The grouping assumes the supplied family vocabulary is understood. It cannot test that assumption.

**Repeat choice.** The [reader](measure.py) retains a position, short caption or code for each part. For the [216 receipts](repeat.tsv), `candidates` counts matching combinations before settling a tie. An unambiguous answer can still be wrong after sorting. `broad` is scored only when the original request belongs to the three purple and black pairs. The [totals](totals.tsv) distinguish these from all 36 exact repeats. For these six-entry trays, the number of exact positional returns is the product of the fixed positions in each tray. An insertion, filter or different permutation can change that number.

**Preview and save.** In the browser each pair is saved in neutral light. The reader then changes both parts to their successors in the original order, wraps at the end, switches to moonlight and restores. Across the three renderer conditions, all 108 scripted restorations returned the intended checked controls, visible saved codes and address. The lamp left the alternate selection in place until the restore action. These are checks of state transitions. No indecision rate or human preference can be calculated from them.

**Short supply.** An old receipt with H08 may still be viewed. The availability restriction applies to new commitments. The unavailable chip is striped, labeled and disabled. Its group has no active choice until another available shade is selected. Saving is blocked, the receipt remains and the skin can still be edited. If even the old pigment cannot be rendered, keep the missing code and show a missing-material notice. The preview-only policy here relies on retaining that pigment.

## The reserved paint test

The [browser reader](render.mjs) first runs the original table. The next two runs exchange only rows H08 and H45, moving each code with its paint. One resolver uses offsets recorded before the exchange. The other resolves from the current keys. The comparison happens in test code. The published page uses the current keys.

For each [observed view](paint.tsv) the reader checks the selected inputs, saved text and address, asks the resolver which paint it returned and captures the actual page. Chromium used software rendering, a device scale of one and sRGB. CSS fixes the full portrait to 720 × 820 with its top left at (0, 0). The probes use opaque, flat regions of the art. Coordinates are zero-based, measured rightward and downward.

| Probe | Center | Expected sample |
| --- | --- | --- |
| Selected skin and hair chips | Floor of the point 25% across and 48% down each paint rectangle | Unlit values in both lamps |
| Face | (360, 382) | Current skin under the lamp |
| Forelock | (337, 203) | Current hair under the lamp |

Neutral light preserves the base triplet on those patches. The moonlight treatment operates on the three 8-bit display channels. It is an illustration technique and does not simulate physical light.

```text
red   = 10 + floor(36 × R / 100)
green = 17 + floor(46 × G / 100)
blue  = 34 + floor(64 × B / 100)
```

Each probe covers 7 × 7 pixels including its center. All pixels must agree exactly in all channels. Nonuniform probes stop the run. There were no inconclusive patches. In [patches.png](patches.png), each consecutive seven-row strip corresponds to one data row of `paint.tsv`, with the four samples in column order. The [independent check](check.py) reads the predeclared table, recalculates the transformation with integer fractions, decodes the saved PNG scanlines and checks all 42,336 pixels. The WebP illustrations are for reading. They are lossy.

H08 and H45 differ by at most 18 channel steps under neutral light and eight under moonlight. These differences are measurements of encoded samples. The test does not specify a perceptual threshold.

### Two checks added after seeing the patch result

1. **Whole portrait.** Compare all 590,400 pixels with the original rendering of that exact pair under the same lamp. A pixel counts once if any channel changes. The 24 wrong renders changed 76,099 to 76,496 pixels each. The 48 unaffected controls and all 72 keyed renders changed zero. This checks for unintended differences away from the probes. It cannot validate an error shared by the original and both comparisons.
2. **Nearest unlit chip.** The [diagnostic](relabel.py) takes each correctly bound flat patch and minimizes the sum of squared differences from the six neutral chips for that part. Ties favor the original order. Every part has the same sample across the six choices for its companion. The [24 color records](relabel.tsv) therefore use each code once per lamp. Raw RGB distance is one reproducible shortcut. The results concern this shortcut and the chosen transfer. Keeping the paint code avoids having to infer identity from the picture.

### The one pixel in the frame

The hosted-page check found an invalid curve in the moth's right wing. Closing it with a cubic preserved all four patch values in every row. One repeat then failed the optional full-frame comparison. In the first save with the repaired wing, 8 of 120 matching cases differed by one pixel. Changing the binding was not necessary to produce the difference.

We replayed eight night portraits five times, alternating original and keyed loading. Of 32 repeats, five differed at **(712, 773)** alone, counting from the top left. The two sRGB values were `#B18462` and `#B08463`. The location is just below the end of the thin outer stroke on the brass frame. Changing just the stroke end from round to flat brought this down to zero on the next 32 repeats. We kept the flat end and repeated the whole study. The 216 observations of codes, chips, paint and patch values agree with the version before the wing repair. The full-frame pixel totals above and in the table use the final drawing.

Use `node render.mjs --round` and `node render.mjs --butt` to repeat the eight-portrait probe. It reports any changed coordinates, with packed bytes printed on the test machine in ABGR order. Both calls keep the original patch checks. In a later round, flat, flat, round sequence, **all four runs** produced 32 exact matches each. The earlier location is evidence for what changed. We cannot conclude that a round end was sufficient to trigger it or that the flat end cures every occurrence. The rasterizer cause remains open. No comparison allows a free pixel of error.

## Applying it elsewhere

Use the authored color names to find options and a stable code to point to an exact paint. Show that information on the controls and include the visible words in their accessible names. The [W3C explanation of color use](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) discusses why information for assistive technology alone can miss sighted people who need another visible cue. See also [G205 on text cues](https://www.w3.org/WAI/WCAG22/Techniques/general/G205) and [label in name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html). Native radios move through the tray in reading order, with separate Save and Restore buttons. The [radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) describes the expected distinction between tabbing and changing the checked item. The arrows follow the sequence, even when a row wraps.

In Godot, [ItemList](https://docs.godotengine.org/en/stable/classes/class_itemlist.html) permits item metadata and disabled entries. Calling `select` programmatically does not emit the selection signal. A restore path that relies entirely on that signal could leave an old portrait under a new selection. Invoke the same material update explicitly. In Unreal, [Primary Asset IDs and redirects](https://dev.epicgames.com/documentation/en-us/unreal-engine/asset-management-in-unreal-engine) provide one way to connect a logical item with an asset. Keep the public code stable through asset renames. Treat any replacement as a deliberate migration.

For a 3D creator, check the resolved material instance, tint, dye mask, highlights and texture set on the actual mesh. Include a fixed reference light and the scene light. A sample on a specular highlight, an antialiased edge or an occluding strand cannot be interpreted with this flat-patch rule. A genuinely color-critical review needs the intended display and viewing conditions.

## Reproduce

Use Python 3.10 or newer. Only the browser steps need Node, Playwright and matching browser binaries.

```sh
python -B -S check.py
node verify.mjs
node verify.mjs --firefox
node verify.mjs --webkit
node render.mjs
```

The [control checks](verify.mjs) passed locally in Chromium 145, Firefox 146 and WebKit 26. They exercise touch, keyboard, focus when a shade moves or becomes unavailable, language changes, address reloads and the accessibility tree. Each language gets five layouts, including 320 and 375 CSS pixels at 200% root text. Switching captions held document-space chip bounds within 0.001 CSS pixels at 375 px. The exact full-frame pixel counts in the render replay come from Chromium 145.0.7632.6. Different rasterizers can change edge pixels.

For an intentional refresh, run `python -B -S measure.py --save`, then `node render.mjs --save`, then `python -B -S relabel.py --save`. The default commands leave the study files untouched.

Only [index.html](index.html) is needed for the exhibit. Saving replaces the current address with a pair of public codes. Bookmark or copy the address to keep the pair. If a browser prevents the update, the page reports a temporary in-memory save. There is no account or storage service. Device testing, fluent language review and sessions with screen reader users and people who have difficulty distinguishing shades remain separate work.
