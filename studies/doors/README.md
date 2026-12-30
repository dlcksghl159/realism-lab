# The photo test was already there

A developer wants a bird at the edge of the picture to count even when the background scrolls at a different speed. With the Japanese reading edition, `写真 採点` returned **zero notes**. The same words found the `expose` prompt in the field guide. The [photo scoring guide](../../skills/realism-lab/references/shutter.md) already explains how a visible part can fall outside a center-based score.

Try a second question. A player wants one stick for walking and aiming. The Korean terms `스틱 하나` found a prompt about metal that looks like plastic. The word for plastic, `플라스틱`, contains the stick search term. Even the closer exercise `p964` about swapping two sticks leaves a decision open. What should a held direction do when that one stick changes jobs?

**Before adding a new test, follow the action.** Check the guide, example or tool a creator could reach directly. Try a second name for the mechanism. Write down the specific decision the existing material still leaves unresolved. The earlier [lookup study](../lookup/README.md) measured where a preselected note appeared. Here a useful answer could also be outside the notebook.

## Twelve requests, five reading editions

The [exact requests](probes.tsv) are invented examples. The linked accounts inspired the situations. Each row gives a plausible entry and the next decision after inspecting nearby material. The assessments are editorial.

| Request and inspiration | Entry | What survives a second look |
| --- | --- | --- |
| D01 · KO · [Studio Carmim’s stairs](https://studio-carmim.itch.io/ardent-flame-lucia-and-the-accursed-mist/devlog/1644157/isometric-height-maps-and-auto-climbing-stairs) | Pixels | `p428` checks import coordinates. Separate grazing a stair from drawing the feet behind a higher tile. |
| D02 · KO · [FeitizoGames’ painted feathers](https://feitizogames.itch.io/pack/devlog/87372/hand-painted-textures) | Notes | UV checks cover tangents and texture sets. Compare texels per metre on body and wing while keeping intentionally shared UVs. |
| D03 · KO · [SpecialEffect’s single-stick example](https://gameaccess.info/gears-5-single-stick-movement/) | Access | Compare immediate handoff with waiting for neutral. Either can lose the player's intended direction. |
| D04 · KO · Second pad unplugged | Controls | Reconnect two identical pads in reverse order. Verify the first player cannot silently take the second seat. |
| D05 · EN · [SpecialEffect’s switch games](https://gameaccess.info/specialeffects-games-on-google-play/) | Access | Reuse [automatic scanning](../../skills/realism-lab/references/access.md#when-a-single-button-is-available). Check a held press through confirmation and Back. |
| D06 · EN · [A player and developer discuss camera options](https://itch.io/t/5396678/3rd-person-camera-for-people-with-nausea) | Camera | Keep the inspected object and sightline across the perspective change. Ask players about comfort separately. |
| D07 · EN · [Auxence’s racing palette](https://auxence.itch.io/girlfriend-racing/devlog/1430925/how-i-try-to-give-the-game-a-pixel-art-look) | Notes | A transparency test uses dithering. A moving painted panel needs its own comparison of pattern stability and palette error. |
| D08 · EN · [SpecialEffect’s grab and throw walkthrough](https://gameaccess.info/moving-out-controls-walkthrough/) | Controls | `hold toggle` recovers `p329`. Try pausing after aiming and before a deliberate release. |
| D09 · JA · [4_mio_11’s atlas workflow](https://qiita.com/4_mio_11/items/c72b73a7bae7b8325b42) | Notes | `p645` and `p646` separate mip choice and edge bleed. Keep rotation enabled and label the four corners. |
| D10 · JA · [Boraemon2000’s photo game](https://zenn.dev/boraemon2000/articles/sky-photo-studio-parallax-composition) | Shutter | Reuse the frame and coverage checks. Decide whether the center must be in frame. |
| D11 · ES · Backing out of a tunnel | Camera | The existing helper enabled a [new reversal test](../retreat/README.md). A lens can fit while the camera arm still has to collapse. |
| D12 · PT-BR · Wired and wireless rhythm play | Markers | `audio latency` finds clock checks. Separating display, sound and physical touch requires observations on a common timeline. |

## What was fixed, and when?

On 30 December 2026 one AI assistant worked from a separate brief. It knew the topic, requested languages and suggested source families. The skill contents and existing examples were withheld until it sent the twelve questions to the coordinating assistant at about 12:32 UTC. It had seen public search excerpts. It opened the skill afterward and revisited the linked pages later. [Public search strings](searches.tsv) retain the first unread batch, whose output was unavailable to the reviewer, and the three batches it used. Search rankings can change.

Only the questions were fixed ahead of inspection. The same assistant chose the routes and short terms after opening the skill, then tried alternative words. Several guide pages were read together. The route labels reconstruct that reading, with no recorded clicks or timing per task. The cases deliberately seek neglected problems. There were no player participants, query logs, second ratings or predetermined correct answers.

For two of the twelve term pairs the notebook returned full matches. `one switch` found 11 and `アトラス 縮小` found two. Neither count measures usefulness or coverage. The [65 further searches](followups.tsv) were chosen while investigating the results. They are unsuitable for ranking languages or estimating how often people succeed.

## Replay the lookups

The reconstruction uses [revision f9fdcdd](https://github.com/dlcksghl159/realism-lab/tree/f9fdcdd0c490971c52e9dbdc408a85ae26a9119d) as a retrospective reference. The [checker](check.py) exercises the local notebook functions and compares their behavior with [the saved answers](baseline.tsv). It needs Python 3.10+ and the repository files. Run from the repository root.

```sh
python -B -S studies/doors/check.py
python -B -S skills/realism-lab/scripts/notes.py --edition ja "写真 採点"
```

- `terms` is the actual short lookup. The full request was the design brief. `edition` controls reading language, with no source-language filter.
- `matches` counts all full note matches. `top_ids` lists up to four. Only after a miss does `partial_ids` show optional character overlaps. The first inspection displayed up to three notes. The fourth position was filled on replay.
- `prompts` and `checks` list matching field guide IDs in file order. The replay filters embedded text, including English alternatives. It omits item numbers and Korean initial-only search, which these terms did not use. It never renders the page or measures interaction.
- In `followups.tsv`, the result fields separated by `|` are count, top IDs and partial IDs for notes, or prompt IDs and check IDs for the guide. A dash means empty. The source column in `probes.tsv` uses a dash for the three independently invented situations.

Original questions, analysis and tables by Realism Lab contributors. [MIT code](../../LICENSE) and [CC BY 4.0 study material](../../ATTRIBUTION.md). Linked accounts remain with their authors.
