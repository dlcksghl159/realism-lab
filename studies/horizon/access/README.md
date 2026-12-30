# Which gauge did the voice just describe?

Select B4 on a grid. Move away, then come back. Its reading changed from warm to cold. The highlight is correct, the panel says *cold* and the voice says *B4, warm*. Even a check that matches the spoken address to the selected object passes.

This study follows two failures. A late reply can describe a **previous visit** to the right object. A timely reply can stop before it says the **one word** that distinguishes two objects. Both survive a test that simply checks every control has a label.

[Outside observations](signals.md) · [What the collection already covers](overlap.md) · [Experiment design](plan.md) · [Results](results.md) · [Try it on a build](field.md)

## How the question changed

The [search](search.md) started with how players obtain information by ear. A [Brazilian developer's account of two similar column names](https://www.blog.fernandozamboni.com/2026/11/29/01/36/o-verificador-ganhou-ferramentas-novas-o-xadrez-aprendeu-a-soletrar-e-chegou-o-dama-acessivel/) suggested a test of distinguishability. A [Spanish guide describing duplicate output during translation](https://www.tiflojuegos.com/forum/guias-walkthroughs-y-tutoriales/780/guia-completa-de-como-jugar-audiojuegos-japoneses-en-espanol/?p=1) added a second problem. Repeated words can mean an unwanted echo or a deliberate request to hear something again.

The [1,000 exercises and nearby guides](overlap.md) already suggest checking narration on a changing item, comparing similar glyphs and invalidating callbacks. So we combined those questions. What information actually gets through **from the right request**, and how many different objects remain consistent with it? The late replies below are an invented stress case. Neither account establishes their frequency or cause.

## The same object can be stale

The fixture has four addresses, B4, D4, B7 and D7. Each gauge can be warm or cold. A label takes seven arbitrary time units. The column and row each take one, the value takes two and the word *gauge* takes three. All ongoing narration stops on a focus change. An accepted reply starts speaking immediately and interrupts anything still playing.

| Time | What happens on a return to B4 |
| ---: | --- |
| 0 | A new visit begins. The current reading is cold. |
| 2 | The new reply starts. |
| 4 | The column and row have finished. |
| 5 | A delayed reply from the earlier visit arrives. A check of the address accepts it and cuts off the current value. |
| 6 | A check of the visit would have let *cold* finish here. |
| 9 | With just the address check, the earlier *B4, warm* has now finished. |

In [10,368 matched schedules](results.md#which-reply-got-through), 1,296 revisited an address with a changed value. Checking just the object let the former value finish in **960 of those 1,296** cases. Checking the visit blocked all of them. The fixture deliberately includes many late replies. These counts describe the chosen cases.

## A repeat is also a new request

A second copy of a current reply belongs to the same visit. Let it restart playback and it can cut off the player's own replay. In the fixture that replay starts at 20 and finishes at 27. [Moving the duplicate](results.md#move-one-duplicate) to any integer from 21 through 26 interrupts it. At 27 the replay has already finished.

| Guard within the visit | Full matching words after the replay request | The requested replay itself finished |
| --- | ---: | ---: |
| Accept every reply for this visit | 10,368 | 6,912 |
| Suppress the same text throughout this visit | 0 | 0 |
| Accept each current request once | 10,368 | 10,368 |

The first row exposes a test failure. A transcript search credits the right words even when a duplicate cut in and started the phrase over. The second row silences intentional repeats by construction. In this simple scene a flag reset for each new request suffices if the host also rejects late responses to earlier requests. The [field procedure](field.md#trace-the-request) shows what to log.

## How many labels still fit?

Assume the appropriate reply got through. Stop at a chosen time and keep only the completed words. Group all possible labels by that prefix. A group of one identifies the object and its current value. A larger group can still identify an object if all its members describe that same object.

With one gauge per address, **B 4** identifies a gauge, but two values still fit. **B 4 cold** identifies both. If the observer receives the same symbol for B and D, even **? 4 cold gauge** leaves two possible objects. No decoder using this transcript alone can distinguish them. Real listeners may have partial sounds, landmarks, positioning or memory that this test excludes.

Try an optional column word, *Birch* for B or *Drift* for D. Give that word three units. Keep the value ahead of the role for this comparison.

| What the observer receives | Short letter, unique pair out of 384 | Longer word, unique pair out of 384 |
| --- | ---: | ---: |
| Every completed token stays distinct | 264 | 216 |
| The two short letters collapse to one symbol | 0 | 216 |
| The two row numbers collapse to one symbol | 0 | 0 |

The second and third rows are deliberate faults. They simulate exact information loss. We measured no speech confusion or intelligibility. The longer word helps only when it preserves the missing distinction. Its extra duration can postpone the value. [Vary the duration](results.md#give-the-column-word-more-time) before picking a name.

### Check the arithmetic

Each of the eight labels starts at one of three offsets, 0, 2 or 4. Observe at each integer from 1 to 16. That gives 384 probes. If the last necessary token finishes at cost `c` after a start at `d`, there are `max(0, 17 − d − c)` successful probes for that label and start, provided the complete code is unique.

For a letter and a value before the role, `c = 4`. The three starts give 13, 11 and 9 probes per label. Multiply their sum by eight to get 264. For the longer word, `c = 6`, giving 216. These are repeated observations of deterministic schedules. There is no sampling of people or probability model for deadlines.

## Break the preferred word order

With only gauges, moving the value ahead of the role raises unique pairs from 192 to 264 of 384 for the short labels. Now put both a gauge and a valve at every address. Either can be warm. **B 4 warm** leaves two objects possible. In this scene either order identifies the complete pair in 384 of 768 probes. Giving the role first identifies the object alone in 480 probes, compared with 384 when the value comes first.

This is a reason to inspect **which alternatives coexist**. A field that was constant on one screen can carry the only difference on the next. The fixture's role is the physical kind of instrument. A real control also has an interaction role that must remain available.

## Reproduce

From the repository root, use Python 3.10 or newer. The check reads the recorded tables, recomputes both experiments and compares the grouping results with the closed form. It exits with an error on disagreement. It needs no packages, audio device, network or write access.

```sh
python -S studies/horizon/access/check.py
python -S studies/horizon/access/check.py --rows callbacks
python -S studies/horizon/access/check.py --rows labels
```

The optional CSV streams go to standard output. In the first, `first_key` is the earliest completion of a correct address and value from the current request before replay. A blank time means the event did not occur. In the second, each row contains one prefix and all labels that fit it for that scene, timing and layout. The main tables count labels in each group, so a group of four contributes four probes.

[Original code under MIT](../../../LICENSE) · [Original writing and results under CC BY 4.0](../../../ATTRIBUTION.md)
