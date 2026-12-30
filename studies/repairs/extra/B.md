<!-- SPDX-License-Identifier: CC-BY-4.0 -->

# Additional checks for the B cases

## B1. Where the drawing lands

**`turnedStride`** puts the pin beyond the bottom right of the visible
10 by 6 drawing. Its original top left is at (4, 5). Measured from the
pin, that corner is (-12.5, -7.25). Mirroring and stretching give
(25, -7.25). The clockwise roll has cosine 4/5 and sine 3/5, so the
corner lands at (44.6, 17.7) after adding the actor position. The edges
across and down now run (-16, -12) and (-3.6, 4.8). The wick lies a
quarter of the way across and three quarters down, giving (37.9, 18.3).
Clockwise packing puts the original top left at the tile's top right,
(47, 7) on the page. Following that pairing around the tile catches a
vertical flip that could leave the outline looking right.

**`offsetPin`** isolates the sideways slip on a tile with equal borders
and no roll or packing rotation. Before stretching, the visible left
and right edges sit 6.25 pixels left and 9.75 pixels right of the pin.
Mirroring about the pin and halving horizontal distances puts these
edges at screen x = 15.625 and 7.625 respectively. The wick is one
drawing pixel right of the pin, so it lands half a pixel left of the
actor. Reversing only the texture coordinates would keep the outline
centered on the wrong point.

Both checks allow either winding and any first corner. They compare
screen positions and page coordinates within 0.00001 pixels. They do
not depend on a rasterizer's choice of samples.

## B2. Which way the roof faces

**`bankThenReverse`** starts with projected up along +y. The successive
quarter turns from +z to +x to +y to +z are about +y, +z and +x.
The unbanked (right, up) pairs are (-z, +y), (-z, -x) and (+y, -x).
The last of those forward directions matches entry, yet the roof now
points along -x. A positive quarter bank displays (-x, -y). The exact
reversal uses the saved -x as its axis, leaving (-y, -x) at zero bank.
For example, the eye at the final center (1, 2, 1) moves 1.2 metres
toward -x and 4 toward +z to reach (-0.2, 2, 5). The check covers
both camera offsets at the banked and reversed keys.

**`obliqueBend`** approaches a reversal in a slanted plane. The sine
of the turn is 0.001 divided by the tangent length, about 0.00002,
above the documented minimum. The normal to that plane is
(-0.8, 0.6, 0). The shortest turn keeps it fixed. With zero bank the
same combination of camera axes, -0.8 right plus 0.6 up, must still
give that normal while forward follows the new tangent. This catches
a camera that flips the roof by treating a tight bend as an exact
reversal. This check assumes the specified orthonormal frame and tests
one invariant of its turn, without trying to certify every axis.

## B3. Where and when the wake appears

**`diagonalThenCut`** carries 2 metres of travel through a batch boundary
and a pause. The 8 metre diagonal starts at 30 ms and travels along
(0.6, 0.8). It reaches the next two 5 metre intervals after 3 and 8
metres, at 60 and 110 ms. The second mark keeps the diagonal direction
when the skiff turns left. The cut discards the next 2 metres of
partial progress. The first new mark appears 5 metres south of the
destination at 140 ms. The older marks stay in place with opacities
0.2 and 0.7. Giving both marks the end time of the diagonal would
make the first too bright.

**`decimalTurnaround`** travels one 0.1 metre gap per millisecond.
With a 4 ms lifetime only the last four marks remain at both 7 and
10 ms. At 7 ms the mark born at 3 ms has expired, even though a
floating-point computation can put its birth just past 3 ms. At
10 ms the mark at 0.7 metres still points outward. The three newer
marks point back along the same line. This checks a single deposit
at the turn and exact expiry in oldest-first order. The crossings
are mathematically exact, so rounding an endpoint within the allowed
window gives the same observation.

The B2 and B3 numeric comparisons allow absolute differences of 0.000001.
The checks use short paths and do not measure drift over long replays.
