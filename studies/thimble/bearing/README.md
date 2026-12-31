# The first drawing after a turn

Thimble runs right. Press left. A version that turns one tick late faces the requested way in 552 of 576 drawings and **misses the first drawing every time**.

Check the first drawing against the command. Then check the planted boot.

[Study plan](../plan.md) · [Measurements and replay](method.md) · [Small JS functions](../../../skills/realism-lab/scripts/bootstep.mjs) · [Build the mouse](../studio/)

## Which way did we ask the mouse to face?

We tried all 24 starts in profile, checking the first leftward drawing and the next 23. Right turns gave the same counts.

| While moving left | Correct first drawings out of 24 | Correct drawings out of 576 |
| --- | ---: | ---: |
| Show the left run immediately | 24 | 576 |
| Turn one tick later | 0 | 552 |
| Run the right-facing poses backward | 0 | 0 |
| **Ask for backpedalling**, show those same poses | 24 | 576 |
| Backpedal until both boots are up, then face left | 6 | 486 |

The mouse steps left by 2.25 mm on a board moving right by 3.50 mm each tick. The camera follows by 0.40 mm. On screen the mouse goes **right**. Mirror the view and both the command and the pose should reverse on screen. Account for any flip already in the sprite sheet.

## Can you trust the nose?

![Three views of tick 3. The correctly turned mouse can project a leftward nose arrow. An incorrectly turned mouse can project a rightward arrow through the back of its head.](nose.webp)

At 84° from profile, a right-facing mouse projects its nose **left** of its head pivot in all 24 poses. Turn the toy the wrong way and the nose passes our direction test in 14 poses. The other ten are too close to call. In **all 24** wrong poses something blocks the ray to the nose.

We required each projected arrow to span at least one pixel horizontally. At 90° both directions are ambiguous. Requiring the ray to hit the nose first would also discard 20 of 24 correct profile poses. **Check the body's forward axis separately.**

## What stays planted?

![Six occupied floor cells stay put through a 4.50 mm modeled slide. A different pose holds the center and shifts the cells. From above, the 3D boot changes lanes.](slide.webp)

**For a sprite, change the pose before reflecting it.** At tick 3, mirroring moves the planted center from 2.25 mm ahead to 2.25 mm behind. Mirror tick 5 and it lands back on the mark. Reflect the pivot too. For this run, take `(8 − tick) mod 24` at the turn, then advance. Advance first and the center slips 4.50 mm on interior contacts.

We counted cells at least half opaque on the desk row of the [finished sprite](../windows/). Integer placement hides the first error on that row and shifts the occupied cells in the second case. Move the draw position a quarter pixel right and **the two outcomes reverse**.

**For a 3D turn, choose which boot matters.** Yaw the toy half a turn at tick 5. The same boot lands 12.56 mm away across the desk. At tick 17 the other boot takes over. The center lines up, but toe and heel trade places. A quarter tick later the outline overlaps better while the center slips.

**If the same shoe must stay put**, play backward to the first airborne drawing. Then turn. Here that keeps the root moving and rejoins the immediate turn's pose schedule. It costs one to nine drawings facing the old way when a boot starts down.

Jumping straight to an airborne drawing scores zero slide in the following stride. It also drops all 18 starting contacts. Count the contacts you lost.

These are measurements on one toy and its drawings. We did not test what players notice. [Check the timing, ankle reach and camera limits](method.md).
