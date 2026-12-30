# Which tower did you light?

**Keep the fast panel. Follow the next tap.** Open Bell and tap LIGHT while the switch is still pending. Put a dashed ring on the chosen lamp. Save the beam for a confirmed light.

1. Give the player Bell. One early tap should produce one beam on the right.
2. Let another keeper take Bell first. Both runs return to Reed and erase the ring. Watch a little longer. Does a beam appear on the left?
3. Give Bell back in a fresh visit before the old tap settles. Without another tap, both lamps should stay dark.

[Step through the seven replays](index.html) locally. Start with **Lost claim**, then **Clear channel**. The slider moves one event at a time. Compare the picture with the keeper's row underneath it.

![The player taps Bell at 156 ms. Both panels return to Reed at 236 ms. By 376 ms the control is dark and the other run has lit Reed.](harbour.svg)

## The difference one opening can hide

The [cooperative play check](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) follows one command through prediction, refusal, correction and retry. Do that for opening Bell alone. **All five rules produce identical histories** in all 18 opening cases, including the keeper's decisions. They also share the same LIGHT key in the same place.

Give each opening its own identity. The player starts at Reed under **A0**. **A1** asks to take Bell. **B** is a tap on the visible panel. Our rule gives permission for one visit. A refused visit takes all its dependent requests with it. A new **A2** can win Bell later.

| Time in Lost claim | Player's picture | Keeper's decision |
| --- | --- | --- |
| 0 ms | Bell opens provisionally | Reed still belongs to the player |
| 90 ms | Still Bell | Bell is busy. Refuse A1 |
| 156 ms | Tap LIGHT on Bell. A ring appears | Still Reed |
| 220 ms | Refusal received. Bell still visible | Still Reed |
| 236 ms | Back to Reed. Ring gone | Still Reed |
| 246 ms | Both lamps dark | Check B. Visit cancels it. Key lights Reed |
| 376 ms | The beam appears only with Key | No further change |

The two histories match up to the keeper checking B. A screenshot of the corrected panel at 236 ms cannot separate them. A count of one light alone cannot say whether the tap belonged to that lamp.

## Where to attach the tap

Compare five rules. In every case the keeper owns the final decision and remembers the first answer to each command ID, including a refusal.

- **Visit** carries the opening ID visible at the press. Require that same accepted visit when B resolves.
- **Key** keeps only LIGHT. Apply it to whichever tower the keeper controls at resolution.
- **Tower** keeps the displayed tower's name and checks that the same tower is active.
- **Latest** keeps the opening ID in local state at the press. State can change one frame before the drawing catches up.
- **Wait** ignores taps on provisional panels. Once a panel settles it uses Visit.

| Rule | Early successes kept / 27 | Wrong lights after refusal / 27 | Later taps correct / 72 | Old taps lighting either tower on reopening / 108 |
| --- | ---: | ---: | ---: | ---: |
| Visit | 27 | 0 | 72 | 0 |
| Key | 27 | 27 | 72 | 108 |
| Tower | 27 | 0 | 72 | 54 |
| Latest | 27 | 9 | 72 | 18 |
| Wait | 0 | 0 | 72 | 0 |

**Try one millisecond either side.** In **Before repaint** the game learns of a refusal at 220 ms. At 235 ms the player still sees Bell. Latest assigns the tap to Reed. In **Already back**, the 236 ms redraw comes first. Reed really is on the screen and lighting it is correct.

**Try a tie.** In **Fresh visit** and **Light first**, B and the successful A2 reach the keeper at 436 ms. Process B first and Tower declines it because Reed is active. Process A2 first and Tower accepts the stale tap because Bell is active again. Visit declines it in both orders.

For a build review, keep the last frame at the press, the opening ID, the dependent command ID and the first visible consequence in each view. Give the same button another meaning during correction. Repeat with the original meaning under a fresh opening. If the design intentionally queues a standing order across visits, write that down and reverse the reopening expectation. A panel that promises only a preview can leave the key visibly unavailable.

## What we varied

- A request takes 90 ms to reach the keeper. Its reply takes 70, 130 or 210 ms to return. The switchboard draws the answer 0, 16 or 48 ms after receipt. Bell is free or busy. These give 18 opening histories.
- Tap at offsets of −80, −17, −1, 0, 1, 17 or 80 ms from the first corrected or confirmed frame. Receipt precedes redraw, which precedes input on a tie. The 126 cases include 27 early wins, 27 early refusals and 72 taps from that frame onward.
- Repeat each early refusal with a fresh request 110 ms after correction. Bell is now free. Delay B so the keeper checks it 1 ms before A2, at the same time in both orders, or 1 ms after. That gives 108 further cases. The 54 stale lights under Tower all occur when A2 wins first. Key also lights Reed in the other 54.
- Run all 252 schedules per rule both with and without duplicate commands. Deliver A1 again 500 ms after its decision and other submitted commands again after 55 ms. Already answered commands have no further effect. The stepper omits these duplicates. Marks at input and beams at receipt update immediately. Only the switchboard's permission display has the extra draw delay.

## Source C14 and limits

In [Friday Facts #83, Hide the latency](https://www.factorio.com/blog/post/fff-83), Tomas of Wube describes a working development build of Factorio. In *Latency Hiding* and *Latency State*, the team wanted common multiplayer actions to feel immediate. They rendered from a temporary state with pending local actions applied. A player could pick an item from a machine panel while the shared simulation still considered that panel closed.

That account motivated the **second tap**. The towers, permission rule, timing choices, competing claim and five alternatives are our own. These are constructed local histories. They say nothing about bugs in Factorio, how often an order occurs, actual players or a real connection. Test a real online game on two clients under its own authority rules.

From the repository root, use Python 3.9 or later with the standard library.

~~~sh
python -B -S studies/second-order/check.py
~~~

The [checker](check.py) compares [scripted events](watch.py) to a separate calculation from the input times. It checks repeated commands, histories, table counts, the SVG lamp layers and all seven embedded replay histories without writing any files. It does not run a browser.

Original code under [MIT](../../LICENSE). Original text, illustration and results under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
