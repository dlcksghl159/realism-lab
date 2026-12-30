# Can a model look right until the second clip?

Start on **Rest**. Remember a boot. Play **Run** and stop on a raised heel. Go straight back to **Rest**. Does the boot return to the desk?

We met this while making a model for [two earlier questions](../plan.md). We were looking for slow drift. One version of this toy could jump once, then stay in the wrong pose for the whole idle. Comparing one loop with the next would call that stable.

## What we already tried

These are exploratory observations. No choice below was blind.

- A first file used 96 intervals per clip and omitted channels that stayed at the starting value. It passed glTF validation. Seeking through each action in Three.js with a stop between actions matched the [studio markers](../studio/poses.json).
- Loading that file into Godot 4.4.1 and 4.8 at 60 Hz with immutable track removal off gave a different result. In one test the near sole started at X = 7.37 mm. At 160 ms of running it moved to −12.036 mm, 0.832 mm up. The idle kept both coordinates. The chest also began its idle at zero height relative to its parent. It should have been 4 mm up.
- In 4.8 we added constant keys to the feet, then to the remaining channels, then both. With removal off, putting back just the feet repaired the sole and left the chest low. Restoring the rest of the body alone gave the opposite result. Both together worked in that example. With removal on we could lose the added channels again.
- We tried changing the unanimated display pose without changing the animation samples. Starting from a run key moved a failure to the other clip. A mix of poses suggested a way to keep the authored actions. We chose a display pose in flight with the chest drawn back 1.3 mm from the run. Its initial values differ from both clips on the constant tracks at issue. Our first switch in 4.8 returned to the right spot with either import option. We have not yet checked all timings or other versions.

## How to try to disprove the fix

Try six files. Keep the geometry and timing fixed. For the first four, start at the same idle pose. Keep the moving channels and vary which constant channels come back. For the last two, keep both sets and change only the unanimated pose. Compare the actual binary animation bytes.

| File | Extra idle keys | Display pose |
| --- | --- | --- |
| sparse | None | First idle |
| feet | Boots | First idle |
| upper | Other joints | First idle |
| both | Both sets | First idle |
| cover-run | Both sets | Running pose 10 |
| launch | Both sets | Display pose in flight |

Run the runtime reader in Godot 4.4.1, 4.5.2, 4.6.3, 4.7.2 and 4.8 when available. Compare removal on and off. At 60 Hz try every one of the 24 outgoing poses with each of the 24 incoming ones, in both directions. Also open each animation first. Use no transition blend. Compare the result with the **source** and the **same destination from a fresh start**. Check the nose, both soles, both heels and both toes separately from the upper body. Inspect attachment between shin and boot.

Check the shipped file at 30, 59, 60, 120 and 240 Hz. An import that retains all channels may still change the shape of motion between samples. Try at least one import through the actual editor and a direct playback in another reader. Repeat with a different clock or starting state if an initial success leaves another explanation.

A position error over **0.05 mm** is a useful reason to investigate in this model. That is 0.3 px on our 768 square. Keep the continuous errors and mark any exceptions. This is an engineering tolerance for the chosen examples. No one judged the visibility of the errors.

## What would change our advice?

If recovering both channels still leaves an old pose, inspect what the importer kept and what the player evaluates at entry. If only a single reader needs a special display pose, prefer explicit settings in that reader when the project owns the import. Keep a wanted still image. Test a second visit before relying on a default. A crossfade, partial animation layer or manual hand pose can require different ownership. No third-party game was measured.
