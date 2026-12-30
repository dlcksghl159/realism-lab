# Recover a question after a false lead

**30 December 2026, before this search and the measurements.** We have read the [earlier map](../horizon/), including the three false leads, the current skill and adjacent studies. The shortlist already reflects those readings and our own ideas. This is an internal plan. There is no independent registration, blinding or population sample.

## Keep three possibilities open

What can each individual camera get right while the combined display gets something wrong? Hold one authored intent fixed. Add a second view, then vary a property of that second view or of the join. Look for a failure that disappears in a matched one-view check. Keep a case in which both outputs are intended.

| Route | Candidate failure | Initially plausible control | A reason to retire it |
| --- | --- | --- | --- |
| A | Two cameras briefly behave like one moving picture. A landmark vanishes or repeats where the views meet. | Align a shared reference plane, then change depth or parallax. | In ordinary independent views the same world point can belong on both sides. |
| B | One person's full-view effect changes a pixel owned by the other camera. | Shrink the sampling footprint or change how the effect reads its neighbors. | A static atlas fringe is already covered by [sprite filtering](../../skills/realism-lab/references/pixels.md). Some effects deliberately cover the whole display. |
| C | Two people point at the same place. The mark indicates a different object on the receiving view. | Save a world anchor instead of a normalized cursor. Test depth ambiguity and which side can show the mark. | [Picking](../../skills/realism-lab/references/selection.md) plus the [waypoint tests](../../skills/realism-lab/references/hud.md) may already answer it. A mark can also deliberately refer to a screen location. |

Keep camera and HUD implementation in scope. Exclude player rules, who should receive help, the merits of cooperation, device assignment, audio and the [two-view pose scheduler](../horizon/attention/). Reuse existing coverage if it already tests the same condition and failure.

## Compare source routes

1. Keep the frozen `group` matches in [the earlier headings](../horizon/labels.tsv). Check what each of the five dated records actually says about these **specific proposals**. Use public abstracts or descriptions where available. Retain a connection to shared play even if it supplies no implementation.
2. Ask about an operation. Issue the six queries below separately, using the web search tool at medium response length. Take its first three linked results in displayed order for each, before reading for relevance. Count repeats as slots, mark the same project only once within a route and leave inaccessible results unresolved. Use fewer slots if a result page runs short. Retain the positions and links. Exclude copied text and images.
3. For each slot record whether its public page documents two views on one screen, the operation in the query and an inspectable implementation or specific observed failure. For a technical lead require a primary account such as an original prototype, a developer's account, a technical manual or a first-person report with conditions. A search snippet can lead to a page. It cannot establish an implementation. Derivative tutorials can contribute their own demonstrated work. Do not treat translations, mirrors or multiple posts about one implementation as independent demonstrations.
4. Per route count distinct implementations or reported setups that meet all three conditions. Choose among questions with a remaining gap and a testable one-camera control. Prefer support in both query languages, then more distinct qualifying setups. Break a tie in listed order. Record the effect of dropping one language. If nothing qualifies, report that and pursue the first unresolved candidate with a targeted follow-up. Further sources after selection can refine or contradict the idea. Keep them outside this comparison.

| Query | String |
| --- | --- |
| A1 | `dynamic split screen camera merge transition two players implementation game` |
| A2 | `ゲーム 動的 画面分割 2人 カメラ 結合 実装` |
| B1 | `split screen game post process bleed between viewports implementation` |
| B2 | `ゲーム 画面分割 ポストプロセス 隣の画面 にじみ 対策` |
| C1 | `local split screen co-op ping world marker teammate camera implementation` |
| C2 | `ローカル 協力 画面分割 ゲーム 味方 ピン マーカー カメラ 実装` |

This comparison asks whether a bounded second pass supplies a usable lead. The English and Japanese prompts are parallel probes with different vocabulary. Search rank, the languages and the chosen operations all bias the result. The samples have different dates, sizes and selection mechanisms. Do not estimate precision, trends or the relative prevalence of the problems.

## Set a stop rule before coding

Document a numerical plan for the chosen problem **after** reading the sources, **before** building the fixture. Name an exact shared requirement, a single-view test, a second-view perturbation, a reference calculation and a regime in which no change should be made. Use flat and depth-dependent examples. Change one factor at a time within each comparison. Include both signs or player orders, a boundary tie, a case beyond the calibration example and a control with no detectable failure. Report failures as well as improvements.

Reject the narrow claim of a coupled failure if the one-view measurement already flags every discrepancy. Reject a proposed correction for the declared scope if it erases required information in the negative control. Prefer a useful test or a documented limit over a blanket recommendation. No inference about GPU time, human performance, comfort or any particular game without matching observations.

[Study](README.md)
