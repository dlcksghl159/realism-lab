# Why test the water twice?

We started with an artist's control. [Epic's Water Waves guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/simulating-waves-using-the-water-waves-asset-in-unreal-engine) describes a dominant wind angle with angular spread. [Anis Benyoub](https://anisb.github.io/2026/09/26/currents-in-hdrps-water-system/) describes giving ripples their own orientation or letting them inherit a larger swell's setting. [Mark Finch](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) separates waves in geometry and texture. We ask what sign of motion survives a change of scale. Our two approximations are independent of their implementations.

[Wake](../wake/) and [Ripples](../ripples/) already use crossing waves. The [environment guide](../../skills/realism-lab/references/environment.md) checks how a post meets a displaced crest. A sampler can pass those checks with every band travelling east. We found no test there of which direction a second detail level needs. A [local flow map](https://catlikecoding.com/unity/tutorials/flow/directional-flow/) would add coordinate distortion to that question. Save it for another test.

## The archive

Searches for `NDBC spectral wave direction R1 historical` and `NOAA MEBD CC0` led to the [annual archive](https://www.ndbc.noaa.gov/data/historical/). Both [Atlantic](https://www.ndbc.noaa.gov/station_page.php?station=41002) and [Pacific](https://www.ndbc.noaa.gov/station_page.php?station=46002) sites are NDBC-operated offshore buoys in deep water. Their history pages listed all five 2023 files. Under the archive, replace `ID` with the station number.

| Field | Path |
| --- | --- |
| Height variance density | `swden/IDw2023.txt.gz` |
| Mean and principal bearings | `swdir/IDd2023.txt.gz` and `swdir2/IDi2023.txt.gz` |
| First and second radii | `swr1/IDj2023.txt.gz` and `swr2/IDk2023.txt.gz` |

Credit NOAA/NDBC. The linked [NWS terms](https://www.weather.gov/disclaimer/) cover public-domain information unless marked otherwise. Identify any derived result as ours without implying endorsement. The [NCEI buoy archive](https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.nodc%3ANOAA-MEBD) lists CC0 for NOAA data. Its monthly holdings may differ from the annual text releases.

## What we ruled out

- A local wind arrow would be cheap. [NDBC's partition notes](https://www.ndbc.noaa.gov/faq/windsea.shtml) describe trouble separating sea and swell as winds fade. The fixed split here is a drawing choice. It makes no estimate of where a wave formed.
- Searching `first four Fourier coefficients buoy` led to [Raghukumar et al., equation A1](https://journals.ametsoc.org/view/journals/atot/36/6/jtech-d-18-0151.1.xml) and [Directional Validation of Wave Predictions](https://doi.org/10.1175/JTECH1990.1). Low moments constrain a mean and a squared projection. They leave many angular distributions possible. Even the [NDBC truncated series](https://www.ndbc.noaa.gov/faq/measdes.shtml) can give negative densities. We avoid drawing artificial directions from it.
- Searching `negative encounter frequency following waves` led to [Nielsen, equation 2 and figure 2](https://backend.orbit.dtu.dk/ws/portalfiles/portal/134548052/SpectrumTransf_elsarticle.pdf#page=7). [Mounet et al., equation 2.2](https://backend.orbit.dtu.dk/ws/portalfiles/portal/368290749/1-s2.0-S0263224124006092-main.pdf#page=4) take the absolute frequency for a power spectrum. Folding that branch would lose the sign needed on a moving strip.

## Before measuring

We chose the toy after an analytic calculation. At blur widths 2 and 12 m its opposite waves with a fixed eye give scores near −0.51 and +1.00. Both waves running right with the eye at 7 m/s give −0.18 and +0.50. The overlap is intentional. The independent strip calculation still needs to reproduce it.

We saw recent station summaries, archive listings and documentation. We inspected only headers from a different year and station, 41004 in 2021. Four headers loaded and the first direction request timed out. Both 2023 observation sets remained unopened when writing the [plan](before.md).
