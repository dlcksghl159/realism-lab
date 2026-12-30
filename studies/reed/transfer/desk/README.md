# Reedlight in Godot

Open a real-time comparison of the same kingfisher imported four ways. You can change either side, orbit the model and move the rim light while the cameras track the same point.

## Run

1. Extract the entire project to a writable folder. Keep the hidden `data/.gdignore` file. The player reads the original bytes at runtime.
2. In Godot 4.8 Standard, import `project.godot` and run the main scene with F5. Use the Forward+ renderer. No plug-ins or network access are required. You can also run `godot --path /path/to/Reedlight`.
3. Use the language menu in the upper right. The choice applies to this session. The project opens paused at the same pose as the [browser comparison](https://dlcksghl159.github.io/realism-lab/reed/transfer.html#clock/81).

This archive contains source for the editor and desktop player. It does not bundle the engine. A copy of the repository has the source split between the study, site and skill. Run `python tools/package_flight.py` at the repository root to assemble the complete ZIP in `dist/` before opening it.

## What to look for

| Key | Shot | Compare |
| --- | --- | --- |
| 1 | Timing | At frame 81, compare the wing against the head. Only the transform clock changes. Each frame advances 1/240 s of action. Playback runs at one tenth of the original speed. |
| 2 | Light | The pose stays at 9.275 s. Scrub through the lamp swing and look along the pale tips. Both sides read the same times. |
| 3 | Folded | Both corrections are active on B. There is very little to see at 7.8 s. The timeline is still. Move the camera or lamp. |
| 4 | Full flight | Sample the complete 11.2 s clip on a 120 Hz grid. Start at 7.6167 s. Playback advances in real time and can skip samples between draws. |

Each view has a menu. Try the built-in 30 Hz bake, the original keys in AnimationPlayer, direct sampling, or direct sampling with paired normals. Choose the same method on both sides to check alignment. The cameras follow the body from the direct sampler even when it is off screen. Both sides share the lights, lens and orbit. The vegetation is a fixed background image. It does not model parallax.

| Control | Action |
| --- | --- |
| Drag or W A S D | Orbit either view. Both follow. |
| Right drag or I J K L | Aim the rim light. |
| Middle drag or Shift + W A S D | Pan. |
| Wheel or + and − | Zoom. |
| V | Wipe between the two views. Drag the vertical divider or use [ and ] to reveal more of either. |
| X | Swap A and B. |
| R or double-click the image | Reset the shared camera, light and divider. |
| Space | Play or pause. |
| Left and right arrows | Step one sample. |
| Home or End | Go to the first or last sample. |
| M | Return to the marked moment. |
| F1 or the ? button | Toggle the keyboard hints. Tab moves focus and Enter activates a focused button. |

The four imports coexist so switching is quick. This is a comparison tool. Do not use its frame time as the cost of an individual approach. For the independent tests see the [study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/transfer/godot.md) and [script limits](https://github.com/dlcksghl159/realism-lab/blob/main/skills/realism-lab/references/carrier.md#a-moving-prop-in-godot).

## Credits and reuse

[Reedlight](https://github.com/dlcksghl159/realism-lab) by dlcksghl159 and Realism Lab contributors, 2026.

- The source code and scene configuration are MIT. Keep `LICENSE` with copies.
- The original `kingfisher.glb` animation, `bank.webp` backdrop, bird emblem, text and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Realism Lab, link to the project and license and indicate any changes.
- Instrument Sans by Instrument, Lab Book derived from Fraunces by Undercase Type, and the Reed Text subsets derived from Noto Sans CJK by Adobe use SIL OFL 1.1. Their notices and terms are in `data/instrument-license.txt`, `data/fraunces-license.txt` and `data/reed-license.txt`.
- [Godot](https://godotengine.org/license/) is a separate dependency. The project loads its own [font data](https://docs.godotengine.org/en/stable/classes/class_fontfile.html) and requests a new [viewport render](https://docs.godotengine.org/en/stable/classes/class_subviewport.html) when the comparison changes.
