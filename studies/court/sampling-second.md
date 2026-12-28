# Keep the bright line

The [reserved runs](sampling-extra.json) look better in aggregate with `mix4`. In the exchange from ticks 163 to 217, the change error in the character region fell from 11.25 to 6.86. In the overhead pose the blade region retained only 82% of the reference contrast. A thin strip of dark steel runs next to the bright face of the blade. A filter that lets the face expand can fill the strip. The [large view](sampling-wide.json) showed a related loss.

We tried three forms of local compensation on the already inspected views. The candidates on the original clips are development data from now on. The first attenuates mixing near a bright highlight. The second reduces the relative contribution of the brighter input using the luma of the centre and that of the four-neighbour average. The third adds a limit when both are bright.

| Choice, 4× coverage | Overhead blade contrast | Blade change error | Large view blade contrast | Side cut blade contrast |
| --- | ---: | ---: | ---: | ---: |
| Initial `mix4` | 0.820 | 3.85 | 0.90 | 0.98 |
| Reduce near highlights | 0.89 | 4.03 | 0.91 | 1.00 |
| Weight by brightness | 0.87 | 4.04 | 0.90 | 0.99 |
| Limit mixing when both bright | 0.93 | 4.19 | 0.92 | 1.02 |
| Stronger limit | 1.00 | 4.27 | 0.96 | 1.07 |

Keep the moderate limit (`preserve4`) to limit excess contrast on a side cut. Use the same rule with a stronger neighbourhood weight at 1× (`preserve`). Check the effect with two coverage samples too. Report the brighter line's small increase in change error. Test at ticks 175, 389 and 744, plus the overhead evasion in motion starting at tick 426 for 36 frames every two ticks. Use 640 × 336, 352 × 744, 960 × 540 and 768 × 432. Change both components of the subpixel shift on the three held poses. Do not drop results where the filter loses.
