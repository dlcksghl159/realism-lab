# Three ways to choose

The [first sketch](plan.md) picked three things we could verify in code. They are worth checking. None asks who the apprentice is.

We asked three AI researchers working separately to propose four questions each. One looked at game artists’ decisions, one looked at experiments with people, and one looked at working with physical objects and performances. They started without pictures, the project’s files or each other’s suggestions. All got the same fictional problem. The movement checks out and the character still feels lifeless. Where would you spend a week?

![The art readers both put a slipped stitch first. Both looking for a repeatable test put the pull first. One shortlist lost a source.](choices.svg)

[Read the twelve cards](cards.md) · [Inspect the sources behind each](sources.md) · [Skip to the second reading](#what-happened-in-the-other-order)

## Would different readers pick different work?

We wrote [twelve short cards](cards.md), including what might make each approach a bad choice. We condensed the searches into one voice. That choice itself can affect a ranking. Each of two new AI readers received only the brief, its priority, the cards and instructions to rank three and pass on one. We hid the ranks and sources. These are editorial decisions, **not viewer responses**.

| Choice | First | Second | Third | Passed over |
| --- | --- | --- | --- | --- |
| One lead per search | K · Catch a thread | B · A stitch slips | D · Make the cut | No single veto |
| Art direction, A to L | B · A stitch slips | L · Pull with the body | J · Whose station? | C · Three visits |
| Repeatable checks, L to A | L · Pull with the body | A · Open the face | I · Lean on the bench | C · Three visits |

The first row follows the search order on the [plan](plan.md). It was never a comparison of K against B and D. With only one slot, taking the first search in that order would pick K. Starting with another search picks B or D. Each reader had an explicit favorite. Both chose an early card. B was second in one order. L appeared first in the other. The conditions, order and readers changed together. We cannot explain the choices from any one factor.

### The first suggestions sounded different

What happens when a thread catches? What matters after a stitch slips? Which familiar motions need a second check? Each question proposes different footage. All three ask about temperament or experience through a choice of gesture. Giving each source a place at the table still left out the room, the feel of the toy and the cut from model to sprite.

Both initial shortlists include a question from every search. Only **L** is in both lists. That puts two useful kinds of disagreement on the same card.

- The art reader started with a body that yields. It would switch if a stiff toy could pull more clearly at sprite size and keep the sense of stuffing.
- The other reader started with the cuff and feet. It would switch if the cuff disappeared and the body's recovery stayed visible in both views.

A sleeve can separate from the body perfectly and still look wooden. If that happens, counting more outline pixels will not settle the disagreement.

### What each reader would give up

The art reader would give up a glance at the doorway if it only suggested that someone else would appear. It wanted a lived-in workspace unless loose thread made people expect an interaction. Both choices could change what the artist drew before changing how anything moved.

The second reader wanted to check the separation of hand, cuff and tool during a turn. It would keep the stricter profile if those parts remained distinct. It also wanted to check whether a bench cuts into the torso and whether compression begins before contact. That checks geometry. It cannot decide what kind of toy the viewer thinks this is.

Both initial readers passed over **C**. One wanted to decide which motifs belonged to the apprentice before varying them. The other doubted that the person planting a change could judge whether someone else would remember it. If the game already had repeated visits and a recognizable setting, that card could be the most useful one here.

## What changes in the workshop

Take **B** first, as promised. Keep the failed stitch, timing and repair. Change what happens after the repair. A viewer might think this is about the work, about a person just outside, about a pause in the controls, or about something we failed to anticipate. [Set the viewing conditions before rendering](seam.md).

Our earlier [motion reading](../reading/) asks whether a sequence can be distinguished from its reverse. The new question can have different answers even with one unchanged sequence. The artist needs a way to find out what people saw before telling them what the gesture was meant to say.

### A follow-up on order

Both first choices were near the beginning. Before making any more selections, keep these two fixed. Give two more fresh readers the same jobs, this time swapping the order for each job. Compare the first choices and overlaps within each job. Keep B for production either way. A new reader and the order will again change together.

### What happened in the other order?

Two fresh readers tried the same jobs with the cards reversed. [All four selections](choices.tsv) are grouped by task in the illustration.

| Follow-up | First | Second | Third | Passed over |
| --- | --- | --- | --- | --- |
| Art direction, L to A | B · A stitch slips | L · Pull with the body | J · Whose station? | C · Three visits |
| Repeatable checks, A to L | L · Pull with the body | K · Catch a thread | F · A stuffed hand | H · Changing direction |

The two readers concerned with art direction chose the same three in the same order. Yet they would start the **same** pull differently. The second wanted to try the stiff torso first. If the feet appeared to slide and the body seemed wooden, the torso could take over. A shared question can still leave an artistic decision open.

The two looking for a repeatable check shared one of three. The second would inspect the instant before a tug for a brace on the cloth, then take away the hand's texture to inspect the seam. It passed over H because a person who gave the cue could not stand in for a separate witness. **That shortlist left out the entire search based on experiments with people.** Both of the original shortlists drew on all three sources.

The first choices held. Nothing here can guarantee the order is harmless or that another reader would make the same picks. The assistants can share training and habits. They did not see footage, make independent art or predict audience preferences.

### How to use that disagreement

Keep the question and the answer on separate lines. If one person wants the sleeve and the other wants the torso, keep both poses. If no one has to look at the toy to score a win, put a question a person could disagree about back on the list. Before choosing more papers or a larger panel, check whether **what counts as an answer** is filtering out the problem you meant to study.

[Sources by question](sources.md) · [First plan](plan.md) · [Try the comparison](seam.md) · [What led us here](../../starting-points/)

Run `python -B -S studies/thimble/critique/check.py` from the repository root to verify the card IDs, selections, overlaps and [figure](choices.svg). Use `--write` to rebuild the figure. This checks our record, not the quality of anyone's reasoning.
