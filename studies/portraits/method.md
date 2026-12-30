# How a drawing becomes a measurement

[First plan](plan.md) · [Second pass](follow-up.md) · [Source notes](sources.md) · [Try it](index.html)

## Rebuild the drawing

[The exposure sheet](poses.js) specifies 43 drawings, including the anticipation, blink, small overshoot, breath and return. Each row gives yaw, chin lift, two head offsets, smile, puff, eyelid opening, brow, lip separation and a cue for earring swing. The viewer requests 12 drawings per second. It waits for each drawing on a slow device. Timing in these tables is indexed by drawing.

[The linework](portrait.js) uses the convex outline of rotated horizontal sections for the head, then projects landmarks for the hairline, brows, eyes, nose, mouth, cheeks and earrings. The face, red scarf and coat use separate paths. The pilot wears a coat throughout the performance. The ink strokes, strands and highlights are drawn again at each exposure. The same grain lies over the art. The last operation places a flat, round gold spot of radius 2.66 art pixels. Holding its shape fixed isolates center displacement. A wrapping emblem would require tests of orientation, foreshortening and visibility too.

The portrait is drawn at three samples per axis in a field of 384 × 352 units. All reported distances use this field even on a larger screen. For angle `a` about the vertical axis and chin lift `b`, a point `(x,y,z)` projects relative to the moving center as

```text
X = x cos(a) + z sin(a)
Y = y cos(b) − (z cos(a) − x sin(a)) sin(b)
```

The projection is orthographic. Distance from the camera does not change scale. The head shell and the local cheek field are separate constructions. The browser checks the paint against the head outline. Other details overlap where the drawing calls for it. Neither surface is a scan.

## Test a point with a known answer

In the rest view the cheek coordinates `(u,v)` are horizontal and vertical offsets in the drawing. Start the depth at `82 sqrt(1 − (u/86)² − (v/111)²)`. Add three fields to this point on the tested side.

| Field | Amplitude at the address | Direction in local XYZ |
| --- | --- | --- |
| Smile | Smile channel times `exp(−((u−37)/30)² − ((v−23)/25)²)` | (2.8, −6, 2) |
| Puff | Puff channel times `exp(−((u−39)/24)² − ((v−24)/21)²)` | (3.1, 2, 9) |
| Optional dent | Smile channel times `max(0, 1 − ((u−37)² + (v−17)²)/25)²` | (0, −2.25, −0.65) |

The dent varies only inside a five-unit radius. The nearest of the new pins is about 5.39 units away. The check point is about 5.66 units away. All four observations therefore agree exactly between the two surfaces. The screen positions of the spot need not agree. This is a constructed example of missing information. The visible crease and changes in shading give a human artist information withheld from the pin calculation.

A pair of frontal coordinates determines three barycentric weights that sum to one. The weights for the spot are about (0.291, 0.365, 0.344) for either triangle. Compute the estimated position by weighting the three screen positions in each new drawing. In **Slipping pin**, add (9, −10, 3) times the smile channel to the lower pin before projection. This is a deliberately mistaken match to a traveling crease. Its value gives no estimate of how frequently an artist would make that mistake.

The witness at (33, 21) has its own weights. With the narrower triangle these become approximately (0.338, −0.228, 0.890). The negative value means extrapolation. In this particular field two terms nearly cancel. The tiny check error can make the trial look better than it is. In a production drawing, keep a witness inside the patch when possible, verify it independently on each replacement and inspect any newly visible fold directly.

For a predicted point `P` and the projected material point `T` in drawing `i`, calculate

```text
e[i]     = P[i] − T[i]
error[i] = length(e[i])
step[i]  = length(e[i] − e[i−1])
```

The first step is zero. Taking a difference of lengths instead would miss a reversal in the direction of slip. A drawing counts as missed by the check when either placement limit fails while both witness limits pass. Rounding acts on the observed pins alone, independently on each axis, as `(floor(scale × x + phase + 0.5) − phase) / scale`. Each trial holds its phase through the sequence. Keep the continuous result and report the worst phase for displacement and for extra motion separately.

The [original placements](marks.tsv), [rounded pins](rounding.tsv), [closer placements](inset.tsv) and [transfer table](transfer.tsv) distinguish the first plan from the later edit. The near-side check negates yaw and uses the same cheek address. It is a mathematical transfer, without an additional illustrated performance.

## Keep the eye contacts fixed

Parameter `t` goes from 0 at the inner corner to 1 at the outer corner. Horizontal position is `±(12 + 40t)`. Depth is `78 − 14t` or `78 − 14t²`. Both pass through the same two corners. The eyelid curves share an expression-dependent height profile based on `(4t(1−t))^0.85`. See [the full construction](construction.js). At a 38° turn the projected widths are

```text
right = 40 cos(38°) − 14 sin(38°) = 22.9012 px
left  = 40 cos(38°) + 14 sin(38°) = 40.1397 px
```

The model does not project a full eyeball. Each eye has an illustrative hub at (±32, −13, 58). Project the hub, then add 17.5 times the screen components of a fixed distant ray. Each iris is a disc of radius 9.1 in a plane perpendicular to the ray. For its horizontal and vertical angles `g,h`, the projected disc’s basis vectors are `9.1(cos(g), 0)` and `9.1(sin(g) sin(h), cos(h))`. The center and these axes are fixed across lid methods. This construction isolates aperture clipping. It does not enforce corneal contact, convergence at a nearby target or expression-dependent eye motion.

Divide the disc area inside the lid mask by the entire projected disc area. Count visible white on the nose side of a vertical line through the projected iris center. Use the eye before the final ink, lashes and glints. The viewer reports the eye on the reader’s right. The decision table takes the smallest iris fraction over **both** eyes and four open poses. Read the [first two aims](eyes.tsv) and [higher aim](high.tsv). Side 1 is screen right, side −1 is screen left.

## Independent checks

- [Python](check.py) reads only the pose rows, reimplements the construction and solves a linear system for the pin weights. It checks the local projected orientation at sampled cheek points. For the eye, it solves the screen-column equation for the lid coordinate, then intersects the resulting interval with the disc ellipse. It samples at least 40 columns per pixel, split at the nasal divider. At each decision pose it repeats with at least 160.
- [The viewer](viewer.js) integrates 1,536 slices in lid coordinates with their projected widths. Its two eye crops share a window fixed by the corners. It paints the comparison spot on a copy of the selected face so switching lids cannot change the cheek pair’s underlying drawing. The comparison windows follow the features. Use the full view to judge motion against the head.
- [The browser test](test.mjs) measures actual paint centroids, checks 48 points around each spot against the head outline and reads the iris and white masks at eight samples per axis. It separately compares the two crops through changes of placement and language. Canvas coverage varies by implementation. These checks cover the authored drawing masks. They do not test a reader’s gaze judgment or establish photometric accuracy.

Original study © Realism Lab contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code under [MIT](../../LICENSE).
