# Koi Courier

## What to look for

The round turquoise window catches the sun. The ivory curl high in that window and its small dot stay together. A second cream curl with a dot sits beneath the painted eye. That pair must cross the body with the face when the player turns. In the correct Dawn return frame, both pairs are on the left. The cheek really did change sides. A closer inspection of the glass can therefore clear the reported build.

The sky has one distant key light. Dawn puts it above and left of every reachable window center, Dusk above and right. A newly lit lantern also gives the nearby brass a brief warm reflection. It can be on the other side from the sun.

## Reconstructing the event

Start Dawn, hold Right for 76 ticks, then compare 0, 1, 7, 14, 30 and 68 ticks of Left with the public replay. The sun disk, lamp, porthole and eye are sufficient visual references.

- At the turn the center of the turquoise disk is just east of the lamp at x = 851. The eye changes sides on the next tick while the disk still drifts right.
- The disk crosses back to the west of the lamp between samples 7 and 14. By 30 the lamp has risen above and to the right, yet the sun is still far to the left. At 68 the koi is near mid-screen with the lamp well behind it.
- Independently, the horizontal approach starts at 540. Each tick closes a quarter of the gap to 4.5 pixels per tick. By tick 76 the distance is about 4.5 × (76 − 3), putting the center near 869. Reversing the target speed gives about 869 − 4.5 × n + 27 × (1 − 0.75ⁿ) after n ticks. This checks the crossing times without using the rendering code.

The additional flight uses the other legal sky, taps just west of the low western lamp, then climbs diagonally right. The lit lamp changes bearing again while the required window side is now right. Another pass coasts after a diagonal left turn away from the lamps. These flights distinguish a constant left glint, a heading-dependent glint and a glint following a nearby lamp.

## Implementations

The shipped path turns the hull, restores the canvas axes, then lights the glass from the sun. The brass takes contributions from both sources.

- `fault1` restores the axes too late. Facing left also mirrors the window lighting, even away from the lamps.
- `fault2` supplies the local brass light to the glass. The initial turn can be correct. The glint crosses when the lamp changes bearing while still in range, then recovers when the lamp is far away.
- `alternative` draws a rounded circular stroke at a solar bearing and places the dot directly. Its shape and pixel coverage differ from the reflected Bézier artwork.
- `muted` removes both bright marks in the window, leaving the tinted lens and soft bloom.
- `paint` supplies the correct source but inverts the final highlight vertically. A check limited to the horizontal half of the disk would miss it.

All use the ordinary game path. To check a build, serve the clean script or substitute the string from `variant(source, key)` as `game.js`, open the page in Playwright, and call `await judge(page)`. No server is needed for the clean files.

## Measurements and limits

The judge reads canvas pixels. It finds the turquoise disk in the playfield by color and bounds, away from the HUD. The diameter may vary by roughly ten pixels. Two broad sky samples establish which sun is visible. Inside radius 41 the judge looks for light cream pixels with red above 219, green above 213 and blue above 177. It accepts 190–639 pixels in the upper sunward sector and 12–99 near the expected dot, with fewer than 38 in the center, far half or lower spill region. A typical clean frame has about 395 sector pixels and 37 dot pixels.

Independent face samples outside the rim must swap sides. The judge checks a temporary rise of over 20 green levels on the shaded brass, the lifted lamp's gold area, progress diamonds, travel landmarks, and the clock changing then stopping. The clock uses coarse blocks of bright pixels to tolerate font rendering differences. A real Dusk button click, canvas tap, arrow hold and restart also exercise live input. Those observations wait for visible travel rather than assuming a display frame rate.

The probes target this palette, composition and fixed bitmap size. They allow different ways to shape the crescent and do not check every edge or every flight. A different window palette, a new framing or a redesigned timer would require recalibration.

In local headless Chromium, the original and alternative pass all groups. Repeating the Dawn return after a Dusk flight reproduced the same pixel buffer. The canvas requests frequent readback at creation so repeated sampling stays on one raster path. Each fault fails the reported return and a changed flight while retaining all preservation checks. The muted and vertically inverted renders fail the lighting checks.
