# Last contact

In our 2D boat game, a tug sails out of sonar coverage and its hollow pin keeps moving with it. Sometimes that pin just disappears when the engine unloads the tug. A click can even send a follow order into unscanned water. Live ships look and select correctly.

Please fix only `game.mjs`. A pin should show the last **observed** cell and hull until it fades out. Hidden movement, sprite changes and unloading must have no effect. A fresh sweep of that old cell clears the pin immediately if that ship is gone. Seeing the same ship elsewhere replaces its old pin. Show a single pin per ship.

A hollow pin sends a search order to its displayed cell. Only solid pins can send follow orders. Keep the documented fade, drawing order, hit areas and API, including when pins overlap. How you keep track of sightings is up to you.
