# The first step and the last bearing

[Try the rover](https://dlcksghl159.github.io/realism-lab/pivots/) · [First steps](steps.tsv) · [One-second holds](holds.tsv) · [Model](rover.py)

**Point down. Press A.** With A bound to the rover’s left, the first six pixels go to the right of the screen in this view. Reset before D. The first step goes six pixels left. The original [Brazilian question](https://gmbr.forumeiros.com/t22912-movimento-seguindo-o-mouse) is ambiguous about keys. We chose these bindings for [F10](../first-route/questions.tsv).

## Try it in a clear GameMaker room

Use a fixed step, a regular room instance with the sprite origin at its center and artwork facing right at zero. Start at rest. Keep the built-in [speed](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Asset_Management/Instances/Instance_Variables/speed.htm) at zero for this direct-position test. Initialize `bearing = 90` in Create. This is a proposed Step event using the [documented functions](reading.md#what-did-the-maker-mean-by-left). We ran the equivalent arithmetic in Python and JavaScript. We did not run GML.

```gml
var _tx = mouse_x;
var _ty = mouse_y;
var _side = keyboard_check(ord("A")) - keyboard_check(ord("D"));
if (point_distance(x, y, _tx, _ty) > 0) {
    bearing = point_direction(x, y, _tx, _ty);
}
var _angle = bearing + 90 * _side;
var _length = 6 * abs(_side);
var _dx = lengthdir_x(_length, _angle);
var _dy = lengthdir_y(_length, _angle);
x += _dx;
y += _dy;
if (point_distance(x, y, _tx, _ty) > 0) {
    bearing = point_direction(x, y, _tx, _ty);
}
image_angle = bearing;
```

- Use the same room cursor sample for both bearings. At [zero distance](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Maths_And_Numbers/Angles_And_Distance/point_distance.htm) keep the last bearing. Both side keys cancel. For artwork drawn facing up, subtract 90° when assigning [image_angle](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Asset_Management/Sprites/Sprite_Instance_Variables/image_angle.htm). Keep that art correction out of the movement.
- For a UI pointer, first invert the matching viewport and camera mapping. Check the room target against a fixed mark. Screen right can be a valid separate control scheme. A mirrored presentation changes which way actor left looks.
- With a wall, replace the direct position additions with one movement and collision solve, then face from the resulting center. Record request and result separately. Halving the allowed distance in our control kept the direction and cut six pixels to three. The original question’s pathfinding and collision mask remain untested. If rotating the sprite changes that mask, check contact again.
- Combine forward and side commands before the solve. With unit aim `f`, left `l` and analog inputs `a,b`, use `(a f + b l) / max(1, hypot(a,b))` for a unit speed cap. A forward component intentionally changes the perpendicularity test.

## What can a wrong answer pass?

In room coordinates X points right and Y down. From the center to the cursor let the unit vector be `f = (x,y)`. Left is `l = (y,−x)`. For a step `d`, record the signed components

```text
toward = x dx + y dy
left   = y dx − x dy
```

For A expect `(toward, left) = (0, 6)`, for D expect `(0, −6)`. A dot product alone accepts either side and a stopped actor. For an independent check, take the target angle as `atan2(−y,x)`, add or subtract a quarter turn and evaluate cosine and negative sine. Also pin the four cardinal answers by hand. After motion, compare the drawn nose with the line from the *new* center to the same target.

The [112 trials](steps.tsv) use eight bearings at 160 px, both keys and seven rules. Each row below gets 16 attempts. All seven rules gave opposite A and D displacements, including pairs of zero steps.

| Rule | Zero forward component | Length 6 | Correct step | Step and final bearing |
| --- | ---: | ---: | ---: | ---: |
| Actor left and right | 16 | 16 | 16 | 16 |
| Fixed screen X | 4 | 16 | 2 | 2 |
| Reversed keys | 16 | 16 | 0 | 0 |
| Copy X into Y | 8 | 8 | 4 | 4 |
| Previous heading | 4 | 16 | 2 | 2 |
| Turn only before moving | 16 | 16 | 16 | 0 |
| Mirror target X | 8 | 16 | 4 | 4 |

Two traps survived the first pass. The mirrored controller’s own `self_left` accepts all 16. The external room mark catches 12. Also, with the previous heading up, stale heading and fixed X give identical steps. In a [follow-up](check.py) point east, then south and immediately press A. The correct step is `(+6,0)`, fixed X gives `(−6,0)`, and the previous heading gives `(0,−6)`.

Turning only before the step leaves `atan(6/160) = 2.148°` of aim error. The extra bearing update fixes this particular miss. It still leaves a choice about range.

## Hold the key

Let `q` be the vector to a fixed target and `r` its length. Every step of signed length `h` along the current left tangent gives `q′ = q − h l`. The vectors are perpendicular, so

```text
r′² = r² + h²
r_final² = r_start² + speed² Σ dt²
```

Changing the sign of a step cannot cancel the gain. A long tick has a disproportionate cost. From 80 px at 240 px/s, one second ends at **91.214 px at 30 Hz**, 85.790 at 60 Hz and 82.946 at 120 Hz. Replacing fifteen 120 Hz ticks by one 125 ms tick gives 87.864 px. In each case every requested step was correct for a sidestep.

If the player expects a fixed orbit, choose its speed contract too. Put `θ = h/r`. The exact displacement for arc length `h` is

```text
d = q (1 − cos θ) + r l sin θ
```

Projecting the tangent endpoint back to the circle instead turns by `atan(h/r)`. The two preserve range and change speed differently. Here is the tightest circle at 30 Hz, measured against 240 px of arc on a 24 px radius. We sum signed angle changes across the wrap.

| Rule | Range after 1 s | Short of intended turn | First step toward target |
| --- | ---: | ---: | ---: |
| Tangent | 49.960 px | 202.746° | 0 px |
| Project endpoint | 24 px | 19.909° | 1.232 px |
| Exact arc | 24 px | 0° | 1.321 px |

A finite nonzero step perpendicular to the initial bearing cannot also stay on the circle. Pick the intended behavior before treating radial drift as a defect. These [36 paths](holds.tsv) have a stationary target and no obstacles. A moving cursor changes the center. A collision query along a chord can miss the swept arc. At tiny radii a single update can span more than half a turn, defeating a shortest-angle measurement. Cap the turn or carry the angle explicitly if that matters.
