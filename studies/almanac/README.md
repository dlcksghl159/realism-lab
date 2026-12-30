# The bellmaker’s almanac

[Try the illustrated map](https://dlcksghl159.github.io/realism-lab/almanac/) · [Open the standalone file](index.html) · [Test plan](plan.md) · [Field sources and replay](fieldwork.md)

A [player writing in Traditional Chinese](https://tw.forums.blizzard.com/zh/wow/t/%E5%9C%B0%E5%9C%96%E4%B8%8A%E6%B2%92%E6%9C%89%E5%BA%A7%E6%A8%99/14374) had two numbers for an anniversary puzzle and no way to read coordinates on the map. What would make the clue usable without giving away the destination?

Try a festival note on this original harbor. **Open the ruler**, tap the paper chart and compare your crosshair with the note. Move by a meter with the arrows. Place a pin and turn the model. Everything you see on the terrain belongs to the drawing or to your own actions.

![An ink chart and a cutaway harbor model show the same snow peak, clock tower, windmills and long bridge.](scene.webp)

## The first mistake

A note reads **E 64.3, N 37.7**. Assume the numbers are percentages of the visible area, starting at the lower left. The first pin lands in the bay. Showing the player’s coordinates adds a fact, but both old surveys give the same reading at the player’s position. What we need is a measurement somewhere else.

![Three attempts. The first has no coordinate tool. The second reads 64.3 and 37.8. A one-meter nudge changes the last digit to 37.7.](first.webp)

On the island survey, that first pin misses by 150.57 m. A ruler at the crosshair permits a second observation away from the player. At 240 CSS pixels across the chart, the nearest whole-pixel placement now misses by 1.41 m. Moving one meter south makes the digits match. The pin is still one meter from the exact point because the display rounds.

The map could offer numbered grid lines or two surveyed landmarks instead. The key decision is which part of the puzzle belongs to the player. If finding the right neighborhood is the challenge, let people measure the places they choose. If discovering the scale is itself the puzzle, provide enough material to deduce it.

## The harder mistake

**Can the numbers match exactly on the wrong map?** The same festival note is now written on the harbor survey. The island map is still open at the same zoom. Each picture below shows an actual pin placed by the reader. Labels under the pictures identify which ruler produced the numbers.

![Both pins show E 64.3 and N 37.7. The island ruler puts the pin beside the windmill. The harbor ruler puts it in the bay.](match.webp)

Both readings are honest. The two intended locations are **150.90 m apart**. More decimal places will not tell you which one the bellmaker meant. Stamp the note and the measuring tool with the same survey name. Offer a way to change rulers while leaving the map still.

In the demo, choose **Compare map tools** and try **Crosshair**. The note loses its stamp. Under **Note’s survey**, change the source of the numbers without moving your pin. The unstamped puzzle looks identical. Choose **With stamps** to restore the missing information.

## A fixed reader makes the tradeoff visible

The [reader](measure.py) takes nine notes at three fixed chart widths. In each group, three runs use the center where both surveys agree. The reader guesses visible percentages when no varying reading is available. With a ruler it measures the center and one additional point, estimates the scale, places a pin and confirms. The fine pass allows one-meter nudges until the digits agree.

| Interface | Island pins within 2 m | Harbor pins within 2 m | Harbor digit matches over 2 m away | Mean scheduled time on harbor notes |
| --- | ---: | ---: | ---: | ---: |
| Plain chart | 3 / 27 | 22 / 27 | No readout | 0.50 s |
| Player position only | 3 / 27 | 22 / 27 | 0 | 0.50 s |
| Crosshair ruler | 27 / 27 | 3 / 27 | 24 | 1.15 s |
| Stamped note and switchable ruler | 27 / 27 | 27 / 27 | 0 | 1.58 s |

These are [fine-pass totals](totals.tsv) under one declared strategy. The reader’s first guess happens to be exactly the harbor convention. That is why a plain map beats the unstamped ruler on those notes. The player readout matches only the three center controls. The crosshair matches every harbor note and is wrong on every noncentral one.

The clock assigns 250 ms to each action, including opening and switching the ruler. These durations measure a schedule. A person might recognize a landmark, stop sooner, take longer or choose a different convention. The optional local timer measures one voluntary attempt and saves nothing. No participant results were collected.

## A second limit at small sizes

At 360 CSS pixels wide, **all nine harbor notes can be reached within two meters, but only three can display an exact match** using whole-pixel contacts. Some numbers simply fall between successive pointer positions. A reader might keep searching on the right spot. The [input grid check](lattice.tsv) separates that failure from a wrong survey.

- When a single convention is shared and the scale is visible, keep the map simple. A crosshair readout is one option when the scale is missing.
- When a note can come from a different sheet, district or level, carry that identity with the clue and the readout. If the identity is intentionally hidden, give the player a way to infer it.
- When the correct place can fall between pointer positions, offer fine movement. If the clue names a search square, preserve the full square and explain the required precision.
- Keep a pin in world coordinates across zoom, language and camera changes. Test that the visible mark still points to the same ground on the 3D model.

The 2 m tolerance is a chosen test condition. The result concerns information available to a player and the correctness of the interface. It does not establish how enjoyable or difficult the puzzle is.

[Methods, sources and checks](fieldwork.md) · [All 432 placements](pins.tsv) · [Survey ambiguity](ambiguity.tsv)

Original code is [MIT](../../LICENSE). Writing, data and artwork are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) by Realism Lab.
