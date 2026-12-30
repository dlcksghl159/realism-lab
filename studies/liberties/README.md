# Would you keep the awkward pose?

An archer looks almost folded in half aiming down and behind. One reader would change the pose to clear the bow. Another wants to know which shots the game must allow.

[The animator explains why the pose exists](https://cgworld.jp/article/202305-blueprotocol1.html). A player needs to aim below the character while the legs keep moving. The team accepted some overlap to protect that action. **Before correcting a pose, sweep the action it makes possible.**

Try that with our [runner and lamp](../low-aim/). The same 135° chest turn can put the spot in the center of a mark or 180 mm beside it. A joint limit alone cannot tell these pictures apart.

[![A runner points a lamp at a mark. Four overhead views show a parallel beam missing and a lamp swivel restoring the spot.](../low-aim/lamp.svg)](../low-aim/)

## How we chose what to investigate

We used to start many of these studies with a report of something going wrong. This time we went looking for decisions people made **on purpose**. What if there is a reason to keep an impossible pose, a second light or a panel that opens early?

Three AI searches started with movement, lighting and controls. They brought back 18 public first-hand accounts from 44 recorded leads. We mixed in six earlier accounts of reported problems. Two fresh AI readers used [the skill at the time](https://github.com/dlcksghl159/realism-lab/tree/d39a7fbeb63499f73d1623263493a37f57faaed1/skills/realism-lab) in opposite reading orders.

1. Read a short effect. Record the first thing the skill would recommend, where it comes from, one test and something that must keep working.
2. Keep those answers. Now reveal the source, method, purpose and limits. Decide again. Propose two versions of the same situation, one that delivers the intended result and one that fails. Does the guide already explain how to separate them?

On the 18 deliberate choices, the first readings gave **20 requests for intent, 15 recommendations to preserve and one to change**. The one change was the shot above. The readers agreed on 14 cases. All four disagreements involved asking for the aim. Neither reader chose Gap. No card received both a preserve vote and a change vote.

After the reveal both readers kept all 18 choices and would address all six reported problems. That is an easy distinction once the explanations give away the answer. More useful is what the readers could **test**. On five choices both found a distinguishing check. On nine both needed more work. They split on four. Even within a pair, the tests could differ.

![All 48 initial votes and the number of direct checks found on each card. One vote calls for changing a deliberate pose. Both readers want a more specific test on every movement card.](choices.svg)

A concrete example of the split is the dark cave. Both readers found the instruction to toggle a special light. One asked whether the highlight would move. The other wanted to know whether a player could identify the material. We could test where the signal went and which surface received it. The question about people remains open.

## Which cases got a scene?

We followed [inspection order](screen.md) within each search. We accepted a split as an invitation to try to defeat the existing test. This was our judgment after reading the responses. A rating of partial alone does not establish a missing test.

| First eligible lead | What an existing check can pass | What we added |
| --- | --- | --- |
| [A03 · Aiming down](../low-aim/) | The prop points parallel to the intended ray. Both endpoints hit. | Project from the actual socket. Cross the mark and inspect the poses between keys. |
| [B02 · Metal in a cave](../lamp/) | The brass reflection moves and matches pixel for pixel. | Track the neighboring lacquer. Try a second amber reflection and an equally bright neutral one. Repeat at 1/8 size. |
| [C14 · An early choice](../second-order/) | The first panel predicts, corrects and retries correctly. | Tap while it is open. Refuse the first request and open the **same** panel again. Check which visit owns the old tap. |

For C01 the guide already tests the last tick of jump grace and the next. For C10 it has a way to check the preview distance and character framing. We kept those passages and went on to C14. We did not rank later cards against the three selections.

[![Four pairs of floats. The brass glint is the same in three views. Only one repeats the amber glint on the dark float.](../lamp/floats.png)](../lamp/)

[![A tap to light one tower can light its neighbor after an earlier request was refused.](../second-order/harbour.svg)](../second-order/)

## Three follow-ups

After reading all the cards, we picked three ways an apparently good result can hide a change in intent. These are later questions. They leave the selections and votes above intact.

- [Turn the chest while a rear mark is close](../behind/) · A03. Each endpoint works. Which path between them will keep the spot on target? Rotate the whole export and check again.
- [Keep one violet shadow](../painted-shadow/) · B07. Ordinary lighting matches almost the whole picture. Is the one color the artist asked for still there? Slide the shadows through the same pixel.
- [Change just the scoring camera](../apparent-hit/) · C17. Counting all the points gives an exact match. Did the right shot earn each one? Try the two controls in reverse order.

[![Two versions of a courier. Only the one on the right keeps violet under two shadows.](../painted-shadow/crossing.png)](../painted-shadow/)

## Would we learn the same lesson from a smaller set?

One venue accounted for eight projects. A single reader flagged six effect descriptions as offering clues. The other flagged none. We removed all six together. We also grouped publishing venues, treating itch.io as one venue even when the authors were independent. There were no repeated projects or credited teams among the 18 to remove.

The first three vote columns count **two votes per card**. The last two count **cards**. A split on coverage belongs to neither of the last two columns.

| Kept set | Cards | Ask | Preserve | Change | Both need more | Both find a check |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| All deliberate choices | 18 | 20 | 15 | 1 | 9 | 5 |
| Without flagged clues | 12 | 20 | 3 | 1 | 6 | 2 |
| First per venue | 9 | 14 | 3 | 1 | 5 | 0 |
| Remove clues then keep first per venue | 9 | 15 | 2 | 1 | 5 | 0 |
| Omit itch.io | 10 | 16 | 3 | 1 | 5 | 1 |
| Earlier problem reports, separately | 6 | 4 | 0 | 8 | 0 | 5 |

Choosing one project per venue allows **32 different sets**. In eight of those no card has two direct ratings. In 16 sets one card does, and in eight sets two cards do. Leave out CGWORLD and even the one vote to change a deliberate choice disappears. Keep the source of a hard example next to the result. A blanket rule about how often agents would change good work would rest on very little.

Here the publication mix matters to the work itself. Four of the six motion cards came from itch.io and prompted only general advice in both readings. Removing that venue makes the entire group of four disappear. For a team working on drawn jumps those examples are worth investigating even if a balancing rule passes over them.

## Audit the choice

- [Plan](plan.md) and [reading instructions](reading.md) · [Searches and exclusions](screen.md) · [First-hand accounts](sources.md)
- [24 cards and reveals](effects.tsv) · [96 readings](readings.tsv) · [Offline checker](check.py)

Run `python -B -S studies/liberties/check.py` from the project root. It checks the shuffle, source rows, passage headings, vote totals, exclusions and diagram without going online. The TSV groups responses by lead. Lake first saw cards 01 through 24. Sand saw them in reverse. The code checks that passages are still locatable in the current skill. Use the pinned revision above for the exact wording the readers saw.

The searches shared a model and were directed by us. We opened every kept source to check the passage. The readers received summaries and links, without browsing. We revealed the method and purpose together. Readers could recognize familiar techniques and their first answer could shape their second. The reports come from another search. A direct rating here concerns the pair **proposed by that reader**. It can differ from a [full request test](../find-it/). We did not measure human preferences or the success rate of agents editing real projects.
