# When a footfall coincides with a hit

The plant solver finishes its step at the end of a tick. A blade contact can roll the displayed bodies **back within that tick** and hold the earlier pose. Dust, displaced leaves, audio and a new wet footprint would tell the player a foot has landed while the boot is still in the air.

A development look at the four authored routes and mixed seeds 187–234 found 33 foot events on the first tick of a hold. An ankle was as much as 12.83 mm above its target. Those numbers used the ankle channel and only the first pose. This is a test of event placement, not a model of human sound perception.

## Comparison decided before testing the held seeds

- Compare firing at the end of the leg transfer with considering the resolved frame first. If contact presents a partial tick, finish any interrupted plant at the next advancing action tick. Preserve separate events for left and right feet, including two simultaneous transfers. Do not alter the combat rules.
- Use world-space points on the animated boot, after the two-bone solve. Report the gap between the closest of heel and ball and the floor, and the horizontal discrepancy between the intended marker and the boot at the same longitudinal offset. Count over 3 mm in height or 20 mm horizontally, including every held tick until action resumes. Also report peak values, even for failures within tolerance.
- Repeat on 64 untouched generated routes, seeds 18001–18064. Keep valid foot events in order per leg. Match the sequence, landing coordinates and counts, all combat outcomes and sampled poses. Count delayed events and report the longest delay. If a tape ends with a pending event, account for it explicitly.
- Pulse leaf impulses at the accepted contact. Replay with various numbers of presentation frames per update, including an intermittent renderer. Compare state and event counts. A reduced motion route must leave the rules unchanged. A separate check is needed for speakers, screens and device latency.
