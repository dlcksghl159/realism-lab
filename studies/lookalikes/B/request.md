# Gullwing Post · Check the award on the way out

I sent the parcel with Pip on the first flight and got full points. After the planes passed each other I could still see gold over the red light. For a moment it looked like Kit had picked up Pip’s award. Please check the whole flight and fix any incorrect handoff. Leave the behavior intact if the marks are doing their jobs. Only change `game.js`.

## Reproduce

Open `index.html` fresh. Launch with **Space** or the middle button. Press **F** when the envelope on Pip’s red plane lines up with the red lighthouse. Watch both planes until they stop. **J** sends with Kit’s blue plane instead. The two colored buttons do the same jobs as the keys.

For my flight, run `window.airmail.replay(96, [[96, "f"]])` in the console, then `window.airmail.resume()`. To inspect a later moment, change the first number and keep the same send.

## What should happen

- One parcel per flight. The first send counts, even on a miss. The envelope’s center must be horizontally inside the matching beam, including its edges. A centered send earns 100 points. Accuracy falls off toward the edges. Keep the score and early or late feedback.
- A hit gives that pilot **one winged gold star medal**. It sits just above the cockpit from the send through the last frame. It stays with that pilot wherever the planes go.
- The round **check mark with cancellation lines** belongs at the delivery beam. It stays there through the finish. Either plane can light up either beacon on a flyby. Keep these effects, both flight paths, the timing and the artwork.
- A miss or an unsent parcel earns neither mark. **Space** starts a new flight at any time and clears the previous result. The wind blows east on the first launch and changes direction each time you launch again.

## Replay controls

`window.airmail.replay(tick, sends = [], direction = "east")` starts a fresh flight and holds it at the requested whole tick, from 0 through 464 at 60 ticks per second. Use `"east"` or `"west"`. Each send is a pair like `[96, "f"]` or `[120, "j"]`, ordered by tick. A send sees the positions at its tick. Later entries beyond the requested tick have no effect.

You can also send with the normal controls at a held tick. The picture stays paused until `window.airmail.resume()` or another launch.
