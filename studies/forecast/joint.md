# Both keys are right. Why is the pod facing backward?

In [OpenRCT2 v0.4.19](https://github.com/OpenRCT2/OpenRCT2/blob/088081dae628046b1f35db47790b992a3cc38dcc/distribution/changelog.txt#L13) a correction concerned a single moment of a moving vehicle. The [April 2024 report](https://github.com/OpenRCT2/OpenRCT2/issues/21794) narrows it to the first sprite as a car enters a corkscrew upside down. Both [research lists](results.md) missed that motion check in the park.

**Test the first frame at a handoff, then the frames between keys.** Here is a different way to get a reversal. This original example investigates a courier pod with one pivot. It makes no claim about the game's implementation.

![Both paths finish pointing 20 degrees down. At halfway, one orange nose points left at 170 degrees and the other right at minus 10 degrees.](pod.svg)

## Try it on a sprite

A hidden mount turns 170° counterclockwise. The art on that mount also turns 170° locally. We want the visible nose to take the short way to its final direction. Both angles start at zero.

- Interpolate each angle separately along its shortest arc. Halfway, they sum to **85° + 85° = 170°**.
- Compose the endpoints first. The final heading of 340° is also −20°. Halfway along the short arc the heading is **−10°**. The two noses point in opposite directions.
- Keep the mount. At halfway, add a local key of **−95°** to put the nose at 85° − 95° = −10°. The remaining short local arc from −95° to +170° turns another −95°. The finished pose stays unchanged.

For a flat sprite with a single rotation axis, add the two signed short turns. Any sum outside ±180° takes one extra revolution relative to the short world path. At half time that costs exactly **180°**. A half turn itself needs an explicit direction.

We [specified](joint-plan.md) seven final headings and 18 ways to turn the mount. All 126 endpoint pairs match. **14 disagree halfway** and all 14 still reverse when we round both headings to eight sprite directions. The [code](joint.py) uses exact fractions for this check.

**Now ask for an intentional 340° spin.** The upper row becomes correct. The lower row erases a turn. Preserve the spin with intermediate poses in the intended direction. The endpoints alone cannot say which clip the artist wanted.

## Try it on a 3D rig

In this model the world orientation is the parent's rotation times the local rotation. Each channel uses shortest spherical interpolation between unit quaternions. See the glTF 2.0 [transform convention](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#transformations) and [spherical interpolation](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#interpolation-slerp). We compare that product with a single shortest interpolation of the world endpoints. Both start at identity in the sweep.

Repeat the 126 cases at five bank angles from −120° through +120°. The final world rotation is yaw about Y times bank about X. The nose is +X and the roof is +Y. At each added key set `local = inverse(parent) × desired world`. Keep the parent unchanged. The key instants divide the clip evenly.

| Local keys | Endpoint failures | Pose over 90° | Nose over 90° | Roof over 90° | Worst sampled pose |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 0 | 70 | 70 | 28 | 180.00° |
| 3 | 0 | 0 | 0 | 0 | 13.15° |
| 5 | 0 | 0 | 0 | 0 | 3.02° |

Every row covers the same 630 paths. For each we took the largest discrepancy at 17 evenly spaced times. A column counts a path once even if many samples cross 90°. The angle measures geometry only. For a direction, more than 90° means its projection on the intended direction has gone negative. No sample maximum tied the boundary within 0.000001°.

Two traps remain.

- **A correct nose can hide a flipped roof.** Run both 170° rotations about +X. The nose error stays zero. The midpoint roof error is 180°.
- **A middle key does not settle the rest of the clip.** The extra key removes all planar errors here. Every one of the 504 banked paths still differs somewhere, even with five keys. A sample maximum is a lower bound on the continuous maximum.

## Check one interval of your own

Use Python 3.10 or later from the repository root.

```sh
python -B -S studies/forecast/check.py --joint 170 170
python -B -S studies/forecast/check.py --rig studies/forecast/rig.json
```

Give `--joint` two signed angles from zero in degrees. For `--rig` copy [the example](rig.json) and supply two synchronized parent orientations and two local orientations. Use right-handed unit quaternions in X, Y, Z, W order. Each pair can start anywhere. The tool returns midpoint pose, nose and roof differences and one candidate local key for a short world turn. It rejects ambiguous half turns.

Mark the nose **and** roof in the actual artwork. Step through the last old frame, first new frame, midpoint and either side of any added key. Compare the exported poses with the signed turn or roll in the brief. Repeat with the production camera and any sprite snapping enabled. The model omits translation, scaling, easing, further joints, changing pivots and projection. A camera can hide a real reversal.

## Why one dot product flags a half turn

We derived this check after seeing the sweep. It applies to two layers of rotation at the common midpoint. Let $P_0,P_1$ be parent keys and $C_0,C_1$ local keys. Choose the signs within each pair so that $p=P_0\cdot P_1>0$ and $c=C_0\cdot C_1>0$. Now form $W_i=P_i C_i$ and $s=W_0\cdot W_1$. **Keep those signs until you inspect $s$.** Exclude zeros, where a shortest arc needs a direction.

Halfway along a short spherical arc, the result is the normalized sum of the aligned endpoints. Before normalization the two candidate midpoints are

$$
A=(P_0+P_1)(C_0+C_1), \qquad B=W_0+\operatorname{sign}(s)W_1.
$$

Expand $A$. The mixed terms $P_0C_1+P_1C_0$ have dot product $p+c$ with each of $W_0$ and $W_1$ because multiplication on either side by a unit quaternion preserves dot products. Thus $A\cdot W_0=A\cdot W_1=1+p+c+s$.

- If $s<0$, then $A\cdot B=0$. The two rotations differ by exactly **180°** even for tilted axes.
- If $s>0$, the dot product after normalization is $(1+p+c+s)/\sqrt{2(1+p)(1+c)(1+s)}$. Its square exceeds $1/2$ since $(1+p+c+s)^2-(1+p)(1+c)(1+s)=p+c+s+p^2+c^2+s^2+pc+ps+cs-pcs>0$. Twice the arccosine gives a midpoint difference **below 90°**.

A positive sign still allows substantial error. With zero target yaw, a 170° mount turn and 120° bank, the midpoint differs by **55.76°**. The sign tests one instant and says nothing about authorial intent.

Sources checked 30 December 2026. [Study](README.md) · [Experiment plan](joint-plan.md) · [Offline checks](check.py)
