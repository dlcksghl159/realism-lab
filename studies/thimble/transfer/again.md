# When the guide already has a fix

The [first plan](before.md) tested restarts and accuracy against known positions. After the first pass we looked back through our own material. A [clockwork animal](../../moon/ports.md) already caught motion that survives a cut. A [small engine](../../line/transfer/) already lost key poses during import. The [existing helper](../../../skills/realism-lab/scripts/rigid_player.gd) remembers the starting transforms. Can it solve the new problem as shipped?

### What we already know

In the new files, changing the display pose and including all affected channels kept the markers in place in the runtime reader at the 60 Hz comparison ticks. The editor route in Godot 4.8 was another matter. At default settings, both clips kept all 25 tracks. Even so, the first 24 resting poses included 23 errors above our 0.05 mm level. Raising the rate alone left 23. Disabling optimization alone brought the resting errors to zero and still missed half the running poses. A 60 Hz import with optimization disabled met this narrow test.

### What to try next

1. Freeze the existing helper at its current revision. Try the sparse, complete and shipping files at 60 Hz in 4.8. Check against both the first visit and the original studio markers. Keep the helper's own loading defaults. Compare with removal of immutable tracks disabled and with restoring just before playing. A false success could put a boot back without lifting the chest.
2. Identify a second explanation if the helper does not work. Some properties are never targeted in the incoming action. Others are targeted by that action but lack just one component. Try an explicit key for a missing component after import. Try a different start value or reset clip. Show a condition where the proposed remedy does harm or leaves a problem open.
3. Send a sparse file to the editor with optimization off and 60 Hz. Check the default treatment of missing components against preserving just what each action supplies. Record both the tracks and their keys.
4. Test one **earlier** working action before recommending a change. Favor preserving the existing default when ownership is unclear. Make the narrower instruction tell the creator exactly when to use it.

These are follow-up checks on the original rig. Nothing here requires changing an artist's preferred still. No claim about skinned bodies, physics, contact between drawings or human preference follows from these tests.
