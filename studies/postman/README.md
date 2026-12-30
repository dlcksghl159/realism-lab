# Thimble Post

[Play the route](https://dlcksghl159.github.io/realism-lab/postman/) · [Save this single HTML file for offline play](index.html) · [Plan before measurement](plan.md) · [Timing data](timing.tsv)

Tap **Right** and release immediately. The magpie walks a full square. Two thread charges rise from the bobbins at the same time. At the destination, the left number’s slot draws a refund above the bird. Take another step while that refund is still rising.

[![Two moments in one step. The bobbins show −1 and −2. The bird lands one tile farther right with +1 above its cap.](postcard.png)](https://dlcksghl159.github.io/realism-lab/postman/)

Choose **Study a step**. Keep the 18 missing frames and drag to **483 ms**. Switch between these three treatments at that exact time.

| After a delay | Where is the bird? | Where is the refund? |
| --- | --- | --- |
| Keep the deadline | On the new square after only two poses | Above the bird |
| Delay only the bird | Still walking | Already over the destination |
| Wait for all four poses | Still walking | Due when the bird lands at 683 ms |

For this untimed puzzle, wait for the whole turn. **That costs another 200 ms before the next move** in this example. A game with an external deadline might need to keep that deadline and communicate a skipped action with a lasting arrival mark. Drawing four sprites to one back buffer during catch-up gives the player only the final composite.

## Play on the cloth

Use the arrows, WASD or an adjacent square. Spend three thread to move, recover one on plain cloth or five on a fresh letter. Collect all four corner letters. With fewer than three thread left you can undo a step. Press U to undo, R to restart or F for full screen where supported. **Skip movement** starts on for reduced motion. The study can be stepped manually. Opening it pauses the route.

The magpie, spools and landscape are original pixel drawings. The irregular joins above the regular grid take inspiration from Korean **조각보**, cloth pieced from remnants. [박윤미’s encyclopedia entry](https://folkency.nfm.go.kr/topic/detail/10170) describes how scraps shape the composition. The [National Museum of Korea’s collection record](https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?relicId=205909&schM=view&searchId=search) gives a physical example. No museum image or sprite sheet is embedded.

## Two questions that a screenshot of the end can miss

In [Valentio’s Spanish report](https://es.stackoverflow.com/questions/22630/como-puedo-crear-animaciones-de-sprites-en-un-juego-grid-based-en-love2d), four taps were needed for a 32 pixel tile. The answer’s persistent movement flag is useful. A key held at a periodic poll and a press that ended before that poll are different inputs. Capture the press once, validate the destination and finish independently of release.

In [손봉호’s Korean report](https://www.inflearn.com/community/questions/1677418/text-object-%EC%95%A0%EB%8B%88%EB%A9%94%EC%9D%B4%EC%85%98-%EC%9D%B4%EC%8A%88), animated text kept using one position. The author tried fading in place. That recovers placement while losing the lift. Save the hit position with the event. Give the reusable animation control over displacement and opacity.

These are the starting symptoms behind [F07 and F03](../first-route/rubric.tsv). They motivated a new scene. The reports alone cannot identify every binding, script or clock in either project.

## One move has three times

1. **Receipt of input.** A legal press while idle records the two tiles and direction. Ignore releases, key repeats and attempted turns while walking. Reject an edge without spending. The test also tries a quarter-tile rule, which stops 24 pixels short, and an instant jump, which lands correctly with zero walk poses.
2. **Turn time.** At age zero spend one thread on the left and two on the right. At the first crossing of 480 ms, retire both labels, commit the destination once and issue the new receipt with a birth time of 480 ms. Preserve any excess age in the drawing. A callback at 486 ms draws a six-millisecond-old refund.
3. **Drawing opportunities.** An animation loop can advance through several keys between drawings. [LÖVE 11.5 processes events, updates time, calls update and conditionally draws and presents](https://github.com/love2d/love/blob/11.5/src/modules/love/callbacks.lua#L129-L168). [Phaser 3.90 exposes a choice about missed frames](https://github.com/phaserjs/phaser/blob/v3.90.0/src/animations/AnimationState.js#L204-L212). [HTML rendering opportunities](https://html.spec.whatwg.org/multipage/webappapis.html#rendering-opportunity) can depend on load and visibility. Our counts concern calls that can submit a drawing. Physical display and recognition need separate observations.

Let `a` and `b` denote tile centers in art pixels. For a walk age `p` in milliseconds, use

```text
u        = clamp(p / 480, 0, 1)
progress = round(32 × u)
center   = a + sign(b − a) × progress
pose     = 1 + floor(p / 120)       for 0 ≤ p < 480
```

At 480 ms draw the resting pose at `b`. Quantizing the positive distance before applying direction keeps left and right symmetric on half-pixel ties. Four torso, tail and satchel keys work over the moving root. A stance foot stays on one world contact while the other swings. For example, across distances 8 through 24 the second foot’s along-track offset is `16 − progress`. Its sum with the root stays 16. A [Japanese Unity comparison by kamioka-zap](https://qiita.com/kamioka-zap/items/f532d4566fa512b41f53) separates holding a pose from reducing source keys. Its uneven holds motivated a transfer test here.

### A bound that survives one bad frame

For scheduled callbacks `w[i]` after acceptance, the elapsed rule samples `p[i] = w[i]`. The capped rule starts `p[0] = 0`, then adds `min(w[i] − w[i−1], cap)`. The live route places the first pose immediately and holds it through the first callback. During an interruption the route waits. Its clock also stops while hidden or in the study.

To cover an interval `[a, b)`, look at the **first** sample reaching `a`. Its predecessor is strictly below `a`. If the increment is at most `b − a`, that first sample must still be below `b`. Start at zero and keep drawing until arrival. A cap no larger than the shortest pose therefore gives every pose at least one callback. A 120 ms cap can skip an 80 ms pose. One callback can still be too brief to read.

### How much time did it cost?

At 60 Hz the comparison skips the first 18 callbacks due at or after 120 ms. For offset zero, the last drawing before the gap is at 116⅔ ms. The next is at 433⅓ ms. The elapsed walk jumps from pose one to four. The capped walk reaches 236⅔ ms, just inside pose two. The following callback already enters pose three.

| 60 Hz, 64 offsets | All four poses | Early refund | Ready at 560 ms | First drawn landing, ms |
| --- | ---: | ---: | ---: | ---: |
| Gap after the action, whole turn capped | 64 | 0 | 64 | 483.33–499.74 |
| Gap at 120 ms, elapsed | 0 | 0 | 64 | 480.21–496.61 |
| Same gap, courier capped | 64 | 64 | 64 | 683.33–699.74 |
| Same gap, whole turn capped | 64 | 0 | 0 | 683.33–699.74 |

In the split case the game can accept a new press before the walking picture has caught up. The 560 ms press is a probe, with ties accepted after processing that callback. Even with the gap after the action, **12 of the 64** split cases put the refund ahead. Elapsed time starts at acceptance while the capped walk starts on its first drawing callback.

The full grid has seven rates, 64 offsets and four gap positions per policy. Rates are 5, 8, 10, 24, 30, 60 and 120 Hz. Remove `ceil(0.3 × Hz)` slots at or after 0, 120, 480 or 2,400 ms. The last gap is the matched control. The deleted time varies with rate. Each offset is `k/64` of a period for `k` from 0 to 63.

| Rule across 1,792 schedules | All four | Early refund | Ready at 560 ms | Latest landing, ms |
| --- | ---: | ---: | ---: | ---: |
| Elapsed | 748 | 0 | 1,101 | 1,078.13 |
| Cap courier only | 1,792 | 1,135 | 1,101 | 1,396.88 |
| Cap whole turn at 120 ms | 1,792 | 0 | 326 | 1,396.88 |
| Uneven holds, cap at 120 ms | 1,280 | 0 | 326 | 1,396.88 |
| Uneven holds, cap at 80 ms | 1,792 | 0 | 256 | 1,796.88 |

The uneven walk holds for 160, 80, 160 and 80 ms. Slowing to its shortest hold recovers 512 walks and loses 70 eligible probes. Low rates and long gaps are intentional stress cases. Counts give no estimate of player frequency or preferred pacing.

An early refund count of zero can hide an invisible refund. The elapsed rule misses both initial charges in 75 schedules and the entire refund in 48. The whole-turn rule submits every label. As an extra check after the planned grid, the first refund sample under the 120 ms cap is already up to **115 ms** old, about 8.44 pixels into its rise. To require an exact first picture at the origin, give a new visual its own first-sample clock and recheck the number of overlapping slots.

## A reusable path with a fresh origin

The two initial art anchors are `(32, 94)` and `(256, 94)`. After moving right from the center, the third is `(176, 94)`. In the study try **Rise from one spot**, **Fade in place** and **Reuse the old position**. The last error leaves the first two labels looking correct.

For saved event point `q` and birth time `s`, define `u = (turnTime − s) / 480`. While `0 ≤ u < 1`, draw

```text
position = project(currentView, q) + (0, −20 × u × (2 − u))
opacity  = 1 − u²
```

This canvas has positive Y down. Halfway through, every amount is 15 art pixels above its own projected point at 75% opacity. A packet carries the point, amount, birth time and identity. On return to the pool, retire the slot only if it still holds that exact packet. Expire before issuing at the same timestamp. A fresh step can overlap the last refund, so **three live slots** are necessary here. A two-slot test rejects the second charge. An old completion arriving after reuse must leave the refund alive.

### Try a different camera

For `project(q) = z R(q − c)` the requested motion stays vertical and 15 art pixels long at the midpoint. We used three zooms, three quarter-turn orientations, two pans and two source motions. A stationary view and a stationary source conceal separate bugs.

| Midpoint treatment | Misplaced out of 36 | Maximum error, art px |
| --- | ---: | ---: |
| Project the saved event first, add the rise | 0 | 0 |
| Freeze the initial projected position | 18 | 83.52 |
| Follow the moving target | 18 | 35.78 |
| Apply rise before zoom and rotation | 32 | 45 |
| Fade at the origin | 36 | 15 |

For the third failure the offset error is `15 √(1 + z² − 2z cos θ)`. At double size and 180° the number travels 30 pixels down instead of 15 up. Following a target can be right for a nameplate. This receipt records a particular hit. The transfer uses exact 2D projections before pixel rounding. It excludes perspective, viewport clipping and readability over other effects. In the game a moving bird can cover a previous refund. A number can briefly hide part of the next tile.

## Put it in an engine

These are integration sketches. Only the Python model and browser game were run here.

### LÖVE 11.5

The [keyboard event includes the repeat flag](https://github.com/love2d/love/blob/11.5/src/modules/event/sdl/Event.cpp#L206-L214). Use a key event for the decision, `love.update` for the local turn and `love.draw` for one picture. Supply `drawBird(direction, pose, x, y)` with your art, using pose zero for rest. The coordinates below are tile centers. Microseconds keep the clip boundaries integral.

```lua
local dirs = {left={-1,0}, right={1,0}, up={0,-1}, down={0,1}}
local col, row, face, walk = 2, 1, "right", nil

function love.keypressed(key, scan, repeated)
    local d = dirs[key]
    if repeated or walk or not d then return end
    local x, y = col + d[1], row + d[2]
    if x < 0 or x >= 5 or y < 0 or y >= 3 then return end
    face = key
    walk = {x=x, y=y, age=0, first=true}
end

function love.update(dt)
    if not walk or not love.graphics.isActive() then return end
    if walk.first then
        walk.first = false
        return
    end
    local us = math.floor(dt * 1000000 + 0.5)
    walk.age = walk.age + math.min(us, 120000)
    if walk.age >= 480000 then
        col, row, walk = walk.x, walk.y, nil
    end
end

function love.draw()
    local x, y, pose = 16 + col * 32, 16 + row * 32, 0
    if walk then
        local offset = math.floor(32 * walk.age / 480000 + 0.5)
        x = x + (walk.x - col) * offset
        y = y + (walk.y - row) * offset
        pose = 1 + math.floor(walk.age / 120000)
    end
    drawBird(face, pose, x, y)
end
```

Put obstacle checks before accepting. In a fixed-step engine, several updates can feed one drawing. Apply the presentation bound once per drawing opportunity. For an externally timed simulation, keep the authoritative clock and choose which pictures and cues can be delayed.

### Unity 2D

Use one prefab definition with a live instance per simultaneous label. Give the outer `HitRoot` its saved position and bind only the `Glyph` child’s local offset and opacity in the reusable clip. Inspect **every** position track in the [Korean Animation window guide](https://docs.unity3d.com/kr/6000.0/Manual/animeditor-AnimatingAGameObject.html). [Sampling a clip replaces its animated properties](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AnimationClip.SampleAnimation.html). On checkout reset text, child offset, alpha and playhead before showing the first frame. [Animator.Play](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Animator.Play.html) accepts a normalized start time. Use a fresh identity on each [pool checkout](https://docs.unity3d.com/kr/6000.0/ScriptReference/Pool.ObjectPool_1.html).

Parent scale and rotation affect [local position](https://docs.unity3d.com/kr/6000.0/ScriptReference/Transform-localPosition.html). For a constant screen-pixel rise on a Screen Space Overlay canvas, the following alternative composes both terms in code. The slot is a direct child of the overlay layer. Keep layout and animation tracks off the position this function writes. Capture `hit` once and sample after updating the camera.

```csharp
static bool Place(Camera cam, RectTransform layer, RectTransform slot,
                  CanvasGroup ink, Vector3 hit, float ageSeconds)
{
    float u = ageSeconds / 0.48f;
    if (u < 0 || u >= 1) return false;
    Vector3 p = cam.WorldToScreenPoint(hit);
    if (p.z <= 0) return false;
    p.y += 20 * u * (2 - u);
    if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(
            layer, p, null, out Vector2 local)) return false;
    slot.localPosition = new Vector3(local.x, local.y, 0);
    ink.alpha = 1 - u * u;
    return true;
}
```

Unity’s [screen Y points up](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Camera.WorldToScreenPoint.html). Use `null` for the [overlay conversion](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/RectTransformUtility.ScreenPointToLocalPointInRectangle.html). Its return value checks the plane. Test screen bounds separately. Hide a failed projection, then release on expiry under the matching identity.

## Reproduce

From the repository root, the first command uses Python 3.10+ with its standard library. It reads [the reference rows](timing.tsv) and writes nothing. The optional flags send grouped or individual rows to standard output.

```sh
python -B -S studies/postman/check.py
python -B -S studies/postman/check.py --rows
python -B -S studies/postman/check.py --samples
```

[The replay](check.py) uses 192 ticks per millisecond, enough for all seven periods and their 64 offsets. It also checks 12 input traces, 12 label events, the camera cases and 408 distinct route states. Winning lengths are 11 and 13. For a shortest route from the center try `LLUDDRRRRUU`. The extra per-sample column `refund_age_ticks` has a dash when no refund was submitted.

The optional [browser test](browser.mjs) uses the repository’s Playwright and installed Chromium with the network disabled. Add `--postcard` to replace the two-image illustration using replay indices 7 and 29 without a gap.

```sh
node studies/postman/browser.mjs
```

Checked in Chromium 145 with Playwright 1.58.2. The test samples number pixels, checks all four directions, tries a held key, reset and undo, exercises 24 replay settings, and checks touch and layout at six viewport sizes with 100% and 200% root text. Among 24 within-direction pairs of isolated pose drawings, the smallest silhouette difference was 44 art pixels. This distinguishes the drawings. It says little about what a player can read in motion. The browser checks include emulated touch and one walk on browser time. Physical phones, display timing, assistive technology and player performance remain untested.

### Change languages during a step

Open the [Korean edition](https://dlcksghl159.github.io/realism-lab/postman/?lang=ko), take a step and switch languages. The receipt should still name the same square and amount. Change views to review the step. The controls should keep your choices and the clock should stay put while paused.

The [language test](../../tests/postman-language.mjs) holds the third pose. In Chromium, Firefox and WebKit the canvas pixels matched throughout all nine language selections within each browser. The game also kept the same landing, label positions, refund and replay cursor. We checked two views, seven widths and two root text sizes in nine languages, 252 layouts per browser. This checks state and fit. Fluent readers can still find ambiguous language.

Run `node tests/postman-language.mjs` with the local site on port 4178. Use `LAB_URL` to change the site and `LAB_ENGINE` to select another browser.

Original code is under [MIT](../../LICENSE). Original study text, illustration and game art are by Realism Lab under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
