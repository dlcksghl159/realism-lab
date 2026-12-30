# A check suggested by the result

After observing 1,882 and 2,270 affected addresses on the board, ask whether this difference could be entirely an accident of sampling. This is a follow-up. The original plan allowed either direction in perspective. Keep its outcomes unchanged.

Before evaluating the arithmetic, integrate the projected area continuously across each unit of depth. Under the stated pinhole the local area scale should fall as the inverse cube of depth. This predicts a larger affected area for the reversed board, since the open parts move nearer. Under the flat projection the areas should be identical. Compare the continuous fractions with the observed fractions of pixel centers. Do not expect exact equality or infer what happens at every display size.

## Result

| View | Continuous area in gaps | Pixel centers in gaps |
| --- | ---: | ---: |
| Flat, either order | 43.75% | 43.75% |
| Board | 37.43% | 39.67% |
| Board, reversed | 50.07% | 47.85% |

The order effect survives. In this raster the difference is smaller than the continuous one. Counting pixel centers and measuring the projected area answer distinct questions.

Using the [board coordinates](probe-plan.md#setup), let `Z = 9 + 4v/5`. The screen point in pixels relative to the center is

```text
X = 108u / Z
Y = 108(3v/5) / Z
```

Since `Y` is independent of `u`, the area multiplier is `(∂X/∂u)(∂Y/∂v) = 108²(27/5) / Z³`. Integrate over a strip of width `w` and depth interval from `a` to `b`. Its projected area in square pixels is

```text
w × 108² × (27/8) × (1/Z(a)² − 1/Z(b)²)
```

Use width 8 for the whole deck and 7 between the rails. The base gaps start at −2, 0 and 2. The reversed ones start at −3, −1 and 1. Each is one unit long. [The offline check](check.py) also calculates each projected trapezoid's mean width times height using exact fractions.

## Audit the discrete calculation

In [the probe](probe.py), `x = 2X` and `y = 2Y` are odd integers for every pixel center. On the map, divide them by 24 to get `u,v`. On the board, solving the two projection equations gives

```text
d = 648 − 4y
u = 27x / d
v = 45y / d
```

The odd numerators and a positive denominator divisible by four prevent exact hits on the integer and half-unit boundaries used here. The separate forward test projects the four corners of each rectangle and checks the signs of its edge equations. It compares the full sets of accepted addresses before computing any error totals.
