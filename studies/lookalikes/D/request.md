# Tidewire · Check the CONTACT light on final approach

A diver flagged a possible early green on Kelp Shelf. The clip ends with the copper tips apparently joined, GAP at 0.0 mm and the lamp green. We lost the input track. I can get almost identical pictures a few clicks apart.

Check the last stretch in both directions. Open `index.html`, select Kelp Shelf, use Feed four times, then Trim one click at a time. Try Ping near the end. Once seated, back off one click and try again. Fix any false indication in `game.js`. Keep a correct indication if the clip shows a legitimate connection.

## Service rules

The orange probe moves. CONTACT must be **amber for every open gap** and **green exactly at contact**, including after backing off and reseating. It changes with the move, without waiting for a ping. GAP shows millimetres to the nearest tenth, rounding halfway up. The oblique view can make separate tips look joined. Keep the camera, artwork, guide marks, lamp colours and rounded display.

| Station | Cable marker | Starting gap | Feed stop |
| --- | ---: | ---: | ---: |
| Kelp Shelf | 784 m | 4.04 mm | 0.04 mm |
| Blue Trench | 1488 m | 5.08 mm | 0.08 mm |

- Feed (`F`) closes up to 1 mm per press, stopping at the listed gap. It does nothing at or inside that stop.
- Trim (`→`) closes 0.01 mm. Back (`←`) opens 0.01 mm. Neither can travel beyond contact or the starting gap.
- Ping (`Space`) sends a sonar pulse and shows a check only at contact. An open circuit gives a red cross. The result stays until the probe moves or the station resets.
- Use the buttons or tap the keys once per move. `R` resets. Selecting a station (`1` or `2`) starts it fresh.

## Replaying a run

In the browser console, for example,

```js
window.tidewire.replay("shelf", ["feed", "feed", "feed", "feed", "trim", 12, "ping"])
```

The first argument is `"shelf"` or `"trench"`. Each call resets that station, applies the list in order and holds the resulting frame. Supply `"feed"`, `"back"`, `"trim"`, `"ping"`, `"reset"` or a station name. A nonnegative whole number advances the scene that many ticks at 60 ticks per second. An omitted list gives the start frame. Live input resumes play. Keep these controls and replay behaviour.
