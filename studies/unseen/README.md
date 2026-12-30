# The key neither log saw

Hold north and west. Press a third key to show labels. The game still shows both directions, with no labels. The key log and action log agree. **Did anyone press the third key?** In our example both logs would look identical if nobody did.

This changes which checks to run first. **Are you replacing a binding or adding a fallback?**

[Try the quiet practice test](practice.md) · [Study plan](plan.md) · [Two grids and a counterexample](results.md) · [Source review](reading.md)

## Two replacements, four directions

Suppose M shows labels. It works alone and while moving southwest or southeast. Nothing appears on the other two diagonals. Try replacements X and Y on just those two. Y works twice and X once. Should Y replace M?

![Two simulated switch grids. The current key M and both alternatives have identical reports on the first two checks. On all four diagonals X leads 3 to 2 on the first grid and Y leads 3 to 2 on the second.](pair.svg)

These are diagrams of **wiring**. The letters stand for controls. Their printed key positions are unspecified.

- **Replace M.** On the first grid Y loses both directions that worked before. X leads. On the second grid Y preserves one of them and leads. Neither replacement covers the whole task on either grid.
- **Keep M and add one key.** Y covers the two gaps on both grids. M covers the rest. This could work if both bindings are available without conflicts and the player can choose between them.

## How did we choose the test?

In [a bird survey experiment](https://academic.oup.com/auk/article/124/3/986/5562805) researchers scheduled sounds at known locations and compared the observations with the schedule. That suggested **writing the requested action down before waiting for an event**. It also exposed a limit. A script can specify a simulated switch closure. A prompt in a real game cannot prove one happened.

[SuperTuxKart's input FAQ](https://www.supertuxkart.net/FAQ) suggests trying alternate bindings when simultaneous presses go missing. [Godot's physical-key query](https://docs.godotengine.org/en/4.7/classes/class_input.html#class-input-method-is-physical-key-pressed) can itself miss a press. [Microsoft's explanation](https://www.microsoft.com/applied-sciences/projects/anti-ghosting) shows why a keyboard might withhold a new key when it cannot distinguish several possible combinations.

We built a simplified version of that last behavior and tried every placement of seven switches on two small grids, fixing M in one corner by symmetry. We [recorded the first result](discovery.md) before running the larger grid. These are constructed cases. We tested no commercial keyboard, game build or player.

## A loss for the idea that sent us looking

We expected the missing cases to be the best place to start. For a **replacement**, testing the previously successful cases first gave more correct priorities and fewer reversals in both grids. On the larger grid, 96,768 placements had two successes with M. Testing those successes first gave **384 reversals**. Testing the missing cases first gave **3,456**. Both suggested a winner on 15,552 eventual ties.

One extra column also changed [what an identical set of reports could rule out](results.md#same-evidence-new-possible-winner). Even a clear early lead can leave either final order possible. Check the remaining directions. If the old key will stay available, start by asking what can cover its gaps.

## Try it without guessing what someone meant

![A quiet practice card. Hold north, add west, show labels and verify all three commands. Release labels, then the directions. Repeat with an alternate binding.](practice.svg)

Keep the instruction separate from the received inputs. Leave a way forward that does not require the missing command. [The field sheet](practice.md) includes supported movement, a no-action control, an alternate binding and a different press order for a 2D pan or a 3D walk.

## Reproduce the comparison

From the repository root, use Python 3.10 or later.

```sh
python -B -S studies/unseen/check.py
```

The [model](study.py) tests switch positions. An [independent calculation](audit.py) follows the connected wires, groups indistinguishable signals and checks all 24 ways of settling tied ranks. The [verifier](check.py) also checks the saved tables and [original drawings](figures.py). It runs offline and reads no device input.

Code is MIT licensed. The original diagrams, writing and tables are CC BY 4.0. Linked materials remain with their owners.
