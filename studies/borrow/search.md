# Why spend a second lookup on a report?

A maker wants one useful check. A search can return a plausible title, a reader can choose a helpful paragraph, and a different reader can still draw the wrong conclusion. The [new plan](before.md) keeps those steps separate. It asks what a maker gets from reading one more source after the same local search.

## Earlier comparisons

These are published results we knew before choosing the new tasks.

| Study | What it established on its cases | What remains open |
| --- | --- | --- |
| [Lookup](../lookup/) and [Doors](../doors/) | A translated exercise can be hard to find from the symptom. | A chosen ID can miss another useful exercise. |
| [First route](../first-route/) and [Find it](../find-it/) | Two judges agreed on a useful result in the first three for four of 18 new requests in First route. Reading more recovered other leads. | A plausible test can still pass on the failure. |
| [Second route](../second-route/) | A guided reader found useful passages for 23 of 27 requests. A closer reading kept 20. Automatic routes reached five or six before that extra review. | Reading budgets differed. The languages carried different problems. |
| [Player questions](../player-questions/) and [Route test](../route-test/) | A reported working comparison can change what a game should record. | A successful example leaves transfer to other reports open. |
| [Repairs](../repairs/) and [Lookalikes](../lookalikes/) | Full scores in several conditions left no room to detect a gain. | A brief may supply the entire solution. |
| [One more](../one-more/) and [Next report](../next-report/) | More advice gave no dependable advantage in the reported choices. | Selecting a probe and interpreting the evidence are different tasks. |

For overlap screening, use issue links in Markdown and TSV files under `lookup`, `doors`, `first-route`, `find-it`, `second-route`, `player-questions` and `route-test`. Match the numeric part of `godotengine/godot/issues/NUMBER`. This catches reused IDs. Similar reports can have other IDs.

## Which installation?

The [entry](../../skills/realism-lab/SKILL.md) points to a [symptom table](../../skills/realism-lab/references/diagnosis.md), [prior work](../../skills/realism-lab/references/findings.md) and [lookup instructions](../../skills/realism-lab/references/playtest.md#find-a-relevant-test). The [catalog](../../skills/realism-lab/scripts/start.mjs) includes translated titles and tests. The [guide reader](../../skills/realism-lab/scripts/browse.mjs) finds English sections in file order. An expanded repository can bring extra material and extra near misses.

During planning, the [packaging list](../../tools/package_skill.py) covered all 251 files under the skill directory, excluding caches. A previous local installation had the same English notes but lacked some current search commands. Mixing releases would change both the reading material and the tools. We will pin the current package input and repository together. One route spends its second lookup on public research articles. Its rival uses the same slots for installed guide sections. The study will not require adding all of those articles to a release.

## How we chose an outside source

We tried three kinds of evidence before settling on a sampling frame.

- **Platform criteria.** Searches for `Steam Deck compatibility checklist controller glyphs` and `PC용 Google Play 게임즈 체크리스트` led to the [Steam checklist](https://partner.steamgames.com/doc/steamhardware/compat) and [Google's Korean review page](https://developer.android.com/games/playgames/checklist?hl=ko). Both offer concrete developer decisions. Device requirements can turn the task into recall of a platform rule. [An earlier series](../horizon/portable/) already tested how to spend a handheld review slot.
- **Engine manuals.** The query `URP 그림자 문제 해결` led to [Korean](https://docs.unity3d.com/kr/6000.0/Manual/urp/shadows-troubleshooting-urp.html) and [Japanese](https://docs.unity3d.com/ja/6000.0/Manual/urp/shadows-troubleshooting-urp.html) material on shadow gaps and flicker. Parallel pages help with terminology. Their headings can give away the suspected cause.
- **Creator reports.** Searches included `site:inflearn.com/community/questions "카메라" "떨림" 게임 유니티`, `site:forum.godotengine.org 2D 3D flickering pixel shaking movement in game developer shadow accepted solution` and `site:github.com/godotengine/godot-demo-projects "flicker" "camera" issue jitter 3D object game`. A [Korean developer](https://www.inflearn.com/community/questions/723217/nma-setdestination-%EC%9D%B4%EB%8F%99%EC%9D%B4-%EB%AA%AC%EC%8A%A4%ED%84%B0-%EB%96%A8%EB%A6%BC-%ED%98%84%EC%83%81?focusComment=230186) noticed enemy jitter at higher movement speed. A [Godot discussion](https://forum.godotengine.org/t/position-smoothing-causing-lag-and-stutter-when-player-stops/106137) distinguishes sustained travel from the last moments of a camera stop. Neither search gives a stable denominator.

Two older examples show the value and risk of using reports. In [Godot 53483](https://github.com/godotengine/godot/issues/53483), the creator saw a tile discrepancy in play while a recording looked clean. Window mode and resolution also changed together. A clean recording alone cannot settle the display question. In [Godot 72015](https://github.com/godotengine/godot/issues/72015), shadow flicker varied with camera movement and field of view. These are observations under particular conditions. We did not reproduce the reported behavior or inspect attached projects.

For the new cases we chose a whole calendar year and [label filters](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests) before looking for useful passages. The public API returned totals of 34, 110 and 75 for the three [planned searches](before.md#choose-the-work-before-searching-the-skill) in order, before overlap or exclusions. We checked totals only. Labels, confirmation and discoverability favor some kinds of issue. Korean and Japanese adaptations of the same trace let us count disagreements on matched work. They cannot tell us what creators in either language usually ask for.
