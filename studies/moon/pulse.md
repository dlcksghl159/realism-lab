# Can the same fingers earn the same ending?

One [keyboard crossing](keys-run.json) takes 3,475 ticks at 120 Hz to wake the sky clock. The player gets three warnings and never has to retry. Vary the presentation rate, the fraction of a tick just before each key change, and delivery lag. All 320 attempts still win. The command history tells a different story.

## Keep the landing tick

A display sample can stand for four simulation ticks at 30 Hz. Imagine tapping Wind near the last one. Applying that sample to all four ticks moves the press back in time. Keeping the latest direction but remembering the tap still leaves the same timing error.

- **Batch** uses the last delivered movement state for every tick paid for by a display interval. A buffered press survives a release before that batch starts.
- **Stamped** uses the game's [input schedule](../../web/moon/schedule.js) and the skill's [tick queue](../../skills/realism-lab/scripts/ticks.mjs). The next update boundary at or after the source time gets the edit. Move a late edit to the first uncommitted tick. Never undo a simulated step.
- **Reference** applies the script at its authored ticks. The fixture lasts 3,482 ticks. Hold the last observed pose if a crossing finishes early.

For each row, combine 30, 60, 120 and 144 Hz with a fifth pattern of 8, 48, 5, 13, 17 and 9 ms. Repeat at eight phases from zero to seven eighths of a tick early. The initial move cannot precede tick zero. Treat Wind as a 46 ms press. Deliver every edit due by the current display sample, then settle the simulation to its timestamp. Pair the two rules within each of 40 conditions. These deterministic conditions share a route.

| Delivery lag | Exact command sequences, batch → stamped | Changed tick commands | Largest route error | Cases with worse error after stamping |
| --- | ---: | ---: | ---: | ---: |
| 0 ms | 0 → 40 | 1,060 → 0 | 6.915 → 0 mm | 0 |
| 4 ms | 4 → 40 | 793 → 0 | 6.915 → 0 mm | 0 |
| 13 ms | 3 → 12 | 619 → 243 | 6.713 → 2.222 mm | 0 |
| 29 ms | 0 → 0 | 1,200 → 1,111 | 9.694 → 6.143 mm | 4 |

Changed commands count a tick once if any of X, Z or Wind differs. The route error is the largest distance between the two beetle centres on corresponding simulation ticks versus the reference. Store the rounded distance in micrometres. With no added delivery lag the batch rule changes the warning count in 15 trials and the finish tick in 40. Stamping preserves both. At 29 ms, both sets of peak errors have the same median at 3.017 mm. Beyond the next committed tick, better timestamps alone cannot recover the original attempt.

## Run the pair

```sh
node studies/moon/pulse.mjs
python -S studies/moon/pulse_score.py
```

The [replay](pulse.mjs) deduplicates 320 command tapes into 42 distinct sequences before running the full game. The independent [scorer](pulse_score.py) reconstructs every changed command and late delivery using integer intervals of 1/72 ms and checks equal tapes for equal outcomes in the [archive](pulse-runs.json.gz). The [summary](pulse.json) includes losses, ties and late arrivals. Use `--write` only to replace a fixture intentionally.

This isolates input ownership inside batches. It leaves browser event processing, controller polling, display delay and the time to notice a warning unmeasured. The live client pauses on blur and caps the time spent catching up after long stalls. Those transitions are separate tests. Start with [the controls guide](../../skills/realism-lab/references/controls.md) and measure a real press locally.
