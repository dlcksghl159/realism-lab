# The question a printer would ask

[Back to the moth](README.md) · [First plan](plan.md) · [Second plan](address-plan.md)

30 December 2026. This was a directed search for a test worth running. We read the relevant passages linked below. The routes differ in their purpose and evidence. There is no frequency estimate for defects in games.

## Start with the press

**Dots inside a flat tone.** Searching *dot-on-dot, dot-off-dot, registration* found [Gustavson’s 1996 comparison, p. 83](https://library.imaging.org/admin/apis/public/api/ist/website/downloadArticle/cic/4/1/art00023#page=4). Placing dots together, separating them or allowing partial overlaps changes the mix of printed areas. [Oztan, Sharma and Loce, 2008, pp. 1–2](https://hajim.rochester.edu/ece/sites/gsharma/papers/BasakMisregSensJEI2008_023004.pdf) connect relative phase to changes in average color on a press. Could a pan change a flat tone even when the count of dots on each layer stays fixed?

**A nearby problem, seams.** A search for *print registration, trapping, spread and choke* led to [Illustrator’s trapping instructions](https://helpx.adobe.com/illustrator/desktop/manage-colors/apply-transparency-and-blending/trap-colors-between-objects.html). If the press places adjacent colors slightly apart, an overlap can cover a white seam. That suggested testing the overlap between moving cutouts. We set it aside. Our [surface guide](../../skills/realism-lab/references/layers.md) already asks which part is revealed when a backing disappears, and the [wing study](../reed/shape.md) tests the cost of that coverage along a moving outline.

**The decisive change.** Searching for *three halftone screens, pairwise, superposition* found [Amidror and Hersch, 2000, pp. 269–270](https://lspwww.epfl.ch/publications/colour/naddaiinsfcp_00.pdf#page=3). They compare two- and three-screen registration and examine changes in triple ink overlap. A two-layer example would miss this. We designed a small integer example where all single and pair fractions can be checked exactly. Our masks use stripes and checks with opaque depth selection. We borrow no spectral prediction, physical dot gain, screen angle recommendation or perceptual result from print.

A search for [Japanese manga production advice](https://tips.clip-studio.com/ja-jp/articles/1019) using *トーン 重ね モアレ 角度* turned up a useful objection. CLIP STUDIO PAINT’s guide for version 1.10.0, section 3, advises matching screen ruling and angle when layering tones to avoid unwanted patterns. That aim differs from preserving the separate contributions of three translucent game layers. Deliberately changing a pattern’s spacing could alter its character even if an area metric improves.

## Return to a game

- **Overlapping transparency.** [Enderton et al.](https://research.nvidia.com/publication/2011-08_stochastic-transparency) use randomized sample subsets and address the resulting noise. [Wyman and McGuire, §5.3](https://cwyman.org/papers/tvcg17_hashedAlphaExtended.pdf#page=4) identify the danger of reusing thresholds on overlapping layers. These sources already describe the issue of dependence in graphics. Our contribution is a reproducible failure that survives a pairwise test and reverses with distance.
- **An opposite requirement.** [Nithin Pranesh’s 2022 account of Cesium for Unreal 1.17](https://cesium.com/blog/2022/10/20/smoother-lod-transitions-in-cesium-for-unreal/#complementary-dithering) deliberately uses complementary masks for two terrain tiles exchanging levels of detail. We kept this as a control. Independent samples would let holes through the common footprint.
- **A production constraint.** [Daniel’s 2018 notes on movement-range graphics](https://danieru.com/2018/07/04/dither-based-transparency-in-unreal-engines-material-editor/) describe a use of temporal dithering on a stationary overlay and difficulties in motion. The engine’s temporal filter is outside our model. We kept motion in the test and avoided transferring its performance claims.
- **A different platform.** In the [June 2025 Playdate developer interview](https://podcast.play.date/episodes/s02e07/), [Indiana-Jonas describes](https://podcast.play.date/episodes/s02e07/transcript/) a camera moving in two-pixel steps to help patterns during scrolling. [Playdate’s design notes, §1.7](https://sdk.play.date/1.12.2/Designing%20for%20Playdate.html#_dither_flashing) also suggest drawing after scrolling. [SDK 3.1.2](https://sdk.play.date/3.1.2/#f-graphics.setPattern) exposes pattern phase. These suggested testing even steps from two different starting positions and changing the drawing address. We used no device data.

## What was already in this repository?

Before measuring, we scanned the English titles and exercises in the [1,000 field notes](../../skills/realism-lab/references/field-notes.jsonl), 61 reference guides and 465 study Markdown files then present. This case-insensitive expression found 0 notes, 4 guides and 8 study files. It counts matching documents, including passing mentions.

```text
dither|halftone|alpha[- ]?to[- ]?coverage|screen[- ]?door|stipple|dot[- ]on[- ]dot|joint coverage|moir[eé]|overprint|misregistration|complementary (?:fade|mask)
```

A broader search for `alpha|transparent|opacity|fade|coverage` found 29 notes, including v22, p398, p557 and p558. We reviewed neighboring work on [coverage and temporal error](../../skills/realism-lab/references/temporal.md), [geometry switches](../../skills/realism-lab/references/geometry.md), [blended layers](../../skills/realism-lab/references/layers.md), [camera joins](../shared-view/) and [minified leaves](../foliage/). It covers silhouette survival, costs, draw order, masks and transitions. We did not find a test for a third mask defeating all pair counts in that review. A keyword miss alone cannot establish absence.
