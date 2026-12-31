# Which parts of a sea should a cheap model keep?

The first [two-heading comparison](../swell/) reduced error but failed to preserve half the opposite-direction pairs on either coast. Both scales can move the same way on a stationary view and separate when a camera follows a boat. Instead of setting another frequency split, we looked for quantities that determine those two decisions for many views.

## Three different reasons to simplify

- **Budget.** A [Japanese report from CEDEC 2010](https://game.watch.impress.co.jp/docs/news/390738.html) describes the cost of splitting wave particles and the production choice to avoid growth in their count. [GPU Gems](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) treats displacement and finer surface detail differently. Neither method supplies a universal count of waves per game. We chose our counts from the number of quantities in the model.
- **Direction.** [Houdini's Japanese ocean guide](https://www.sidefx.com/ja/docs/houdini/fluid/oceans.html) describes directional bias and weakening waves that run against the wind. An artist may want exactly that. Our question starts with an existing mix of directions to keep.
- **Appearance across scales.** [Bruneton, Neyret and Holzschuch](https://diglib.eg.org/items/fb727c69-2be2-4edd-833e-f7a9baea9b63) transfer unresolved detail into shading using slope statistics. A slope statistic alone leaves ambiguity about travel. Reversing every direction leaves every squared slope unchanged. Our test carries a signed quantity too. Its blur is an idealized world-space filter. Perspective and the response of a material to reflected light need separate tests.

We searched for `海 波 スペクトル ゲーム 海面 リアルタイム`, `real time water ocean spectrum sampling reduced wave components` and `projected grid ocean simulation normal filtering BRDF`. Searches for shader tutorials favor effects that show well in stills. The Japanese production example motivated reporting work and memory separately from image quality.

## From an instrument to a drawing

Use the [original archive search and exclusions](../swell/search.md#the-archive), with 2024 in the five paths. We checked station histories for [51001](https://www.ndbc.noaa.gov/station_history.php?station=51001) and [42059](https://www.ndbc.noaa.gov/station_history.php?station=42059). [NDBC's conventions](https://www.ndbc.noaa.gov/faq/measdes.shtml) give a first angle, a doubled second angle and the two radii needed here. In yearly files the radii are in hundredths. A 180° change to the second bearing leaves the second moment intact.

The truncated angular series can be negative. A restricted [cosine spreading model](https://journals.ametsoc.org/view/journals/atot/23/2/jtech1846_1.xml) adds assumptions about shape. We need only one nonnegative realization of the given moments. The eigenvector chords in [the plan](before.md#a-reference-we-can-draw) give a direct construction when the covariance is positive semidefinite. It can put most of the energy at very few angles. A beautiful sea with a broad range of headings may look quite different.

## From many components to a few

Searching outside graphics for `Carathéodory quadrature positive weights compression finite samples` led to the [Padua CATCH project](https://www.math.unipd.it/~marcov/Tchakaloff.html) and [Piazzon, Sommariva and Vianello](https://drna.padovauniversitypress.it/system/files/papers/PiazzonSommarivaVianello_2017_CTS.pdf#page=2). For a finite weighted set, one can match sums of a selected finite list of functions using a positive subset. The size need not exceed the dimension of their span on the data. The principle applies to the seven functions of frequency and direction in our plan. Rank may be lower.

This result guarantees existence in exact arithmetic. It gives no guarantee at unseen filter widths or for nearly dependent floating-point columns. The component order, column elimination, game score and competing recipes here are our choices. We retain both equal-budget approximations and an order reversal to make it harder to mistake a successful fit for a general improvement.

NOAA/NDBC supplies the measurements. All selections, conversions, drawings and conclusions are independent. No endorsement is implied.
