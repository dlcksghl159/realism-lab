# Spool desk

Open [the single file](../../../skills/realism-lab/scripts/spool.html) in a browser.
The page starts in 3D and switches to the overhead drawing if WebGL 2 is unavailable.

## Compare one turn

Try a quarter turn. Switch between Grip and Center and watch the gold dot and the crosshair. In Grip the solver tries to keep the chosen point under your pointer. In Center the middle of the cap travels by the pointer’s displacement. The gold dot always identifies the same point on the spool. In 3D with Grip selected, raise the lift to 20 mm. The table limit prevents an exact match and a line shows the gap.

Append `#en/3d/grip/turn` or `#ko/2d/center/turn` to the file address to open a prepared comparison. The language token can be any filename stem in [text](text/). A camera switch repeats the prepared pick in the new view. Switching cameras during a live drag cancels it.

Drag the crosshair into the small dashed ring. Its position accounts for the grip and the turn. The foot must end within 6 mm of the empty stand’s center. A drag preserves the actual offset. Two taps give a centered landing. A miss restores the previous position and turn.

With the table focused, use the arrows to choose the point, Space to lift, left or right to choose a stand, Shift and an arrow to adjust by 1 mm, then Space to place. Escape cancels. For a boundary check, move 6 mm from the destination center and release. Try again at 7 mm.

## Source map

- [scene.mjs](scene.mjs) joins the two rooms, scales input from CSS pixels to the drawing buffer and projects the aiming marks separately from the art.
- [game.mjs](game.mjs) routes actual presses through [Pickup](../../../skills/realism-lab/scripts/pickup.mjs). Moving exactly 6 CSS pixels still permits a tap on the same item here.
- [carry.mjs](carry.mjs) uses [pin](../../../skills/realism-lab/scripts/pin.mjs) to solve both the visible pose and the lowered foot. Release uses a fresh sample. The default approach lowers to at most 3 mm over 100 ms. Users can compare full lift, full descent and a descent driven by distance. These are example settings for this table.
- [address.mjs](address.mjs) encodes settled poses in the fragment. Copy link includes a still selection and its local point. A live pointer identifier stays in the current page.
- [app.mjs](app.mjs) exposes `render_game_to_text()` and `advanceTime(ms)` for repeatable input checks.

## Build and test

Run from the repository root with the project dependencies and the chosen Playwright browsers available.

```sh
node web/spool/desk/build.mjs
node web/spool/desk/build.mjs --check
node tests/spool.mjs --file --browser chromium
node tests/spool.mjs --base http://127.0.0.1:4196/ --browsers chrome,firefox,webkit --wide
```

The server in the last example serves `docs/`. `LAB_URL` and `LAB_ENGINE` supply defaults. `LAB_GPU=1` selects the Windows D3D11 path for Chrome or Chromium. The suite exercises both cameras there and the overhead drawing in Firefox and WebKit. `--wide` checks 26 viewport sizes in all nine languages, seated and selected, at standard and doubled type.

The build writes identical pages to `docs/spool/index.html` and `skills/realism-lab/scripts/spool.html`. Both include the project, Three.js and font license notices.
