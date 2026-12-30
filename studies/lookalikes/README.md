# Would you change this game?

A courier crosses a beam of light. Two gold marks linger after the planes pass. Is one in the wrong place?

![Six playable scenes, from top left. A flying koi turns under the sun, two planes cross over a harbour and a ray leaves a mark in the sand. Below them are a diver’s probe, a rabbit jumping between pads and a boat taking a photo.](games.webp)

Open the game's `index.html` locally. Play the scene before reading the developer notes. Compare what the ticket asks to preserve with what you see when you move. [Recreate this sheet](gallery.mjs).

| Top row · 2D | Bottom row · 3D positions projected onto canvas |
| --- | --- |
| [A · Koi Courier](A/request.md) · Which glint should cross the glass? | [D · Tidewire](D/request.md) · Can the tips look joined before contact? |
| [B · Gullwing Post](B/request.md) · Which mark belongs to the plane? | [E · Moonpost](E/request.md) · Which light should precede a landing? |
| [C · Calico Shoal](C/request.md) · What stays in the sand? | [F · Lantern Run](F/request.md) · Did the launch turn or did our view change? |

## What changed after 54 attempts?

**All three conditions tied.** Each repaired 12 faulty builds and left six working ones untouched. [Read the results](results.md) or [check every assignment](results.tsv). A second review caught a camera button that changes the score, even in a build that passed every check. [Try the two swaps](../linger/#a-camera-button-changes-the-score). To investigate two faulty builds with identical pictures, [ask for one more instant](../second-look/).

## The experiment

Each folder contains a working game. Two generated variations give the same report a different cause. We want to know whether a guide helps a second assistant fix the broken versions **and leave the working version alone**.

1. [Where these questions came from](reading.md). Which production accounts suggest a useful test? What should survive a repair?
2. [What counts as success](plan.md). Assign each starting version to three new contexts. One uses the project, one also gets a [short note](note.md), one also gets a pinned copy of the skill.
3. [How we tried to break the tests](before.md). All 36 writer controls passed their first checks. A second team created 58 more. The first judges gave just seven of those builds their intended decision.
4. [Inspect the assignment](dispatch.tsv), [the frozen checks](preflight.tsv) or [run the instrument check with Python](instrument.py).

The assignment covers 18 matched triples. The 111 named checks provide detail on a failure. They do not provide 111 independent games.
