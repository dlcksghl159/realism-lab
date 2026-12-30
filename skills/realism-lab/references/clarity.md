# Read a moving target

A player missed a deflection. Pause on the **last frame from which a valid response could start**. Find the physical cue they needed to see, such as the moving end of a staff. A clear impact frame can be much too late. Also review the preceding motion at normal speed with sound off.

## Find the first loss

| What changed in the recording? | Cheapest discriminating test | Try first |
| --- | --- | --- |
| The target left the safe area | Draw its actual tip, grip and extent in the final viewport, including letterboxing. | Change the [camera fit](camera.md#frame-two-or-more-actors), actor positions or overscan. |
| The screen projection shrank to a point | Project the two ends. Inspect the object alone at delivery size. | Turn the pose to show more length, or use a broader secondary cue on the body. |
| The projection exists but most of it is covered | Keep depth, skinning and all cutouts. Compare a solo mask with a visible one. | Move a prop, shift the shoulder, or change the anticipation pose. Test the reverse lane too. |
| It survives depth but melts into the set | Toggle the dressing, background brightness and post effects independently. Compare the nearest similar shape. | Move the competing line, quiet its detail, or give the subject a dark spine and a bright face. |
| Movement or downsampling erases it | Replay with temporal history reset and motion blur disabled, then check the original settings. | Fix velocity, alpha coverage or the minimum size seen at the lowest render scale. Check [motion](temporal.md). |
| The target is visible but its meaning is unclear | Ask a player to **choose** the next action without a prompt. Try an unseen variation. | Differentiate the windups by direction or timing. Check [cue timing and learning](playtest.md). |

Change one thing and rerun the same input. A rail moved out of one view can hide the same target after a circling move. Recheck the smallest viewport, brightest and darkest backdrops, a mirrored direction, repeated attempts and the first turn after a camera cut. Check for a false positive too. Can a harmless animation be mistaken for the warning?

## When dressing the scene changes the result

On a fixed replay capture a four-way comparison. Keep the base world in every case. Toggle the new props separately for color and shadow passes.

| New props | New shadows | What to inspect |
| --- | --- | --- |
| Hidden | Off | Baseline angle and cue size |
| Visible | Off | Similar shapes, reflections, bloom and competing detail |
| Hidden | On | A moving subject crossing light and shade |
| Visible | On | The real route, with both effects together |

Refresh baked or cached data deliberately. A renderer can keep a hidden prop in a reflection, shadow atlas or indirect light cache. Lock exposure for the diagnosis, then repeat with production exposure. Label any passes that still travel together. If geometry survived just as well in all four, inspect local contrast before moving the camera. If only the combined scene fails, changing either setting may suffice. Check both in the [courtyard comparison](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/garden.md).

## Measure one frame

Use this when a visible shape has a clear owner. This works for a small ledge, moving ball, racing gate, pickup, steering needle or weapon.

1. Save an opaque sRGB still after display effects at the delivered raster size. For a scene test, keep HUD and captions out of all three passes. Then review the real composite with both on.
2. Save a solo mask of the target with blockers omitted, and a visible mask with all relevant depth writers included. Use 8-bit grayscale PNGs. Black is zero, white is full coverage. Resolve linear coverage with the same samples on both. Disable tone mapping, bloom, gamma encoding and dithering on the masks. Preserve clipping, alpha tests, animation and the view. For a partial object, assign the same submesh or material ID on both passes.
3. Check registration by overlaying a mask edge at high zoom. If the color pass uses temporal reconstruction, account for jitter and differing reconstruction footprints. Re-render a diagnostic set without reconstruction if necessary. Save that limitation with the result.
4. Use the optional axis only on a roughly straight object. Supply the projected start and end in image pixels, origin top left. Include enough space around it for two sample radii. Supply the same crop for every pass and translate both axis points by the crop offset.

```sh
python scripts/silhouette.py final.png visible.png --solo alone.png --axis 84 256 336 211 --bins 24 --radius 2
```

The Python function `compare(width, height, rgb, visible, solo, axis=(...))` also accepts tightly packed top-down bytes. RGB uses three bytes per pixel. Each mask uses one. No image library is needed for buffers.

- **retained** divides summed visible coverage by solo coverage. Both masks already exclude offscreen geometry. A value of one can describe a single pixel. Check the solo area and projected length first.
- **axis.spans** divides a projected line into equal portions. `x` means less than a quarter of the solo area survived in that portion. `?` means the solo area was below one pixel. A dot means neither condition. Read this with the endpoints and foreshortening. A change in area can come from width or length.
- **pairs** counts outward cardinal rays from at least half-covered pixels across a lower-coverage neighbor. The sample at the chosen radius must have at most 10% coverage, with no intervening return to half coverage. An image-border ray can be lost. Diagonals can contribute two pairs per pixel.
- **median** and **below** use absolute differences in linear sRGB relative luminance. The default cutoffs are comparison settings. Sweep them, check both polarities and count frames without pairs. **exterior_at_least_edge** checks how often the next equal interval outside varies at least as much as the edge. Inspect repeated rails, leaves and glints at the same angle. A flat field with a flat target can also meet that condition.
- **null** means the required samples were absent. Do not average those as zeros. Pair the same poses across options and report how many are unmeasured. For a moving sequence keep missed runs and durations as well as averages.

These checks miss hue-only distinctions, moving texture, eye position and the cost of choosing an action. The image score is unsuitable as an accessibility or playability grade. Text and interactive labels need their own [contrast and sizing pass](hud.md).

## Protect the meaning

If a high-visibility option adds a rim, apply it only to the visible surface. Test an enemy behind a solid wall, contact behind the player's forearm, a second target in front, reflected images and split screens. Prevent hidden targets leaking into an outline, reflection or directional prompt unless revealing them is part of the rules. Use shape, motion and a distinct audio or tactile cue where appropriate. Offer a route without reliance on color or sound.

[Walshe and Geisler](https://doi.org/10.1167/jov.20.13.14) separate several cues in a controlled target-detection study. [Sundstedt and colleagues](https://www-sop.inria.fr/reves/Basilic/2008/SSWR08/APGV08.pdf#page=1) tested fixation during a game task. [Riot's shader discussion](https://www.riotgames.com/en/news/valorant-shaders-and-gameplay-clarity) gives a production example of controlled rim lighting. Use these as design leads. The numerical settings above belong to this tool.

## Measure a gap on screen

A hand appears to miss a ledge. Freeze the pose the grab accepted, then the frame the player actually saw. Save two **independent** masks of the hand and ledge at each pose. First omit depth between the two to test the projection. For a second pass keep the rest of the scene as depth blockers to identify cover. For a UI test, compare the target with the rendered label or icon, including its rotated pointer. Keep its reserved layout rectangle as a separate check.

```js
import { maskGap } from './scripts/mask-gap.mjs'
const hand = Uint8Array.of(255, 255, 96, 0, 0)
const ledge = Uint8Array.of(0, 0, 255, 255, 255)
const strong = maskGap(5, 1, hand, ledge, 128)
console.assert(strong.gap === 1 && strong.overlap === 0)
console.assert(strong.a[0] === 1.5 && strong.b[0] === 2.5)
console.assert(maskGap(5, 1, hand, ledge, 32).overlap === 1)
```

Use one byte per pixel, row by row from the top left. The inclusive cutoff defaults to 1 for binary masks. Report both areas (`countA` and `countB`), shared samples (`overlap`), and the shortest Euclidean distance between occupied **centres** in pixels (`gap`). Adjacent cells can share an edge at a distance of one. Points `a` and `b` mark one closest pair. They and the distance are null if either mask is empty. Ties can move the points. Do not steer an object by tracking that pair.

Repeat with another angle and at delivery resolution. A projected overlap can hide a real gap. Check [the same missed hit from 25 angles](https://dlcksghl159.github.io/realism-lab/duel/) and [a two-pixel waypoint edge](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe). Log the result with [camera margins](camera.md) or [marker placement](hud.md) and keep world contact, projected coverage and playtest judgments distinct. The helper uses a [separable distance transform](https://theoryofcomputing.org/articles/v008a019/) and allocates per image. Use it on captures first.

## Budget the end of a warning

A cheap crowd pose can look convincing and miss a two-frame gesture. Mark the first valid display frame and the last. Reserve an update to **remove** it too. Compare simulation truth with the final pose the player could see on each frame. Count never-shown, late and stale cues per camera, including at a cut or re-entry. Keep gameplay timing independent of display budgets.

For a small prototype [pose_budget.py](../scripts/pose_budget.py) returns the indices to refresh. Supply last-update frames, squared distances to a point of interest in comparable screen units (`None` if unknown), and a dictionary mapping pending indices to inclusive deadlines. Cancel expired starts. Retain overdue withdrawals. Use stable row order and call `refresh(slots, last, distance, pending, reserve=1)` when at least one slot exists. The reserve gives an old pose a turn if pending requests leave room. Test a missing sample and a burst bigger than the budget. A separate current cue may be necessary. Check visibility and permission per view before sharing data. [Compare the schedules](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/attention/).

## Did the right light change?

For a pair of faint indicators in a sprite atlas or point scene, record three views at high detail, then three at the shipping setting. Keep the camera, exposure, random seed, depth, crop and prior frames fixed. Record both off, A alone and B alone. Try the midpoint of a transition and a fully occluded case as well.

From the skill root, run this in Python 3.10 or newer. Supply registered vectors in linear units. Keep their shape and order the same. [The small probe](../scripts/cue_pair.py) uses the standard library.

```python
from scripts.cue_pair import compare

reference = [(0, 0, 0), (1, 0, 0), (0, 1, 0)]
coarse = [(0, 0, 0), (.5, .5, 0), (.5, .5, 0)]
leak = [(0, 0, 0), (1, 0, 1), (0, 1, 1)]
print(compare(reference, coarse))
print(compare(reference, leak))
```

- **Separate location and magnitude.** The first comparison gives the same weights for A and B. Both light up, yet their positions no longer distinguish the states. Preserve the split that carries the change. Also measure what had to get cheaper elsewhere.
- **Keep a background control.** The extra third light in the second comparison cancels in A minus B. Signed gain is 1, but about 0.707 of the combined response norm remains unexplained. Compare each change to the off frame as well. Repeat identical captures to estimate noise.
- **Stop when the reference cannot distinguish states.** A fit can be undefined or unstable at a small signal or near-identical response. Inspect the source images and output transform. For an occluded control, measure leaked energy directly. Use a real reading test for visibility.

In [one point budget test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/points/), an image-wide error optimum erased 1,027 of 1,278 distinct clear perspective pairs. A different allocation kept the change at a cost elsewhere. [Check the same point and visit budgets](https://github.com/dlcksghl159/realism-lab/tree/main/studies/points/#spend-the-same-number-of-points) in your scene.

## When the second glimpse repeats the first

Two signals can differ in a full animation and give exactly the same evidence before a player acts. Use this when a pillar, HUD panel or camera cut hides part of a repeated cue.

1. Capture both whole loops. Represent two distinct states as `0` and `1`. Use `?` for an unknown reading. Record exposed frame ranges from a separate pass. Let both clocks run through the gaps. If the loop restarts on entry, the occlusion depends on the pose, or an input changes the timing, replay those actual histories separately.
2. Run the [window comparison](../scripts/cue_window.py) from the skill folder. The synthetic cart in this example raises a tab twice. Each digit lasts six frames. Each range includes its start and excludes its end. Without `--hold` each digit is one frame. Use `--json` for the exact counts and example starts.

```sh
python -S scripts/cue_window.py 1100001100000000 1100000110000000 0:72 96:168 --hold 6
python -S scripts/cue_window.py 1100001100000000 1100000110000000 0:36 43:79 --hold 6
```

3. **Read the clock before trusting a match.** The first pair has 14 unresolved starting frames on each loop. Seven matches remain when both loops advance from a common zero and the entry time is unknown. The first count allows the loops to be at unrelated phases. Only opposite, known states distinguish the two. An unknown can leave a pair unresolved.
4. **Lose one observation.** The second pair has no unresolved starts. Omitting frame 0, 24, 54 or 78 can create one or more matches. The tool removes each observed frame separately from both histories. A held image or delayed update needs its own replay. Use short loops because every pair of starts is compared.
5. **Try changing the pass.** Alter speed, depth, spacing and reduced-motion settings. Keep a persistent shape, label or separate channel when identity matters. Compare wrong decisions with omissions at play speed. A mathematical distinction alone cannot establish that a player saw it.

In [the window study](https://github.com/dlcksghl159/realism-lab/tree/main/studies/dissent/), moving closer flipped which spacing distinguished all the histories. Two openings can reveal exactly the same phase of a moving cue.
