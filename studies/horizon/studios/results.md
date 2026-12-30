# Recomputed measurements

Each drawing has 1,536 texels and 510 held-out directions, giving 783,360 binary decisions.
A feature sample is dark where the broad shape included in the drawing would leave the texel lit.
For the pass alone the entire mark is the feature.
A return is any change from dark to light along the test sweep.
The floor gives the fewest possible wrong test samples for a single advancing threshold given all the answers.

| Drawing | Feature samples | Texels with a return | More than three switches | Threshold floor | Floor rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| broad | 0 | 0 | 0 | 0 | 0.000% |
| pass | 32064 | 576 | 0 | 30670 | 3.915% |
| combined | 16854 | 282 | 0 | 14428 | 1.842% |
| thin | 4204 | 300 | 0 | 4060 | 0.518% |
| double | 28328 | 282 | 184 | 23258 | 2.969% |

## Fits and held-out tests

Key error uses the fit directions. All other columns use the held-out set.
Feature miss divides missed shadow samples by the feature count above.
A dash marks an empty feature. Kept counts texels where a return exists in both histories, even if mistimed.
Extra counts texels that gained a return where the drawing had none.

| Keys | Drawing | Encoding | Key error | Wrong samples | Test error | Feature miss | Kept | Extra |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 256 | broad | Threshold | 0.000% | 772 | 0.099% | — | 0 / 0 | 0 |
| 256 | broad | Eight | 3.194% | 24986 | 3.190% | — | 0 / 0 | 0 |
| 256 | broad | Eleven | 2.257% | 17724 | 2.263% | — | 0 / 0 | 0 |
| 256 | broad | Split | 0.194% | 1938 | 0.247% | — | 0 / 0 | 0 |
| 256 | pass | Threshold | 3.905% | 30702 | 3.919% | 89.377% | 0 / 576 | 0 |
| 256 | pass | Eight | 2.223% | 17454 | 2.228% | 31.724% | 440 / 576 | 0 |
| 256 | pass | Eleven | 1.688% | 13312 | 1.699% | 21.912% | 532 / 576 | 0 |
| 256 | pass | Split | 2.020% | 15922 | 2.033% | 28.493% | 460 / 576 | 0 |
| 256 | combined | Threshold | 1.833% | 15206 | 1.941% | 78.569% | 0 / 282 | 0 |
| 256 | combined | Eight | 4.259% | 33336 | 4.256% | 30.046% | 186 / 282 | 0 |
| 256 | combined | Eleven | 3.044% | 23928 | 3.055% | 21.360% | 246 / 282 | 0 |
| 256 | combined | Split | 1.479% | 12004 | 1.532% | 27.697% | 192 / 282 | 0 |
| 256 | thin | Threshold | 0.518% | 4836 | 0.617% | 94.910% | 0 / 300 | 0 |
| 256 | thin | Eight | 3.729% | 29174 | 3.724% | 97.621% | 0 / 300 | 0 |
| 256 | thin | Eleven | 2.745% | 21540 | 2.750% | 95.290% | 0 / 300 | 0 |
| 256 | thin | Split | 0.713% | 6010 | 0.767% | 94.481% | 0 / 300 | 0 |
| 256 | double | Threshold | 2.956% | 24036 | 3.068% | 65.779% | 0 / 282 | 0 |
| 256 | double | Eight | 4.914% | 38510 | 4.916% | 28.728% | 188 / 282 | 0 |
| 256 | double | Eleven | 4.067% | 32058 | 4.092% | 31.234% | 254 / 282 | 0 |
| 256 | double | Split | 2.441% | 19624 | 2.505% | 39.290% | 202 / 282 | 0 |
| 12 | broad | Threshold | 0.000% | 17752 | 2.266% | — | 0 / 0 | 0 |
| 12 | broad | Eight | 2.051% | 29532 | 3.770% | — | 0 / 0 | 0 |
| 12 | broad | Eleven | 0.000% | 17696 | 2.259% | — | 0 / 0 | 0 |
| 12 | broad | Split | 0.000% | 17836 | 2.277% | — | 0 / 0 | 0 |
| 12 | pass | Threshold | 3.668% | 31828 | 4.063% | 96.763% | 0 / 576 | 0 |
| 12 | pass | Eight | 1.562% | 23108 | 2.950% | 47.343% | 320 / 576 | 0 |
| 12 | pass | Eleven | 0.000% | 13276 | 1.695% | 20.684% | 540 / 576 | 0 |
| 12 | pass | Split | 1.259% | 20786 | 2.653% | 41.598% | 360 / 576 | 0 |
| 12 | combined | Threshold | 1.693% | 32690 | 4.173% | 74.997% | 0 / 282 | 0 |
| 12 | combined | Eight | 2.767% | 40116 | 5.121% | 34.473% | 134 / 282 | 0 |
| 12 | combined | Eleven | 0.000% | 24160 | 3.084% | 21.574% | 262 / 282 | 0 |
| 12 | combined | Split | 0.716% | 29814 | 3.806% | 41.593% | 180 / 282 | 0 |
| 12 | thin | Threshold | 0.467% | 22548 | 2.878% | 89.201% | 0 / 300 | 0 |
| 12 | thin | Eight | 2.300% | 35232 | 4.498% | 73.882% | 40 / 300 | 0 |
| 12 | thin | Eleven | 0.000% | 22972 | 2.932% | 65.319% | 86 / 300 | 0 |
| 12 | thin | Split | 0.195% | 23776 | 3.035% | 77.926% | 50 / 300 | 0 |
| 12 | double | Threshold | 2.550% | 42532 | 5.429% | 60.068% | 0 / 282 | 0 |
| 12 | double | Eight | 3.418% | 47058 | 6.007% | 40.003% | 152 / 282 | 0 |
| 12 | double | Eleven | 0.792% | 33150 | 4.232% | 32.717% | 268 / 282 | 0 |
| 12 | double | Split | 1.291% | 38144 | 4.869% | 42.968% | 198 / 282 | 0 |
| 16 | broad | Threshold | 0.000% | 13104 | 1.673% | — | 0 / 0 | 0 |
| 16 | broad | Eight | 3.304% | 33868 | 4.323% | — | 0 / 0 | 0 |
| 16 | broad | Eleven | 1.595% | 21252 | 2.713% | — | 0 / 0 | 0 |
| 16 | broad | Split | 0.000% | 13206 | 1.686% | — | 0 / 0 | 0 |
| 16 | pass | Threshold | 3.727% | 31296 | 3.995% | 94.879% | 0 / 576 | 0 |
| 16 | pass | Eight | 2.181% | 22948 | 2.929% | 65.120% | 204 / 576 | 0 |
| 16 | pass | Eleven | 1.074% | 16440 | 2.099% | 27.975% | 476 / 576 | 0 |
| 16 | pass | Split | 1.790% | 20672 | 2.639% | 47.985% | 324 / 576 | 0 |
| 16 | combined | Threshold | 1.725% | 27794 | 3.548% | 76.077% | 0 / 282 | 0 |
| 16 | combined | Eight | 4.346% | 44464 | 5.676% | 46.754% | 86 / 282 | 0 |
| 16 | combined | Eleven | 2.132% | 29280 | 3.738% | 26.035% | 222 / 282 | 0 |
| 16 | combined | Split | 1.042% | 24294 | 3.101% | 38.234% | 144 / 282 | 0 |
| 16 | thin | Threshold | 0.456% | 17732 | 2.264% | 89.486% | 0 / 300 | 0 |
| 16 | thin | Eight | 3.760% | 38392 | 4.901% | 88.773% | 0 / 300 | 0 |
| 16 | thin | Eleven | 1.831% | 26076 | 3.329% | 77.831% | 54 / 300 | 0 |
| 16 | thin | Split | 0.382% | 18500 | 2.362% | 83.159% | 18 / 300 | 0 |
| 16 | double | Threshold | 2.791% | 37264 | 4.757% | 58.387% | 0 / 282 | 0 |
| 16 | double | Eight | 4.997% | 50536 | 6.451% | 37.263% | 90 / 282 | 0 |
| 16 | double | Eleven | 3.035% | 37720 | 4.815% | 42.276% | 228 / 282 | 0 |
| 16 | double | Split | 2.010% | 33338 | 4.256% | 43.604% | 146 / 282 | 0 |

