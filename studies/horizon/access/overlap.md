# Which leads survive a second reading?

[Outside observations](signals.md) · [Search design](search.md) · [Larger comparison](../design.md)

## A count can hide a useful neighbor

The [field notes](../../../skills/realism-lab/references/field-notes.jsonl) at [817931d](https://github.com/dlcksghl159/realism-lab/tree/817931dc64bf337a83f807f77a4e3e15814a75ac) contain 1,000 distinct IDs. I searched the English exercises after making the [shortlist](signals.md#shortlist-for-comparison-with-existing-work). This second, more specific search differs from the project-wide screen. I also reviewed the 68 titles under `topic=access`, followed related exercises in other topics and checked the neighboring guides and studies.

Each row below counts entries containing **any** of the literal fragments. For notes, join `tag`, `en` and `keywords` with single spaces, substituting an empty string for a missing field. For the 60 guides, use the complete Markdown in `skills/realism-lab/references/*.md`, including links and code. Apply Python's `str.casefold()` before matching. Count each document once per row.

| Fragments | Notes | Guides |
| --- | ---: | ---: |
| `screen read`, `screen-read`, `screenread`, `narration`, `narrated`, `spoken`, `speech`, `announce` | 19 | 4 |
| `pronounc`, `pronunciation`, `phonetic`, `homophon`, `soundalike`, `sound-alike`, `braille`, `nvda`, `talkback` | 0 | 0 |
| `caption`, `subtitle`, `deaf`, `hard of hearing` | 12 | 15 |
| `dwell`, `gaze`, `one switch`, `one-switch`, `switch access`, `assistive` | 8 | 6 |
| `callback`, `revision`, `stale`, `duplicate`, `out of order`, `out-of-order` | 25 | 30 |

The zeros were a weak lead. For example, p603 compares similar glyphs on real controls and p924 checks whether an ingredient stays identifiable when hue disappears. Both offer a useful model for spoken labels without any pronunciation terms. Conversely, “spoken for” in p786 concerns allocation. Searching for gaze also finds eyelids. This is a way of retrieving candidates. It gives no estimate of coverage, demand or novelty.

## Change the test after seeing the work

### Keep the first question and make it harder

- **Already present.** Exercises p384, p765, p970 and p995 cover completion, a narrated change in stock, the end of narration and rapid changes without moving focus. The [access guide](../../../skills/realism-lab/references/access.md#preserve-meaning-across-inputs) asks what a listener can recover. The [locale guide](../../../skills/realism-lab/references/locale.md#change-the-language-while-waiting-for-a-result) and [Reedlight experiment](../../reed/field/) distinguish delayed results from current language. The [history guide](../../../skills/realism-lab/references/history.md) uses revisions to invalidate stale callbacks. Exercise p445 asks which view owns a delayed result.
- **A reference goes further than its exercise.** [Xbox Accessibility Guideline 106](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-106-screen-narration) already advises front-loading key information, stopping previous focus narration, making repeat available and supporting pronunciation. A proposal to do those things would add little here.
- **New question for this collection.** Which distinct objects and values can produce the same completed portion of a label? Can a former visit to the same object supply the wrong value even if the old speech was stopped? Can a guard against duplicate output accidentally disable repeat? The [Brazilian and Spanish examples](signals.md#can-two-distinct-addresses-sound-alike) made us add two independent tests, one of what the words distinguish and another of which request supplied them. A count of complete strings would miss both. Keep the case where a longer spoken name makes a value available later.

### Narrow the caption audit

Exercise p630 compares an authored event and actual audio. The [hearing guide](../../../skills/realism-lab/references/hearing.md#render-and-caption) and [Echo studies](../../echo/) already cover direction, interruption and separate audio and caption paths. Exercise p962 asks which objective gets through a noisy mix. [Beissel's account](signals.md#what-if-the-player-never-knows-a-signal-existed) shifts the next test from *can players read the caption* to *what never reached the caption list*.

Choose a real scene with background conversations. Have one reviewer inventory intended, in-scope exchanges from authored lines, actual triggers and a reference audio capture. Another reviews just the presented alternatives. Reconcile by speaker and occurrence, including when camera motion changes visibility. Also check which cues survive muting and voice limits. Treat a mismatch as a question for the author and players. A staged list with a deliberately missing row could verify the tool but could not tell us which absent lines matter. Reserve this lead for a build with separate records and player review.

### Move repeat costs to a device session

Exercises p903, p912, p936, p957, p969 and p992 already trace single-switch input, gaze handoff, missed selections and dwell setup. The [tea study](../../tea/switch.md) implements a scanning route. Counting focus steps again would be a weak return. Instead use [the two input accounts](signals.md#is-one-more-command-inexpensive) to compare replaying a label through a person's existing profile and through a new game command. Include dwell repeat on and off and a relayout while the pointer is stationary. Watch for a retarget, an accidental second action or a player needing to reconfigure a device. Real setup effort and fatigue remain open.

## What would change the priority again?

Raise the caption audit if a project has separate dialogue, audio and caption records. Raise the device session immediately if a collaborator cannot reach the repeat command. Revisit the speech experiment if a real reader or localized voice produces different omissions, boundaries or collisions. The present choice favors a failure that can be demonstrated cheaply without deciding which information a person values most.
