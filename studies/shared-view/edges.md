# When there is no room for a wider join

[Study](README.md) · [Projection math](math.md) · [Follow-up plan](edge-plan.md) · [Measurements](edges.tsv)

Suppose the artist needs to preserve the two outer views beyond 72 px from the split. The camera should ease into each of them with a continuous first derivative. Keep the [earlier limit](math.md#how-wide-is-wide-enough) on the local change in the map, 0.5. This is an additional design constraint chosen after the width sweep.

At a 15 cm eye offset, align the chart at 2 m and extend it out to 12 m. The most displaced layer has a shift of 30 px. The linear camera fits the budget but changes slope abruptly at the boundary. The cubic joins smoothly but changes the slope by 0.625 in the middle.

![Absolute change in slope along a half-strip. The linear camera holds at 0.417 and jumps to zero. The cubic reaches 0.625. A linear center with quadratic ends stays at 0.5 to 48 px and falls to zero by 72 px.](edges.svg)

## Spread the change across more of the strip

Keep a constant rate through the center. Let the rate fall linearly to zero over the last third on each side. Integrating this trapezoid gives a linear center with two quadratic ends. Clamp u = x / h to [−1, 1]. Use the positive half below and reflect through the origin for u < 0.

```text
S(u) = 6u/5                  for 0 ≤ u ≤ 2/3
S(u) = 1 − 9(1 − u)²/5      for 2/3 < u ≤ 1
```

Both pieces meet at S = 0.8 with derivative 1.2. At u = 1 the derivative is zero. With h = 72 and D = 30 the peak change is **1.2 × 30 / 72 = 0.5**. The [code](join.py) calls this `Rule("eased", 72)`. The same function must control both the camera and the HUD inverse.

```python
from join import Join, Rule

# A far landmark whose unshifted center is 18 px right of the split.
view = Join.endpoints(Rule("eased", 72), (-12, 0), (48, 0))
pin = view.pin((18, 0))         # (36.0, 0.0)
source = view.chart(pin)        # (18.0, 0.0)
```

This change has a cost. Within a smooth piece, the largest absolute second derivative of the backward map rises from 0.01736 per px for cubic to 0.02083 per px for the eased ends, a 20% increase. It also jumps at 48 px from the center. The graph shows **spatial** rate of change. It gives no measure of animation timing or player preference.

## Know when to stop tuning the curve

With a 30 cm eye offset and 3 m alignment, the same far layer has D = 36. The offset has to travel 72 px across a 144 px strip. Its average rate along the displacement is already **0.5**. A continuous rate that reaches zero at both ends must exceed 0.5 somewhere else. No such ramp meets the limit at that width while preserving both endpoints.

More generally, let the easing occupy fraction r of each half-strip, with 0 < r ≤ 1. The trapezoid has normalized peak 1 / (1 − r / 2). At the same budget and positive D this requires **r ≤ 2 − 4D/h**. A smaller r leaves less space to change slope. When the right side is zero or negative, revisit the framing, the permitted width or the budget.

## How much did this buy?

Among the 12 [settings](edges.tsv), linear meets both requirements only in the three zero-offset controls. Cubic meets them in five settings. Eased ends meet them in six. Across the additional 300 layer and orientation combinations the eased ramp still produces four folds, one flat interval and 70 cases above budget. The counts overlap.

[The checks](oracle.py) reverse the join and compare the 2D and 3D readings across 7,704 placements on the two selected settings. They verify slopes on both sides of the internal joins and strip boundaries and compare the HUD solution where admitted. [Table calculations](edges.py) include the largest layer shift for each setting and the breakdown of 25 cases per row.