## Three threshold bytes

All six fits reproduce their key directions exactly. These controls spend three times the per-texel payload.

| Keys | Drawing | Wrong samples | Test error | Feature miss | Kept | Extra |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 256 | combined | 1054 | 0.135% | 0.926% | 280 / 282 | 0 |
| 256 | thin | 1068 | 0.136% | 3.425% | 300 / 300 | 0 |
| 12 | combined | 24242 | 3.095% | 21.574% | 262 / 282 | 0 |
| 12 | thin | 23036 | 2.941% | 65.319% | 86 / 300 | 0 |
| 16 | combined | 17766 | 2.268% | 15.296% | 262 / 282 | 0 |
| 16 | thin | 17504 | 2.234% | 57.041% | 112 / 300 | 0 |

## Two by two reduction

Mean absolute coverage error against the original combined drawing, fitted on 256 keys.
Each method uses 384 blocks at 510 directions. The last column counts flips caused by averaging codes
when all four individually decoded states already agree, out of all such unanimous groups.

| Encoding | Decode first | Average bytes first | Unanimous flips |
| --- | ---: | ---: | ---: |
| Threshold | 1.941% | 2.713% | 0 / 191332 |
| Eight | 4.251% | 7.280% | 5724 / 189850 |
| Eleven | 3.052% | 6.200% | 6252 / 190932 |
| Split | 1.520% | 4.735% | 5264 / 189694 |
