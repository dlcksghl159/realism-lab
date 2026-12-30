# Where the readers drew the line

Two AI readers rated the same [195 cards](deck.tsv). One read cases F01 to F18, the other in reverse. Inside each case they saw the same shuffled order. We supplied the local request, an English minimum need, a check and a counterexample. We withheld the search words, method, rank, destination and each other's answers. A card's tone could still suggest its origin. Both readers came from the same model family.

The [first reader](orange.tsv) gave 7 direct, 28 partial and 160 off target. The [second](spruce.tsv) gave 6, 31 and 158. They agreed on 6 direct, 27 partial and 157 off target. Agreement is dominated by easy misses. The following five differences keep both original grades. This review happened after the grades were fixed.

| Card | Case | Grades | What the test leaves open |
| --- | --- | --- | --- |
| R054 | F10 | P / X | The start of movement can reveal a discontinuity after aiming. We need the signed angle **during** aim. A wrong left turn still passes. |
| R067 | F13 | D / P | A thin stroke on a slanted panel tests edge filtering. A straight dialogue baseline at two scales, with an edited accent, may take another path. |
| R123 | F14 | X / P | A one-switch flow can lose focus and recover. It can still reset to the wrong option after an empty click. Count one Down and one confirmation from a known item. |
| R046 | F16 | X / P | Logging the direction when the action runs can reveal an old value. Three updates before a draw leave out the second finger's release. |
| R152 | F16 | X / P | Counting accepted commands separately from feedback can reveal a double horn. It will miss a frozen steering angle unless the first finger turns again. |

The difference on R067 changes the score for optional partial note search. Orange finds a second direct result there, Spruce finds one. The primary decision stays the same under either reader.

## What even a direct result omits

| Card | Useful observation | Still to check |
| --- | --- | --- |
| R068 | Recognize a shape change without color | Transfer from reticle to berry, at play zoom against leaves. |
| R034 | Rebind part of a chord and check every input context | Confirm the cabinet exposes that action and honors a saved setting. |
| R039 | Measure the sole relative to its support | Check two static landings and make sure the jump arc stays the same. |
| R119 | Compare first visible contact to collision time | A constant foot offset can survive after the timing matches. |
| R150 | Check active rectangles against visible controls | Try both lower corners after the phone aspect changes. |
| R023 | Compare rasterization of changing labels at two display densities | Retype an accented line at native and double pixel size. |

## What a longer search found

A third AI reader had the cases and criteria and could follow concepts across English guides, notes, source code and studies at [the frozen revision](https://github.com/dlcksghl159/realism-lab/tree/0306c39bf116f034b830458e8cd3d6217ce814c9/). It had no rankings or grades. In the [inventory](inventory.tsv), `test` means a concrete first observation could be recovered with that broader access. `component` means the reader could assemble pieces and still had to design the deciding trial. The last two columns name the unresolved question and a proposed experiment. The codes `p385`, `q295` and similar IDs refer to [field notes](../../skills/realism-lab/references/field-notes.jsonl).

That reader had more time, more documents, two references per case and a different task. Use this as a list of leads. It cannot estimate how many useful results the three-item search missed. A different reader might put the dividing line elsewhere. For instance the existing menu guide asks for the first command after focus changes. It takes an added empty click to reproduce F14. A foot measurement on a moving support in F08 also requires adaptation. Keep both the proposed change and the observation visible when reusing either one.
