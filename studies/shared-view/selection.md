# Search for the operation

[Study](README.md) · [Protocol and exact queries](protocol.md) · [All 18 slots](screen.tsv)

The [original heading screen](../horizon/matrix.md#what-changes-if-one-stream-disappears) gave only three co-location hits in 2026, all in one venue. We kept them and checked the previous year's two hits too. We then asked about three concrete ways in which two pictures could interact. This pass tests the **choice of question**. Its sources do not supply the numerical result.

## What the five hits gave us

| Year | Public description | Relevance to the proposed comparison |
| --- | --- | --- |
| 2026 | [CEDEC 3395](https://cedil.cesa.or.jp/cedil_sessions/view/3395) | Strategies for imperfect information and many agents. No camera join. |
| 2026 | [CEDEC 3281](https://cedil.cesa.or.jp/cedil_sessions/view/3281) | Learning and cooperating with a non-player character. No second local display. |
| 2026 | [CEDEC 3359](https://cedil.cesa.or.jp/cedil_sessions/view/3359) | Animating combat involving multiple characters. No placement rule for two viewports. |
| 2025 | [CHI PLAY 37](https://hcirxiv.org/2025.pacm-chiplay.37/) | A study of encounters with virtual wildlife. Presence there includes interactions with animals. |
| 2025 | [CHI PLAY 24](https://hcirxiv.org/2025.pacm-chiplay.24/) | Interviews about roles during household play. Relevant to who shares a session. No specific camera, filter or marker operation in the abstract. |

We read public summaries and abstracts only for this check. Counting agents, bodies or even people does not tell us how many projections they see.

## Look for what one view can do to another

On 30 December 2026 we took the first three results for each of the six [queries](protocol.md). The [ledger](screen.tsv) keeps repeats, including two returns of the same URL. The slot code gives the route, the query number and the result position. Each test has three letters, one per question.

1. Does the page describe two views sharing one display? This can happen on each of two machines.
2. Does it address the specified operation? We looked for a moving split or merge in A, a demonstrated read from another view during post-processing in B and the transfer of a chosen world mark to a teammate's view in C.
3. Can a reader inspect how a procedure works, or a first-person failure with conditions, on the page or in the attached open project? We count concrete algorithms and working configurations. Instructions for enabling a closed component alone leave its procedure unexamined. This test can pass even when it concerns a different operation.

`Y` means yes, `N` means we found no such evidence there and `?` means we could not inspect it. An implementation needs all three for this decision. We count a project only once within a route. The Japanese prompts returned some pages written in English. We record the page language independently.

| Prompt pair | English query, qualifying slots | Japanese query, qualifying slots | Distinct qualifying projects | Unresolved slots |
| --- | ---: | ---: | ---: | ---: |
| A · Dynamic camera join | 2 | 2 | 1 | 1 |
| B · Cross-view filter | 0 | 0 | 0 | 1 |
| C · A mark sent to a teammate | 0 | 0 | 0 | 0 |

**Choose A.** Dropping either query language still gives the same one project. The [Godot demonstration](https://github.com/godotengine/godot-demo-projects/blob/master/viewport/dynamic_split_screen/README.md), [catalog entry](https://godotengine.org/asset-library/asset/2806) and [camera code](https://github.com/godotengine/godot-demo-projects/blob/master/viewport/dynamic_split_screen/camera_controller.gd) all concern one implementation. It locates two cameras and lets a shader choose the picture at each pixel. Removing that project would leave no qualifying lead. Four slots here represent very little diversity.

Several calls are close enough to change by editorial choice.

- [A commercial listing](https://www.fab.com/listings/4e8b3650-f92d-478f-94c8-1743eddb3917) gives plugin setup instructions and describes a volume for merging two online views. Counting an advertised setup without public merge logic adds one English-query project to A. No assessment of that implementation is implied.
- [A scissor example](https://how-to-3d.twodee.org/graphics-pipeline/scissor-test.html) concerns writes outside a rectangle. [A 2015 report](https://forums.unrealengine.com/t/post-processing-in-split-screen/32109) describes losing bloom after adding a player. A reply suggests cross-view bleed as a possibility. Counting any reported split-screen post effect change would admit that report to B. The Japanese [shader cost example](https://qwzxdf.github.io/kdocs/graphics/postprocess/cost/) treats one image.
- [A Unity developer's marker](https://discussions.unity.com/t/unsolved-2-player-co-op-waypoint-markers/819400) crossed into the adjacent half. The developer wanted to show the partner's location. Counting that boundary failure as a transferred mark would admit one English-query setup to C. [Flax's manual](https://docs.flaxengine.com/manual/graphics/cameras/split-screen.html) gives a useful control with a canvas and viewport for each camera.
- [A Japanese account of playing side by side](https://gigazine.net/news/20201230-universal-split-screen/) documents separate windows and input devices. Even a real split need not involve one renderer.

With the broader B and C criteria, A would still occur under both prompts. In the English results alone the three routes could tie. No route's count measures how often a defect occurs. The [two unavailable pages](screen.tsv) stay unresolved. Search rank and content can change. The checker verifies this saved decision table offline. It cannot reconstruct a search service or verify our reading of the pages.

## What we can already reuse

The `group` rule in [screen.py](../horizon/screen.py) matched eight of our 1,000 [exercises](../../docs/notebook.json). These were p377, p386, p671, p688, p689, p690, p699 and p700. The most relevant ask about [tracking a target](https://dlcksghl159.github.io/realism-lab/library/?note=p377#results) and [what a partner needs to know](https://dlcksghl159.github.io/realism-lab/library/?note=p688#results). A broader reading added p445 and p446 on viewport-specific picking and p450 on the first camera frame.

We also screened 60 skill reference files and existing study writing for camera, split-screen, marker and viewport terms. The [multiplayer guide](../../skills/realism-lab/references/genres.md) asks us to pull apart. The [camera fit](../../skills/realism-lab/references/camera.md#frame-two-or-more-actors) handles several subjects in one lens. [HUD placement](../../skills/realism-lab/references/hud.md) checks one player's final viewport and [selection](../../skills/realism-lab/references/selection.md) chooses the viewport before converting a pointer. [Attention](../horizon/attention/) varies time between pose updates. Those tests can all pass while neither half contains a particular landmark at the join.

Our remaining question concerns a deliberate transition between **one common picture** and **two independent views**. During the part meant to read as one picture, can a landmark survive exactly once? After the transition, can each view still show its own copy? Keep the two requirements separate.
