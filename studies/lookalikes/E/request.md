# Moonpost · Check the landing stamp at Lotus Pond

On a center jump I can see the post light up before the delivery result appears. From above, the rabbit already seems to be sitting on the pad by then. Is the violet stamp arriving on the right beat? Please check, correct any timing error in `game.js`, and leave behavior that already follows the rules intact.

## Reproduce

Open `index.html`. Hold **Space** or the jump button to charge. Release near the diamond at power 44. Watch the two lanterns and the violet ring around the right pad. **V** changes the view. **R** resets. You can also hold again after landing to start another delivery.

For a repeatable look, run this in the browser console.

```js
window.replay({ hold: 44, after: 68, view: 'high' })
```

Try consecutive values of `after` through 74. Each call starts over, holds for `hold` ticks, releases, advances `after` ticks and freezes the picture. Use integers from 0 to 72 for `hold` and 0 to 180 for `after`. The optional view is `'high'` or `'low'`. You can switch views on a frozen frame. Reset or start a new charge to return to live play.

## Rules to keep

- At 60 ticks per second, a charge of `q` gives a flight lasting `28 + q` ticks. Release is tick zero. The paws touch down on the last tick of flight. Power 32 through 56 delivers, with 41 through 47 scoring a perfect delivery.
- On a delivery, both lanterns glow gold as soon as the descending paws reach or pass bulb height, 1.10 units above the pad. They stay lit through the first eight ticks on the pad, counting touchdown.
- The violet stamp with its stars first appears at touchdown, together with the delivery result. It starts just outside the brass rim, stays centered on the pad at deck level, expands to about twice the pad radius and fades away over 24 ticks including touchdown.
- Misses splash down without lighting the lanterns or earning a stamp. Keep the jump, scoring, artwork, cameras and controls working in both views.
