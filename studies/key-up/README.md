# Why did the second jump disappear?

Tap Jump twice. Every rule finishes with Jump up. One loses the second jump. Another gets every start right but cuts some holds short. To catch it, **hold keypad 7 and tap the separate Home key**.

## Where the test came from

In [a Spanish interview, page 118](https://reunir.unir.net/bitstreams/b4d61f2a-b1d0-4bfb-b83d-e269831a219b/download#page=118) for [Jorge Rebate Serrano’s study](https://reunir.unir.net/items/c725bec8-ae9f-4687-89be-cb168cd9ab3b), M. describes moving with the arrows, jumping with keypad 0 and crouching with Ctrl.

Separately, [a VoiceAttack developer, reply 5](https://steamcommunity.com/app/583010/discussions/0/4693405960868224677/) pressed keypad 7. A command pressed Shift virtually. The release arrived as Home. VoiceAttack still counted 7 as held and ignored the next press as a repeat.

We tried that failure on both bindings using **synthetic events**. The 0 and Insert case is our extension. We tested no player, device or live application.

## Two ways to lose a hold

Bind Jump to keypad 7. Its [position code](https://www.w3.org/TR/uievents-code/) stays fixed while its reported name can change.

- **Digit** accepts a down or up named 7.
- **Either** also accepts an up named Home.
- **Code** accepts only events from the bound position.

All three ignore downs while held. A and B start idle. A dash means no change. A repeat arrives as another down. Only rules marked “repeat flag” can identify it directly.

| Step | Source | Name | Wanted | Digit | Either | Code |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | Numpad7 down | 7 | start | start | start | start |
| A2 | Numpad7 up | Home | end | - | end | end |
| A3 | Numpad7 down | 7 | start | - | start | start |
| A4 | Numpad7 up | 7 | end | end | end | end |
| B1 | Numpad7 down | 7 | start | start | start | start |
| B2 | Home down | Home | - | - | - | - |
| B3 | Home up | Home | - | - | end | - |
| B4 | Numpad7 repeat | 7 | - | - | start | - |
| B5 | Numpad7 up | 7 | end | end | end | end |

Digit misses A2, so A3 looks like a repeat. Either ends the jump at B3 while 7 is still down. A reliable repeat flag prevents the extra start at B4. B3 is still wrong.

## What would a press counter miss?

Tap keypad 7 or 0 twice. Keep or change the first release name. Insert one press and release of the separate Home or Insert key in every legal position. There are 15 placements without a repeat and 21 with one repeat during the first hold. Also try each without the separate key. That gives 152 cases.

**Dedicated first** reserves a navigation release for a pending Home or Insert press. Otherwise it accepts either name. Cases can count in several columns.

| Rule | Missed next | Started on repeat | Ended early | Held past up |
| --- | --- | --- | --- | --- |
| Digit | 76 | 0 | 0 | 76 |
| Either | 0 | 8 | 64 | 0 |
| Either + repeat flag | 0 | 0 | 64 | 0 |
| Dedicated first | 20 | 0 | 10 | 30 |
| Code | 0 | 0 | 0 | 0 |

Either with a repeat flag starts at the right moments in every case. It ends early in 64. All five rules pass two ordinary taps, a hold with two repeats and the separate key alone. Change the initial down name too, and only Code starts the action.

**Try the reverse.** Hold the separate key to show a map. Across both pairs, matching by name closes the map early in 30 cases. Matching by position keeps the map correct in all 152.

## What happens on screen?

![The separate Home key can shorten a jump by 52.5 cm even with perfect repeat information.](arc.svg)

Give the boot 8 m/s upward and 4 m/s forward. Model it as a point. Subtract 20 m/s² on the way up while held, 50 after release and 24 on the way down. The same launch clears a 1.2 m barrier with the correct 350 ms hold. A release at 100 ms takes **52.5 cm** off the peak. The boot reaches the front face at a height of 0.9832 m.

The [calculation](height.py) passes events through the same two rules as B. It changes the release of Home from 25 to 348 ms in 1 ms steps. The keypad always comes up at 350 ms. A repeat arrives between them. Both rules record one jump. Position clears all 324 runs. Accepting either release name leads to contact in 218, up to and including 242 ms. At 300 ms both clear, but the smaller margin is just 19.48 cm.

For each stretch of constant downward acceleration `a`, add `v t − a t² / 2` to height and subtract `a t` from upward speed. Split exactly at release and the top. The path curves down throughout, so its lowest point over the barrier lies at either x = 1.2 m or x = 1.8 m. Compare both ends. These paths show free flight. A collision response would change the rest of the dashed path.

Run `python -B -S studies/key-up/height.py` to reproduce the calculation and verify the drawing.

## When is the replay too late?

Press keypad 7, then the separate Home. Both downs have codes. Each key comes up once, both named Home. Suppose **the first release lacks its code**.

If 7 came up first, Jump should end. If Home came up first, Jump should continue. Ignoring an unidentified 7 release leaves Jump held and costs the next press. The last code settles the order in hindsight.

Put both downs before a 16 ms tick. Move the first release through offsets 0 to 15 ms. Vary the gap between releases. Deliver events strictly before 16 ms, then sample Jump.

Compare keeping the last release code with keeping the first. Count offsets out of 16 where swapping release order gives **identical reports so far but opposite answers**. The counts also hold for 0 with Insert.

| Gap (ms) | Only last up identified | Only first up identified |
| --- | --- | --- |
| 1 | 1 | 0 |
| 4 | 4 | 0 |
| 8 | 8 | 0 |
| 16 | 16 | 0 |
| 24 | 16 | 0 |

The second release arrives too late when offset plus gap reaches 16 ms. Identifying the first up lets us infer the other by elimination in this two-key test. Zero means enough information is available. Simply discarding an unidentified up can still leave Jump stuck.

## What if the window loses focus?

Cancel an active hold so leaving the window cannot fire a charged shot. On return, a fresh press and a repeat can produce identical sequences of position codes. Try each with both keypad keys, once idle and once held at focus loss.

| On return | Fresh starts lost (of 4) | Repeats started (of 4) |
| --- | --- | --- |
| Clear | 0 | 4 |
| Wait if held at loss | 2 | 2 |
| Always wait | 4 | 0 |
| Clear + repeat flag | 0 | 0 |
| State on return | 0 | 0 |

All five match by position. Clear accepts the first down. Waiting ignores downs until release. A hold can start or end while away. The last two rules trust a repeat flag or wait only for keys known to be down on return. Every rule accepts the following clean tap.

## What to keep in a game trace

For a physical binding, keep the position **on both edges**. [Microsoft’s keypad example](https://devblogs.microsoft.com/oldnewthing/20260212-00/?p=112059) shows how keypad 0 with Num Lock off and dedicated Insert can share a virtual key. [Windows key-up messages](https://learn.microsoft.com/en-us/windows/win32/inputdev/wm-keyup) carry a scan code and an extended-key flag. Check what survives your engine’s input path.

Check when releasing Jump shortens a 2D ascent or whether a 3D grab survives a tap of the separate key. Record action changes, focus, repeat information and simulation tick. These counts cover constructed orders on one simulated keyboard. They cannot estimate frequency in play.

From the repository root, run Python 3.10 or later.

```sh
python -B -S studies/key-up/check.py
```

The [button model](action.py) receives synthetic reports only. The [offline check](check.py) verifies the controls and all four tables. Add `--tables` to print them.

Original code is [MIT](../../LICENSE). Original text and results are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Linked materials remain with their owners.
