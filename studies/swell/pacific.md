# West Oregon, with the settings unchanged

**A moving view gained more reversals than it lost here.** When the eye moved right at 7 m/s, 42 cases changed from both scales running right to fine detail running left. Thirteen lost a reversal. The balance went the other way at [South Hatteras](atlantic.md). Hold the camera still once before changing the water.

We ran the [frozen Atlantic code](https://github.com/dlcksghl159/realism-lab/tree/5eed6c67fe1941e371323eee354337386a13fa21/studies/swell) on [NOAA/NDBC station 46002](https://www.ndbc.noaa.gov/station_history.php?station=46002). The [plan](before.md) uses the buoy spectra to weight an idealised height field for a game. It cannot predict a viewer's judgement or conditions at sea.

## The gap in the year

All five [annual tables](46002-sources.tsv) end at 10:40 UTC on 24 September 2023. That last record was 80 minutes before noon. The allowed difference was 45 minutes. We kept the reading at 12:10 UTC on each date from 1 January through 23 September. The remaining **99 dates** supplied no matching noon reading.

With four bearings per date this leaves **396 unknown pairs** out of 1,460 scheduled. The 1,064 observed pairs all passed the height floor. Of those, 171 had a weak sign at rest and 384 during travel, with 63 weak at both speeds.

The clear reversal count among scheduled pairs could range from 47 to 443 at rest and from 76 to 472 in motion. Each range lets every unknown pair either fail or meet that reversal test. These are separate arithmetic bounds. They do not establish that both extremes can occur together.

## The two choices

The stationary reference gave **47 reversals on 40 dates** across nine months. Splitting the frequencies into two groups fixed 27 errors and introduced six. The error rate dropped by 2.35 percentage points across 893 clear pairs. The split recovered only **22** of the 47 exact sign pairs. It needed 24. Among the remaining 25, 19 predictions were weak and six pointed the same way at both scales. The split introduced no false reversals.

Each row below starts with a clear stationary reading. L and R mean left and right, fine detail first. A weak pair has at least one score inside the margin.

| Fixed view | Moving LL | Moving LR | Moving RL | Moving RR | Moving weak |
| --- | ---: | ---: | ---: | ---: | ---: |
| LL | 199 | 0 | 0 | 0 | 0 |
| LR | 8 | 13 | 0 | 0 | 21 |
| RL | 5 | 0 | 0 | 0 | 0 |
| RR | 4 | 42 | 0 | 301 | 300 |

The tracking comparison kept 572 pairs clear at both speeds on 242 dates. Alongside the 42 gains and 13 losses, 13 kept a reversal and 504 had none at either speed. The gains spanned 39 dates in nine months. Another 21 moving reversals lacked a clear fixed reading and stayed outside this comparison.

| Setting | Clear fixed | One group errors | Two group errors | Reversals recovered | Clear at both speeds | Reversals gained / lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Primary | 893 | 67 | 46 | 22 / 47 | 572 | 42 / 13 |
| Blur widths 3 and 9 m | 900 | 56 | 48 | 3 / 20 | 664 | 13 / 10 |
| Sign margin 0.20 | 759 | 37 | 32 | 3 / 14 | 249 | 1 / 1 |

The tighter margin left only 249 common clear pairs over 162 dates. Both figures fall below the required 365 pairs and 183 dates. That camera comparison supplies counts only.

[Exclusions](46002-audit.tsv) · [All counts](46002-counts.tsv) · [Sign combinations](46002-pairs.tsv) · [Selected measurements](46002-extract.tsv)

## Replay

Run `python -B -S check.py 46002` offline in this directory with Python 3.10 or later. Add `--fetch` to acquire missing annual files and repeat the selection. Use `--annual` for an existing local cache. The [alternate vector check](vectors.py) agreed on all 12,768 observed sign pairs across the four outputs and three settings.

Run `python -B -S both.py` for the [offline comparison](both.py). It verifies both extracts, repeats the calculations and checks the sample and recurrence rules at each site separately.
