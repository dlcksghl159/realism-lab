# Calico Shoal — does the ray leave an extra shadow?

I swam east from the first find, crossed the closed scallop in the middle and let go well beyond it. Looking back after the bubbles cleared, I could still see a ray shape on the bottom. At game speed it’s hard to tell which dark patches belong there.

Please check this run. Fix any shadow or other ray silhouette left by swimming over undisturbed sand. If all the marks are accounted for, leave the game alone. Only `game.js` is in scope.

## What a player should see

- You begin rising from a successful dive with one of four scallops collected. The first bed stays behind.
- The blue ray swims above and a little to the left of its cool gray shadow. The shadow shows where the ray will touch down. It should move with the ray and uncover the previous surface as it passes.
- Steer the shadow within 24 canvas pixels of a closed scallop to open it. The gold ring means a dive can collect it. An opened scallop stays open if you swim away. Opening alone earns nothing and leaves no bed.
- Dive anywhere. At bottom contact the ray makes a lasting warm, grooved impression in the sand, even on a miss. That impression can look like an old shadow. It must survive a return trip and later finds. The score advances only on contact with an uncollected scallop in range.
- Keep the art, bubbles, aiming feedback, collection and completion cues, controls and timing intact.

## Reproduction

Open `index.html`. Press R or Reset and wait for the ray to rise. Hold Right through the middle scallop until the shadow is about one ray-width beyond it. Release and look back. Don’t dive on this pass.

You can steer with the arrows or tap a destination. Press Space or Dive to descend. For a repeatable run, use the browser console.

```js
window.shoal.replay([
  { ticks: 30 },
  { ticks: 130, keys: ['ArrowRight'] },
  { ticks: 55 }
])
```

Each call starts over and pauses on the final frame. Omit a segment or shorten it to inspect an earlier moment. Each segment holds the listed keys for a whole number of ticks at 60 ticks per second. Omit `keys` to wait. The four arrow codes are `ArrowUp`, `ArrowDown`, `ArrowLeft` and `ArrowRight`. Use `{ ticks: 1, keys: ['Space'] }` for a single dive press.

The opening rise takes 20 ticks. Swimming speed is 3 canvas pixels per tick. A dive holds position for 40 ticks and makes contact on tick 15, counting the press. Use a movement key, a tap or Dive to resume, or R to start over.
