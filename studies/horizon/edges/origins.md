# Where the gate test came from

[Measurements](README.md) · [Design and calculation](protocol.md)

The starting question was what an artist should preserve when a mark becomes smaller than a pixel. Three trades offered different ways to ask it. A mapmaker needs an opening to say where one can pass. A type designer has to preserve the ink and the space inside a letter. A compositor has to know which part of a bright background the foreground actually covers.

## How we chose leads

Before checking the repository for similar experiments, we chose those three problems. We searched for mechanisms in their own vocabulary, including `intervalles minimum` and `ouvertures` in French map specifications, `転位` in Japanese map guidance, `stem darkening` in font documentation and `subpixel overlap` in film compositing. We followed a lead into empirical cartography to check whether a useful design rule also had human evidence for the task at hand.

We kept a source when it named a variable we could change independently, suggested an outcome that could get worse, or exposed a limit of the proposed measurement. We preferred a standards body, an experiment with a described task, a tool author or the original paper. Bilingual editions count as one source. This was a purposive search. Publication frequency, ranking and independent agreement across a field were outside its scope.

The repository already tested [outline loss on resize](../../frame/), [moving steel](../../court/sampling.md), [cutout area](../../foliage/) and [history behind a wire guard](../../motion/). We kept the question those measurements left open. **Can a treatment improve a line and erase the very opening the player needs to find?** Neither a previous frame nor a texture is needed to produce that error.

## A passage has a different job from a line

**Orienteering.** In the [French edition of ISOM 2017-2, §2.11.3, PDF pp. 21–22](https://www.grand-est.ffcorientation.fr/media/cms_page_media/2020/3/30/ISOM_2017_V2%20.pdf#page=21), the mapping commission distinguishes an opening in an impassable feature from a break in an ordinary line. It specifies 0.40 mm for openings in features such as impassable fences and 0.25 mm for other lines. These are cartographic dimensions at a specified scale. Our experiment borrows the **distinction between the two jobs**. It makes the opening a separate test target. No physical print dimension was converted to game pixels.

**Deliberate displacement.** Japan’s Geospatial Information Authority [explains 転位 in its map-use notes](https://www.gsi.go.jp/kanri/kanri41010.html). A printed or displayed feature can be shifted to leave space between nearby roads and railways. Try moving the ends of the symbol apart on a zoomed-out map. To challenge that idea, project the new apparent clearance back into the game world. Our [80 mm rover](README.md#change-the-cutoff) acquires an apparent extra 70.8 mm per side at 16 m. That can mislead a player using the map to steer.

**A human counterexample.** In [Florian Ledermann’s TU Wien dissertation, §7.3.4, PDF p. 196](https://repositum.tuwien.at/bitstream/20.500.12708/139892/1/Ledermann%20Florian%20-%202022%20-%20Empirical%20assessment%20of%20minimum%20dimensions%20for...pdf#page=196), participants counted parallel lines on phones. At the smallest tested spacing on display D₅, reducing line width from 0.05 to 0.03 mm improved counting accuracy in that condition. The [study code](https://github.com/floledermann/experiment-line-symbols) is public. We read the reported result and did not rerun it. Counting parallel lines differs from selecting an opening under motion. It gives a reason to vary width and spacing independently, with no guarantee that thicker helps.

## Give the ink a direction

[Nikolaus Waxweiler’s FreeType note](https://freetype.org/freetype2/docs/hinting/text-rendering-general.html) describes a lightening effect at small sizes and how small amounts of stem darkening change coverage. It discusses blending in linear light, display encoding and the cost of applying correction under the wrong assumptions. The note dates from the FreeType 2.6.2 release. It is evidence about an implementation choice in typography.

We took two controls from it. First average linear light before encoding. Then treat the amount of ink as a geometric intervention. A gate end can be widened across its short axis independently of how far it reaches into a gap. This last step is our proposal. For an actual glyph, moving strokes can change spacing and recognition. For a world-space barrier it can alter where a player expects contact.

## What a matte throws away

In [Porter and Duff, §4.1, PDF pp. 2–3](https://keithp.com/~keithp/porterduff/p253-porter.pdf#page=2), a scalar alpha does not specify whether two opaque shapes cover the same subpixel area. Standard compositing makes an assumption about that overlap. The authors discuss exceptions. [DreamWorks Animation’s OpenDCX description](https://github.com/dreamworksanimation/opendcx) gives a production example of retaining subpixel masks for deep samples and resolving their contributions before pixel filtering.

We reduced this problem to [two rectangles and a single pixel](protocol.md#what-the-two-layers-forget). Our dark and bright strips have the same coverage whether they coincide or sit side by side. The error changes sign. A useful game check is to render the same foreground and background with shared samples, then deliberately resolve each layer early. Premultiplied color remains useful. It cannot recover overlap discarded before the merge. The study uses opaque strips with known order and no deep-image file format.

## Where to stop the inference

[Krassanakis and colleagues](https://www.mdpi.com/1995-8692/9/2/7) studied the detection of a moving point on map backgrounds using eye movements and stimulus duration. We retained the idea that time deserves an explicit test and left their task-specific threshold out. Our [weak runs](README.md#watch-the-line-in-motion) count consecutive display samples of a changing signal. They cannot establish detection time, gaze location or choice accuracy.

A follow-up with people could show one short approach per trial, randomize open and closed states, and ask for a pass or stop decision before contact. Preserve the original input device. Score missed openings and attempted crossings of closed gates separately. Include an unfamiliar background and an angled approach. If the clearer line causes more incorrect crossings, the image score has failed the game’s decision.
