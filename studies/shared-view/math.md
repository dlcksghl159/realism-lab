# Where a shared landmark lands

[Study](README.md) · [Worked results](results.md) · [Projection code](join.py) · [World and layer checks](fixture.py)

Use the final display's pixel units. Put the origin on the straight split and let the unit normal **n** point from A's side to B's. In the main fixture, right and down are positive, the origin is the middle of a 960 × 540 window and **n** is (1, 0). A and B each project into that **whole** window before any selection. Convert both outputs to this common coordinate system first.

## Find the shift on each layer

Let **Q** be the center camera's projection of a landmark. Write its two endpoint projections as **A = Q + Δ** and **B = Q − Δ**. In this geometry Δ is constant across each plane. It can differ between planes.

To check a real setup, put calibration marks at the center and corners of one layer. Before clipping, log **(A − B) / 2** for each mark. If these vectors vary across the layer, a single shift cannot describe that layer. Also verify that **(A + B) / 2** agrees with the intended common projection. A pair of arbitrary cameras can fail either check.

**3D.** Use parallel pinholes. The center camera looks along positive Z. Move the eye horizontally by C metres and shift the principal point by C f / Z₀ pixels. This keeps every point on the chosen plane Z₀ aligned. For a point (X, Y, Z) and focal length f in pixels,

```text
Q    = (f X/Z, f Y/Z)
P(C) = (f (X − C)/Z + C f/Z₀, f Y/Z)
A    = P(−b)             B = P(+b)
Δ    = (b f (1/Z − 1/Z₀), 0)
```

