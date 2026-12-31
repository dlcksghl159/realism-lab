# Attribution and licenses

## Realism Lab

- Original software and agent instructions are under the [MIT license](LICENSE).
- Original research writing, test prompts, annotations, comparison renders, films, original Air 04 fan, BAR 05 espresso machine and Last Dispatch geometry, original Farwater models and sound effects, the Moonwinder character, mechanical assemblies, animations and sound effects, the duellists and their clothing, court architecture, foliage designs, animations and synthesized court sounds, the Orchard Line models, illustrations, workroom, sound effects and animations, the No. 27 kit, the miniature test stand, The missing turn captures, film and playback data, the rotating test instrument, warning lamp, field notes desk, interactive scene layouts and measurement compilations are available under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), to the extent the contributors hold rights in them. Individual facts, measurements and public-domain inputs remain available on their own terms.
- The [illustrated field guide](web/guide/) includes 18 resized comparison images from the projects in this repository. The [image index](web/guide/plates.json) identifies each source and its corresponding study. The writing, original examples and illustrations are CC BY 4.0. The reader is MIT licensed.
- Suggested credit for the original study material is “Realism Lab contributors, [Realism Lab](https://github.com/dlcksghl159/realism-lab), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).” Indicate changes when adapting.
- Linked papers, publications, videos, tutorials, trademarks and product names remain with their respective owners. The research index contains links and original testing prompts. We do not include video, audio, transcripts, paper PDFs, full abstracts or third-party source code from those links.

## Third-party software and fonts

[Three.js r180](https://github.com/mrdoob/three.js/releases/tag/r180) is included in the browser bundle under [MIT](docs/live/THREE-LICENSE.txt). Morning Shift, Last Dispatch and Moonwinder use the [meshoptimizer v0.22 decoder](https://github.com/zeux/meshoptimizer/tree/v0.22) bundled with Three.js under [MIT](docs/play/MESHOPT-LICENSE.txt). The Lacquer Court, The Orchard Line and The missing turn use [meshoptimizer 1.3.0](https://github.com/zeux/meshoptimizer/tree/v1.3) under [MIT](docs/court/MESHOPT-LICENSE.md). BAR 05 uses procedurally assembled original meshes, the CC0 sources listed under [Morning counter and gauge](#morning-counter-and-gauge) and lettering from Barlow Condensed. The browser probes are renders of the same room. Typeface files in the web demo have their own licenses.

| Font | Source | License |
| --- | --- | --- |
| Fraunces and [Lab Display and Lab Book](tools/display_type.py), static instances with new family names | [Undercase Type](https://github.com/undercasetype/Fraunces) via Fontsource | [SIL OFL](docs/fonts/fraunces-license.txt) |
| Cormorant Garamond | [Catharsis Fonts](https://github.com/CatharsisFonts/Cormorant) via Fontsource | [SIL OFL](docs/fonts/cormorant-license.txt) |
| Instrument Sans | [Instrument](https://github.com/Instrument/instrument-sans) via Fontsource | [SIL OFL](docs/fonts/instrument-license.txt) |
| Barlow Condensed | [Jeremy Tribby](https://github.com/jpt/barlow) via Fontsource | [SIL OFL](docs/fonts/barlow-license.txt) |
| Reed Book, Text, Camera, Plate, Home, Mast, Labels and Notes regional subsets for Japanese, Korean and simplified and traditional Chinese | [Noto Sans and Serif CJK](https://github.com/notofonts/noto-cjk/tree/f8d157532fbfaeda587e826d4cd5b21a49186f7c), © Adobe, [subset and renamed](tools/reading_type.py) for the game, [homepage](tools/home_type.py) and [note library](tools/library_type.py) | [SIL OFL](docs/fonts/reed-license.txt) |
| Pretendard | [Kil Hyung-jin](https://github.com/orioncactus/pretendard) | [SIL OFL](docs/fonts/pretendard-license.txt) |

The render generator runs in [Blender](https://www.blender.org/), and video encoding uses [FFmpeg](https://ffmpeg.org/). Neither executable is distributed here. Python and npm development dependencies retain their own licenses.

## Rain, cloth, camera and field tests

The [weather](studies/weather/), [cloth](studies/drape/), [camera](studies/retreat/), [input method](studies/route-test/) and [crane](studies/price/) diagrams, art, prose, compiled observations and synthetic measurements are original to Realism Lab under CC BY 4.0. Code is MIT licensed. The [search requests](studies/doors/) are original adaptations. The input study links to public reports. Their authors retain their rights.

## A landing, a bird and a bend

The [isometric courier](studies/landing-order/), [bird mesh, UVs and paint](studies/paint-scale/), [palette and road scene](studies/palette-motion/) and [control diagrams](studies/owners/) are original to Realism Lab. Code is MIT licensed. Art, mesh, prose and measurements are CC BY 4.0. The authors of the linked development accounts and references retain their own rights.

## The stud, the tap and the letter

The [dial and camera paths](studies/view-swap/), [clock traces](studies/clock-routes/) and [Mountain post illustration and browser observations](studies/ime-field/) are original to Realism Lab. Code is MIT licensed. Art, prose and tables are CC BY 4.0. The authors of the linked accounts and input guides retain their rights.

## Finding a first test

Realism Lab contributors created the [adapted requests, criteria, inventory and reading records](studies/first-route/) with AI assistance. The code is MIT licensed. The original texts and tables are CC BY 4.0. The [linked reports](studies/first-route/sources.tsv) remain with their authors. The collection includes no forum transcripts.

## Three views from the field

[Thimble Post](studies/postman/), [Copper Pass](studies/crowns/) and [Firefly crossing](studies/fireflies/) use original pixel drawings, geometry, shaders, tables and diagrams by Realism Lab contributors. Code is MIT licensed. Art, prose and study data are CC BY 4.0. The authors of the linked game reports, references and guides retain their rights.

## Berry Hill

The [sunrise, orchard, sprites](web/rowan/), [comparison plates and measurements](studies/rowan/) are original. Art, text and observations by Realism Lab contributors are CC BY 4.0. Code is MIT licensed. The [regional letter subsets](studies/rowan/labels.md), including the deliberate omission, use the [Noto CJK sources and OFL terms](docs/fonts/reed-license.txt) credited above. The local copy embeds the eight game subsets with their notice.

## Questions from production

The shortlists, comparisons and proposed experiments in [Origins](studies/origins/) are original writing by Realism Lab contributors under CC BY 4.0. The check is MIT licensed. The linked makers, museums, artists, interviews, lectures and explanatory materials retain their own terms.

## Mulberry

The original [lantern sections](web/shade/), [test conditions, sampling results and observations](studies/shade/) are by Realism Lab contributors. Code is MIT licensed. Original descriptions, designs and data are CC BY 4.0. The [film, camellia print, five reference images and synthesized sound effects](studies/shade/studio/) are original work by Realism Lab, CC BY 4.0. The [interactive room](web/shade/desk/) uses Three.js under MIT, Instrument Sans and Fraunces under the SIL Open Font License. The [offline player](skills/realism-lab/scripts/shade.html) contains those notices. The [maker and stage accounts](studies/origins/) remain with their authors.

## Cabinet, cab and dialogue

[Beacon Run](studies/arcade-keys/), [Orchard shift](studies/pivots/) and [The night bell](studies/line-audio/) include original interactive illustrations, generated nonmusical effects, observations, localized copy and scripts. The code is MIT licensed. Art, effects, writing and measurements are CC BY 4.0, Realism Lab contributors. Each study links to the external accounts behind its questions. No recordings, game files or art from those sources are included.

The [hosted studies](tools/trials.py) add four [Reed Study](tools/trial_type.py) subsets of Noto Sans CJK. [Pinned original](https://github.com/notofonts/noto-cjk/tree/f8d157532fbfaeda587e826d4cd5b21a49186f7c) · [SIL OFL and notices](docs/fonts/reed-license.txt). Offline copies use local fonts.

## The Last Tooth and A Fleck of Gold

[The Last Tooth](studies/tray/) and [A Fleck of Gold](studies/portraits/) include original interactive art, constructed measurements and multilingual copy. Code is MIT licensed. Writing, figures, art and measurements are CC BY 4.0, Realism Lab contributors. See the [support and cut method](studies/tray/method.md) and [portrait sources](studies/portraits/sources.md). No reference artwork is distributed.

## The night loom

[The night loom](studies/shuttle/) is an original interactive illustration, a two-ink sampling experiment and a separate wheel test. The software follows MIT, while the art, observations, translations and writing are CC BY 4.0, Realism Lab contributors. See the [design influences](studies/shuttle/method.md).

## Twin lights

[Twin Lights](studies/bearings/) uses an original [painted harbor, plan view, diagrams, measurements and explanations](web/twins/) by Realism Lab contributors under CC BY 4.0. The calculator and [interactive experiment](docs/bearings/) are MIT licensed. [Reading record](studies/bearings/reading.md). [Coast and Beacon](tools/twin_type.py) are local OFL subsets from the same pinned Noto CJK sources as Reedlight. The [offline copy](skills/realism-lab/scripts/twins.html) embeds those subsets and their license. The hosted edition also uses Instrument Sans and Fraunces.

## Can you read both stitches?

The [loom observer study](studies/eyes/) contains an original drawing, proposed tasks, calculations and evidence review. [Sources and access limits](studies/eyes/observers.md) accompany the [search and screening records](studies/eyes/opportunities.tsv). The illustration and proposed trials reuse our own Night Loom geometry. No third-party figures, participant records or recordings are included.

## The quiet pearl

The [lotus tea caddy and relighting experiment](studies/glaze/) use original procedural artwork and measurements by Realism Lab contributors under CC BY 4.0. Code is MIT. The [methods and references](studies/glaze/bench.md) distinguish an illustrated reflection from two numerical models. No third-party images or models are distributed.

## The mail chute

The [ferry depot](studies/sound-path/) uses original geometry, command traces, diagrams and writing by Realism Lab contributors under CC BY 4.0. Code is MIT. [Developer guidance, player accounts and selection limits](studies/sound-path/evidence.md) inform the questions. The experiment contains no third-party assets, audio recordings or participant data.

## A second way in

The [study of lookup and direct reading](studies/second-route/) uses original requests, procedures, evaluations, tables and artwork by Realism Lab contributors under CC BY 4.0. Code is MIT. The [accounts that motivated the requests](studies/second-route/sealed/reading.md) belong to their authors. AI readers graded excerpts. No participant responses are included.

## Three questions the search left open

[The bellmaker’s almanac](studies/almanac/), [Cloud Pass](studies/caret/) and [Kiln Run](studies/treads/) contain original art, writing and measurements by Realism Lab contributors under CC BY 4.0. Code is MIT. The studies link to [mapmaking sources](studies/almanac/fieldwork.md), [text input accounts and interface contracts](studies/caret/search.md) and [tire and track references](studies/treads/evidence.md). Neither the linked games nor their assets are included.

## The painted lantern

The [camera study](studies/viewline/), [vector drawing](studies/viewline/allowance.svg) and measurements are original work by Realism Lab contributors. The code is MIT. The art, text and records are CC BY 4.0. The [reading notes](studies/viewline/reading.md) link to external references without bundling their examples.

## Landfall, Lantern Regatta and the moth keeper

The [kingfisher](studies/landfall/), [boats](studies/rowing/) and [portraits](studies/swatches/) are original work by Realism Lab contributors. Code is MIT. Artwork, writing and measurements are CC BY 4.0. [Animation reports](studies/landfall/evidence.md), [accounts of input during a cooldown](studies/rowing/search.md) and [questions about color names](studies/swatches/fieldwork.md) inspired the tests. Links point to their authors. External game assets are not included.

## Web editions

[Smaller copies](studies/web-film/) use the nine existing Realism Lab films and retain their individual credits and licenses below. Encoding and [player checks](studies/web-film/seeking.md) are original work by Realism Lab contributors. Code is MIT. Writing and measurements are CC BY 4.0. Links to browser documentation identify sources only.

## Repair trials

[Nine game projects and their submitted solutions](studies/repairs/) are original examples by Realism Lab contributors with AI assistance. Code is MIT. Writing, measurements and case descriptions are CC BY 4.0. The [sources](studies/repairs/plan.md) inform the study design. They do not supply tasks, solutions or other material.

## Kite photography

[Scene coordinates, camera trials and measurements](studies/presets/) are original work by Realism Lab contributors with AI assistance. Code is MIT. Writing, diagrams and data are CC BY 4.0. Links to official game documentation, testing guidance and forum posts are for context. No game art or player posts are included.

## Inspection overlay

[The coupler](studies/distant/) is an original Godot study by Realism Lab contributors with AI assistance. Code is MIT. The report, diagram and data are CC BY 4.0. Godot is a separately installed engine. The study includes no engine binaries or external artwork.

## A hold, a drag and a wall

The original diagrams, writing and synthetic traces in [Key Up](studies/key-up/), [Touch Start](studies/touch-start/) and [Wall Cue](studies/wall-cue/) are CC BY 4.0. Code is MIT. Each study links the reports, interviews, papers or documentation that motivated the comparison. The models and measurements are ours. No third-party recordings or game materials are included.

## Keeping a price in view, touching a slope and identifying a tile

The [inventory routes](studies/inspect/), [jump comparisons](studies/slope-tap/) and [harbor drawings](studies/tile-swap/) use original scenes, geometry, tests and results. Code is MIT. The writing, art and comparisons are CC BY 4.0. The cited reports and documentation belong to their respective authors.

## Thimble

The [miniature](studies/thimble/), its artwork, rig, renders and measurements are original to Realism Lab. Code is MIT. The writing, art and data are CC BY 4.0. The [studio guide](studies/thimble/studio/) links the animal, craft and shading references. No external models, photographs or animation clips are included. The study plates use Fraunces and Instrument Sans. Blender and ImageMagick are separate tools.

## Deliberate effects

[The first readings](studies/liberties/) link the interviews, reports and development logs. The summaries, selection, judgments, diagrams and scripts were made for this project with AI assistance. The [runner’s lamp](studies/low-aim/), [two floats](studies/lamp/) and [tower replays](studies/second-order/) are original scenes and tests. Code is MIT. Original writing, data and artwork are CC BY 4.0. Source games, photographs and other external assets remain with their creators.

## The point, the shadow and the turn

The [Enamel Arcade](studies/apparent-hit/), [night tram](studies/painted-shadow/) and [runner turning](studies/behind/) follow three questions from the [creator interviews](studies/liberties/). The rules, illustrations, rig tests and measurements are our own. Study pages link each interview. Original text, images and results are CC BY 4.0. Original code is MIT. The interviews and games remain with their creators.

## Which drawing earns its place?

[Thimble’s timing test](studies/thimble/reading/) uses the original miniature's recorded sole positions. We made the chart, calculations and summaries. The [source notes](studies/thimble/reading/sources.md) identify sixteen research papers and the limits of each reading. No stimuli, response data or illustrations from those papers are included. Code is MIT. Original text, diagrams and results are CC BY 4.0.

## Moving ink, editable lamps and two boots

We drew the [gauges](studies/steam-gauge/) and [mountain trams](studies/palette-roles/) in code. Each article links the accounts and technical sources that suggested the exercise. The [small drawings](studies/thimble/windows/) come from our own Cycles frames of Thimble. We made the examples, language editions and analysis with AI assistance. No external artwork or text is bundled in these tests. Original illustrations, articles and records are CC BY 4.0. Original code is MIT.

## Choosing the next question

[Starting points](studies/starting-points/questions.md) and [Thimble’s critique](studies/thimble/critique/sources.md) link the accounts, papers and documentation behind each group of questions. We made the exercises, summaries, selections and diagram with AI assistance. The four editorial readings are by AI assistants. They are separate from the published research with human observers. Code is MIT. Our articles, figures and records are CC BY 4.0. The source material belongs to its respective authors.

## Thimble’s step

[The viewer](studies/thimble/player/) repacks our own [small drawings](studies/thimble/windows/) without a remote dependency. The original art, comparisons, text and nine language editions are CC BY 4.0. Code is MIT. We used AI assistance for art, programming, analysis and translation. The deck contains no participant data.

## A second visit to Thimble

[Thimble](studies/thimble/) is an original Realism Lab character. [The animated model](docs/thimble/Thimble.glb), [pose illustrations, articles and measured results](studies/thimble/transfer/) are CC BY 4.0. The GLB carries the credit in its asset field. The model uses geometry and vertex colors generated from our own artwork. We used AI assistance, Blender, Godot and Three.js to produce and check these demonstrations. The studio render shows measured transforms. The original scripts, including the [Godot helper](skills/realism-lab/scripts/rigid_tracks.gd), are MIT. The [method](studies/thimble/transfer/method.md) and [mixer guide](studies/thimble/transfer/mixer/) link to the third-party implementations and documentation. No engine binaries are bundled with the study.

## What covers the stitch?

[Thimble at the sewing table](studies/thimble/seam/) uses the original [felt toy](studies/thimble/studio/) with new performances, workroom and props. The illustrations, [article](studies/thimble/seam/README.md) and measured data are original Realism Lab material under CC BY 4.0. The scripts are MIT. We used AI assistance and Blender 4.5.11 to make and check the scene. We used Chromium via Playwright and ImageMagick to prepare the illustrations. [Production details](studies/thimble/seam/method.md).

## A boot changes lanes

Realism Lab made [the model](studies/thimble/transfer/), the two [illustrations and studies of a turn](studies/thimble/bearing/) and the measured data with AI assistance. They are CC BY 4.0. The original scripts are MIT, including the [standalone helper](skills/realism-lab/scripts/bootstep.mjs). The [notes](studies/thimble/bearing/method.md) describe the Three.js and Python checks and figure generation using the repository fonts.

## The missing end of a handle

The [second film comparison](studies/web-film/second/) uses Realism Lab’s own films at the [pinned revision](https://github.com/dlcksghl159/realism-lab/tree/7bb134a896f44615084d77061a8cc323f6944234/docs). We made four smaller web editions, the two side-by-side stills in the [browser study](studies/web-film/second/browser.md), the tables and the text with AI assistance, licensed CC BY 4.0. The original credits and font licenses for the films still apply. The scripts are MIT.

## A gap between the cheek and the work

The [elbow study](studies/thimble/elbows/) builds on the original [workshop and toy](studies/thimble/seam/). Realism Lab made the drawing, sections, tables and article with AI assistance under CC BY 4.0. Scripts including the [angle helper](skills/realism-lab/scripts/elbow.mjs) are MIT. The [method](studies/thimble/elbows/method.md) covers the proxy shapes and measured surfaces.

## Picking up a spool

[Spool](web/spool/desk/) and its [portable copy](skills/realism-lab/scripts/spool.html) package the original drawing and room with new interface art, writing and translations under CC BY 4.0. Our code uses MIT. The page embeds Three.js r180 under MIT, Fraunces and Instrument Sans under their respective SIL Open Font Licenses. All three notices are embedded in both copies. [How the comparisons came together](studies/spool/) includes an original account of the research and the [plan to test easing](studies/spool/lag/before.md).

The [proposed study](studies/spool/plan.md), [three readings and local search record](studies/spool/prior.md) and the [follow-up on a missing task](studies/spool/recovery.md) are original Realism Lab work with AI assistance under CC BY 4.0. Outside studies and production accounts are linked for reference and retain their own terms.

## One tap after a drag

Realism Lab made the [input examples, chart, tables and text](studies/spool/grip/) with AI assistance, CC BY 4.0. The [public accounts](studies/spool/grip/reading.md) remain with their authors. The [follow-up plan](studies/spool/paths/before.md) describes a separate use of CC BY 4.0 research data by Leah Findlater and Lotus Zhang. The input scripts including [pickup.mjs](skills/realism-lab/scripts/pickup.mjs) are MIT.

## Five breaths on a moving desk

[Thimble’s boots](web/thimble/stage/) and the [offline page](skills/realism-lab/scripts/footing.html) include the original Rest and Run strips. The [illustrated desk](web/thimble/desk/), interface artwork, copy and translations are CC BY 4.0. The interactive code is MIT.

Realism Lab made the [motion study, strips, figure and records](studies/thimble/mooring/) with AI assistance under CC BY 4.0, using the original [Thimble](studies/thimble/) geometry, wool plates and movement. The [room renderer](web/thimble/room/) and [loop helper](skills/realism-lab/scripts/mooring.mjs) are MIT. The renderer imports Three.js r180, GLTFLoader and RoundedBoxGeometry under the [Three.js MIT license](https://github.com/mrdoob/three.js/blob/r180/LICENSE).

## Real movements and small adjustments

[How far does a real tap go?](studies/spool/paths/) adapts the [data published by Leah Findlater and Lotus Zhang](https://github.com/leahkf/mouseandtouchinput/tree/376fbd0640d99f1ae89d6384a42d51966e4a04f5) for [ASSETS 2020](https://doi.org/10.1145/3373625.3417031) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Realism Lab contributors [selected trials, grouped distances and time differences, and added sensitivity checks, examples and a chart](studies/spool/paths/reading.md). The resulting data, writing and chart use CC BY 4.0. Our scripts are MIT licensed. No user trajectories are included.

## A second look at a working example

The [six exercises, reviews and drawing](studies/one-more/) and the additional [timing comparison](studies/one-more/clocks.md) use AI assistance. Code is MIT licensed. The original data, art and text are CC BY 4.0, Realism Lab contributors. The [pilot plan](studies/one-more/before.md), [source discussion](studies/one-more/reading.md), [ordinary QA sheet](studies/one-more/ordinary.md) and [existing guide excerpt](studies/one-more/special.md) are original Realism Lab material with AI assistance, CC BY 4.0. External publications retain their respective rights.

## Tap or drag?

Original illustration and text in [Tap or drag?](web/travel/) by Realism Lab, CC BY 4.0. Its offline copy includes six aggregate values adapted from [Findlater and Zhang’s movement data](https://github.com/leahkf/mouseandtouchinput/tree/376fbd0640d99f1ae89d6384a42d51966e4a04f5) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [our processing and exclusions](studies/spool/paths/reading.md). The simulated paths are invented. Player inputs stay in the page. The code uses MIT.

## A swipe can finish near its start

[Return study](studies/spool/returns/) and figure by Realism Lab, CC BY 4.0. Source data © 2025 FUTO, [swipe.futo.org](https://huggingface.co/datasets/futo-org/swipe.futo.org/tree/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566) under the [MIT License](studies/spool/returns/FUTO-LICENSE.txt). This repository includes aggregate counts, original analysis code under MIT and the source notice. [Search notes](studies/spool/returns/search.md) credit the studies consulted.

## A stitch slips

[The five performances](studies/thimble/quiet/) and [their studio](studies/thimble/seam/) are original work by Realism Lab. The silent films, stills, measurements and text use CC BY 4.0. The [viewer](web/quiet/) and production code use MIT. Type in the viewer combines [Fraunces](docs/fonts/fraunces-license.txt), [Instrument Sans](docs/fonts/instrument-license.txt) and locally generated Reed Satin subsets of [Noto Sans CJK](docs/fonts/reed-license.txt) under SIL OFL 1.1. See [the subset recipe](tools/quiet_type.py).

## A raised tile or a pit?

[Map turns](studies/raised/) reanalyzes trials from [Kobayashi, Zavagno and Morikawa](https://doi.org/10.1167/jov.21.6.1), [OSF AKNJ2](https://osf.io/aknj2/), CC BY 4.0. Realism Lab filtered early responses and computed new comparisons grouped by observer and starting angle. We publish only aggregate results, the original figure and notes under CC BY 4.0, and MIT code. [Method, limits and data links](studies/raised/methods.md) · [Sources for the game comparison](studies/raised/search.md).

## High or hollow?

[High or hollow?](web/raised/) and [board measurements](studies/raised/board/) use original geometry, procedural materials, diagrams, text and renderings by Realism Lab under CC BY 4.0. The [earlier study](studies/raised/) inspired the question. The game board and tables in this companion were made independently. Code under MIT.

## Which repair would you investigate first?

Original analysis, short examples and diagrams by Realism Lab in [three reviews](studies/skipped/), CC BY 4.0. The game tables rework our own studies. The [sampling note](studies/skipped/sorting.md) cites NACS-J and Nikon’s published totals, two field studies, a training exercise and our recorded film seeks. It reproduces no camera images. Code under MIT.

## Distance on a starfield

[Would you know where to stop?](studies/veil/stars/) is a new analysis by Realism Lab using the [public research files](https://github.com/ambikabansal/Virtual-Environments/tree/c9a4acd6acf976178a270b2bbef4b616498a1772/Data_Density) linked by A. Bansal, M. McManus and L. R. Harris in [PLOS ONE, 2026](https://doi.org/10.1371/journal.pone.0333039). See the [filtering and coding notes](studies/veil/stars/method.md). The article uses CC BY. The authors’ files and analysis code are not redistributed. New text and chart by Realism Lab under CC BY 4.0. New code under MIT.

## The interruption at a crossing

[Chime](web/chime/desk/) and the [offline page](skills/realism-lab/scripts/chime.html) include an original lacquer table, ceramic counters, workshop sounds, words and translations under CC BY 4.0. The renderer, sound synthesis, player and tests use MIT. Both pages carry the [Instrument Sans](docs/fonts/instrument-license.txt) and [Cormorant](docs/fonts/cormorant-license.txt) SIL Open Font Licenses.

[The hit you hear when the sound stops](studies/two-edges/) reanalyzes [Experiments 1 and 4](https://osf.io/3jngc/) by H. S. Meyerhoff and S. Suzuki, [paper and authors](https://pubmed.ncbi.nlm.nih.gov/30475053/). The analysis uses [aggregate counts](studies/two-edges/method.md). The authors’ archives, task programs, diagrams and participant records remain at source. New code by Realism Lab under MIT. New text and illustration under CC BY 4.0.

## Text that appears a piece at a time

[The label changes when I skip](studies/above/) shows text rendered with [Noto Sans Thai and Noto Serif Thai](https://github.com/notofonts/thai), [Mali](https://github.com/cadsondemak/Mali), [Kanit](https://github.com/cadsondemak/kanit), [Charm](https://github.com/cadsondemak/charm), [Noto Sans Arabic and Noto Naskh Arabic](https://github.com/notofonts/arabic) and [Amiri](https://github.com/aliftype/amiri). The respective Noto, Mali, Kanit, Charm and Amiri project authors distribute these faces under the SIL Open Font License 1.1. See [font revisions and method](studies/above/method.md). No font files are added to this study. Original text, charts and observations by Realism Lab under CC BY 4.0. Code under MIT.

## First light at the pier

Original [side view](web/veil/shore/) and [forward view](web/veil/harbor/), procedural paintings, geometry, diagrams and [measurements](studies/veil/bands.md) by Realism Lab. The comparison cites work by Pretto and colleagues and Sudkamp and Souto. No art or trials from those experiments were used. New code under MIT and artwork and text under CC BY 4.0.

## An opening in a stamp

[Five questions from production practice](studies/outside/) cites the original written accounts. [The stamp comparison](studies/outside/cut/) uses independent geometric emblems and invented cuts. It contains no third-party graphics. New text, charts and artwork by Realism Lab under CC BY 4.0. Code under MIT.

## Which screen check gets a slot?

[Three handheld comparisons](studies/horizon/budget/) use nominations from the [Independent Games Festival](studies/horizon/portable/before.md), [Deutscher Computerspielpreis](studies/horizon/preis/before.md) and [BitSummit](studies/horizon/kyoto/before.md). The studies record store identifiers, selected category codes and the presence of individual Valve review findings. See [Valve's compatibility criteria](https://partner.steamgames.com/doc/steamhardware/compat). Game titles identify the works. No game art, review prose or software is included. Realism Lab's original chart, analysis and exercise are CC BY 4.0. Code is MIT.

## Tideway

The [railway controls and translations](web/veil/), original badges and [paired view](studies/veil/coast.jpg), [replay](studies/veil/trip/) and article were created for Realism Lab. The page uses the two original pier renderers and the [stripes](studies/veil/bands.md). New code is MIT. Illustrations, text and observations are CC BY 4.0. No participant records are included.

## The two sewing tables

The [painted overhead table](web/spool/flat/), [3D room](web/spool/volume/), metalwork, fabrics, spool, patterns, [height comparisons](studies/spool/paint/) and [grip diagrams](studies/spool/pin/) are original to Realism Lab. The oblique view and mesh test use Three.js under MIT. New art, measurements and writing are CC BY 4.0. New code, including the [grip helper](skills/realism-lab/scripts/pin.mjs), is MIT.

## The time of a stop

Realism Lab created the [train timing model](studies/veil/lag/), schedules, charts and tables. The cited experiments motivated the comparisons. All commands are synthetic. New code is MIT. New text and figures are CC BY 4.0.

## Three ways over the apex

Realism Lab recomputed the [ratings and comparisons](studies/upbeat/) from the [data of Takumi Yokosaka, Yusuke Ujitoko and Takahiro Kawabe](https://doi.org/10.6084/m9.figshare.31078738.v1) accompanying [their 2026 study](https://doi.org/10.1098/rsos.251351). We combined ratings into new means, differences, joint orders and a new diagram. Original data and these derivatives are licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The separate game clocks are our own. The source workbook and video are not bundled. New code is MIT.

## Leave the last 3 mm for release?

[Replay paths, drawings and measurements](studies/spool/settle/) by Realism Lab. The diagram, records and text use CC BY 4.0. The code is MIT. The [study plan](studies/spool/settle/before.md) credits the studies that distinguished support contact from the release of a grip.

## The table has it. Does the hand?

Realism Lab analyzed [the WAY-EEG-GAL collection](https://doi.org/10.6084/m9.figshare.c.988376.v2) by Matthew David Luciw, Ewa Jarocka and Benoni Edin. The twelve source articles listed in [the manifest](studies/spool/fingers/archives.tsv) carry [CC0](https://creativecommons.org/publicdomain/zero/1.0/). [The new aggregates, diagram and writing](studies/spool/fingers/) use CC BY 4.0. Source records retain their own terms. Code by Realism Lab uses MIT.

## A second patch

Realism Lab wrote [the analysis, example and masked comparisons](studies/patch-notes/again/) under CC BY 4.0. Check code uses MIT. [Eight pinned release sections](studies/patch-notes/again/sections.tsv) credit the OpenTTD and Battle for Wesnoth contributors. The source release text remains with its authors.

## A courier above the snow

[Snow Post](web/upbeat/) and [its portable edition](skills/realism-lab/scripts/upbeat.html) use the lab’s own character and art under CC BY 4.0. New writing and translations use the same license. The interactive code is MIT. The app contains no rating records.

Realism Lab drew [the rooftop crossing](web/upbeat/roof/) and created [the clearance comparison](studies/upbeat/line/) with original poses, rules and markers. Code including [the pose clock](skills/realism-lab/scripts/retime.mjs) uses MIT. The illustration, writing and measurements use CC BY 4.0. [Timing references and math](studies/upbeat/line/math.md) credit the related work.

## Two wave directions from a moving camera

NOAA National Data Buoy Center provided the 2023 [South Hatteras](studies/swell/41002-sources.tsv) and [West Oregon](studies/swell/46002-sources.tsv) observations. The selected, reordered day records in `41002-extract.tsv` and `46002-extract.tsv` retain the source's [public domain terms](https://www.weather.gov/disclaimer/). The [direction analysis](studies/swell/), cue plot, synthetic examples and game guidance are by Realism Lab with AI assistance under CC BY 4.0. No endorsement is implied. The code and [motion helper](skills/realism-lab/scripts/encounter.mjs) are MIT.

## First Light

[First Light](web/current/) and its [portable edition](skills/realism-lab/scripts/current.html) include an original coast, tide gauges, procedural water, interface, writing and translations under CC BY 4.0. The code, including the shaders, uses MIT. The [Instrument Sans](docs/fonts/instrument-license.txt) and [Cormorant](docs/fonts/cormorant-license.txt) fonts keep their SIL Open Font Licenses. Both notices travel inside each page.

## A blink under a lock of hair

[Night Shift](web/blink/) packages this original art in [a portable player](skills/realism-lab/scripts/blink.html). The viewer, renderer, codec and checks use MIT. The embedded pictures, text and translations use CC BY 4.0.

The [painted courier, curved model, lighting, portraits and comparison](studies/blink/) are original work by Realism Lab. Art, text and measurements use CC BY 4.0. Code uses MIT. The [search record](studies/blink/search.md) credits the CEDEC program, studio talk, technical articles and artists' discussion that prompted the experiment. No artwork from those sources is included.

## Which menu check would catch the mistake?

Realism Lab wrote [the study](studies/keepers/), [case descriptions](studies/keepers/handoff/), example and scoring protocol, with AI responses as recorded in the experiment. These materials use CC BY 4.0. The checker is MIT. The [pilot](studies/keepers/pilot.md) credits the OpenTTD and osu! framework contributors. The authors of the [pinned game tests](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs) retain their respective rights. The lab distributes observations and comparisons, with no game code or assets.

## A second reading

[Borrow](studies/borrow/) links public Godot reports in its [sample](studies/borrow/candidates/proposals.tsv), with [selection sources](studies/borrow/search.md). It uses original paraphrases, diagrams, tasks and synthetic readings. No reported game files, screenshots or code ship here. The excerpts in the retrieval record come from this project's guides and studies.

## A smaller water mesh

[Few waves](studies/few-waves/) uses NOAA/NDBC observations from [51001](studies/few-waves/51001-sources.tsv) and [42059](studies/few-waves/42059-sources.tsv) in 2024. The public observations retain their source status. See [archive and method notes](studies/few-waves/search.md) for terms and the positive quadrature references. Selection, wave synthesis, analysis, drawing and implementation are ours. No agency endorsement is implied.

## A greeting and a quiet wait

[Will the raised hands read as delight?](studies/view-choice/) uses paired summary values from [DEMOS by Mingming Zhang and colleagues](https://osf.io/83fst/) and [Table S1 by Kaat Alaerts and colleagues](https://doi.org/10.1371/journal.pone.0020989.s001), both under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We rearranged columns and extracted published measurements from [the workbook](studies/view-choice/method.md#source-and-credit) and [the printed table](studies/view-choice/second.md). Those pages list contributors, changes and license records. The comparisons and charts are original.

## Another press

[Which examples would you open?](studies/again/) uses the public directories of [Godot demo projects](https://github.com/godotengine/godot-demo-projects/tree/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e) and [Defold examples](https://github.com/defold/examples/tree/8c6af7541c9ca10bed5481f82dda3d0a40fd7c39). [Project conventions and upstream license links](studies/again/search.md) accompany the path, line and packet records. We include our own descriptions and judgments from AI-assisted reviews, CC BY 4.0, and our own selection and checking code, MIT. No third-party scripts, artwork or executable games are included.

## A lantern across the canal

[Would the near lantern slow aim?](studies/aim-path/) uses the analog cursor benchmark in [PartyAssist](https://github.com/ntu-hci-lab/PartyAssist/tree/e759566c46ef9db3549aad2b732bf1b010bf9677) by [Chieh-Yu Wen and colleagues](https://doi.org/10.1145/3772318.3791958) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). See [credits, logger and data selection](studies/aim-path/search.md#the-public-record). We added virtual circles after recording and publish our own aggregate results, illustration and code. Participants did not play this scene.

## A delayed grip

[Two drops a quarter millimetre apart](studies/spool/lag/) reuses our [original spool](studies/spool/) and [camera solver](studies/tracking/). The [plan and reading](studies/spool/lag/before.md) links to the game developer account and damping references. The tests, diagram, implementation and derivation are ours.

## When the glove closes

[Flight marks](studies/flight-marks/) uses our original felt ball, glove, pixel art, movement rules and measurements. The [research notes](studies/flight-marks/search.md) link to studies of motion lines and interception, production examples and a radar comparison. No outside recordings, drawings, stimuli or participant records are included.

## From a symptom to a test

The [lookup study](studies/find-it/) links to [18 first-hand reports](studies/find-it/sources.md). Each observation credits its source. We wrote the search examples, controls, chart and test procedures for the study. The requests, choices and judgments use AI assistance. We include no third-party posts or screenshots. The original writing and chart are CC BY 4.0. The code is MIT.

## How we chose what to watch

The [indoor navigation analysis](studies/forks/) adapts [Mendeley Data v2](https://doi.org/10.17632/jk7vjgjz6y.2) by Dries De Leeuw, Laure De Cock and Philippe De Maeyer (2020), with numbers and route groupings from [Tables 1 and 11 and Appendix A of their article](https://www.mdpi.com/2220-9964/9/7/423). The [COLTAG session analysis](studies/next-report/) adapts Thomas Volden's [self-reported player experience data v1](https://doi.org/10.5281/zenodo.17723526) (2025). All are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We regrouped and summarized observations, tested selection rules and drew new figures. The repository contains no participant records from these sources. Original software is MIT. Study text, figures and tables are CC BY 4.0.

## Lookalikes

[Six small games](studies/lookalikes/), their variations, artwork, test examples, [paired image observations](studies/second-look/), [submitted repairs](studies/lookalikes/results.md) and [clock and capture tests](studies/linger/) are original to this project. The writers, reviewers and repair attempts used AI assistance. Code is MIT. Original art, captures, text and research data are CC BY 4.0. The [readings](studies/lookalikes/reading.md) and [method sources](studies/lookalikes/plan.md) inspired the questions. No art or code from those games is included.

## A roof over the kites

The tram, coastal town, WebGL renderer, procedural skyline, original paper designs and kite motion in `web/sky/` were created for this project. The original photographs, masks, data and writing in [the station study](studies/awning/) are CC BY 4.0. The [camera](docs/sky/) and its [offline build](skills/realism-lab/scripts/sky.html) use that same original material. The web page uses the project fonts credited above. The standalone file uses system fonts. Source code is MIT. The study links to Virtual KITTI and BOP as measurement references. No example data or source assets from those projects are distributed.

## Glasshouse

The [trolley, citrus trees, conservatory, signs and overhead drawing](web/glass/), [captures and masks](studies/threshold/), [wheel profile](studies/rolling/) and [plant sections](studies/citrus/) are original. The code is MIT licensed. The original art, descriptions and compiled readings are CC BY 4.0. The two browser builds include Three.js and its MIT notice. The hosted edition uses project fonts credited above. The Godot checks use original test geometry. The linked references retain their own terms.

The [Glasshouse film](docs/glass/film.html), [delivery files](docs/media/glass/), [captions](docs/glass/text/) and [cut diagrams](studies/threshold/metal/) are original works by Realism Lab under CC BY 4.0. The [camera, lettering, wheel sounds and latch cues](studies/threshold/film/) use the same models and project fonts with procedurally synthesized sound. There is no recorded music. The source code is MIT licensed.

## Pen turns and Signal Quay

The [drawing instrument](web/pen/), [harbor and signs](web/quay/), [comparisons of bidirectional messages](studies/bidi-hud/), [viewing angles](studies/outside-view/) and [vibration studies](studies/touch-cues/) use original artwork, examples, captures, calculations and commentary. Code is MIT licensed. Original artwork, text and measurement compilations are CC BY 4.0. We link to published experiments and library implementations. Their rights stay with the authors.

## Wake

The [sea, sky, buoy, ship, cloth, lights and diagrams](web/wake/) are original. The [silent films and stills](docs/media/wake/) use the same scene. The [study](studies/wake/) includes our measurements and original drawings. Code is MIT licensed. Original images, diagrams, recordings and study text are CC BY 4.0.

## Reedlight

The [kingfisher, perch, landscape and water](web/reed/) are original procedural meshes and shaders. The [film and stills](studies/reed/film/) use the same scene. Wind, calls, wingbeats, shutter and splashes use [original synthesized effects](studies/reed/film/sound.md). The three study views on the home page use a neutral bird material, the full plumage and a sampled lens. Lettering uses Fraunces, Instrument Sans and regional subsets of Noto Sans and Serif CJK. The [localized covers](web/reed/jacket.html) use local fallbacks for the rendered lettering, including Noto Sans KR, Yu Gothic, Microsoft YaHei and Microsoft JhengHei. The covers include only the rendered pixels of these faces. The [transfer study](studies/reed/transfer/) includes original animated character files, textures and a Blender stage. Code is MIT. The original character, scene, animation, imagery and effects are CC BY 4.0.

The [release forecast and courier rotations](studies/forecast/), [pen timing](studies/pen-turns/), [diagnostic panels](studies/panels/), [release notes survey](studies/patch-notes/), [one-stick replay](studies/player-questions/), [printed moth](studies/print-screen/), [research map](studies/horizon/), [multilingual searches](studies/parallax-search/), [shared views](studies/shared-view/), [interrupted signals](studies/dissent/), [paired lamps](studies/points/), [tracking recovery](studies/reacquire/), [comparison designs](studies/choice-of-test/), [water](studies/ripples/), [motion](studies/tracking/), [spring](studies/handoff/), [strand](studies/strand/) and [contact cue](studies/cues/) experiments use original diagrams, measurements, test shapes and editorial judgments under CC BY 4.0. This includes [raster data from our own drawings](studies/horizon/icons/) produced with Godot and rendered in WebGL. Code is MIT licensed. Catalog identifiers, links and bibliographic facts credit the sources. Linked publications, user reports and software remain with their respective owners.

The [bridge and selection probe](studies/traces/) includes our own geometry, observations and summaries of linked public regressions. No upstream fixture or map art is included. The [lamp handover](studies/retarget/) uses original markers, an illustrated handle and generated clips.

The [search comparison](studies/lookup/) includes original queries, technical terms and search results from our translated notes. The [magnifier crops](studies/adaptation/), [keyboard practice diagrams](studies/unseen/) and test fixtures for alternate texture sources are original. The [file compression study](studies/packing/) preserves the rendered pixels and attribution of the light and lens comparisons below.

The [HUD Check examples](studies/hud/) use two original game captures under CC BY 4.0. The [nine silent tours](studies/hud/#watch-the-20-second-comparison) share that license. The interactive diagram and local measurement code are MIT licensed. The standalone file uses system fonts.

The [Godot comparison](studies/reed/transfer/desk/) loads the same kingfisher, a still background and the fonts credited here. Its silent [recordings](studies/reed/transfer/run.md#record-the-desktop-tour) and screenshots are original renders. The source archive includes the MIT license and the three OFL notices. It omits the engine and the editor cache.

The [reference log](studies/reed/plan.md) includes an observation of [Phonon.b’s high-speed video](https://commons.wikimedia.org/wiki/File:Alcedo_atthis_return_foothold.webm) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) to estimate a wingbeat tempo. The poses and path were authored here. No photographs, video frames, tracked poses or recordings from those references are distributed.

## Yuja House

The pottery profiles, cane handle, inlay, fruit cross-section and bubble placements for the [lighting comparison](studies/tea/optics.md) were created for Realism Lab. The original [animated service](studies/tea/kit.md), game layout, illustrated guests and keepsakes, lettering comparisons, comparison frames, film, motion, writing and synthesized tea room sound effects are CC BY 4.0. Credit Yuja House by Realism Lab with the link to this study. The [tea inputs](studies/fetch.py) reuse four CC0 entries in the [lock](studies/assets.lock.json). The museum photographs linked from the study were used as visual references only.

| Source | Artist | Use |
| --- | --- | --- |
| [Artist Workshop](https://polyhaven.com/a/artist_workshop) | Oliksiy Yakovlyev | Illumination and reflections |
| [Wood Table Worn](https://polyhaven.com/a/wood_table_worn) | Dimitrios Savva and Rico Cilliers | Table grain, roughness and slopes |
| [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) | Jenelle van Heerden | Turned wood |
| [Waffle Pique Cotton](https://polyhaven.com/a/waffle_pique_cotton) | colormass and Rico Cilliers | Cloth surface |

## Rooftop Post

The [game and camera test](web/pixel/) draw the original courier, bitmap title, skyline and roof tiles procedurally in Canvas 2D. The jump, landing and delivery effects are synthesized in the browser. The scene uses no downloaded sprite sheets, textures or audio. Instrument Sans is credited above.

[Frame Check](studies/frame/) includes an embedded 320 × 180 study capture from Rooftop Post and two outline variations. The standalone page uses system fonts. Code is MIT and original sample art is CC BY 4.0.

## The Orchard Line

The [miniature railway](studies/line/) uses original geometry, colour finishes, vegetation, figures and running gear. A [procedurally built workroom](studies/line/workroom.py) supplies its own filtered radiance. The [game](web/line/) uses our track diagrams, cargo drawings, interface icons and synthesized sound effects. No downloaded photos, textures, models, recordings or music are needed for the railway. The browser bundles use Three.js and the meshoptimizer decoder credited above.

## Did it hit?

The [rotating instrument](web/impact/instrument.js), engraved angle chart, traces and [film](studies/impact/shots.mjs) are original. The 26-second replay uses the same Three.js geometry and measured poses as the interactive comparison, with offline rendering, slow motion and held frames. It is silent. The brass wear pattern is generated from noise and short cuts. The scene shares the filtered Artist Workshop lighting and Leather White surface from Moonwinder, credited below. No third-party model, game footage or external animation is included in this replay.

## Moonwinder

The beetle, articulated birds, cut wheels, clock, workshop, paper lights, bottles, plum flowers, lacquer inlays and animated mechanisms are original mathematical models. The films and the animated preview show the browser renderer. The [stereo sound effects](studies/moon/mix.mjs) are synthesized from game events. The moon relief, radial engraving, wear marks and shadow fields are procedural. The setting draws on several craft traditions and is fictional. It includes no museum photography, scanned clock, video still, game asset or source audio from the references.

[Material processing](studies/moon/surfaces.py) verifies the [locked files](studies/assets.lock.json) from [Poly Haven](https://polyhaven.com/license), CC0 1.0. The browser and captures use these four sources.

| Source | Artist | Transformation |
| --- | --- | --- |
| [Artist Workshop](https://polyhaven.com/a/artist_workshop) | Oliksiy Yakovlyev | Relit and filtered into an environment atlas |
| [Wood Table Worn](https://polyhaven.com/a/wood_table_worn) | Dimitrios Savva and Rico Cilliers | Surface slopes, roughness and large wear variation |
| [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) | Jenelle van Heerden | Fibres and roughness mixed with the worn wood |
| [Leather White](https://polyhaven.com/a/leather_white) | Rob Tuytel | Recentered slopes and grain for tooling, hide and paper |

## Farwater

The worker, moving decks, beacon, conifers, procedural effects and game logic were created here. Farwater uses the CC0 [harbour inputs](#harbour) below and [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01) from the [grove](#grove). The scene tools reduce and instance the rocks, pack material channels and encode an afternoon sky. Lettering uses Barlow Condensed and Instrument Sans.

[Play in the browser](https://dlcksghl159.github.io/realism-lab/harbor/) runs the single-threaded Godot 4.8 stable Web template. It includes the [Godot license](docs/harbor/GODOT-LICENSE.txt), [third-party notices](docs/harbor/GODOT-COPYRIGHT.txt) and [author list](docs/harbor/GODOT-AUTHORS.txt). The [packager](web/build-harbor.mjs) changes the JavaScript loader to read a preloaded engine and present directly to the WebKit drawing buffer. The compressed Wasm expands to the original template. See the [project credits](examples/harbor/CREDITS.md) before redistributing game art, fonts or exports.

The distant terrain adapts [USGS 1/3 Arc Second n49w122, 2025-08-13](https://www.sciencebase.gov/catalog/item/689d4590d4be027ac1589938), courtesy of the U.S. Geological Survey, National Map, 3D Elevation Program. [Input ranges](studies/docks/ranges.json) identify the portion used. We resampled and scaled elevations and changed the shoreline for a fictional setting. See [USGS credits](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits). No USGS endorsement is implied.

## Last Dispatch

The courier, parcel, depot, signage, route, illustrated symbols, camera trials, game recording and comparison frames are original Realism Lab work. The hall uses the seven CC0 inputs listed under [Sorting depot](#sorting-depot). Two materials also appear in the workshop, with additional occlusion maps here. The [scene generator](studies/route) repacks texture channels, applies color and wear, generates lettering from Barlow Condensed and bakes light for this room. The browser decodes the processed geometry and probes locally. The game and the recorded run use procedurally synthesized motor and contact sounds from [the game code](web/route/sound.js).

## Morning Shift

The [standalone machine](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/bar-05.glb), [evaluated geometry](studies/play/snapshot/source-lock.json), depth passes, lighting comparisons, game footage and measurement tables use the same [original design](studies/light/bar) and the credited inputs below. The smaller glTF export includes embedded material maps. The game adds a kitchen, foliage and lighting from the full room. The frame archives contain original renders of that room. Mesh processing uses [meshoptimizer 1.3.0](https://github.com/zeux/meshoptimizer) during the build. The browser decoder is credited above.

## Through the wires

The rotating fan is built from [original geometry](studies/motion/fan.py). Its [standalone animated GLB](docs/media/motion/air-04.glb) uses original vertex colors and contains no external textures, files or scene assets. The optional real-time viewer adds the studio environment and wood surface listed under Live viewer. The two lens shots, four comparison sequences and lossless [sample strips](studies/motion/example.png) use the same original workbench layout. Its wood, books, glasses and environment come from the desk group below. The lettering uses Blender’s built-in typeface. Instrument Sans and Barlow Condensed are used for titles. All footage was rendered for the project. The sample strips record displayed RGB and an independently defined coverage mask.

## First contact

[Old Tyre](https://polyhaven.com/a/old_tyre) by MP surrounds an original pressed-steel rim. The workshop uses the materials, objects and lighting environment under Rolling tire and workshop. Measurements of other CC0 models and derived hulls in the interactive explorer are credited by model in the [first cohort](studies/ground/sources.json) and [transfer cohort](studies/ground/transfer.json). See the [Poly Haven API](https://polyhaven.com/our-api) for catalog access terms. The site serves its own measurements and uses no runtime catalog calls.

## Input provenance

[OpenAlex](https://help.openalex.org/data/licenses/) supplies CC0 identifiers and metadata for the [discovery screen](studies/discovery). Article licenses are separate.

[Poly Haven](https://polyhaven.com/license) supplies CC0 models, textures and environment maps. [This manifest](studies/assets.lock.json) records input URLs, author credits, file sizes and SHA-256 values. The browser demo ships the three groups of files listed under Live viewer plus a generated stationary occlusion texture. Filmed and still scenes combine altered material graphs, authored layouts, lighting, cameras and the credited inputs below. The analytic studies publish measurements and input identifiers. The [catalog screen](studies/intake/snapshot/signals.csv) links to source descriptors.

The Lacquer Court combines the two inputs [below](#the-lacquer-court) with Crepe Satin, Leather White, Qwantani Late Afternoon Pure Sky and Cliff Side from the existing groups. Character geometry, decoration, animation, procedural marks and spatial layout are original. The [short film](studies/court/film.md) and [stills](studies/court/gallery.mjs) use the WebGL game renderer. The [Godot examples](examples/court/) use our animated meshes. The [game sound effects](web/court/sound.js) and [film mix](studies/court/reel-sound.mjs) are synthesized from code. References to historic objects inform the design. No museum images or replica meshes are included.

[ambientCG](https://docs.ambientcg.com/license/) supplies the 48 CC0 material map pairs in the [sweep input manifest](studies/sweep/inputs.json). The runtime microbenchmark uses Fabric021 from the same cohort. Archive bytes are excluded.

The [EPFL RGL material database](https://rgl.epfl.ch/pages/lab/material-database) provides the [CC0 measured material data](https://rgl.epfl.ch/materials) evaluated in the [light placement](studies/reflect) and [highlight direction](studies/direction) studies. The [manifest](studies/reflect/inputs.json) pins 53 processed RGB inputs. Our profiles, numerical fits and studio sphere renders are newly computed. No instrument logs, source previews, or binary measurements are bundled. See [Dupuy and Jakob, 2018](https://rgl.epfl.ch/publications/Dupuy2018Adaptive), the [upstream numerical reader](https://github.com/rgl-epfl/brdf-loader/tree/c9ea6f9f8a5fae7135cd359d29c50302a8a3b9ab) and, for illustrations, the [Mitsuba measured plugin](https://mitsuba.readthedocs.io/en/latest/src/generated/plugins_bsdfs.html#measured-material-measured).

For the [multi-light study](studies/light) we used the [Multi-Illumination Dataset](https://projects.csail.mit.edu/illumination/) by Lukas Murmann, Michael Gharbi, Miika Aittala and Frédo Durand ([paper](https://arxiv.org/abs/1910.08131), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). We decoded the mip-2 test captures, measured upper-frame blocks and computed light-probe distances. The repository includes measurements and identifiers only. All café frame comparisons, probe crops and reduced café images are from a separate Blender scene. The espresso machine, cups, animated pour, napkin, spoon, canisters, window, tiled backsplash and scalar-field tests were built here. The two leafy plants use separate opacity maps from Poly Haven.

The installation archive contains only the [skill folder](skills/realism-lab). It has no bundled scenes, fonts, videos, environments or model weights.

## Live viewer

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Camera 01](https://polyhaven.com/a/Camera_01) | Rajil Jose Macatangay | 2k |
| [Wood Table Worn](https://polyhaven.com/a/wood_table_worn) | Dimitrios Savva, Rico Cilliers | 1k |
| [Artist Workshop](https://polyhaven.com/a/artist_workshop) | Oliksiy Yakovlyev | 1k |

## Desk

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Artist Workshop](https://polyhaven.com/a/artist_workshop) | Oliksiy Yakovlyev | 2k |
| [Wood Table Worn](https://polyhaven.com/a/wood_table_worn) | Dimitrios Savva, Rico Cilliers | 4k |
| [Camera 01](https://polyhaven.com/a/Camera_01) | Rajil Jose Macatangay | 4k |
| [Vintage Pocket Watch](https://polyhaven.com/a/vintage_pocket_watch) | Tal Swicegood | 2k |
| [Round Spectacles](https://polyhaven.com/a/round_spectacles) | Sean Buckley | 2k |
| [Book Encyclopedia Set 01](https://polyhaven.com/a/book_encyclopedia_set_01) | John Malcolm | 2k |

## Grove

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Forest Grove](https://polyhaven.com/a/forest_grove) | Dimitrios Savva, Jarod Guest | 2k |
| [Forest Ground 05](https://polyhaven.com/a/forest_ground_05) | Charlotte Baglioni | 4k |
| [Tree Stump 01](https://polyhaven.com/a/tree_stump_01) | Rob Tuytel | 2k |
| [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01) | Kless Gyzen | 2k |
| [Fern 02](https://polyhaven.com/a/fern_02) | Rob Tuytel, Rico Cilliers | 2k |
| [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) | Rob Tuytel, Rico Cilliers | 1k |
| [Dandelion 01](https://polyhaven.com/a/dandelion_01) | Rob Tuytel, Rico Cilliers | 1k |
| [Moss 01](https://polyhaven.com/a/moss_01) | Rob Tuytel | 1k |

## Street

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Courtyard Night](https://polyhaven.com/a/courtyard_night) | Greg Zaal | 2k |
| [Mossy Cobblestone](https://polyhaven.com/a/mossy_cobblestone) | Sơn Nguyễn | 4k |
| [Fire Hydrant](https://polyhaven.com/a/fire_hydrant) | Gonçalo Felício | 2k |
| [Metal Trash Can](https://polyhaven.com/a/metal_trash_can) | GurJas Studios | 1k |
| [Cardboard Box 01](https://polyhaven.com/a/cardboard_box_01) | Rahul Chaudhary | 1k |
| [Concrete Road Barrier](https://polyhaven.com/a/concrete_road_barrier) | Amal Kumar | 2k |
| [Street Lamp 01](https://polyhaven.com/a/street_lamp_01) | Josh Dean | 1k |
| [Old Tyre](https://polyhaven.com/a/old_tyre) | MP | 1k |
| [Can Rusted](https://polyhaven.com/a/can_rusted) | Rahul Chaudhary | 1k |
| [Bark Debris 01](https://polyhaven.com/a/bark_debris_01) | Greg Zaal, Jenelle van Heerden | 1k |
| [Modular Factory Facade](https://polyhaven.com/a/modular_factory_facade) | James Ray Cock | 1k |
| [Industrial Wall Lamp](https://polyhaven.com/a/industrial_wall_lamp) | Kuutti Siitonen | 1k |

## Filter study

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Aerial Asphalt 01](https://polyhaven.com/a/aerial_asphalt_01) | Rob Tuytel | 1k |
| [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) | Rob Tuytel | 1k |
| [Asphalt 03](https://polyhaven.com/a/asphalt_03) | Dario Barresi, Charlotte Baglioni | 1k |
| [Asphalt 05](https://polyhaven.com/a/asphalt_05) | Amal Kumar | 1k |
| [Asphalt Floor](https://polyhaven.com/a/asphalt_floor) | eye-candy.xyz | 1k |
| [Bamboo Wall 03](https://polyhaven.com/a/bamboo_wall_03) | Amal Kumar | 1k |
| [Baseball Playground](https://polyhaven.com/a/baseball_playground) | Guillaume Monsergent | 1k |
| [Bi Stretch](https://polyhaven.com/a/bi_stretch) | colormass, Rico Cilliers | 1k |
| [Brick Wall 08](https://polyhaven.com/a/brick_wall_08) | Amal Kumar | 1k |
| [Chipped Concrete](https://polyhaven.com/a/chipped_concrete) | Amal Kumar | 1k |
| [Clean Asphalt](https://polyhaven.com/a/clean_asphalt) | Dimitrios Savva | 1k |
| [Coast Sand 01](https://polyhaven.com/a/coast_sand_01) | Rob Tuytel | 1k |
| [Coast Sand 05](https://polyhaven.com/a/coast_sand_05) | Rob Tuytel, Dario Barresi | 1k |
| [Cobblestone Embedded Asphalt](https://polyhaven.com/a/cobblestone_embedded_asphalt) | Amal Kumar | 1k |
| [Concrete Rock Path](https://polyhaven.com/a/concrete_rock_path) | Amal Kumar | 1k |
| [Container Side](https://polyhaven.com/a/container_side) | Dimitrios Savva | 1k |
| [Coral Ground 02](https://polyhaven.com/a/coral_ground_02) | Rob Tuytel | 1k |
| [Corrugated Iron 02](https://polyhaven.com/a/corrugated_iron_02) | Jenelle van Heerden, Sergej Majboroda | 1k |
| [Crepe Satin](https://polyhaven.com/a/crepe_satin) | colormass, Rico Cilliers | 1k |
| [Dark Brick Wall](https://polyhaven.com/a/dark_brick_wall) | Dario Barresi, Dimitrios Savva | 1k |
| [Dark Rock 02](https://polyhaven.com/a/dark_rock_02) | Amal Kumar | 1k |
| [Diagonal Parquet](https://polyhaven.com/a/diagonal_parquet) | Jenelle van Heerden, Sergej Majboroda | 1k |
| [Distressed Painted Planks](https://polyhaven.com/a/distressed_painted_planks) | Rob Tuytel | 1k |
| [Faux Fur Geometric](https://polyhaven.com/a/faux_fur_geometric) | colormass, Rico Cilliers | 1k |
| [Floor Klinkers 01](https://polyhaven.com/a/floor_klinkers_01) | Rob Tuytel | 1k |
| [Floor Pebbles 01](https://polyhaven.com/a/floor_pebbles_01) | Rob Tuytel | 1k |
| [Forest Leaves 04](https://polyhaven.com/a/forest_leaves_04) | Rob Tuytel | 1k |
| [Gravel Embedded Concrete 02](https://polyhaven.com/a/gravel_embedded_concrete_02) | Charlotte Baglioni | 1k |
| [Gravel Road](https://polyhaven.com/a/gravel_road) | Amal Kumar | 1k |
| [Herringbone Brick 02](https://polyhaven.com/a/herringbone_brick_02) | Charlotte Baglioni | 1k |
| [Jersey Melange](https://polyhaven.com/a/jersey_melange) | colormass, Rico Cilliers | 1k |
| [Jogging Melange](https://polyhaven.com/a/jogging_melange) | colormass, Rico Cilliers | 1k |
| [Leather White](https://polyhaven.com/a/leather_white) | Rob Tuytel | 1k |
| [Marble Cliff 03](https://polyhaven.com/a/marble_cliff_03) | Amal Kumar | 1k |
| [Moon Track 04](https://polyhaven.com/a/moon_track_04) | Greg Zaal, Rico Cilliers, Jenelle van Heerden | 1k |
| [Mossy Brick](https://polyhaven.com/a/mossy_brick) | Amal Kumar | 1k |
| [Mossy Stone Wall](https://polyhaven.com/a/mossy_stone_wall) | Amal Kumar | 1k |
| [Preconcrete Wall 001 Long](https://polyhaven.com/a/preconcrete_wall_001_long) | Dimitrios Savva, Rico Cilliers | 1k |
| [Red Bricks 04](https://polyhaven.com/a/red_bricks_04) | Rob Tuytel | 1k |
| [Red Sandstone Pavement](https://polyhaven.com/a/red_sandstone_pavement) | Amal Kumar | 1k |
| [Road Damaged](https://polyhaven.com/a/road_damaged) | Dimitrios Savva | 1k |
| [Rock Embedded Concrete Wall](https://polyhaven.com/a/rock_embedded_concrete_wall) | Dimitrios Savva | 1k |
| [Rock Face](https://polyhaven.com/a/rock_face) | Greg Zaal, Dario Barresi | 1k |
| [Rock Wall 16](https://polyhaven.com/a/rock_wall_16) | Amal Kumar | 1k |
| [Rocks Ground 01](https://polyhaven.com/a/rocks_ground_01) | Rob Tuytel | 1k |
| [Rocks Ground 09](https://polyhaven.com/a/rocks_ground_09) | Rob Tuytel | 1k |
| [Rusted Shutter](https://polyhaven.com/a/rusted_shutter) | Dimitrios Savva | 1k |
| [Rusty Metal](https://polyhaven.com/a/rusty_metal) | Rob Tuytel | 1k |
| [Rusty Metal 03](https://polyhaven.com/a/rusty_metal_03) | Amal Kumar | 1k |
| [Rusty Metal Shutter](https://polyhaven.com/a/rusty_metal_shutter) | Charlotte Baglioni | 1k |
| [Rusty Painted Metal](https://polyhaven.com/a/rusty_painted_metal) | Amal Kumar | 1k |
| [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05) | Rob Tuytel | 1k |
| [Waffle Pique Cotton](https://polyhaven.com/a/waffle_pique_cotton) | colormass, Rico Cilliers | 1k |
| [White Maple Veneer](https://polyhaven.com/a/white_maple_veneer) | Jenelle van Heerden | 1k |
| [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck) | Dimitrios Savva | 1k |
| [Wood Inlaid Concrete Wall](https://polyhaven.com/a/wood_inlaid_concrete_wall) | Amal Kumar | 1k |
| [Wood Table 001](https://polyhaven.com/a/wood_table_001) | Dimitrios Savva, Rico Cilliers | 1k |
| [Wooden Floor 02](https://polyhaven.com/a/wooden_floor_02) | Charlotte Baglioni, Rico Cilliers | 1k |
| [Wooden Rough Planks](https://polyhaven.com/a/wooden_rough_planks) | Rob Tuytel | 1k |
| [Wool Boucle](https://polyhaven.com/a/wool_boucle) | colormass, Rico Cilliers | 1k |
| [Worn Cracked Plaster](https://polyhaven.com/a/worn_cracked_plaster) | Amal Kumar | 1k |
| [Worn Plaster Wall](https://polyhaven.com/a/worn_plaster_wall) | Dimitrios Savva | 1k |
| [Worn Shutter](https://polyhaven.com/a/worn_shutter) | Dimitrios Savva | 1k |
| [Yellow Brick](https://polyhaven.com/a/yellow_brick) | Rob Tuytel | 1k |

## Foliage study

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Anthurium Botany 01](https://polyhaven.com/a/anthurium_botany_01) | Rob Tuytel, Rico Cilliers | 1k |
| [Calathea Orbifolia 01](https://polyhaven.com/a/calathea_orbifolia_01) | Rob Tuytel, Rico Cilliers | 1k |
| [Celandine 01](https://polyhaven.com/a/celandine_01) | Rob Tuytel, Rico Cilliers | 1k |
| [Cheiridopsis Succulent](https://polyhaven.com/a/cheiridopsis_succulent) | James Ray Cock, Jenelle van Heerden | 1k |
| [Crystalline Iceplant](https://polyhaven.com/a/crystalline_iceplant) | James Ray Cock, Jenelle van Heerden | 1k |
| [Dandelion 01](https://polyhaven.com/a/dandelion_01) | Rob Tuytel, Rico Cilliers | 1k |
| [Fern 02](https://polyhaven.com/a/fern_02) | Rob Tuytel, Rico Cilliers | 1k |
| [Flower Empodium](https://polyhaven.com/a/flower_empodium) | Jenelle van Heerden, Rico Cilliers | 1k |
| [Flower Heliophila](https://polyhaven.com/a/flower_heliophila) | Jenelle van Heerden | 1k |
| [Flower Stinkkruid](https://polyhaven.com/a/flower_stinkkruid) | Jenelle van Heerden, Rico Cilliers | 1k |
| [Flower Ursinia](https://polyhaven.com/a/flower_ursinia) | Jenelle van Heerden, Rico Cilliers | 1k |
| [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) | Rob Tuytel, Rico Cilliers | 1k |
| [Grass Medium 02](https://polyhaven.com/a/grass_medium_02) | Rico Cilliers | 1k |
| [Moss 01](https://polyhaven.com/a/moss_01) | Rob Tuytel | 1k |
| [Nettle Plant](https://polyhaven.com/a/nettle_plant) | Rob Tuytel, Rico Cilliers | 1k |
| [Othonna Cerarioides](https://polyhaven.com/a/othonna_cerarioides) | James Ray Cock, Jenelle van Heerden | 1k |
| [Searsia Burchellii](https://polyhaven.com/a/searsia_burchellii) | James Ray Cock, Jenelle van Heerden | 1k |
| [Searsia Lucida](https://polyhaven.com/a/searsia_lucida) | James Ray Cock, Jenelle van Heerden | 1k |
| [Shrub 01](https://polyhaven.com/a/shrub_01) | Rico Cilliers | 1k |
| [Shrub 02](https://polyhaven.com/a/shrub_02) | Rico Cilliers | 1k |
| [Shrub 03](https://polyhaven.com/a/shrub_03) | Rico Cilliers | 1k |
| [Shrub 04](https://polyhaven.com/a/shrub_04) | Rico Cilliers | 1k |
| [Shrub Sorrel 01](https://polyhaven.com/a/shrub_sorrel_01) | Rico Cilliers | 1k |
| [Weed Plant 02](https://polyhaven.com/a/weed_plant_02) | Rob Tuytel, Rico Cilliers | 1k |
| [Wild Rooibos Bush](https://polyhaven.com/a/wild_rooibos_bush) | James Ray Cock, Jenelle van Heerden | 1k |

## Rolling tire and workshop

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Machine Shop 02](https://polyhaven.com/a/machine_shop_02) | Sergej Majboroda | 2k |
| [Concrete Floor Worn 001](https://polyhaven.com/a/concrete_floor_worn_001) | Dimitrios Savva, Rico Cilliers | 4k |
| [Concrete Block Wall 03](https://polyhaven.com/a/concrete_block_wall_03) | Charlotte Baglioni | 2k |
| [Metal Tool Chest](https://polyhaven.com/a/metal_tool_chest) | Yann Kervran, John Hutcheson | 2k |
| [Tool Cart](https://polyhaven.com/a/tool_cart) | Savva Zakharov | 1k |
| [Tire Pump](https://polyhaven.com/a/tire_pump) | Garrison Gager | 1k |
| [Small Oil Can 01](https://polyhaven.com/a/small_oil_can_01) | Raven van de Werken | 1k |
| [Combination Wrench](https://polyhaven.com/a/combination_wrench) | BKS | 1k |
| [Ratchet Wrench](https://polyhaven.com/a/ratchet_wrench) | John Hutcheson | 1k |
| [Korean Fire Extinguisher 01](https://polyhaven.com/a/korean_fire_extinguisher_01) | UM JOORIN | 1k |
| [Metal Stool 03](https://polyhaven.com/a/metal_stool_03) | Flo Tasser | 1k |
| [Barrel 03](https://polyhaven.com/a/barrel_03) | Serhii Khromov | 1k |
| [Metal Toolbox](https://polyhaven.com/a/metal_toolbox) | Mateusz Sadek | 2k |
| [Metal Jerrycan](https://polyhaven.com/a/metal_jerrycan) | Sean Buckley | 1k |
| [Old Tyre](https://polyhaven.com/a/old_tyre) | MP | 1k |
| [Wood Table Worn](https://polyhaven.com/a/wood_table_worn) | Dimitrios Savva, Rico Cilliers | 4k |

## Morning counter and gauge

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Comfy Café](https://polyhaven.com/a/comfy_cafe) | Sergej Majboroda | 2k |
| [Kitchen Wood](https://polyhaven.com/a/kitchen_wood) | Rob Tuytel | 4k |
| [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) | Jenelle van Heerden | 2k |
| [Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02) | Rob Tuytel | 2k |
| [Croissant](https://polyhaven.com/a/croissant) | Greg Zaal, Dario Barresi | 4k |
| [Metal Jug](https://polyhaven.com/a/metal_jug) | Anzor Lezhava | 2k |
| [Wooden Bowl 02](https://polyhaven.com/a/wooden_bowl_02) | Kuutti Siitonen | 2k |
| [Lemon](https://polyhaven.com/a/lemon) | Kuutti Siitonen | 2k |
| [Vintage Electric Kettle](https://polyhaven.com/a/vintage_electric_kettle) | SV Garip | 2k |
| [Potted Plant 01](https://polyhaven.com/a/potted_plant_01) | Rico Cilliers | 2k |
| [Potted Plant 02](https://polyhaven.com/a/potted_plant_02) | Rico Cilliers | 2k |
| [Potted Plant 04](https://polyhaven.com/a/potted_plant_04) | James Ray Cock | 2k |

## Sorting depot

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Concrete Floor Worn 001](https://polyhaven.com/a/concrete_floor_worn_001) | Dimitrios Savva, Rico Cilliers | 4k |
| [Concrete Floor Worn 02](https://polyhaven.com/a/concrete_floor_worn_02) | Dimitrios Savva | 2k |
| [Concrete Block Wall 03](https://polyhaven.com/a/concrete_block_wall_03) | Charlotte Baglioni | 2k |
| [Worn Corrugated Iron](https://polyhaven.com/a/worn_corrugated_iron) | Jenelle van Heerden, Dimitrios Savva | 2k |
| [Corrugated Iron 04](https://polyhaven.com/a/corrugated_iron_04) | Charlotte Baglioni | 2k |
| [Metal Plate](https://polyhaven.com/a/metal_plate) | Rob Tuytel | 2k |
| [Old Planks 02](https://polyhaven.com/a/old_planks_02) | Rob Tuytel | 2k |

## Harbour

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Qwantani Late Afternoon (Pure Sky)](https://polyhaven.com/a/qwantani_late_afternoon_puresky) | Greg Zaal, Jarod Guest | 4k |
| [Concrete Moss](https://polyhaven.com/a/concrete_moss) | Rob Tuytel | 2k color and normal, 1k ARM |
| [Cliff Side](https://polyhaven.com/a/cliff_side) | James Ray Cock, Jenelle van Heerden, Dario Barresi | 2k color and normal, 1k ARM |
| [Metal Plate](https://polyhaven.com/a/metal_plate) | Rob Tuytel | 2k color and normal, 1k ARM |
| [Rusty Metal 03](https://polyhaven.com/a/rusty_metal_03) | Amal Kumar | 2k color and normal, 1k ARM |
| [Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks) | Dimitrios Savva, Rico Cilliers | 2k color and normal, 1k ARM |
| [Concrete](https://polyhaven.com/a/concrete) | Rob Tuytel | 2k color and normal, 1k ARM |
| [Rusty Painted Metal](https://polyhaven.com/a/rusty_painted_metal) | Amal Kumar | 2k color and normal, 1k ARM |
| [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) | Rob Tuytel | 2k color and normal, 1k ARM |
| [Metal Grate Rusty](https://polyhaven.com/a/metal_grate_rusty) | Rob Tuytel, Dimitrios Savva | 2k color and normal, 1k ARM |

## The Lacquer Court

| Asset | Artists credited by Poly Haven | Input |
| --- | --- | --- |
| [Large Grey Tiles](https://polyhaven.com/a/large_grey_tiles) | Rob Tuytel | 2k base, normal, ARM and displacement |
| [Pine Bark](https://polyhaven.com/a/pine_bark) | Dimitrios Savva | 2k base and normal, 1k ARM |
