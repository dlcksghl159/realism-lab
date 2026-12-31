# First test near Hawaii

[51001](https://www.ndbc.noaa.gov/station_history.php?station=51001) contributed one record on **all 366 days** of 2024. All five source tables arrived on the first attempt. None of the 46 signal bands at positive density failed the covariance check. The [implementation was locked](https://github.com/dlcksghl159/realism-lab/commit/4ed01388a5ad63f736aed5e85b28ffcd07d75b3c) before opening these measurements. The Caribbean tables remain unopened at this stage.

The **21-component** fit passed here. On 360 days it stayed inside both limits across four levels of detail left out of the fit. The reversed ordering did so on 358. With 14 components the height check succeeded every day but only 61 days also passed the motion bound. Fitting an extra blur and spending seven extra slots changed together. This comparison cannot assign the gain to either change alone.

## How often did the signs change?

There were 82,763 clear reference signs. A lost sign includes a weak result or a strong opposite in the candidate. A weak score is within 0.10 of zero. Each day supplies many dependent views. **Both** counts days meeting both the motion and height tolerances.

| Cap | Method | Both | L at 95% | Lost signs | Strong opposites | Dates with opposites | Time in ms, median / 95% |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 | Thin | 61 | 0.3113 | 3349 | 26 | 16 | 1.071 / 1.776 |
| 14 | Reverse | 63 | 0.3098 | 3192 | 19 | 11 | 1.070 / 1.903 |
| 14 | Height | 0 | 1.2292 | 10170 | 3581 | 267 | 0.021 / 0.033 |
| 14 | Slope | 0 | 2.1636 | 12693 | 4586 | 291 | 0.019 / 0.032 |
| 14 | Greedy | 5 | 0.4780 | 6008 | 235 | 80 | 1.775 / 3.193 |
| 21 | Thin | 360 | 0.0892 | 748 | 0 | 0 | 2.273 / 3.509 |
| 21 | Reverse | 358 | 0.0920 | 871 | 0 | 0 | 2.226 / 3.622 |
| 21 | Height | 0 | 1.0514 | 8326 | 2086 | 224 | 0.022 / 0.035 |
| 21 | Slope | 0 | 1.6100 | 9904 | 3098 | 243 | 0.020 / 0.031 |
| 21 | Greedy | 238 | 0.1495 | 1724 | 0 | 0 | 3.759 / 6.584 |

Thin at 21 beat Height and Slope on the motion bound on each of the 366 days and beat Greedy on 332. It lost 748 clear signs over 298 days, all to weak predictions. The maximum absolute sampled error was 0.1593 on 7 October at 9 m/s on bearing 135° and σ = 2 m. Its larger guarantee is limited to the three fitted scales, where the largest relative block error was below 3 × 10⁻¹⁵.

The apparent winner changes if we ask when a crest returns. At 21, the median maximum error on the 60 delayed correlations was 0.474 for Thin and 0.259 for Height. The median largest energy share rose from 7.3% to 24.1% in the proposed fit. Check for a dominant repeat in any actual scene.

The [summary](51001-summary.tsv) gives median, 95th percentile and maximum for the motion bound L, relative height error H, sampled worst motion error, autocorrelation error and largest energy share. It also records usable counts, pass bounds, support, the worst sampled day and numerical checks. [Pairwise scores](51001-pairs.tsv) include all ten equal-budget pairs at each cap. A win favors the first method on L. [Daily results](51001-runs.tsv) identify the speed, clockwise bearing and blur for that day's largest sampled error, and the delay of the largest change in correlation.

NDBC [source receipts](51001-sources.tsv) · [Daily extraction](51001-extract.tsv) · [Status](51001-status.tsv) · [Scoring rule](before.md#decide-using-scales-left-out-of-every-fit)

Fitting times include the first call under Node 22.17.0 on a Ryzen 5 7500F with other work running. They vary with the runtime. They exclude drawing. Identify measurements as NOAA/NDBC data and all transformations, proposals and conclusions as ours.
