# When a footfall coincides with a hit

The plant solver finishes its step at the end of a tick. A blade contact can roll the displayed bodies **back within that tick** and hold the earlier pose. Dust, displaced leaves, audio and a new wet footprint would tell the player a foot has landed while the boot is still in the air.

A development look at the four authored routes and mixed seeds 187–234 found 33 foot events on the first tick of a hold. An ankle was as much as 12.83 mm above its target. Those numbers used the ankle channel and only the first pose. This is a test of event placement, not a model of human sound perception.

## Comparison decided before testing the held seeds

- Compare firing at the end of the leg transfer with considering the resolved frame first. If contact presents a partial tick, finish any interrupted plant at the next advancing action tick. Preserve separate events for left and right feet, including two simultaneous transfers. Do not alter the combat rules.
- Use world-space points on the animated boot, after the two-bone solve. Report the gap between the closest of heel and ball and the floor, and the horizontal discrepancy between the intended marker and the boot at the same longitudinal offset. Count over 3 mm in height or 20 mm horizontally, including every held tick until action resumes. Also report peak values, even for failures within tolerance.
- Repeat on 64 untouched generated routes, seeds 18001–18064. Keep valid foot events in order per leg. Match the sequence, landing coordinates and counts, all combat outcomes and sampled poses. Count delayed events and report the longest delay. If a tape ends with a pending event, account for it explicitly.
- Pulse leaf impulses at the accepted contact. Replay with various numbers of presentation frames per update, including an intermittent renderer. Compare state and event counts. A reduced motion route must leave the rules unchanged. A separate check is needed for speakers, screens and device latency.

## Follow-up after seeing 18001–18064

Waiting saved 89 failed samples out of 94 in that split. Five first frames still failed. A leg can immediately start another transfer as the hold ends. Test an alternative that preserves the plant event on its intended tick. Only the arriving foot reaches its endpoint while the two bodies sample the collision fraction. Keep root, weapon, pose channels and game outcomes identical. Update the foot in world space, then convert back into the blended body's space. This alternative changes the rendered legs.

Check the same sequences again plus a new transfer set of 96 routes, seeds 24001–24096. Report the greatest change in knee and ankle position relative to the old held frame, the largest step of those joints into or out of that frame and reach error at the new endpoints. Flag any change greater than 25 mm to either joint, an unreachable endpoint off by more than 1 mm, or an increase in an adjacent jump over 20 mm. These are engineering checks for this rig and scale. No comfort threshold is implied.

## Follow-up after seeing 24001–24096

Bringing the boot forward to the contact time passed the gap checks but exceeded the joint limits on two routes. One held knee moved 33.097 mm relative to its previous position at that time. Reject always bringing the boot forward for this rig.

Test one more rule. If the leg cannot finish before the fractional hold, wait until action resumes and present the missing landing before showing a new transfer. Keep the actual gait solver advancing. If the foot would immediately lift again, its **displayed target** on the release tick still belongs to the old transfer. No other targets change. Retest the same limits and match combat events, commands, camera roots and weapon transforms. Account for any unfinished markers at the boundary. Add 128 untouched routes, seeds 35001–35128. Include the following tick in the joint check to catch a shortened lift. Verify a manually forced simultaneous landing and an interrupted terminal step.
