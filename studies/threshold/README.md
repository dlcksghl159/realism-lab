# Glasshouse

[Watch 26 seconds](https://dlcksghl159.github.io/realism-lab/glass/film.html) · [Take a delivery](https://dlcksghl159.github.io/realism-lab/glass/) · [Clearance](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=timing) · [Sightline](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight) · [Run it offline](../../skills/realism-lab/scripts/glass.html) · [Source](../../web/glass/)

[![A green trolley carries a crate of oranges toward two brass posts. There is a small square sign in the greenhouse across the line.](glass.webp)](https://dlcksghl159.github.io/realism-lab/glass/)

The order is on the far side of a gate. Press **Space** once to send the trolley. A bent arrow calls for a second press. For a straight arrow, let it coast. Now turn off the copy of the sign at center, try the other side and ask which part of the game you would change.

A late turn might make you widen the opening. You could also move the sign, ease the deadline or fix a collision query. Replay a single order to find out which change would help. The trolley keeps moving through a contact so you can examine the whole path.

## One tick can change the answer

The crate is 1.20 m wide and 0.40 m deep. A trolley carries its center straight ahead at 1 m/s. The opening is 1.24 m. A press turns the crate through 60° in one second. Set time zero at the crossing of the center. Check the part of the crate that actually cuts the gate line.

| Start before zero | Closest time | Lateral gap | Check only at zero | Check every 1/60 s through zero | Continuous outer box |
| --- | ---: | ---: | --- | --- | --- |
| [37 ticks](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=timing) | −122.808 ms | **−0.418 mm** | Clear | Clear | Contact |
| [38 ticks](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=timing&press=-0.6333333333333333&t=-0.12936724961455454) | −129.367 ms | **+0.917 mm** | Clear | Clear | Contact |

The two shortcuts on the right each give the same answer for both orders. Move the observation times by half a tick, then try 36 ticks. The times when a controller can commit a move and the times when physics observes it are two separate choices.

[![A corner reaches a post early. Move the turn earlier still and the overhang happens clear of the gate.](sources/turn.svg)](sources/turn.md)

- [Cut a rectangle at the opening](sources/). Follow the corner to [derive the boundary](sources/turn.md). Touch counts as contact. In this geometry a turn that starts more than 621.98043 ms early clears. Starting much later can also clear the opening while breaking the order.
- [Compare a cast with the commanded rotation](engine/). Look at a rounded box, finite posts, two tick phases and recorded Godot queries. A fixed orientation changes the motion even over one degree. Preserve engine tolerances and a real disagreement when checking the result.
- [Check which input belongs to this order](clock.md). Pause, change speed and hold the action across the finish. Try both deadlines. Discrete test starts at 60 Hz are examples. A live press goes on the presentation clock.

### Check which corner the drawing shows

Set [the start to zero ticks](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=timing&press=0&t=0.12195363494833172). The closest instant is **after** the center crossing, at +121.954 ms. The **left** side overlaps by 0.586 mm. The right has 30.733 mm to spare. Our first close-up used the sign of the time to choose the post. The number was right while the marker could point into empty space.

Now we intersect both sides with the line at the chosen time. The larger outward reach picks the post. A tie can use either. [Direct edge checks](../../tests/glass-motion.mjs) verify the endpoint beside the number. The [browser test](../../tests/glass.mjs) moves the slider to zero and checks the painted area as well.

### What changes when the line has thickness?

[Pause at the drawing](https://dlcksghl159.github.io/realism-lab/glass/film.html#en/452). The two starts have [separate clocks](film/). The magnified distances refer to the middle of the brass. In the [actual mesh](metal/), the two visible rims can both be clear while a corner sits inside the strip.

## Which part of a sign do you need?

[![Enlarged masks for the two orders. The right sign exposes more of the stroke and loses all eight pixels of the outer tip.](ink/mirror.svg)](ink/)

Mirror the shoulder and the panel. Keep the arrow pointing right. The same portion of each panel shows through the opening. An isolated tip mask tells a different story.

| Change one thing | Look here | Keep this separate |
| --- | --- | --- |
| [Left](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight) or [right](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight&b=1) | Each exposes 240 of 400 panel pixels at 640 × 360. The tip goes from 9/9 to 0/8. | A center ray clears in both. Mirroring a panel leaves the symbol handed. |
| [Near plane at 0.10](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight&test=wall) or [0.45 m](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight&test=wall&b=1) | The renderer can clip the blocker and expose the entire panel. | The physical wall has stayed in place. |
| [16∶9](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight&test=crop) or [4∶3](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight&test=crop&b=1) | At the same height and lens, the narrow frame can lose the order before a turn must start. | An edit to the rule can change which end of the interval matters. |

[Ideal sightlines](camera.md) use corners and a thin wall. [Recorded masks](ink/) count samples in the rendered scene. The live close-up uses your current device. Vary resolution before accepting a repair. None of these measurements tells us who recognized an order.

## Choose the next test

Give a player two fresh symbols with similar outlines and opposite actions. Ask for the action, then the part they used to decide. Swap sides, reverse the order of conditions and record which symbol appeared, when the player committed, what the game received and whether the path cleared. Keep uncertain answers. Let the player choose a text alternative or stop. Keep practice and repeat attempts separate.

A player who names the order early and still hits the gate gives a reason to inspect the turn. If a centered repeat changes the chosen action on the same path, inspect the panel and the reading interval. One repeated sequence invites memorization. The demo cycles eight fixed orders and makes no attempt to measure recognition.

[Wheel contact](../rolling/) and [leaf geometry](../citrus/) use the same cart and plants. [Build and replay the checks](../../web/glass/#replay-the-checks).
