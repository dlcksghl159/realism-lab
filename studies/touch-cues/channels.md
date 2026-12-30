# Leave one contact out

The [timing study](timing.md) uses one brush and enough room to add it. Here we remove timing and vary the levels. One low-led contact requests `L = (48, 16)`. A high-led contact requests `H = (16, 48)`. A texture `B` can be any pair of integers from 0 to 255 inclusive.

For an isolated tap measure `Δ = output(B, L) − output(B)`. For the overlap test measure `Δ = output(B, L, H) − output(B, H)`. Try H as the target too. Swapping the axes and roles must transpose every map. The 65,536 pairs per role form an exhaustive grid of these **application levels**. Their counts give no frequencies in a real game.

[mixture.py](mixture.py) classifies a difference as exact, zero, reversed, tied or otherwise changed, in that order. Compare the two components of the **difference** for dominance. Also count differences with a negative component, even if their order is correct. `tap_l1` sums absolute errors from the two requested increments. `texture_l1` sums the change in the texture alone. Neither number weights the motors by a measured physical or perceptual response.

## Four starting points

| [Mixing rule](mix.tsv) | Exact L alone | Exact L with H | Reversed lead with H | Negative component with H |
| --- | ---: | ---: | ---: | ---: |
| Maximum per channel | 1 | 0 | 0 | 0 |
| Add and clip | 49,920 | 36,864 | 6,504 | 0 |
| Scale the combined tap vector | 49,920 | 36,864 | 0 | 10,811 |
| Reserve 48 | 65,536 | 36,864 | 0 | 0 |
| Reserve 64, overlap control | — | 65,536 | 0 | 0 |

- **Maximum.** On 208 × 240 backgrounds the texture equals or exceeds both components of L, so adding L alone changes nothing. In overlap, H already contributes to a command of at least 48 high. L cannot contribute its 16 high.
- **Clipping.** With L alone the low increment can fall to any k from 0 through 15 if the low channel is nearly full. For each such k there are `255 − k` values of the other background channel that let the high increment exceed k. Summing them gives the [3,960 reversals](levels.svg).
- **Keeping a ratio.** Reduce the combined tap vector to its smallest integer ratio and add the largest multiple that fits, capped at its requested size. L alone uses multiples of (3, 1). L and H together use multiples of (1, 1). On (251, 112), H alone adds (4, 12). Both add (4, 4). Adding L **reduces high by 8**. The larger difference is on low, yet low gained nothing. See [pairs.tsv](pairs.tsv).
- **Keeping room.** Where needed, scale both texture channels by the same factor to limit the larger to `255 − reserve`. Round to nearest with halves up and add taps with clipping. A reserve of 48 costs 12.90 levels on average across the two background channels combined. Reserving 64 costs 22.31. If we apply the 48-level reduction only when a tap is active, the full command on (251, 112) with L is still (255, 108). Its control changes from (207, 92) to (251, 112). The increase is now (4, −4). [Dynamic attenuation results](roles.tsv)

## Allocate two contact roles

We added this [follow-up](extension.md) after seeing the negative differences. The brief keeps the background fixed. At most one contact of each role may be active. The increment for each must stay the same whether or not the other is active. Each component can use up to its request. A contact can be absent or have a lead of at least one level on its designated channel.

Start with the available room on both channels. Give each contact up to 48 on the channel it leads. Give it up to 16 of the leftover room on its other channel, keeping its own lead. For example, in this directory use the following code.

```python
from followup import allocate, subset

background = (251, 112)
foot, brush = allocate(background)
print(foot, brush)
print(subset(background, foot, brush))
```

The first line gives (4, 3) and (0, 48). The second gives the background, each tap alone and both together. With both, the command is (255, 163). Removing the foot leaves (251, 160), exactly its allocated contribution away. When using these functions in a project, the names of the two roles are yours to choose.

**Why this maximizes total delivered levels under the brief.** Write x and y for low and high room. No feasible allocation can fill more than

```text
low    min(x, 48 + min(16, max(0, y−1)))
high   min(y, 48 + min(16, max(0, x−1)))
```

On low, the foot contributes at most 48. The brush can use at most 16, and needs a strictly larger contribution on high if it uses any low. This gives the first bound. Exchange roles for the second. [Allocate](followup.py) attains both simultaneously. Since each contribution is bounded by its request, this also minimizes total absolute deficit across these two **fixed** contributions. The [verifier](check.py) checks both bounds on every background and searches the possible leading amounts directly on 196 selected room pairs.

For either role, 208 × 192 backgrounds deliver its exact request alone or with its partner. On the 256 backgrounds where its primary channel is full, any admissible increment for that role must be zero. All remaining backgrounds keep a positive lead. Reserving room for the other role costs some solo precision. If there is only one contact type, the unused allocation may be unnecessary. The proof excludes a third role, duplicate simultaneous requests for the same role and dynamic reallocation when another event arrives.

## Change the unit

![On a texture of 244 low and 2 high, the allocated tap is 11 low and 10 high. At one eighth intensity, rounding the output gives increments of 1 and 2. Scaling the inputs first gives 1 and 0.](gain.svg)

The first method divides each finished level and its control by eight and rounds to the nearest integer, with halves up. For (244, 2), a tap takes the pair to (255, 12). The rounded transition is (31, 0) to (32, 2). In the second method the available ceiling is already 32, the background is (31, 0), and the contact request is (6, 2). The allocation can only be (1, 0). [Check the arithmetic](gain.tsv).

| [When levels are rounded](roles.tsv) | Gain | Exact | Absent | Reversed | Nonzero tie |
| --- | ---: | ---: | ---: | ---: | ---: |
| After mixing | 1/2 | 40,337 | 256 | 0 | 804 |
| Before allocation | 1/2 | 40,337 | 256 | 0 | 0 |
| After mixing | 1/8 | 41,552 | 946 | 153 | 2,388 |
| Before allocation | 1/8 | 41,552 | 1,024 | 0 | 0 |

Exact compares the increment with the **scaled** request at each setting. Lower intensity changes the target. Each row shows isolated L. H and the overlap controls give the same counts on this grid. The zero setting produces zero for every subset. At runtime also stop any active effect when switching off.

Use the project’s authored meaning to choose the property to keep. If the role needs an exact shape, measure the shape directly. If a quieter setting collapses two contacts, give their state changes another way to reach the player. Keep user limits in effect. A changing texture, adapter conversion and any later hardware quantization each need their own paired test.
