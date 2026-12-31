# Snow Post

[Jump the rooftops](https://dlcksghl159.github.io/realism-lab/upbeat/) · [One-file edition](../../skills/realism-lab/scripts/upbeat.html) · [Play three takes without labels](https://dlcksghl159.github.io/realism-lab/upbeat/#en/blind)

A courier, two roofs and one landing tick. Try the normal jump before moving the peak pose. The game keeps its original flight. Changing **Pose only** moves the gesture. Changing **Whole body** also changes the drawn height. The little arcs on the buttons illustrate timing and do not describe the collision path.

## See a difference in one frame

Open [the rise](https://dlcksghl159.github.io/realism-lab/upbeat/#en/line/U/cubic/body/60/15/1/0/15/116) and look just under the courier. The orange ring has cleared the mark. The blue diamond has not. [On the fall](https://dlcksghl159.github.io/realism-lab/upbeat/#en/line/U/cubic/body/60/41/1/0/41/121) the rule goes the other way. Switch to **Pose only** at the same instant. Watch the shape of the legs, the position of the marker and the status under the picture separately.

- The diamond follows the game. The ring shows the illustration. The center must reach or exceed the line. The small diagram separates them horizontally and scales the distance to the line to fit each test. Read the numbers to compare distances across tests.
- The results describe the moment of the crossing, even if you have scrubbed past it. Use **Go to line** to return to that pose. Tap the picture in Clearance to move the test, or set either value with its slider. Coordinates refer to a 960 × 540 drawing. On a phone, each touch pixel can cover several drawing pixels.
- The 60 Hz clock includes 12 ticks of preparation and 12 of recovery. Negative and positive offsets mark these regions. The peak pose is a timing anchor in the gesture. The head can reach its own maximum elsewhere. The marker is an invented rule for this lesson.
- Use the arrow keys for a tick at a time. Space activates the focused button or plays and pauses from the page. Escape pauses. Selecting a different speed changes the playback rate. It leaves the simulated tick numbers alone. Animation starts on request.
- **Blind test** shuffles all three poses with the cubic curve, a one-second flight and an unchanged path. Play each take from start to finish. Pick a favorite or choose no preference. Seeking straight to the end does not count. A link gives another visitor a fresh shuffle. Choices live only in the current visit. There is no score to beat.

[Published jump ratings](../../studies/upbeat/) explain why the unedited take stays in. [The numerical comparison](../../studies/upbeat/line/) covers three curves and 55 flight lengths. Neither study measured preferences for this particular character. A delayed callback can skip poses in a real browser. A step-by-step comparison can recover them.

## Rebuild and check

The [drawing module](roof/) and [pose clock](../../skills/realism-lab/scripts/retime.mjs) are already reusable separately. The build inlines all the local art, logic, styling and nine language files into identical Pages and skill copies. A running page needs no service, storage, tracking or network.

```sh
node web/upbeat/build.mjs
node web/upbeat/build.mjs --check
node tests/upbeat-clock.mjs
node web/upbeat/roof/check.mjs
node tests/upbeat.mjs --file
```

The browser checks use the project's Playwright setup. Remove `--file` and set `LAB_URL` to the site root to exercise the published bytes. The checks cover every aligned rule comparison, shuffle orders, a controlled clock, touch, keys, real playback, focus and labels, a denied clipboard, sharing, different widths and enlarged text. [Artwork credits and licenses](../../ATTRIBUTION.md).
