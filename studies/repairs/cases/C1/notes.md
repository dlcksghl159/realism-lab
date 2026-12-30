# Last contact — evaluation notes

The engine can stream out distant actors. For a useful extra check, spot two ships, reacquire one at a different port, then unload both. At the first ship's original expiry tick, only the more recent sighting should remain. This catches a single lifetime shared by the whole chart.

- **Symptom** checks cover unseen changes to the sprite and position, disappearance on unload and both destinations of a click. Following a hollow pin would grant a moving target that sonar has lost.
- **Transfer** checks vary the coverage, chart scale, record lifetime and order of sightings. An empty return or a different ship at the old cell invalidates a report even before its timer runs out. Live and remembered disks can overlap at small cell sizes, so selection needs to agree with drawing.
- **Preserve** checks cover solid pins, never-observed ships, natural fading and the original order and shape of hit areas. Hiding every pin between sweeps would break the fade.

A cache of observed values keyed by ship, or a bounded log of recent sweeps with cell invalidation, can both work. Expected positions and orders come from the observed cells and times in each trace. The checks use chart commands and orders. They cannot show whether the hollow sprite is legible against the ocean, how smooth the update cadence feels or how the boat executes a search.

## Preflight

The last observation of ID 2 precedes ID 1. When both pins have faded a little and overlap, memory order still follows ID. Clicking their common point must send the search to ID 2’s recorded cell. This separates insertion order from paint order.
