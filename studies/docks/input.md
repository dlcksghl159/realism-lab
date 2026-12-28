# “Get closer” after a good press

Jump at the tender and press **Use** just before your boots touch the deck. The early build displayed a rejection, then picked up the power cell with that same press. The buffer was doing its job. Two systems disagreed on whether the attempt was over.

[Plan written before the grid](input-plan.md) · [Starting game](https://github.com/dlcksghl159/realism-lab/tree/3975df2ece3575c474330fb1aaf9325125e2ab00/examples/harbor) · [Observations](edges.jsonl.gz) · [Player code](../../examples/harbor/src/crossing.gd) · [Reusable example](../../skills/realism-lab/references/controls.md#when-a-press-is-still-pending)

## One press, one answer

In this game a .19 s buffer at 60 Hz covers press ages 0 through 11 ticks. The input stays eligible for the post-move reach test through the last tick. A later landing is a miss. Wait to send the failure cue until the window closes. A silent wait can feel slow. An immediate highlight for the press itself is a separate design choice.

| Timing set | Attempts per policy | Accepted immediately, no buffer | Accepted with either buffer | Rejected and then accepted, old → revised |
| --- | ---: | ---: | ---: | ---: |
| Original jumps | 93 | 39 | 72 | 33 → 0 |
| Five changed jump times | 195 | 32 | 114 | 82 → 0 |

**No activation moved to another tick** in the paired buffered runs. All 102 unsuccessful attempts now wait 12 ticks (200 ms) for the failure cue. That is the price of this rule. A successful press could wait up to 11 ticks (183 ms). The immediate check lost 115 activations in this deliberately early grid. It may still be right for actions that must never fire later.

In 13 of the 195 new cases the character never entered range within the sampled time. All were on the last jump, started nine ticks early. A wider input window cannot fix the path. No falls occurred before the observation boundary. These counts are from a designed grid, with many replays of the same trajectory. They give neither a player success rate nor a preferred delay.

## The pause test

We held an action three ticks before landing, paused on the next tick, released in the menu, stayed paused for eight ticks and pressed again six ticks after the expected landing. Each of three stations had separate Use and Jump cases.

| Input | Original after resuming | Clear the command at its owner |
| --- | --- | --- |
| Use | All three stations activated on landing. | All three waited for the fresh press. |
| Jump | All three jumped again one tick after landing. | All three waited for the fresh press. |

Clearing key and finger state alone left a command inside the [character](../../examples/harbor/src/runner.gd) or the [mission](../../examples/harbor/src/crossing.gd). [Suspension](../../examples/harbor/main.gd) now clears both. Existing momentum, the deck phase and the player's progress remain. This is a local pause policy. Online play needs a separate authority and clock model.

## Scope and checks

- [Recorder](edges.gd) replays the [full prefix](passage.gd) with one deliberate attempt at the selected station. It uses the game scene, physics, control mapping, reach test and cue signals with a fixed camera heading. The isolated build bypasses reading and writing profiles. A cue is an engine event. A display or audio device can present it later.
- [Four builds from Git](edges.py) cover the baseline, immediate and delayed rules and the interruption fix. Each uninterrupted row ends 29 ticks after the nominal landing. The current checkout replays all 288 timing rows and six interruptions. Its rows matched the two chosen variants exactly. The archive contains 864 timing rows, 12 interruption rows and 294 confirmation rows.
- [Browser tests](../../tests/harbor.mjs) include the first station, early presses, a failed attempt and first-tick checks around pause. They use browser input, a fixed clock and a game-local inspector. Device parity on a script does not establish comfort, response latency or accessibility.
- [Small model](../../tests/intent.mjs) checks 576 decisions against the immediate and revised rows using their recorded first eligible tick. It assumes the option remains available through the tested press. It does not simulate physics. The general [interaction helper](../../skills/realism-lab/scripts/intent.mjs) also handles replacement and target changes. An application must supply a stable target and its live eligibility each tick.

## Reproduce

Verify the archive with Python 3.10+ and Node 22. The first two commands need neither Godot nor a network connection.

```sh
python -S studies/docks/edge_score.py
node tests/intent.mjs
```

For a fresh capture use a checkout with Git history and Godot 4.8 stable. Pass the editor path with `--godot` if needed. The recorder writes only under `.local/docks/edges`. The optional `--archive` replaces the published rows after an audit.

```sh
python -S studies/docks/edges.py
python -S studies/docks/edge_score.py --compare
```

Each JSON line is an array of policy, zero-based station, group, jump tick, press tick, first eligible tick, acceptance tick, failure cue ticks, jump ticks, fresh press tick, completed jobs, final floor and falls. A missing tick or unsupported floor is −1. `early` selects the original jumps, `new` the offset jumps and `use` and `jump` the interrupted cases. The `game` rows are confirmations.
