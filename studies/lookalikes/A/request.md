# Koi Courier · Check the highlights on the return leg

A playtester flew through the right lantern at Dawn and turned back. They thought the ivory crescent and dot had jumped across the koi. Several marks look alike here. Please check the turn, correct any lighting error you can reproduce and keep the intentional motion. Leave the build alone if it already follows the art direction. Only edit `game.js`.

## Art direction

The round turquoise window should always have a bright ivory crescent high on the side facing the sun, with a small matching dot beside it. The sun stays put during a flight. The painted cheek and fins turn with the hull. A newly lit lantern can warm the brass rim while it's close. Keep those details, the flight controls and the scoring intact.

## Reproduction

1. Open `index.html` and choose **Dawn**. Hold Right until the first lantern lights and the window moves just past it.
2. Switch straight to Left. Watch the turn and the glide back toward the middle.
3. Try **Dusk** as well. Each sky button starts a fresh flight. **Restart** keeps the current sky.

Fly with the arrow keys or tap a destination. The clock runs from the first move until you've approached all three lanterns in any order. Each one lights once and floats up. The diamonds at the bottom count the lamps.

For a repeatable view, run this in the browser console.

```js
replayFlight('dawn', [{ keys: 'R', ticks: 76 }, { keys: 'L', ticks: 30 }])
```

`replayFlight(sky, moves)` starts over at `'dawn'` or `'dusk'`. Each move lasts a whole number of ticks at 60 per second. Use `keys` with letters `L`, `R`, `U`, `D` in combination, or use `to: [x, y]` for one tap in the 1080 × 600 canvas, measured from the upper left. A move with just `ticks` releases the keys and leaves any tap destination in effect. Steering with keys cancels a tap. Omit the moves for the starting view. The last frame holds until you steer or start a new flight.
