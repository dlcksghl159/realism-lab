# Where is the gap in the brass?

[Glasshouse](../) · [Try the timing test](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=timing) · [Ideal turn](../sources/turn.md) · [Plan before measurement](plan.md)

**Keep the ruler on the cut it measures.** Start the turn at −37/60 s. When the cap overlaps the center of the brass by 0.418 mm, both outer rims have open space. Just 0.606 ms earlier the cap overlaps the front rim by 0.496 mm while the center has 0.072 mm to spare.

![The left cap crosses the entry rim at −123.414 ms. At −122.808 ms the overlap lies inside the strip, clear of both rims. Equal scales, viewed from above.](corner.svg)

## Freeze the score pose

The cart center crosses the scoring line at time zero. Forward is **−Z** in the renderer. The incoming rim is at Z = +1 mm, the rear at −1 mm. At each depth subtract the load's greatest absolute X from the half opening, 620 mm. Positive means clear. Negative measures horizontal overlap. The cart follows its prescribed path through contact.

| Turn start | Time | Yaw | Front | Center | Rear |
| --- | ---: | ---: | ---: | ---: | ---: |
| −37/60 s | −122.808 ms | 29.632° | +1.340 mm | **−0.418 mm** | +0.151 mm |
| −38/60 s | −129.367 ms | 30.238° | +2.632 mm | **+0.917 mm** | +1.500 mm |

Both center cuts agree with the [line score](../../../web/glass/motion.mjs) to 0.001 mm. In the first pose the cap intersects the inner wall from Z = −0.735 to +0.238 mm.

**Try the opposite edge.** At that same instant the ideal rectangle leaves 431.390 mm on the right. The mesh leaves **441.503 mm**. The cut falls on a wooden rail 5 mm short of the full rectangle in local depth. At this angle the horizontal difference is `5 / sin(29.632°) ≈ 10.113 mm`. A precise winning corner gives little assurance about the rest of a tracing.

## Let the clock run

The 45 mm backing starts 4 mm farther out per side. Its depth gives the load more time to swing into it. Each entry below is the tightest gap at one rim over the pass.

| Turn start | Brass front | Brass rear | Backing front | Backing rear |
| --- | ---: | ---: | ---: | ---: |
| −37/60 s | **−0.496 mm** | −0.340 mm | +1.892 mm | +5.400 mm |
| −38/60 s | **+0.835 mm** | +0.999 mm | +3.132 mm | +6.830 mm |

Each slab reaches its minimum at the front left. The brass is tightest at −123.414 ms and −129.974 ms respectively.

With no turn the brass clears by 20.000 mm. Turn to maximum width at the line and the worst point lies **inside** both slabs. Testing only the backing rims understates overlap by 0.064 mm.

### Pick a command that can reverse the answer

Use local `(u,v) = (X,Z)` in meters, time `t` and command `p` in seconds. The renderer rotates the rack about Y by the negative of the reported yaw `θ`. Speed `V = 1 m/s`.

```text
θ = (π/3) clamp(t − p, 0, 1)
X = u cos θ − v sin θ
Z = u sin θ + v cos θ − V t
```

For a rim at `Z = f`, add `f/V` to **both** time and command. Yaw stays fixed and the rim becomes a zero cut. The front rim shifts the command boundary by 1 ms. The tightest pose shifts by a different amount because the corner rotates.

- **Early.** Move the ideal touch command (−0.621980423 s) 0.5 ms earlier. The center clears by 0.040 mm and the brass overlaps by 0.040 mm. At 1.5 ms early the brass clears by 0.040 mm.
- **Reserved late test.** Start 0.5 ms after the other boundary (+0.007482129 s). The reversal recurs on the **rear left**. Our first replay inferred right from the positive time and failed. At +125.097 ms the left center gap is +0.040 mm and the right has +30.879 mm. In the same pose the right end fitting comes closest to the front of the backing.

For a 2D insert, [pick the post from the cut](../#check-which-corner-the-drawing-shows). In 3D, slice the visible model at the same depth to place a label. For a scrape, check the whole depth and mark the time separately. These measurements describe directional clearance. Screen visibility and impact response need their own tests.

## Replay and limits

Run from the repository root. Node uses the installed Three.js dependency. Python 3.10+ works offline from the tables alone.

```sh
node studies/threshold/metal/measure.mjs
python -B -S studies/threshold/metal/check.py
```

[Measured poses](poses.tsv) · [Frozen and moving cuts](cuts.tsv) · [Insert depths and opposite edge](detail.tsv) · [Figure source](chart.py)

[Node](measure.mjs) reads the [cart](../../../web/glass/cart.mjs) and both [house](../../../web/glass/house.mjs) detail settings. It clips Three r180 [indexed edges](https://github.com/mrdoob/three.js/blob/r180/src/core/BufferGeometry.js#L84-L98) after applying [world transforms](https://github.com/mrdoob/three.js/blob/r180/src/core/Object3D.js#L1064-L1097) to [stored positions](https://github.com/mrdoob/three.js/blob/r180/src/core/BufferAttribute.js#L953-L965), before [projection](../../../web/glass/surface.vert).

- All 18,768 load positions fit the stored rectangle. Indexed cap vertices reach its four corners. [Wheel support](../../rolling/) keeps the load inside the surveyed height of 0.60–1.35 m. Triangle bounds within `|X| ≤ 0.634 m` and `|Z| ≤ 3.65 m` find only strips, backing and trim at that height. Trim starts at 633 mm, beyond the 632.456 mm corner radius. Wheels and base stay inside 406 mm laterally.
- Node checks corner crossings and peak width. [Python](check.py) independently bounds the intervals between poses. For half-duration `d`, expand the midpoint cut in depth by `(V + ωR)d` each way. The enclosing rectangle's reach there plus `ωRd` bounds the interval, with corner radius `R` and yaw rate `ω = π/3` rad/s. Subdivision leaves under 0.000005 mm unresolved reach in this numerical model.
- At ideal early touch the same cap edge gives −1.2 nm at the center with double precision and +13.0 nm after [binary32 rounding](https://docs.python.org/3.10/library/struct.html#format-characters) of matrix terms, products and sums before interpolation. Treat both as unresolved at display precision. This sensitivity check makes no prediction about a particular GPU.

In the cuts, `+` means front, `-` means rear and a bare strip or wall covers the full slab. Material IDs 0, 1 and 2 here indicate cap, end fitting and wood. Ties can have several witnesses. Use `--print` with Node to inspect the tables or `--svg` with Python to emit the figure.
