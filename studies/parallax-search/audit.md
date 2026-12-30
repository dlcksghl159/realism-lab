# What the camera searches left out

Read the [rule](design.md) before comparing the columns. The search term, script, editorial style and available words change together. These comparisons cannot rank languages or translation quality.

## Substituting one term

Run a single camera query in each edition. Added and lost count **eligible IDs** relative to English, even when the totals match. The lead among decisions ignores deferrals. Deferral itself is the most frequent outcome for every row.

| Term | Eligible / all matches | Added | Lost | Lead among decisions |
| --- | ---: | ---: | ---: | --- |
| English camera | 31 / 43 | 0 | 0 | Detail |
| German Kamera | 33 / 45 | 2 | 0 | Detail |
| Spanish cámara | 36 / 48 | 5 | 0 | Material |
| French caméra | 30 / 42 | 2 | 3 | Detail |
| Japanese カメラ | 33 / 44 | 3 | 1 | Detail |
| Korean 카메라 | 36 / 47 | 5 | 0 | Detail |
| Brazilian Portuguese câmera | 35 / 48 | 5 | 1 | Tie among rig, material and detail |
| Simplified Chinese 镜头 | 27 / 39 | 7 | 11 | Rig |
| Traditional Chinese 鏡頭 | 27 / 37 | 6 | 10 | Rig |

**A term can matter within one edition.** In Simplified Chinese, 相机 found twelve, including nine eligible and five projection checks. 摄像机 found none. In Traditional Chinese, 相機 found none and 攝影機 found eighteen, including thirteen eligible. No zero establishes a missing topic.

Japanese camera added a [billboard facing test](https://dlcksghl159.github.io/realism-lab/library/ja.html?note=n51#results), a [reflection fallback](https://dlcksghl159.github.io/realism-lab/library/ja.html?note=v34#results) and [twig reduction](https://dlcksghl159.github.io/realism-lab/library/ja.html?note=p552#results). It lost [split-screen target recovery](https://dlcksghl159.github.io/realism-lab/library/ja.html?note=p377#results). The English exercise disables camera shake. Japanese describes the screen shaking.

## Look at the disagreements

Both English words missed these seven qualifying notes found by a camera term in another edition. We checked the action in the full descriptions. The order follows the [selection rule](design.md#which-lead-earns-a-second-test).

| ID and example | What the extra word exposed | Test to carry forward |
| --- | --- | --- |
| [p429 · Chinese](https://dlcksghl159.github.io/realism-lab/library/zh-Hans.html?note=p429#results) | Nearest to the camera, in the title alone | Keep both the first target and the first blocker. Try discarding hits before checking roles. |
| [n18 · Spanish](https://dlcksghl159.github.io/realism-lab/library/es.html?note=n18#results) | The tool orbiting the plume | Compare flat smoke with self-occlusion at matched opacity. |
| [n145 · Chinese](https://dlcksghl159.github.io/realism-lab/library/zh-Hant.html?note=n145#results) | 鏡頭 describes a shot | Remove lights used for that shot and walk outside it. |
| [n93 · Korean](https://dlcksghl159.github.io/realism-lab/library/ko.html?note=n93#results) | The camera owns the clipping range | Separate resolution cost from depth stability. |
| [p552 · Japanese](https://dlcksghl159.github.io/realism-lab/library/ja.html?note=p552#results) | The pan names the camera | Compare shrinking twigs with dropping them. |
| [q251 · Chinese](https://dlcksghl159.github.io/realism-lab/library/zh-Hans.html?note=q251#results) | Another pan | Check loss of a thin highlight after limiting history values. |
| [n166 · Korean](https://dlcksghl159.github.io/realism-lab/library/ko.html?note=n166#results) | The two cameras at a cut | Track horizon and apparent size through the handoff. |

**We took the first lead.** A reader requiring explicit camera movement could reject p429. We included projected picking rays. Hiding titles removes that lead entirely. The [Traditional Chinese title](https://dlcksghl159.github.io/realism-lab/library/zh-Hant.html?note=p429#results) kept the implied viewpoint. Even the word *pan* needs a check before building a scene. The two Chinese versions of p552 suggest rotating and translating. Specify the camera transform before treating two runs as matched.

The other editions’ view words added five further qualifying IDs to the two English terms and the eight other camera terms. The full set of eighteen probes matched 130 IDs, 57 of them eligible. These totals use more searches. Keep them separate from the two-query comparisons.

In a follow-up check, we dropped both editions the reviewer helped translate. The remaining fourteen terms still reached 54 qualifying IDs, nine beyond the English pair. **The cabinet lead disappeared.** The first remaining candidate under the same rule would have been the plume. Finding a useful test is partly a consequence of who wrote the text.

## Try to break the result

- **Titles.** Searching only exercises makes the English camera lead a three-way tie among rig, material and detail. Adding カメラ makes it a tie between material and detail.
- **Word boundaries.** Requiring English view to start a word removes 15 entries from the expanded pool. Only one qualified. [p955](https://dlcksghl159.github.io/realism-lab/library/?note=p955#results) tests hand occlusion at seated and standing reach. It survived the original screen through *reviews*. Similarly [Korean 시점 in p307](https://dlcksghl159.github.io/realism-lab/library/ko.html?note=p307#results) concerns timing, so we excluded that test.
- **Reading budget.** At two and eight reads the leading families in the [three primary pools](README.md#the-same-500-tests-in-nine-editions) stay detail, detail and material. At two reads deferrals exceed 86% in all three.
- **Misjoined translations.** A duplicate English camera probe adds no IDs. Rotate its matches through all nonzero offsets within each original topic and it appears to add **5.44 eligible IDs on average**. The same damage to カメラ gives 5.61 against three real additions. A gain can simply mean two lists disagree. This diagnostic breaks the correspondence deliberately. [Alignment counts](alignment.tsv).

## Inspect the data

[Input digests](inputs.tsv) cover LF-normalized design records and the rows used for each edition. English uses ID, topic, title and test. Other editions use ID, title and test. The row hashes exclude headers, use tabs and end each row with LF. The [reader](screen.py) compares the [offline copy](../../skills/realism-lab/scripts/notes.py) to the [English source](../../docs/notebook.json).

In [matches](matches.tsv), T means title and B means body. Rows with neither a hit nor a strict positive are omitted. In [draws](draws.tsv), divide each outcome count and the breadth sum by the number of subsets. In [paired](paired.tsv), cells are joint probabilities. All cells for **one term** sum to one. A dash denotes a pass or deferral. The extra labels `rig` and `photo` identify the two alternative Chinese spellings in the order 摄像机 and 相机 and their Traditional equivalents.

## Try a different shelf

Keep one letter per ID, including a dash for a rejected match. Put only **additional IDs** in the second group. Give repeated versions of an exercise one vote. With four initial notes and one new detail test, two of the five possible omissions turn the material decision into a detail decision. Run this example from the repository root with Python 3.10 or newer.

```python
import sys
sys.path.insert(0, "studies/parallax-search")
from paired import bins, joint

orders = joint(bins("MMD-"), bins("D"))
print(orders["M", "D"])  # 2/5
```

Use at least four IDs in the initial group. The [five letters](design.md#code-the-action-first) can stand for your own questions. If one piece of evidence should be enough to proceed, change the decision rule before comparing searches.

[Back to the experiment](README.md) · [Follow the first lead](cabinet.md)
