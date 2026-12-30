# Cloud Pass

A player reports that the unfinished spelling appears in a corner while the character choices disappear. **Move the field without typing. Then move the cursor without changing the spelling.** These two changes separate an old screen position from a fresh position at the wrong letter.

Open [Cloud Pass](https://dlcksghl159.github.io/realism-lab/caret/) or use [the single HTML file](index.html) locally with JavaScript enabled. With **Divide the line evenly** selected, compare **Move cursor** face on and at 55°. The gold stroke is the insertion cursor. The broken turquoise line shows where the game would point. Try **Scroll text**, then **Project the cursor**. At **Lower edge**, keep the same point and change only the display condition. The page offers nine languages, including `?lang=ko`.

## Decide what to change

1. Use an isolated test field with a harmless sample and no delivery path. In a plain field first, establish that this input method in this mode offers choices for that sample. In the game repeat with the same window mode and text. Watch the unfinished text, insertion cursor, choices and eventual edit separately. Record focus, window, scale and rendering owner.
2. If the text moves but the requested location stays put, update after layout, scrolling and camera movement. Check the first sample after focus returns. If the location follows the last letter, inspect the supplied selection and the layout’s actual insertion boundary. [A cursor can be unavailable](search.md#a-different-route-through-japanese-developers). In that case try a native field or a clearly identified fallback.
3. If face on works, turn the surface and place the cursor **inside** the spelling. Project the cursor’s two endpoints through the same final transform as the line. Convert once to the units and origin the host requires. Keep any separate area that should remain unobstructed. For [SDL3](https://wiki.libsdl.org/SDL3/SDL_SetTextInputArea), the horizontal offset is relative to the input area’s left side. A [Windows TSF range](https://learn.microsoft.com/en-us/windows/win32/api/textstor/nf-textstor-itextstoreacp-gettextext) uses screen coordinates.
4. If that location follows the cursor but choices are absent, check whether the session supplies candidates and which layer agreed to draw them. [SDL](https://wiki.libsdl.org/SDL3/SDL_HINT_IME_IMPLEMENTED_UI) distinguishes rendering the composition from rendering candidates. [Windows TSF](https://learn.microsoft.com/en-us/windows/win32/tsf/uiless-mode-overview) allows an application to suppress the input processor’s display. Check for clipping, occlusion and duplicate rendering. A native popup may legitimately move above the line.
5. Choose one character, then repeat and cancel. Check one insertion or an unchanged draft. [Mountain post](../ime-field/) tests the separate risk of an unintended command.

## What the sign exposed

The [plan](plan.md) preceded measurement. We recorded and scored the flat view first, then ran the reserved 55° view with the same capture and scoring code. No change in spelling occurred. Each entry below is the largest absolute difference in x or y at either cursor endpoint, in **client CSS pixels**, against a separate Chromium layout. The cutoff of 0.5 px before rounding is a geometry check. It says nothing about perceptibility.

| Moving sign, scale 1 | Cached when text changed | Current text end | Divide projected line evenly | Project cursor |
| --- | ---: | ---: | ---: | ---: |
| Flat, move sign | 88 | 0 | 0 | 0 |
| Flat, move cursor | 64 | 152 | 0 | 0 |
| Flat, scroll | 102 | 152 | 0 | 0 |
| Turned, move sign | 88 | <0.001 | <0.001 | <0.001 |
| Turned, move cursor | 46.35 | 41.65 | 9.62 | <0.001 |
| Turned, scroll | 33.38 | 45.49 | 11.15 | <0.001 |

Even given the exact projected ends of **both** long edges of the writing, equal division fails. At 55° after moving, the halfway point of the projected line sits at x 372.79. Chromium puts the cursor between the second and third cells at x 382.40. The far cells occupy less of the screen. At the beginning, with the cursor at the end, every method passed at scale 1.

Per view, five samples × two motion conditions × two device scales give 20 visible samples. Caching missed 14, using the end missed 12 and projecting the cursor missed zero. Equal division missed zero on the flat surface and 12 on the turned one. Passing backing pixels to the simulated client-coordinate API missed all ten scale-2 samples and no scale-1 sample. Maximum projection discrepancy was 0.00001456 px. The page rounds to two decimals. These are deterministic repeats.

The cost of refreshing only changed coordinates was **four requests** across five moving samples and **three** with the sign stationary, including the initial request. Caching on the spelling alone cost one. These counts cover one uninterrupted session per run. A host may require a fresh report on activation even at identical coordinates. We measured no runtime cost.

## The same rectangle can give four different pictures

At the lower edge, the cursor runs from (496, 342) to (496, 400) and the view ends at y 432. Each row is a fresh setup repeated at both device scales.

| Condition | Cursor center visible | Mock list |
| --- | --- | --- |
| Below | Yes | Last 21 of 44 px clipped |
| Above | Yes | Fits |
| Omit list | Yes | Absent |
| Narrow the field, list above | No | Fits |

The [synthetic edit table](edits.tsv) feeds the same choice or cancel into a tiny editor with the list above or absent. Both choices insert 山 once between two diamonds. Both cancellations leave the two diamonds. The selection is supplied by the script. A matching final draft cannot tell us whether a person saw choices. The [Chinese reports and Japanese implementation notes](search.md) explain why this matters.

## Reproduce

From the repository root, use Python 3.10 or later with the standard library. The other two commands are optional and use the repository’s Playwright dependency and its installed Chromium.

```sh
python -B -S studies/caret/check.py
node studies/caret/capture.mjs
node studies/caret/exhibit.mjs
```

- [Python](model.py) uses fixed 76 px cells starting at x 48 on a 412 × 124 sign. The cursor spans local y 32 to 90. In a 696 × 380 view at (96, 52), the sign starts at (112, 140) and optionally moves by (88, −36). The cursor moves from cell boundary 4 to 2. The line scrolls left 38 px and holds. Rotate around the left edge. For local x, multiply both x cos θ and y by `500 / (500 + x sin θ)`, then add sign and view origins.
- [Chromium](capture.mjs) lays out four flex items and a zero-width insertion item in an offline 912 × 484 page. It applies CSS perspective and rotation and reads two marker bounds. Separate hit tests sample the painted cursor’s center and four points just inside the mock list’s corners. The list is 164 × 44 with a 9 px gap. The narrow field ends at local x 184. This checks layout and hit testing at those samples. It does not measure pixel delivery.
- Raw observations are in [flat.json](flat.json) and [turn.json](turn.json). [Flat](flat.tsv) and [turned](turn.tsv) tables give reference coordinates, maximum errors for all five rules and display flags. `refresh` counts a proposed request. `visible` records the cursor hit. `untested` means no panel probe was scheduled. The interactive illustration adds a hypothetical list to the moving scenes.
- [The exhibit check](exhibit.mjs) measures the illustrated cursor, guide and mock list at two widths and checks the displayed errors against the tables. It also switches languages and checks overflow at 320 and 1280 CSS px and at 640 with the root text size doubled.
- To create fresh fixtures in an empty scratch copy of the scripts with Playwright available, run `node capture.mjs record flat`, then `python -B -S model.py flat`. Replace `flat` with `turn` for the reserved view. Both writers refuse to replace files.

## Provenance and limits

Original Realism Lab sign, landscape, interface strings, synthetic samples and scripts. Code uses the repository’s [MIT license](../../LICENSE). Writing, comparison and original artwork use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). No outside artwork, fonts or input traces are bundled. The spelling, three characters and order were chosen for illustration. [Source record](search.md) · [N14 input](../second-route/sealed/inputs.tsv) · [independent requirement](../second-route/demand.tsv)

Recorded with Python 3.10.10, Node 22.17.0, Playwright 1.58.2 and headless Chromium 145.0.7632.6. Only the browser layout was exercised. No live IME, real input, native candidate window, affected game or player was tested. Fixed Latin cells avoid font shaping. Real text may require cluster boundaries, direction, wrapping and selection handling. An occluded 3D surface, near-plane crossing or missing layout needs its own visibility decision. The model cannot diagnose the original report.
