# The bellmaker’s almanac · before the first pin

A [player writing in Traditional Chinese](https://tw.forums.blizzard.com/zh/wow/t/%E5%9C%B0%E5%9C%96%E4%B8%8A%E6%B2%92%E6%9C%89%E5%BA%A7%E6%A8%99/14374) received an event clue in coordinates and could not see coordinates on the map. The first question is how little information would let someone place a pin. The harder question is **can the digits match perfectly on the wrong sheet?**

Build an original north-up festival map beside a turned 3D relief of the same harbor. Keep the art, zoom, clue, compass, central player mark and controls fixed within each comparison. Never mark, highlight, snap to or steer toward the destination. Only the reader knows the clue. A measuring tool may report any chosen point.

## Hold one view

The displayed square covers 1,200 m per side. Let u run east from the left edge and v north from the bottom. The open island sheet I reports (20 + 60u, 20 + 60v). A harbor survey H of the same area reports (100u, 100v). Both say (50, 50) at the player. Use east first and north second throughout. Round visible readings to tenths, halves upward.

1. **Plain.** No coordinates on the map.
2. **Player.** Show only the player’s coordinates.
3. **Ruler.** An optional readout follows the movable crosshair on I.
4. **Sheet and ruler.** Stamp both the clue and readout with the survey. Offer an explicit switch of the ruler between I and H. Keep the picture still.

Run I clues first. Reserve H clues with the same digits while I is still open. Keep (50, 50) as the unchanged control. Freeze the other pairs now.

```
64.3 37.7     29.2 68.1     73.4 54.8     45.6 23.3
32.5 41.5     55.1 72.6     61.0 46.0     38.8 59.9
```

## One reproducible reader

Use a scripted reader with no access to the destination. In the absence of a varying scale, treat the two numbers as percentages of the displayed square. This is one declared guess. With a ruler, open it, switch if a stamp requires it, then use the center and one probe at (¼, ¾) to recover the two scales. Place the pin at the nearest whole CSS pixel, ties toward higher east or north. Confirm separately. Test widths 240, 360 and 600 CSS pixels with identical geographic bounds. Keep the original miss. Replay with one-meter arrow nudges toward matching digits where a readout exists.

Record Euclidean miss in meters, exact digit agreement where available, false matches over 2 m, actions and scheduled time to confirmation at one action per 250 ms. Count opening, switching, probing, placement, each nudge and confirmation. Also provide a local elapsed timer for a voluntary attempt. Report no human time or comprehension claims from a script.

Separately enumerate reachable readings on each pixel lattice. For an unstamped clue consider both possible surveys, even after probing. If the two valid positions lie more than 4 m apart, no single pin can meet the 2 m tolerance for both. Count those cases as requiring another reference. Treat known provenance as a separate control. Prefer the smallest cue that meets the intended tolerance without exposing the answer.

Check against independent corner and interior anchors, reject clicks outside the content, project placed pins onto the sampled terrain, and compare browser traces with the standard-library model. Change only the clue while holding the sheet and crosshair fixed to detect answer leaks. Verify pointer and keyboard operation, language switches and small layouts. These tests concern map information and implementation. Whether players welcome the aid needs separate observation.
