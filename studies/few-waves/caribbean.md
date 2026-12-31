# Second test in the eastern Caribbean

The 21-component proposal needed at least **165 of 183** eligible dates inside both tolerances. It reached **162**. We keep the original rule. Neither tested budget qualifies for use across both sites.

We used the same [locked program](https://github.com/dlcksghl159/realism-lab/commit/4ed01388a5ad63f736aed5e85b28ffcd07d75b3c) after [publishing the first results](https://github.com/dlcksghl159/realism-lab/commit/f4bdadedaec2015f09d96408d20b496571bf1a3a). Station [42059](https://www.ndbc.noaa.gov/station_history.php?station=42059) supplied every day from January through June and 1 July 2024. All five tables arrived on the first attempt. The remaining 183 days had no eligible density time. We cannot extrapolate to the missing half of the year. At 21, the motion bound could pass on 162 to 345 of the 366 scheduled days. At 14, the range is 24 to 207.

## Where the proposal missed

**Both** counts eligible dates meeting the motion and height limits together. Lost signs include weak predictions and strong opposites among 41,869 clear reference signs. A strong opposite clears the 0.10 margin the other way. These are repeated views of the same 183 dates.

| Cap | Method | Both | L at 95% | Lost signs | Strong opposites | Dates with opposites | Time in ms, median / 95% |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 | Thin | 24 | 0.3832 | 1909 | 33 | 17 | 1.065 / 1.461 |
| 14 | Reverse | 15 | 0.3585 | 1825 | 20 | 11 | 1.039 / 1.437 |
| 14 | Height | 0 | 0.8054 | 2983 | 449 | 121 | 0.022 / 0.032 |
| 14 | Slope | 0 | 1.7782 | 5440 | 1508 | 134 | 0.018 / 0.031 |
| 14 | Greedy | 1 | 0.4611 | 2548 | 58 | 30 | 1.772 / 2.606 |
| 21 | Thin | 162 | 0.1122 | 418 | 0 | 0 | 2.130 / 3.002 |
| 21 | Reverse | 160 | 0.1165 | 508 | 0 | 0 | 2.153 / 2.927 |
| 21 | Height | 0 | 0.6713 | 2379 | 205 | 90 | 0.023 / 0.031 |
| 21 | Slope | 0 | 1.4583 | 4093 | 766 | 101 | 0.018 / 0.028 |
| 21 | Greedy | 73 | 0.2001 | 828 | 0 | 0 | 3.703 / 5.303 |

At 21, Thin passed the height check on every measured date. The reversed order passed both checks on 160 dates. Thin beat the two ranking methods on L every day. Its 95th percentile was 0.1122 against Greedy's 0.2001. The largest protected relative block error was below 1.5 × 10⁻¹⁵. At the four other blurs 418 strong cues weakened, with zero strong opposites, across 156 dates with at least one loss.

The rule uses a conservative bound over all headings. **Even on the smaller sampled set**, relaxing the bound to the sampled motion error would give 164 passes at 21. That retrospective check would also miss the target. The largest sampled error of 0.1515 occurred on 11 May at σ = 2 m, travelling 9 m/s on bearing 135°.

At 21, the median maximum error on the 60 delayed correlations was 0.442 for Thin and 0.310 for Height. The median largest energy share rose from 6.3% to 20.0% with Thin. The warning about repetition from the first site still applies.

The [summary](42059-summary.tsv) gives median, 95th percentile and maximum for the motion bound L, relative height error H, sampled worst motion error, autocorrelation error and largest energy share. It also records usable counts, pass bounds, support, the worst sampled day and numerical checks. [Pairwise scores](42059-pairs.tsv) include all ten equal-budget pairs at each cap. A win favors the first method on L. [Daily results](42059-runs.tsv) identify the speed, clockwise bearing and blur for that day's largest sampled error, and the delay of the largest change in correlation.

NDBC [source receipts](42059-sources.tsv) · [Daily extraction](42059-extract.tsv) · [Status](42059-status.tsv) · [Scoring rule](before.md#decide-using-scales-left-out-of-every-fit)

Fitting times include the first call under Node 22.17.0 on a Ryzen 5 7500F with other work running. They vary with the runtime. They exclude drawing. Identify measurements as NOAA/NDBC data and all transformations, proposals and conclusions as ours.
