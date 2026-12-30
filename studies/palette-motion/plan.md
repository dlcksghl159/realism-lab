# A moving sign and a fixed lap counter

Before scoring, keep the [D07](../doors/probes.tsv) limit of 32 authored colors. Use a new racing scene. No borrowed artwork, shader, palette or claims about a particular game's output.

**Question.** Is attaching the dither to the paint enough? Compare one solid swatch with two ways to mix inks. Compare three origins for the same repeating 2 × 2 threshold. The picture, motion, camera and inks stay fixed across origins.

- Use a 256 × 144 pixel grid. Project a rigid 104 × 28 chevron board in perspective. The test follows the constant orange paint among its markings. Also try a stopped pose, a one-pixel-per-frame 2D pan, and that pan at exactly half scale with a quarter-texel offset to avoid ties.
- For the bend take 49 frames over 0.8 s. With normalized time `t`, focal length 168 px and the frame center as origin, put the projected sign center at `(34.25 − 64t − 4 sin(2πt), −7.25 − 5t + 1.1 sin(πt))`. Depth goes from 208 to 136 design units and yaw from −40° to 46°, both linear.
- Anchor the threshold at the screen origin, in sign texels, or at the sign's projected center rounded to a pixel. Evaluate all four integer phases. Compare actual displayed pixels, including resampling.
- Aim for a half mix of `#AA3344` and `#FFAD42` in linear sRGB. Deliberately include two nearby shades at 34% and 70% of that ramp, rounded to sRGB bytes. Compare the nearest solid, the authored endpoints and the least separated pair whose nominal mean fits a one-dot allowance. Search the entire palette at 1/4, 1/2 and 3/4 coverage. Break contrast ties by mean error, then index and coverage.
- For each full 4 × 4 paint window, compare its average color with the target. Pool all origins, phases and frames. One dot of error equals replacing one of the 16 pixels with the opposite authored endpoint. Use root mean square across linear channels and windows. Report the hardest frame as a check on pooling.
- Reproject every painted pixel center into the next frame and the next back into the first. Keep links with paint at both displayed endpoints. Count index changes, then measure RMS color change along those links. Also count changes at stationary screen pixels with paint at both ends.
- **Decision.** Keep a fixed, palette-exact HUD. Among methods with pooled shade error at most one dot, prefer the smallest tracked RGB change. Report ties and the screen cost. This is an art brief. It sets no threshold for human perception.
- A crisp HUD uses opaque indexed marks plus a fixed half-mix strip. Compare protecting the HUD with moving its strip through the sign's threshold pass. Check both hard edges and the mixed region.
- **Reserve.** After the main table, change only the bend's depth by a factor of 1.65. Then restore depth and change only the target to one-quarter. Try keeping the original lower-contrast pair with its closest available ratio, including a solid endpoint, then search afresh.

Expect the screen origin to hold the requested mix. The attached address should help in the pan and may collapse at half scale. Shifting the pattern with a single point could separate the two costs. An ink change can reduce the size of a jump without changing which pixels switch. Record failures as well as successes.
