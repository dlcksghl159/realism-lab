# Who asked the hand to come back?

[Our first collection of drag tasks](../paths/) left an awkward hole. We had made up six out-and-back movements to see if the choice of cutoff could change. Where could we find a person **asked** to make one?

An inventory example gives this question two endings. Pull an item from its socket and put it straight back. The designer might want the menu to leave it alone. Thread a cord round a peg and bring the end home. A beautiful return can complete that job. Saving only the release can erase the very thing that distinguishes the second action from a tap.

## What changed the search

We first looked for short travel and fine adjustments. Search terms included `"slider task" "mouse movements"`, `"short swipes" "dataset"`, `site:zenodo.org "drag" "touchscreen"`, `site:osf.io "pointing" "dragging"`, `터치 드래그 이동시간 작은 크기`, `フリック入力 タッチ座標 データセット 公開` and `点击 滑动 误触 运动特征 长指甲`. A second reader looked beyond pointer studies. The useful shift was from **where can we find a short drag?** to **what kind of instruction sends the hand back to the same place?**

[Bergner et al.](https://arxiv.org/pdf/1110.2520#page=4) supplied a concrete scale. Six intervals on a digital slider 75 mm long with 128 levels cover about 3.54 mm if the centers span the full length. The study recorded slider values. A stationary value could hide movement within a step or perpendicular to the track. A [Tsinghua thesis abstract](https://newetds.lib.tsinghua.edu.cn/qh/paper/summary?dbCode=ETDQH&sysId=281885) raised a separate question about how long nails change tap posture. Keep that for a reach check. Neither gives us the instructed return with its full path.

The following notes describe what we could establish from the linked pages. The search was targeted, with leads shared between readers. These are **screening decisions**, not a census of available data. We did not extract paths from rejected sources.

| Candidate | Why it looked useful | Why we kept looking |
| --- | --- | --- |
| [Fitts drag task](https://www.yorku.ca/mack/ExperimentSoftware/javadoc/ca/yorku/cse/mack/fittsdraganddrop/FittsDragAndDropActivity.html) | Directed drags with known targets | A sequence can be discarded if travel toward a target falls below half the required distance. Check the rejection rule before asking for undershoots. |
| [DragOn](https://huggingface.co/datasets/Hcompany/DragOn) | Sliders, rotation and selection | The published start and end boxes are useful for judging destinations. We need sampled travel between them. |
| [BrainRun](https://www.mdpi.com/2306-5729/4/2/60) | Games with taps and swipes | Each tap contains just one list entry. The task record cannot give us the excursion within that tap. |
| [Freihaut et al. recorder](https://github.com/Freihaut/Freihaut_et_al-2021-Study_Files-Mouse/blob/master/Experimental_App/src/KeyboardMouseTracker.js#L100-L106) and [MiniWoB recorder](https://github.com/Farama-Foundation/MiniWoB-plusplus/blob/master/miniwob/html/core/record.js#L25-L35) | Real code defining the event stream | The first listener list has moves and clicks. The second has down and up. Neither list supplies the complete down, move and up sequence we wanted. |
| [SapiMouse](https://www.ms.sapientia.ro/~manyi/sapimouse/sapimouse.html) and [Cursor Streams](https://huggingface.co/datasets/Cianmcnally/cursor-streams) | Dense coordinates | We could not assign a return request to each movement from the published field definitions. The latter explicitly marks some presses with missing releases. |
| [Quick, Draw! raw format](https://github.com/googlecreativelab/quickdraw-dataset) | A prompt and timed strokes | The category tells us what to draw. A person can draw the same shape with several separate strokes or one loop. |
| [How We Swipe](https://luis.leiva.name/web/docs/papers/shapewriting-mobilehci2021-preprint.pdf#page=18) and [recorder](https://github.com/luileito/swipetest/blob/master/js/main.js#L218-L293) | Letter sequences can ask for a return | We could read the study and code. We could not inspect the [archive link](https://osf.io/sj67f/) through the research reader. Its availability elsewhere remains open. |
| [AITouch](https://data.mendeley.com/datasets/9v7bxv3dcc/1) | Touch data and processing code | The listing specifies CC BY-NC. We also could not inspect the linked code or paper in that pass. We prioritized an openly reusable source with a verifiable schema. |
| [Glasgow touch modulation](https://researchdata.gla.ac.uk/247/) and [ChildCIdb](https://github.com/BiDAlab/ChildCIdb_v1) | Further leads on gesture variation | The first archive says consent prevents reuse. The second requires a signed application. We stopped at the catalog pages. |

## A different denominator

[Swipe typing](https://arxiv.org/pdf/2606.25247#page=7) offers an unusual advantage. The prompt names the first and final key **before** the motion. Count every eligible path with that prompt, even if the finger misses a key, never travels, or never returns. Selecting paths by how far they finish from the start would make the question circular. We [wrote down the split and the radius](before.md) before computing the [counts](README.md). The second collection tests how fragile the result is to a different collection procedure. Both come from FUTO.

## What to take back to a game

Write the expected action for each row before testing. Give the same trace two different tasks.

| Keep fixed | Change | Inspect at normal speed |
| --- | --- | --- |
| Start and release | Stand still, travel out and back, then circle the peg | Does the preview acknowledge the middle of the path? Which effect survives release? |
| All coordinates | Finish the loop, return the item, then interrupt the touch | Check for the correct commit, restoration and cancellation. A travel flag alone cannot make those decisions. |
| Intended route | Omit the middle sample, or deliver the only crossing on release | Show what the game can actually know. Try an explicit finish or a selectable target if a missing sample changes the action. |

The typing evidence earns the **return** a place in the test. It supplies no game-sized radius and tells us little about a tiny accidental slip. The missing comparison is still a task that asks for matched short taps, corrections, cancellations and completions on the same surface, with the full path retained even after failure.
