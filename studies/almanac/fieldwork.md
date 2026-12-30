# Field notes from the harbor

[The study](README.md) · [Live map](https://dlcksghl159.github.io/realism-lab/almanac/) · [Plan recorded before measurement](plan.md)

## Who chooses the point?

In a [Traditional Chinese support thread from November 2024](https://tw.forums.blizzard.com/zh/wow/t/%E5%9C%B0%E5%9C%96%E4%B8%8A%E6%B2%92%E6%9C%89%E5%BA%A7%E6%A8%99/14374), a player with a numbered event clue could see no coordinates on the map. A reply described the default interface at the time and suggested extensions. The player then needed help with extensions too. That exchange supplied the problem. It tells us little about how common it is or which assistance players would choose.

Two operations on a real map suggest different puzzle designs. Taiwan’s [National Land Surveying and Mapping Center operating guide](https://maps.nlsc.gov.tw/Manual/operate_guide/operate_guide.html) describes tapping a point to inspect its coordinates, entering coordinates to mark a location, and creating a marker from a click. In the almanac, the player chooses the point. The ruler can inspect it and the player can mark it. Automatic lookup would do the part of the search we want to preserve. For a courier who already knows where to go, that lookup could be exactly right. Japan’s [Geospatial Information Authority help page](https://maps.gsi.go.jp/help/intro/kinolist/2-jusho.html) shows how a compact context menu can disclose latitude and longitude alongside address and elevation. That suggested an optional instrument on the chart.

Two further questions matter before designing the readout.

- **How precise is the clue?** The [Ordnance Survey grid reference exercise](https://www.ordnancesurvey.co.uk/mapzone/assets/doc/map-skills/Grid-References-en.pdf) uses eastings first and northings second. A four-figure reference identifies a square from its lower left, with subdivisions for a finer reference. This trial instead authors exact points and scores planar distance to their centers. A square search would need a region test.
- **Which map supplied the numbers?** The [US Geological Survey description of UTM](https://www.usgs.gov/faqs/how-are-utm-coordinates-measured-usgs-topographic-maps) explains that each zone’s central meridian has an easting of 500,000 m and the zone appears in the map collar. Repeated numbers make sense when tied to a reference. The two fictional harbor surveys borrow that principle. Both use simple linear scales and neither models Earth.

A waypoint can still be perfectly legible and correctly oriented toward the wrong destination. [Bearings](../bearings/README.md) covers the direction of an existing target. This trial starts earlier, while the reader is deciding where the pin belongs.

## What the reader could know

The same visible square covers 1,200 m on each side. Measure east and north in meters from the lower left. The island sheet I is a crop spanning 20 to 80 on each axis. The harbor sheet H numbers the crop itself from 0 to 100. In the following equations, E and N are the numbers printed on the event note.

```text
island point = (20 × (E − 20), 20 × (N − 20))
harbor point = (12 × E, 12 × N)
gap in meters = 8 × hypot(E − 50, N − 50)
```

The island ruler is always the first one available. Every probe on it returns the same result regardless of which person wrote the note. Without a stamp, the note, map and all those observations can be identical under either interpretation. For any single proposed pin, the sum of its distances to the two possible points is at least the gap. Its worse miss is therefore at least half the gap. The midpoint attains this bound with continuous placement. Even that ideal pin cannot meet the 2 m tolerance for both when the gap exceeds 4 m.

For [eight of nine notes](ambiguity.tsv), the gap is at least 93.64 m to the nearest centimeter. For the control at E 50, N 50 it is zero. That gives a practical test for adding a label. If the map, story or player’s briefing already specifies the reference, no additional stamp is necessary. If both interpretations remain viable, further probes on the open sheet cannot tell the player who authored the note. One discriminating fact is enough for these two surveys. The stamped arm bundles that fact with a switch to the other scale. This trial does not isolate the cost of either element on its own.

The **Note’s survey** setting in the demo acts as an author’s control for this comparison. The scripted reader has no access to it. Only the stamp exposes that setting inside the puzzle. Hide the comparison panel when judging the rendered puzzle itself.

## Following the first pin

The [scheduled reader](measure.py) receives only the visible note, chart width, tool condition and permitted observations. With no moving readout it guesses percentages. Otherwise it opens the ruler, changes survey when instructed by a stamp, reads the center and samples a quarter of the way east and three quarters north. The center gives (50, 50) on both. The probe gives (35, 65) on I and (25, 75) on H.

For each axis let p be its probe fraction, c the center reading, r the probe reading and t the clue. The estimated placement fraction is

```text
0.5 + (p − 0.5) × (t − c) / (r − c)
```

This works here because the axes are independent, linear and aligned, the probe changes both coordinates and these two readings are exact to a tenth. A rotated or skewed sheet calls for additional non-collinear anchors. Approximate readings introduce scale uncertainty. The probe itself assumes precise placement on these widths.

For the first note on I at 240 CSS pixels, the percentage guess yields (770, 450) m. The measured fraction yields (885, 355) m after rounding to the nearest contact. The south arrow reaches (885, 354) m. The authored point is (886, 354) m. All three attempts are preserved in the [placement log](pins.tsv). In that file `east_px` and `north_px` indicate the initial contact from the lower left. The meter columns include any later nudges. A dash records an unavailable reading.

The reader takes east-west steps first, then north-south steps. Each open, switch, probe, placement, one-meter step and confirmation gets 250 ms of virtual time. No allowance is made for noticing, deciding, calculating, missing a button or moving a hand. The [totals](totals.tsv) count exact digits on the displayed tool, including the static player readout when that is the only number available. A false match means exact digits with a pin over 2 m away. A player readout says nothing about where the pin went.

## How many contacts exist?

The [lattice enumeration](lattice.tsv) allows both endpoints and every whole CSS pixel between them, so W pixels give W + 1 candidates along each axis. This is a test of a particular input policy. Browsers and devices can supply finer coordinates, and edge contacts can be awkward. With W = 240 the interval is 5 m. At W = 600 the interval is 2 m. A displayed tenth represents 2 m on I and 1.2 m on H.

For an axis reading stored as an integer number q of tenths, half-up rounding admits the following world intervals in meters. Square brackets include the left endpoint and parentheses exclude the right.

```text
I   [2(q − 200) − 1,  2(q − 200) + 1)
H   [1.2q − 0.6,      1.2q + 0.6)
```

A one-meter step can enter each interval on this chart, keeping the fractional remainder of the original contact. A finer display or a larger step can break that guarantee. Even the best whole-pixel contact for the true point sometimes misses a displayed digit. On H at 600 px, all nine notes are reachable within 2 m and only four have both digits available. The [checker](check.py) independently enumerates contacts with rational arithmetic and finds the nearest allowed integer displacement. Ties for the initial contact favor east or north.

## From a pointer to the surface

1. **Recover chart space.** Convert the pointer to the content rectangle. Exclude borders, legend space and any unused margins around a fitted texture. Reject outside hits before converting to a point. The Korean [Unity rectangle conversion reference](https://docs.unity3d.com/kr/current/ScriptReference/RectTransformUtility.ScreenPointToLocalPointInRectangle.html) explains why the correct camera matters and why a hit on the plane can lie outside the rectangle. The browser uses a borderless square and converts with `u = (clientX − left) / width` and `v = (bottom − clientY) / height`.
2. **Keep a world pin.** Apply the current crop and map transform to that point once. Keep the resulting world position, survey metadata and any floor identifier separate from rounded display strings. On a tile map, decide whether the destination is a cell or a point. Godot’s [TileMapLayer conversions](https://docs.godotengine.org/en/stable/classes/class_tilemaplayer.html) distinguish the containing cell and its local center, which can differ from the drawn texture origin.
3. **Project from the chosen ground.** The harbor model uses a 121 × 121 vertex grid spaced 10 m apart. Heights are stored in decimeters and clamped at sea level per vertex. Each cell splits along its southeast to northwest diagonal. Blend the three heights of the actual triangle under the pin. Use that world point for the flag foot through all four views. The [independent projection](terrain.py) uses camera axes at a 31° pitch and four azimuths on a 4∶3 frame.
4. **Be explicit about occlusion.** Here the relief is a one-way view with the flag drawn over scenery. It can show a pin through a foreground object. A bridge deck and the water below it have no separate identities in this model. If people can pick directly in 3D, construct the camera ray with its origin and direction as in [Godot’s ray-casting guide](https://docs.godotengine.org/en/stable/tutorials/physics/ray-casting.html), then check that the hit belongs to the intended surface and level. The nearest roof might be wrong.

## Replay and scope

From this directory the first command uses only Python 3.10 or newer and its standard library. It checks every saved table, projection symmetry, message catalog, clue schedule and figure dimensions. The optional browser commands use Node, Playwright and the matching browsers.

```sh
python -B -S check.py
node replay.mjs
node verify.mjs
node verify.mjs --firefox
node verify.mjs --webkit
```

- [Chromium replay](replay.mjs) sets the trial conditions and an integer-aligned chart, reads the rendered digits and sends actual pointer and keyboard actions. All 432 traces matched the contacts, readouts, action sequences and virtual times. The largest axis discrepancy against six-decimal records was under 0.000001 m. This reflects rounding in the saved data.
- The same replay rejects four outside points and checks two opposite corners on an offset rectangle. Against [48 ground and camera anchors](anchors.tsv), the largest height and normalized screen disagreements were below 10⁻⁸ in meters and frame fractions respectively. Both implementations share the terrain specification. A mistake in that specification could survive the check.
- [Browser checks](verify.mjs) exercised all nine languages at five viewport and text settings per engine, including 320 and 375 CSS pixels with 200% root text. Chromium, Firefox and WebKit passed locally. Checks include touch, arrows, pinning, changing language, the local timer and missing canvas support. Holding the cursor still and changing the clue preserved both illustrated views. That comparison cannot say whether a person could infer a location from the story or art.
- The optional local timer starts a fresh attempt and measures elapsed time to confirmation, including interruptions. A new clue, source or tool condition cancels the attempt. Nothing is uploaded or stored. Screen reader usability, physical devices and participant performance need separate observation.

For an intentional refresh, `python -B -S measure.py --save` writes the four reader tables, `python -B -S terrain.py --save` writes the anchor table and `node capture.mjs --save` regenerates the [illustrations](capture.mjs) from the local demo. Browser rasterization can vary. The interactive page needs only [index.html](index.html).
