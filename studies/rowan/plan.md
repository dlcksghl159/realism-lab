# Can a player spot ripe fruit across the path?

Decision recorded before building or measuring the scene. Start with [F01](../first-route/sources.tsv). The player asks for a local change. The [search result](../first-route/reading.md) suggests switching a reticle shape and checking recognition without color. How far does that get us on a moving branch? Does a lead from another profession change the choice?

## What each search added

| Route | Material inspected | Test it changes |
| --- | --- | --- |
| Player reports | [Distinguishing maturity](https://forums.stardewvalley.net/threads/colorblind-accessibility-options.10687/) and [the cost of hovering one by one](https://steamcommunity.com/app/413150/discussions/0/4509877893257846983/) | Include a row of plants at play size. Read the whole row before pointing. Preserve the rest of the palette. |
| Game makers | [Korean examples of adding shape to color](https://nuli.navercorp.com/community/article/1133178), [contrast in a hand-drawn game](https://www.gamedeveloper.com/design/hand-drawn-colour-blind-friendliness-she-remembered-caterpillars) and [XAG 103](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103) | Try a second state cue inside the art and check it against the actual background. Also offer a way to read the state as text. |
| Public information | [Fukushima's checklist](https://www.pref.fukushima.lg.jp/sec/16005c/ud-cudguide01.html) | Check a monochrome copy. Keep recognition by players using their own displays as a separate test. |
| Cartography | [Andy Skinner on halos](https://www.esri.com/arcgis-blog/products/arcgis-living-atlas/mapping/polishing-your-halo) and [the UCGIS placement principles](https://gistbok-ltb.ucgis.org/current/concept/CV-03-010) | Account for a second cue behind the mark and how much surrounding art the mark displaces. Put it near its owner. |
| A physical scene | [Occlusion in robotic fruit localization](https://link.springer.com/article/10.1007/s11119-023-10000-4) | Move a foreground leaf over the mark, then change the position of the obstruction. Borrow the problem of visibility only. |

These reads informed the design. They are interdependent. The order below tests the effect of adding constraints to one decision. It cannot identify which reading an independent creator would have needed.

## Fix the comparison

Draw one original row of six shrubs. For each position, render two otherwise identical states. Match the displayed gray of a green and red paint as a hard control. Compare four local policies.

1. Change hue alone.
2. Change the berry cluster's shape as well as its hue.
3. Add a light edge to ripe fruit.
4. Put a distinct pale symbol with a dark backing by the fruit.

Keep the same frame, palette outside the cue, and interaction target. Never infer a state from the input filename or surrounding neighbors. Score only the difference made by the changed plant. Use the art's native grid and every nearest-neighbor phase of a reduction to half width and height. Keep the original full-color pair for the edit footprint. No intentional state animation. Compare clear air and three branches of increasing cover. Hold back a different direction of cover for transfer. Also check a normal pair of paint colors without the gray match. Show the state even if a cue fails by offering text outside the illustration.

## Three decisions in order

- **Start with the still.** In the monochrome pair count pixels changing by at least 48 out of 255 gray levels. A position has a signal if at least four such pixels touch through their sides. At native size with no cover, prefer a policy that passes all six. Among ties first minimize the mean changed area against the hue-only color image. Use the policy order above to break exact ties.
- **Add movement and scale.** Apply that rule across all cover positions, both sizes and phases. Show the worst position alongside the mean. When no policy passes every case, retain the fewest misses per tested pair first. Reject any policy changing an unrelated patch of scenery outside its assigned plant region.
- **Charge for the second message.** Place an independent mark for the player's chosen plant. Count each pixel of it that a new state cue would overwrite at native size. Require complete survival of that selection before repeating the previous decision. Compare with a separate drawing order that protects the selection. Log any losses in the maturity signal. A partly covered icon can be more important than many changed pixels of leaves.

These are editorial engineering checks. Four connected pixels and 48 levels give a compact stress test. Repeat with 2 and 8 pixels and 24 and 72 levels. Report the overlap between the choices even if every pass prefers the same option. A pixel difference says nothing about whether someone can see it, attribute it to the right plant or tell what it means. Never equate a grayscale rendering with anyone's color vision. Retain any revised art or policy as a follow-up.

## Let somebody disagree

Give a reader a clear example of each state. Shuffle a new row. Ask the reader to mark all ready plants, then check both misses and false picks. Repeat on a fresh row with another policy, reverse order across readers and keep the viewing conditions with the result. Do not advertise a winner using simulated players. Separate the optional text reading from the visual task. Keep the answers on the device.
