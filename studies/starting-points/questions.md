# Twelve leads, three first builds

[What we chose](README.md) · [Which questions survived a different brief?](../thimble/critique/)

Three AI researchers searched separately for decisions in art production, work on a received asset and judgments of motion. They had some prior game context. The first two lists below link 17 and 16 pages. The third points to 16 papers with reading notes. Counts include shared games, related projects and supporting manuals. We did not count these as independent observations or fully screen a field. Each proposal below is ours.

## An artist making a choice

### 1 · Should the line stay still?

[ustwo](https://medium.com/@ustwogames/technical-art-in-assemble-with-care-9b31792add10) stepped geometry and paint, [ConcatGames](https://concatgames.itch.io/huemanity/devlog/1118433/blending-hand-drawn-art-photography) blended altered outlines with photographs and the [Keep Center postmortem](https://illuminesce.itch.io/keep-center/devlog/757969/keep-center-postmortem) describes learning to animate boiling lines. [Lucas Pope's dither trials](https://dukope.com/devlogs/obra-dinn/tig-32/) and [later discussion](https://dukope.com/devlogs/obra-dinn/tig-34/) sought a stable pattern during inspection and left some movements unresolved.

**Build first.** Protect the message carried by the line. Two moving marks make a reading. Try a pressure pulse shorter than the hold to defeat a perfectly stable fix. [Results](../steam-gauge/).

### 2 · Which hand crosses the screen?

A [Japanese developer interview](https://game.watch.impress.co.jp/docs/series/3dcg/494567.html) separates reversing the motion from reversing a 3D model. The [Raid30 pipeline](https://dralketh.itch.io/raid30/devlog/404181/easily-creating-lots-of-character-animations) made it feasible to render different poses and arms. A [four-limb control discussion](https://www.gamedeveloper.com/design/-i-tekken-i-s-harada-reveals-the-roots-of-this-seminal-series-systems) puts the choice on the buttons too.

Keep a tool in the leading hand, then require it to stay on the same physical arm. Log the binding, the socket and the screen side separately during the turn. Our [facing test](../thimble/plan.md) already needs a turn. Wait until it has an asymmetric task. An attractive backward run can succeed with no handoff at all.

### 3 · Should a player see the module?

[Conrad Roset](https://www.devuego.es/blog/2019/03/07/texto-entrevista-a-conrad-roset-director-creativo-de-gris/) describes hiding repetition. [Snake Hill Games](https://www.snakehillgames.com/platforming-in-sun-shys-weird-environment/) describes what is lost when the artist can no longer name distances in tiles. [Lu Yang](https://www.gameres.com/876854.html) discusses keeping visual layers manageable. A [jump-only movement system](https://www.gamedeveloper.com/design/game-design-deep-dive-i-dandara-i-s-unique-jump-only-movement-mechanic) changes what counts as a destination.

Move the same landing surface in depth. Hide the repeated unit, then draw it as a ruler. Which spots appear reachable? Keep the actual controller and route. A [3D setup for a 2D game](https://www.battenbergsoftware.com/Blog?id=14), [a Nintendo interview on staging in depth](https://www.nintendo.co.jp/3ds/interview/bzlj/vol1/index4.html) and [two playable perspectives](https://www.gamedeveloper.com/design/designing-dual-perspective-puzzles-for-2d-3d-platformer-i-toodee-and-topdee-i-) provide different reasons to choose a view. Defer until there is a route with a measured reach limit. The three cameras need not share a correct answer.

### 4 · Must every outfit keep the same outline?

[A character art revision](https://www.leagueoflegends.com/en-us/news/dev/dev-modernizing-the-monk/) includes exceptions to a recognizable feature. [Monolith Soft's character artists](https://www.monolithsoft.co.jp/interview/dev01/interview_characterart-modeling.html) discuss translating distinctive shapes to a model. Try one pose among similar colors with and without the feature, then switch costume and distance. The [existing clarity exercises](../../skills/realism-lab/references/clarity.md) already ask what a player can distinguish. A new exercise needs a reasonable competing identity.

## The next person to use the asset

### 5 · Which identical colors should remain separate?

[A Japanese artist](https://xfolio.jp/portfolio/mawaro/fan_community/95441), [a tile author](https://community.aseprite.org/t/how-to-stop-asperity-from-remapping-pixels/5470) and [an export report](https://community.aseprite.org/t/exporting-gif-spritesheet-changes-color-indices-if-duplicate-colors-are-present-in-palette/7434/1) give reasons to retain assignments. [A request for a clean preset](https://community.aseprite.org/t/how-to-remove-duplicate-colors/19609) goes the other way. The [Edge3 manual](https://edge3.takabosoft.com/manual/color-palette/organize-duplicate-unused-colors/) and [PNG palette rules](https://www.w3.org/TR/png-3/#11PLTE) help separate a legal file from a successful handoff.

**Build first.** The decision can reverse with exactly the same input. Deliver the two-color roles to the next edit and a deduplicated set to a preset. [Results](../palette-roles/).

### 6 · Does a blink have permission to close the mouth?

[An avatar maker](https://note.com/saika_hijou/n/n30d3fa5b43a9) addressed mouth movement during a blink. Compare [VRoid's controls](https://vroid.pixiv.help/hc/ja/articles/42691016551449), [a worked override example](https://creator.cluster.mu/2024/10/31/vrm10-override/) and [the VRM expression rules](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.md). Try a speaking mouth first, then an expression intended to replace it. Sweep across a binary threshold. Keep one action that deliberately affects both. Reopen with a model that has both continuous and discrete expressions.

### 7 · Why does a hand change when the face changes?

A [Korean report](https://esotericsoftware.com/forum/d/18507-spine-unity스킨-호출-시-리소스-튀는-현상) describes a hand image flashing during a skin change. Compare [runtime advice](https://esotericsoftware.com/forum/d/16109-how-to-properly-setupdate-a-skin) and [the skin change sequence](https://esotericsoftware.com/spine-runtime-skins#Skin-changes). Record the attachment before the change, after animation and at presentation. Repeat with an explicit hand override. A trace of the final pose alone could miss an intermediate picture. Defer the specific pipeline until we can test that runtime.

### 8 · What happens to a cut on the next import?

[A creator's report](https://discussions.unity.com/t/aseprite-improrter-generated-animations-get-messy-after-changing-sprites-in-aseprite/940193), [Unity's importer FAQ](https://docs.unity3d.com/ja/Packages/com.unity.2d.aseprite@3.0/manual/ImporterFAQ.html) and [a timing issue marked fixed](https://issuetracker.unity.com/issues/9269/aseprite-importer-animation-clip-timing) suggest separate jobs for a linked asset and an independent copy. Insert a frame ahead of an event. Check which clips should follow and which should remain independent. Preserve the importer's version with the evidence. We have no result on a current Unity build. A later [Godot question](../thimble/transfer/before.md) concerns a different failure.

## An observer with a specific job

[Sixteen papers and the methods we could inspect](../thimble/reading/sources.md) · Twelve relevant methods and results were read in full text. The other four entries are marked abstract only.

### 9 · Which part of a stride earns a drawing?

Finding a walker among moving dots, telling which way it faces and telling which way the movie runs have different alternatives. **Build first.** We can reverse the same exposures of an existing model, with no change to the art. [Try sole positions](../thimble/reading/) and [try the actual drawings](../thimble/windows/). We did not test a person's choice.

### 10 · Which way is the crowd going?

Leave a target motion alone and reverse only the neighbors. Can someone report the target's direction? A change in the answer might be about selection, grouping or crowd motion. Reserve a different spacing. Wait for a task where the viewer can first identify the target.

### 11 · What if the ground moves?

Keep the figure in place. Slide the background independently of the step. Compare against an intentional retreat and a frozen figure. Our [path comparison](../thimble/windows/#two-ways-to-get-a-misleading-win) already shows how an additional cue can distinguish sequences. A viewer choosing which object moved is a further question.

### 12 · Would another idle gesture help?

Offer quiet attention and extra motion. Ask what the character is doing before asking which is more appealing. A study about the face need not say anything about the foot. We lacked a specific performance to direct. The [later critique](../thimble/critique/cards.md) supplied one.
