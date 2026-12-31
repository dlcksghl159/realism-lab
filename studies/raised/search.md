# Three ways a correct frame can mislead

We asked for a game presentation problem our current checks could miss. One reader set aside pointer tests and looked for a person’s judgment paired with an image or event the game already knows. Other readers separately looked for reasons the apparent problem could be an asset bug or a bad choice of test. These were AI research passes, with shared leads. Only the two archived shape experiments below supply human responses for our analysis.

A useful candidate had to meet three practical tests. Can it reverse a specific decision? Can we hold the action fixed? Can we check a second job that a fix might harm? We prioritized the case with comparable source data that another developer could reanalyze without an account. A paper without downloadable data can still change an experiment. This is a targeted search and a retrospective account of the selection.

| Candidate | Hold fixed | Vary | A second job at risk |
| --- | --- | --- | --- |
| Height on a game board | A single completed picture | Its orientation | Distinguishing the surface or choosing a path |
| Contact between crossing objects | Their projected tracks | A tone, a gap or uninterrupted silence | Following which object comes out on which side |
| Speed under a veil | The same camera travel | Where contrast is lost | Finding the ramp before passing it |

## The case we took first

Our [surface guide](../../skills/realism-lab/references/surface.md#channel-test) already checks a known ridge under opposing lights. A [Blender Artists discussion](https://blenderartists.org/t/weird-normal-texture-problem/1179878) shows the risk of stopping with the first plausible story. Several people suspected an illusion on a set of hexagons. The author later reported that inverting the red channel solved that particular asset. In [a different thread](https://community.gamedev.tv/t/unexpected-results-with-normal-map/43714), the reporter changed the coordinate space and UV setup. Neither report tells us which channel to flip on a new asset.

Artists also face a limit on what a single texel can describe. A [pixel artist’s account](https://www.gamedeveloper.com/art/adding-depth-to-2d-with-hand-drawn-normal-maps-in-i-the-siege-and-the-sandfox-i-) describes a tiny stud with room for only one normal. An [isometric devlog](https://bluebeezle.itch.io/mitama-ji/devlog/1129446/lighting-shaders-and-normal-maps) describes a sprite that stayed front-lit after passing in front of a lamp. Preserve those checks when testing [2D lighting](https://docs.godotengine.org/en/stable/tutorials/2d/2d_lights_and_shadows.html#normal-and-specular-maps).

Now stop rendering. Rotate one still. [NASA’s canyon](https://science.nasa.gov/blogs/earth-matters/2011/07/12/are-you-ever-fooled-by-relief-inversion/) and [a Japanese account of mapping terrain](https://tane-museum.note.jp/n/na488c7525f5f) gave us a reason to separate what was drawn from what someone sees. [MapLibre’s illumination anchor](https://maplibre.org/maplibre-style-spec/layers/#hillshade-illumination-anchor) gives a concrete alternative for a flat map. Keep the direction tied to north or to the top of the screen. [Kobayashi et al.](https://doi.org/10.1167/jov.21.6.1) gave us two sets of repeated judgments at known orientations. The original authors compared lighting assumptions across perception tasks. [Our question](before.md) compares views to choose for a review.

Evidence cuts both ways. [Morgenstern et al.](https://pubmed.ncbi.nlm.nih.gov/21746935/) showed the influence of lighting information in surrounding objects. [Matthews et al.](https://pubmed.ncbi.nlm.nih.gov/43186423/) found that showing a light below an ambiguous object could still leave a strong assumption of light from above. Test a surface with cast shadows separately from a lamp icon. And [Hartung and Çöltekin’s satellite image experiment, Figure 5](https://coltekin.net/arzu/publications/hartung-and-coltekin2019.pdf#page=13), supplies a cost. Treatments that helped terrain interpretation could hurt recognition of land cover. In the game check the ice as well as the ledge.

## Two open alternatives

- [A Japanese demonstration](https://illusion-forum.ilab.ntt.co.jp/stream-or-bounce/index.html) and [work with flat discs and reflective marbles](https://www.tandfonline.com/doi/full/10.1080/13506285.2026.2744182) suggest an audio check when two objects cross. The 3D scene changes more than a geometry flag. Try [a gap in a steady sound](https://bpb-us-e1.wpmucdn.com/sites.northwestern.edu/dist/a/1711/files/2025/04/2018_Meyerhoff-Beep.pdf#page=3) as an active condition. Use silence from before the approach as a separate control. Muting a moment can add an audible event.
- [A Korean racing comparison](https://www.gamemeca.com/view.php?gid=124006) describes a vehicle that feels slow even as the dial climbs. [Another review](https://www.gamemeca.com/view.php?gid=119756) describes the difficulty of identifying a jump in a busy dark city. [Pretto et al.](https://elifesciences.org/articles/00031) give a reason to compare a flat veil to depth-dependent fog at matched overall contrast. The [companion critique](https://elifesciences.org/articles/00281) suggests putting something close to the camera in the center of the picture too. Depth and screen position can move together.

## Search trail and limits

Searches included `relief inversion`, `terrain reversal effect land cover`, `normal map light from below illusion rotated tiles`, `Kobayashi honeycomb shape from shading`, `streaming bounce marbles sound discs`, `150km 속도감 팀레볼루션` and `fog uniform contrast reduction depth contrast`. Searching by article number alone turned up unrelated records. Another NASA result concerned a real change to terrain. We did not use either lead.

Some paper URLs failed in the web reader. We followed research indexes to the papers, checked [OSF metadata](https://api.osf.io/v2/nodes/aknj2/files/osfstorage/5f8f92ecb11ee9003f5a975d/) and read the [codebook](https://osf.io/download/nb26s/) before the two shape downloads. We did not find equally clear project-level reuse terms in the first pass over the audio and fog leads. That is a limit on what we verified. It says nothing about their scientific value. We have not transferred those participants’ results to a game or measured anybody playing ours.
