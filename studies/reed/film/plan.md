# One flight through an aperture

Shoot the same model and animation as the photography game. Keep the game capture separate from this offline cut. The [wingbeat test](../cadence.md) isolated time. The [lens test](../pupil.md) held time fixed. Neither tells us what happens when a different wing pose goes with each point on the aperture.

Use separate sample dimensions for position on the lens, time in the shutter interval and position within a pixel. Compare a spiral whose radius increases during the exposure with a reassignment of the same times across the disk. Try more than one number of poses per output frame and compare against a higher-count render. Watch for false trails on the fastest wing, doubled edges at a camera cut, repeated patterns in the background and grain changing from frame to frame. Keep at least one bad case. Use a second set of lens points to check the reference.

Work in source seconds. A camera on half speed covering half the output frame interval collects half as much motion as the same shutter at full speed. The variations are for visual inspection. We hold brightness fixed and do not simulate exposure compensation on a real sensor. Try a short interval and a longer one on the same camera. Inspect a center pose with no motion, and shots with both tracking and motion.

## Starting points

- [pbrt camera samples](https://www.pbr-book.org/3ed-2018/Sampling_and_Reconstruction/Sampling_Interface) and [camera time](https://www.pbr-book.org/3ed-2018/Camera_Models/Camera_Model) distinguish these sample domains.
- [Christensen, Kensler and Kilpatrick](https://research.pixar.com/docs/2018.Others.CKK.pdf) discuss the distribution of points in progressive sequences. Our experiment can reuse one disk pattern at a fixed final count.
- [Nikon's field advice](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/fast-frames-a-quick-guide-to-bird-photography) concerns a single sharp photograph. Compare that goal to readability over a sequence. Keep the in-game shutter tied to the last completed image.
