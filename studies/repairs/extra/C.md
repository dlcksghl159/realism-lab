<!-- SPDX-License-Identifier: CC-BY-4.0 -->

# Additional checks for C1, C2 and C3

Each check starts with a new chart, display or shop. A false result means at least one observation in that sequence disagreed with the expected behavior.

## C1. Last contact

**Engine edits between sweeps.** Only a sweep changes the chart. At tick 0, cell (4, 1) has center (58.5, 19.5) on a 13-pixel grid. The engine edits its record before the first draw. The pin should still be a solid skiff that accepts a follow order. An unrelated sweep at tick 2 leaves a hollow skiff at the same location and no target at the hidden position. Unloading the boat leaves the pin searchable. Its six-tick lifetime gives opacity 2/3 at tick 2, 1/6 at tick 5 and no pin at tick 6. This catches a chart that borrows sprite or position data until the first draw, or resets the fade when a boat disappears.

**Replacement ship and overlapping pins.** A sweep finds ship 1 in ship 22's old cell. That observation rules out ship 22 there, even though the cell is occupied. Ship 99 in the neighboring cell still has a memory. At their midpoint the solid 1 paints over 99 and takes the follow order. One sweep later both are hollow, so the higher ID wins. Their centers are 16.5 and 27.5 pixels across. At x = 24.5 the pointer lies on the closed rim of 99 and should search cell (1, 1). A quarter pixel farther right it can only search (2, 1). This checks that the click follows the visible layer even when the pointer is closer to the lower pin.

## C2. Bearings on the rescue display

**Rear and alongside badges on a shared bearing.** The pilot looks along world Y, with world Z to the right and X up. Both beacons are 3 meters right and 2 up. One is 12 meters behind and one is level with the eye in depth. Both arrows must head 3 pixels right for every 2 up. The usable top is y = 73. Radii 7 and 11 place the centers at y = 80 and 84. From the reticle at (370, 130) that gives x = 445 and 439, well short of the right limit. The nearer badge covers the farther center because the squared separation is 52, below 121. At (450, 80) that squared distance increases to 137, leaving only the farther badge. This exposes reversed bearings, independent clamping of the two coordinates and selection at stale positions.

**Combined offset at two distances.** Tiny offsets model a beacon nearly straight behind the plane. The same two components give a combined offset of about 1.1314e-9 meters. At 1500 meters this is within the 1.5e-9 alignment limit. The arrow points down to (120, 200). At 1000 meters the limit is 1e-9, so the diagonal is meaningful even though each component alone is smaller than the limit. The first boundary is 80 pixels above the reticle, giving (200, 20). The two examples leave room on either side of the cutoff.

Angles are compared through sine and cosine so complete turns are immaterial. The checks allow absolute error of 1e-7 in opacity, pixel coordinates and unit direction components. The selection points in C2 avoid tangencies. These examples do not set a rounding policy for marginal dot fits.

## C3. A moving price list

**Fallback after an idle reorder.** With two visible rows, rope moves from index 0 to 2 before any press. Keeping it selected requires scrolling just one row. Next, rope moves to index 0 disabled and a disabled boot occupies index 2. The old focus index is 2, so clip at 1 and pad at 3 tie. The later row wins. The window starts at 2 and shows boot above the focused pad. This catches a cursor tied to row numbers or a fallback measured from the new location of a disabled item.

**Brief discount and a repeated press.** Rope drops from 9 to 8 and back to 9 between draws while changing rows. Each refresh is an event, so the discount cancels the hold even if the player never sees that price. A repeated down cannot restore the depressed button or authorize a purchase. Once released, a fresh press at 9 survives a reorder and a move blocked by the disabled hook. The button stays depressed until release, which buys one rope at 9. A second release buys nothing. This distinguishes cancellation during a hold from the ability to start a new one.

The shop checks use complete refreshes and synchronous events. They make no assumptions about time between events, internal storage or how the caller spends coins.