Use the actual lens and final crop when checking this relationship. For example, [Unity's Japanese URP manual](https://docs.unity3d.com/ja/current/Manual/urp/cameras/physical-camera-reference.html) gives physical camera shift as a multiple of sensor size and describes cropping under Gate Fit. Verify the sign and units by projecting a point on Z₀ in both cameras.

**2D.** For horizontal scroll C in pixels, a layer of gain g moves by −C g. Add C g₀ to align the chosen layer. For endpoints at −s and +s this gives **Δ = (s (g − g₀), 0)**. [Godot's Parallax2D reference](https://docs.godotengine.org/en/stable/classes/class_parallax2d.html) describes how `scroll_scale` varies relative motion. The compensation and the chosen gains here belong to the fixture.

| Depth Z | Scroll gain g | Δ horizontally | A minus B |
| ---: | ---: | ---: | ---: |
| 2 m | 1.5 | +24 px | +48 px |
| 3 m | 1 | 0 | 0 |
| 6 m | 0.5 | −24 px | −48 px |

Here b = 0.30 m, f = 480 px, Z₀ = 3 m, s = 48 px and g₀ = 1. The two models agree because we chose g = 3 / Z with Z measured in metres. This is a matched example. A parallax factor in an actual 2D game need have no corresponding physical depth.

## Cut or mix two pictures

Write **q = n · Q** and **d = n · Δ**. A landmark appears in the cut from A when q + d < 0. It appears from B when q − d ≥ 0.

- Positive d leaves a gap for −d ≤ q < d.
- Negative d gives two copies for d ≤ q < −d.
- At d = 0 there is one owner everywhere. A shift along the split can still cause a jump of length 2‖Δ‖ as ownership changes.

For a transition of half-width h, let S(x/h) vary from −1 to +1. Clamp its argument u to [−1, 1]. Use u for linear or (3u − u³)/2 for cubic.

A **color** crossfade gives A a weight of (1 − S)/2 and B a weight of (1 + S)/2 at each output pixel. Evaluate those weights at the two places where the landmark actually appears. A uses x = q + d. B uses x = q − d. At q = 0, d = 24 and h = 30 the cubic gives **0.028 at each of two locations**. Their weights need not sum to one because the two locations are different pixels.

## Move the camera across the strip

[Peter Thoman's prototype](https://ph3at.github.io/posts/Ray-Coop-Camera/) interpolates camera parameters when generating rays. We study our own restricted version. Each output pixel **P** chooses one camera, using x = n · P. In 3D use C = b S(x/h) for the eye and update the principal point with it. Intersect the resulting ray with Z. In 2D use C = s S(x/h) for the layer scroll. Both give the following backward map.

```text
F(P) = P + Δ S(x/h)       chart position read at output P
q    = x + d S(x/h)       the same relation along the normal
```

For a 2D renderer with separate layers, evaluate F per layer before compositing. At x = 0, the chart center requires a read from camera A at +24 px on the near layer and −24 px on the far layer. A single displacement of A's flattened image cannot supply both reads. The 3D calculation traces each ray to a known plane. It does not reconstruct a general scene from two color buffers.

### Can one point have several answers?

The normal slope is 1 + d S′(x/h) / h. The peak derivative of S is k = 1 for linear and k = 1.5 for cubic. Include the outside slope of 1 when taking the minimum.

- **Positive minimum.** The normal map is strictly increasing. Each q has one x. Once x is known the tangential position is fixed too.
- **Negative minimum.** A branch runs backward. Some q have three answers. For the cubic, divide the strip at x = ±h √(1 + 2h / (3d)) to find all monotone pieces.
- **Zero minimum.** With a linear ramp at d = −h, every x in the strip gives q = 0. The cubic at d = −2h/3 has a single flat tangent at zero. Its inverse is unique but infinitely steep there.

At h = 30 and d = −24, the cubic has q = −0.2 x + x³/2250 inside the strip. Set q = 0. The three answers are 0 and ±√450, or about ±21.213 px. Check the turn before using a single binary search. A search can return 0 and silently miss both other answers.

## How wide is wide enough?

The normal slope cannot detect shear along the join. For any unit direction **v**, the backward derivative changes that vector by **Δ (n · v) S′ / h**. The maximum length of this change is therefore k ‖Δ‖ / h. This is the operator norm of the difference from identity, maximized over the window when the full transition fits.

Our [chosen budget](plan.md) is 0.5. It keeps all backward directional stretches between 0.5 and 1.5. Let **D** be the largest ‖Δ‖ over the required layers. Use a common half-width **h ≥ 2 × D for linear** or **h ≥ 3 × D for cubic**. For a specified cap H on h, the 3D equivalent is

```text
b ≤ H / (2 k f max |1/Z − 1/Z₀|)
```

Take the maximum over the required depths. If all shifts vanish, this test imposes no width or baseline constraint. With a fixed alignment plane, check the nearest and farthest depths. The reciprocal is monotone over positive depths. In 2D use the largest absolute gain difference and substitute s for b and 1 for f.

There is a lower bound even for other continuous, piecewise smooth ramps. The map's offset must travel from −Δ to +Δ across 2h pixels. Its peak rate of change must be at least ‖Δ‖ / h. Under the same budget, **h below 2 × D cannot work** for these fixed endpoints. Linear attains that bound with corners. The cubic spends some of the strip easing into the endpoints, which makes its center steeper. [What if only the linear ramp fits?](edges.md)

## Place the pin

In the bounded case find the output pixel that reads the desired chart point Q. Solve **x + d S(x/h) = q** between q − |d| and q + |d|. Then use **P = Q − Δ S(x/h)**. Check F(P) against Q.

In this far-layer example the endpoints are 0 and 48 px. The chart point is at 24. Evaluating the blend once at 24 gives B a 75% share and places the pin at **36**. There the picture reads chart coordinate **18**. The correct position is **48**.

```python
# Run in studies/shared-view. Both positions are relative to the same seam origin.
from join import Join, Rule

a, b = (0, 90), (48, 90)
q = tuple((u + v) / 2 for u, v in zip(a, b))
view = Join.endpoints(Rule("linear", 48), a, b)
pin = view.pin(q)           # (48.0, 90.0)
source = view.chart(pin)    # (24.0, 90.0)
```

[Join.pin](join.py) refuses a layer above budget. Test all intended layers before choosing the shared width. In screen picking the direction reverses. If the relevant layer is known, evaluate F at the pointer. For overlapping surfaces, use the actual visible surface and the camera for that output. See [selection and view ownership](../../skills/realism-lab/references/selection.md).

These bounds assume constant shifts within each layer, a straight split, a common output scale and a camera varying only with normal position. Recheck actual rays or layer coordinates if tilt, rotation, per-view zoom, changing depth across a surface, occlusion or another warp breaks those assumptions.
