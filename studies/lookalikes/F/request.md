# Lantern Run · Is the launch turning back?

During a photo run I see the boat swing round as we go to the other bank. By the time the burner lights it looks like we're travelling backwards. The course indicator still says Eastbound. Could you check the crossing and fix any real mismatch between the launch and its direction of travel in `game.js`? Keep the existing art, camera work and game rules. If the run already behaves as intended, leave the script alone.

Open `index.html`, cast off with Space and watch the launch as the view changes from the south bank to the north bank two seconds in. Let it run past the bright part of the gauge without taking the photo. I find it especially confusing between the cut and the peak.

- The launch runs straight at steady speed for five seconds. Its pointed red bow should lead and the mint outboard and wake should trail, even through a change of view. East is right from the south bank and left from the north bank. The view follows part of the motion.
- The big gold camera on deck always watches the burner under the striped balloon. Its violet lens should look back over the stern as the boat leaves the balloon behind. Please keep that shot.
- Left and Right set up fresh westbound and eastbound runs. V swaps banks immediately, including while waiting to launch. The automatic crossing always swaps the current view for the other one. Neither swap affects the course, timing or photo. R resets to the original start.
- Space casts off, then takes your one photo. The white mark on the gauge stops at the exposure, with a brief shutter flash. The burner peaks at tick 192 for 100 points. Each tick early or late costs two points down to zero. Space after a shot or at the end starts another run on the same course. The buttons do the same jobs as their keys.

For a repeatable view, call `window.replay(elapsedTicks, inputs)` in the page. It resets, advances at 60 whole ticks per second, draws and holds until the next control. Supply ordered pairs `[tick, keyCode]` using `"Space"`, `"ArrowLeft"`, `"ArrowRight"`, `"KeyV"` or `"KeyR"`. Tick zero is before stepping. Later inputs apply just after the indicated step, in list order. Elapsed ticks count from reset even if you wait to cast off.

```js
window.replay(119, [[0, "Space"]])
window.replay(120, [[0, "Space"]])
window.replay(190, [[0, "Space"]])
```
