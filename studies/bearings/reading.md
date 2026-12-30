# What would one more source change?

[Fixed list](plan.md) · [First angles](first.md) · [Results](README.md)

For this marker we would spend the next implementation hour moving the camera sideways, then checking whether the marker uses the new pose. If the question were how easily someone can find a dim target, we would spend that hour making backgrounds of different complexity and separating **finding** an object from **reading** it. These choices come from different kinds of evidence.

## Why try two routes?

- [Mapping reviews](https://www.cambridge.org/core/journals/research-synthesis-methods/article/methodology-for-mapping-reviews-evidence-maps-and-gap-maps/9C0C51FF65DC0D8D52CB616B08B0F986) can show where work clusters and where descriptions are sparse. Classifying an exercise is a judgment. A sparse part of our own list might reflect its vocabulary or selection. Look for a decision that depends on that gap.
- [Sutherland and colleagues](https://www.cepal.org/sites/default/files/sutherland_et_al_2011_mee_methods_for_identifying_research_priorities.pdf#page=5) give examples of soliciting questions, reviewing groups and rescoring after discussion. Keep independent suggestions until the comparison. If you have no participating artists, a model's proposals cannot stand for their votes.
- [Lo, Nagappan and Zimmermann](https://thomas-zimmermann.com/publications/files/lo-esecfse-2015.pdf#page=1) report no correlation between citation counts and the relevance scores in their Microsoft survey. The 17,913 ratings came from 512 people. They are neither 17,913 independent respondents nor a survey of game artists. For relevance to a specific project, record the edit that a reading would change.
- [Scenario discovery](https://uncertainfutures.github.io/theory/scenario-discovery/) looks for conditions under which an existing choice performs badly. We borrowed the question. We built a small counterexample by hand and did not fit a discovery model.

The [first route](../first-route/) through this collection started with symptoms. The [maker and stage lists](../origins/) started with occupations. This trial starts with **missing information**. What two scenes would show us exactly the same thing yet require different responses under the same brief?

## What we inspected

We opened the eight leads from the plan, following a second route for one. Numbering follows the saved list. We read implementation text and selected paper sections including tasks and methods. We did not run the authors' code, watch linked footage, inspect raw participant data or repeat their studies.

| Reading and access | A check supported by that reading | An extension to try in a game |
| --- | --- | --- |
| 1. [o8que’s Unity example](https://qiita.com/o8que/items/46e486f62bdf05c29559), Japanese article and implementation | A target behind and to one side can project onto the other side. Correct about screen center. Check the directly rearward singularity, icon size and order relative to the camera update. | Reverse direction at the edge. Move the camera just before placing the marker. Check one-frame lag separately from a persistent inversion. |
| 2. [Tsubaki’s cursor](https://tsubakit1.hateblo.jp/entry/2016/04/26/233000), Japanese article text | Test the viewport rectangle and inset it to fit a finite icon. A small live view can show who the marker represents. | Compare a narrow phone layout and a scaled caption. Does a visible part of the icon steal another hit? |
| 3. [TuriyaWare](https://www.turiyaware.com/a-solution-to-unitys-camera-worldtoscreenpoint-causing-ui-elements-to-display-when-object-is-behind-the-camera/), prototype description and code | For a box crossing the camera plane, examine its corners individually. The projected result can straddle the plane even while its center is still in front. | Reserve a long boat. Compare selecting a part of the hull with guiding the camera toward the mast. |
| 4. [Unity 6.0](https://docs.unity3d.com/kr/6000.0/ScriptReference/Camera.WorldToScreenPoint.html), Korean documentation route, English description | Screen coordinates use pixels and a bottom-left origin. Depth is returned separately in world units. | Before using a HUD canvas, draw one known corner. Save depth as well as the visible mark. A pixel coordinate alone has discarded information. |
| 5. [Gustafson et al.](https://hci.cs.umanitoba.ca/assets/publication_files/2008-CHI-Gustafson-Wedge.pdf#page=6), Wedge, pp. 6–7 of the PDF | The map comparison distinguishes locating, choosing a close destination and avoiding given locations. It varies crowding and edge versus corner placement. | Repeat with two lights on one side. If the task is about position on a map, check distance estimation directly. |
| 6. [The listed OpenReview URL](https://openreview.net/pdf?id=1S3TXjkEVmH) returned a browser challenge. Read the [conference page](https://graphicsinterface.org/proceedings/gi2021/gi2021-32/) and [Hu et al., PDF p. 5](https://graphicsinterface.org/wp-content/uploads/gi2021-32.pdf#page=5) instead. | The head-cursor selection task keeps angular target size fixed by changing physical size. In-view targets encourage a return before another search. Their cue comparisons also consider scene complexity. | Keep a fixed visual angle when measuring direction alone. Try an ordinary object of fixed world size afterward. |
| 7. [A 360° experiment](https://link.springer.com/article/10.1007/s10055-021-00574-7), procedure and response measures | A briefly visible cue guides a search. The eventual response concerns target color. The search measure includes time spent recognizing the guidance. The paper also analyzes recognition separately and varies direction. | Preserve a rear target. Ask which lamp was lit as well as where the participant turned. |
| 8. [Chung et al.](https://3dvar.com/Chung2021Understanding.pdf#page=3), nonvisual acquisition, apparatus and targets | Compare simultaneous and ordered horizontal and vertical guidance with vibration and sound. The task uses a hand-held pointer, ten target placements and a fixed range of 6 m. | Keep the first input and the final acquisition separate. Change one varying dimension at a time. A one-distance result cannot tell us whether range matters to the wheel. |

Rows 1 and 3 contain direct checks on what happens to projected points behind a camera. The search found a rearward **viewer** task too. Moving a viewer, a pointer or a cursor is not by itself an independent vehicle-yaw check. In the material we inspected we did not locate a worked comparison that holds the image ray and the decision fixed, displaces the steering pivot from the eye and tests the first steering commands at two ranges. This is a finding about selected passages. It says nothing about novelty elsewhere.

**What a more generous reading changes.** Row 5 already gives a reason to restore distance. Rows 1 and 4 have access to world information before projection. An experienced developer could take any of those leads to this solution. None of this proves a longer reading would fail, or that we needed eight links. Conversely, the position equations say nothing about how to set up a timed recognition task, avoid a clipped icon or keep two indicators legible. Retain both routes.

## How to repeat the search

The five first queries are below. The first list included duplicate links to Wedge and the Japanese example appeared in two language searches. The extra route to the conference paper is a recovery of one study. The engine accounts involve a common projection API. Count repeated explanations when studying discoverability, not as repeated independent trials of the same technique.

- `game off-screen target location direction and distance Halo Wedge study effectiveness off screen objects clamped projection overview user interactions game display study PDF`
- `게임 카메라 뒤편 방향 UI 월드 좌표 화면 밖 화살표 유니티 타겟 뒤쪽 위치 처리 문제`
- `ゲーム開発 画面外にいる ターゲット 矢印 カメラの後ろ ワールド座標 Unity 矢印 HUD 反転 後方`
- `off screen target egocentric indicators locating objects behind head azimuth elevation compass VR rear target shortest rotation guidance 3D target game HUD study ACM`
- `site:docs.unity3d.com Camera WorldToScreenPoint camera z distance off screen worldtoscreen camera space translate pixel coordinates`

Recovery query for row 6 used the first part of the title and `pdf VR authors`. For the methods we searched separately for mapping reviews and research gaps, collaborative horizon scanning, industry views of research relevance and scenario discovery. The methods papers informed the investigation. They do not support the steering measurements.

The same editor made the proposals, selected passages and judged these links. There were no independent relevance ratings or time-matched searches. The geometry was chosen to expose an ambiguity. Do not rank research methods by counting these deliberately selected failures.
