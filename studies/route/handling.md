# Why did that jump disappear?

[Drive the depot](https://dlcksghl159.github.io/realism-lab/route/) · [Controller recipes](../../skills/realism-lab/references/controls.md) · [First protocol](handling-plan.md) · [Delayed input protocol](delivery-plan.md) · [Results](delivery.json.gz)

A player taps jump just before reaching a platform. Did the device ever report the press? Did a frame sample it? Which simulation step owned it? Only then ask if the jump buffer should be longer. These are separate questions.

## Three ways to deliver one press

We simulated a ledge and a landing. Each press has exactly one intended result, including a possible rejection. A queued event can arrive after its intended step has already finished. All methods share a 120 Hz clock, a 12-tick buffer and 10 ticks of grace. No method can change a committed step.

| Method | What the game knows | Tick assigned |
| --- | --- | --- |
| State | Whether the button is down at the frame boundary | First tick at or after the first frame that sees it down |
| Receipt | Every delivered press and release | First tick at or after receipt at a frame boundary |
| Timestamp | Every delivered edge and its original time | First tick at or after that time, clamped to the first uncommitted tick |

First we placed all 2 ms pulses exactly on physics ticks. Across 888 episodes per method, 720 jumps should fire. Polling missed 254 and fired 15 on the wrong tick. Original timestamps got all 720 right. The clean 120 Hz polling run got all 60 right too. Its sampling phase was unusually kind.

We [fixed a second grid before running it](delivery-plan.md). Place the press at eight offsets *between* physics ticks. Keep each button down for 2, 12, 40, 90 or 180 ms. Deliver both edges with the same added delay. Feed the game at six rates with and without a 90 ms gap. 142,080 episodes per method include 115,200 intended jumps and 26,880 intended rejections.

| Added delay | Method | Right tick | Wrong tick | Lost jump | Extra jump | Right rejection |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 0 ms | State | 12,395 | 8,601 | 7,804 | 348 | 6,372 |
| | Receipt | 14,790 | 13,800 | 210 | 540 | 6,180 |
| | Timestamp | 28,800 | 0 | 0 | 0 | 6,720 |
| 5 ms | State | 6,536 | 14,130 | 8,134 | 562 | 6,158 |
| | Receipt | 7,720 | 20,570 | 510 | 820 | 5,900 |
| | Timestamp | 28,800 | 0 | 0 | 0 | 6,720 |
| 20 ms | State | 2,999 | 17,097 | 8,704 | 1,240 | 5,480 |
| | Receipt | 3,810 | 23,630 | 1,360 | 1,680 | 5,040 |
| | Timestamp | 15,620 | 12,920 | 260 | 530 | 6,190 |
| 60 ms | State | 1,170 | 17,041 | 10,589 | 2,237 | 4,483 |
| | Receipt | 1,470 | 23,640 | 3,690 | 2,880 | 3,840 |
| | Timestamp | 5,945 | 20,475 | 2,380 | 2,730 | 3,990 |

**What broke first.** A 2 ms press at 857.8125 ms, due on step 103, reached the 24 Hz loop after an added 20 ms. By the time it was processed at 916.67 ms the first uncommitted step was 105. It fired two steps late. With 60 ms of delay another press due at 128 reached step 135, past the last valid ledge step of 130. That jump disappeared.

**What survived.** Timestamping had at least as many right ticks and at most as many incorrect accept/reject decisions as receipt in all 240 paired groups. Across the full run 53,610 down edges were clamped. 6,365 of these still gave the intended jump tick because the landing was ahead. For holds of at least 90 ms the state and receipt methods agreed in this grid. Neither recovered the original time. A hitch can leave more steps uncommitted and improve *tick ownership* while making the screen take longer to respond. Never optimise for this number alone.

| Hold (ms) | 2 | 12 | 40 | 90 | 180 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Presses missed by polling / 28,416 | 24,382 | 10,112 | 2,456 | 0 | 0 |

| Render rate | 24 | 30 | 60 | 90 | 120 | 144 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| State, right tick / 19,200 | 2,416 | 2,669 | 3,932 | 3,775 | 5,886 | 4,422 |
| Receipt | 3,305 | 3,525 | 4,760 | 4,380 | 6,795 | 5,025 |
| Timestamp | 14,580 | 14,290 | 13,115 | 12,820 | 12,035 | 12,325 |

In the ordinary schedules the three methods hit 14,596, 17,690 and 37,555 of 57,600 intended ticks respectively. Across schedules with a gap those counts were 8,504, 10,100 and 41,610. These are deterministic test cases. Repeating the same timing over five hold lengths gives the edge methods the same press five times. No frequency here estimates a real player's odds. No device, display or human was timed.

**In your game** record input time, receipt, tick, rejection reason and first visible change together. Give each event one owner. Drop held input on focus loss. If your controller exposes only state, a missing sample stays missing. Tune grace and buffering with players after verifying transport. Try presses just outside the allowed range as well as inside. An extra jump can be as damaging as a lost one.

## Why did that corner catch?

Checking only the endpoint lets a disk cross a thin barrier. Expanding the barrier by the radius on both axes catches those crossings but steals space at corners. [Sweep the circular footprint](../../skills/realism-lab/scripts/motor.mjs) against straight faces and rounded corners. Stop at the first hit, remove the inward part of the remaining displacement and sweep the rest.

We generated 4,096 paths at each rate. A separate minimisation of point-to-box distance and bisection of contact time checked the geometry. None of the 24,576 paths fell in the declared numerical exclusion band.

| Rate | Actual contacts | Endpoint misses | Square extra contacts | Swept disk errors |
| ---: | ---: | ---: | ---: | ---: |
| 24 | 1,889 | 833 | 211 | 0 |
| 30 | 1,791 | 551 | 210 | 0 |
| 60 | 1,159 | 90 | 182 | 0 |
| 90 | 793 | 23 | 137 | 0 |
| 120 | 545 | 5 | 142 | 0 |
| 144 | 472 | 1 | 106 | 0 |

Endpoint tests added no hits. Expanded squares missed none. The disk agreed on all 6,649 hits and stayed within the planned 0.01 mm first-contact tolerance. In a separate stress test of 30,000 slide requests, 904 required recovery. Treat an invalid start or exhausted movement budget as a distinct result. Use a 3D controller for stairs, ceilings, slopes and rotating bodies. This experiment covers horizontal motion against static axis-aligned rectangles.

## Reproduce

From the repository root, use Node 22 and Python 3.10+.

```sh
node studies/route/handling.mjs --json
node tests/handling.mjs
node studies/route/delivery.mjs
python -S studies/route/delivery.py --local --detail
```

[The Node run](delivery.mjs) drives the installed queue and writes the grouped results under `.local/route`. [The Python check](delivery.py) derives each result with integer time units of 1/144,000 s and a binary search for delivery. It compares all 720 groups and the first example in each observed failure category. Omit `--local` to verify only the committed data. Use `--detail` for the complete one-way breakdowns. The [raw group file](delivery.json.gz) includes the four-way combinations and late release counts.
