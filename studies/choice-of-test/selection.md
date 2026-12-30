# Why test the comparison itself?

The [outside map](../horizon/matrix.md) found “user evaluation and adaptation” in three dated streams in each year. The streams changed. GDC and CEDEC recur. A Godot report in 2025 gives way to five CHI PLAY headings in 2026. The same [screen](../horizon/signals.tsv) returned 15 of our 1,000 exercises. A heading count is a way to choose a question. It cannot tell us how often developers get a comparison wrong.

## Trace the lead

We used the `check` rows in the [grouped IDs](../horizon/labels.tsv). We wanted a test a small team could set up, an actual measure of control and a reason to doubt what that measure means. Then we looked outside the matching headings for one observation from play, a contrasting study of repeated use and a task where a miss could have more than one cause.

| What we could read | What it changed here |
| --- | --- |
| [Bokeh Game Studio at CEDEC 2025](https://cedil.cesa.or.jp/cedil_sessions/view/3200) and [Brian Cronin at GDC 2026](https://gdcvault.com/play/1035935) describe testing on small teams. These are the Japanese and English session descriptions. | Keep a single event and a reusable tally. Both talks motivated the scale. Neither description evaluates this test. |
| [CEDEC 2025 on comparing delivery networks](https://cedil.cesa.or.jp/cedil_sessions/view/3166) and [CEDEC 2026 on image review](https://cedil.cesa.or.jp/cedil_sessions/view/3388) also matched. Their Japanese descriptions concern infrastructure and approval workflows. | A shared word such as evaluation brought in unrelated work. Leave both out of the player comparison. |
| [Harteveld and colleagues](https://hcirxiv.org/2026.pacm-chiplay.12/) report uneven descriptions of participant practices in a mapping review covering 384 studies. We read the abstract. | Record which encounters were assigned, what was observed and what is missing. Six scripts tried twice are still six scripts. |
| [Manzoni, Mascetti and Ahmetovic, sections 3 and 5.6](https://manzoni.di.unimi.it/assets/pdf/manzoni2026evaluation.pdf) use a counterbalanced input probe with personalized gestures and separate game tasks. Their probe time includes action and system processing. The paper identifies longer-term use as further work. | Preserve a person's setup, distinguish a wrong command from a short hold and describe the clock endpoints. Our concern is using a repeated comparison for a first-use decision. We make no claim that their method answers the wrong question. |
| [Luna and colleagues](https://hcirxiv.org/2026.pacm-chiplay.17/) describe how guidance could help early and add visual effort later in a multi-session mixed reality exercise study with Deaf and hard of hearing players. We read the abstract. Its title missed the evaluation rule. | First use and return warrant separate tests. The result cannot predict which parcel marker to choose. |

## Pick one change and one rival explanation

[Ben Bayliss's PC accessibility review](https://caniplaythat.com/2022/01/12/god-of-war-pc-accessibility-review-can-i-play-that/) describes the difficulty of reading a warning moving with a character and a small interaction mark against scenery. This is one person's account of one build. [Peacocke and colleagues](https://www.cas.mcmaster.ca/~carette/publications/An-empirical-comparison-of-first-person-shooter-information_2018_Entertainme.pdf) found different results for different information tasks in four shooter experiments. Choose a specific pickup decision before moving a cue between world and HUD.

The [2026 tablet experiment by Chen and Hsu](https://www.jstage.jst.go.jp/article/jsd/10/1/10_1_31/_article/-char/en) crossed two control layouts with three HUD representations. Their abstract reports an interaction on non-shooting tasks. That is a reason to keep separate results for different input layouts. Changing to a controller at the same time as moving the mark would obscure which change mattered.

A faster command could mean the new mark is clearer. It could also mean the slow cases have vanished from a chart of successes. [Yang and colleagues, Procedure and Data processing](https://link.springer.com/article/10.1186/s41235-026-00738-6) report successful response times, timely hit rates and erroneous actions on no-go trials separately in a gamified mouse task. We keep those distinctions. We borrow neither their time limits nor their color mapping. [Xbox accessibility guidance on redundant cues](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103) motivates preserving a non-color distinction and alternative channels.

Order is a second rival. [MacKenzie's HCI note](https://www.yorku.ca/mack/RN-Counterbalancing.html) discusses transfer that depends on which condition came first. A recent [interface evaluation, section 4.2.4](https://dl.acm.org/doi/pdf/10.1145/3839501?download=true#page=20) explains why balancing task order still leaves learning entangled with a feature always enabled second. We try a harder control. Balance the versions themselves and impose exactly equal time savings, then change what is counted.

## An adjacent test that almost travels

[Wolfe, Horowitz and Kenner](https://search.bwh.harvard.edu/new/pubs/WolfePrevalenceNature05.pdf) varied how often a target appeared in an artificial baggage search. Rare targets were missed more often. Those displays stayed visible until a response. Our parcel passes on its own. Keep the fraction of matching parcels and the intervening activity fixed across versions. Changing frequency deserves a fresh comparison.

[Fleck and Mitroff](https://mitrofflab.weebly.com/uploads/2/3/4/2/23421944/07_fleckmitroff_psychsci.pdf) let observers reverse a previous answer and found many errors could be corrected. [Rich and colleagues, experiments 3 and 4](https://search.bwh.harvard.edu/new/pubs/PrevalenceRichEtAlJoV08.pdf) show that effects depend on search and response demands. A missed pickup alone cannot locate a reading failure. In a game with undo, log initial commitment and later recovery separately. Avoid inferring a “didn't see it” rate from either.

## What the shelf already covers

Our [playtest guide](../../skills/realism-lab/references/playtest.md#test-with-people) already separates first exposure, practice, and repeated attempts. The [rail handoff](../line/handoff.md) does this for two views of a puzzle. [Cue scheduling](../horizon/attention/) measures which signs can reach a pose. [Picking](../choice/) already counts accidental actions on blanks against their own denominator.

We ran `notes()` from the [map script](../horizon/screen.py) and checked the matching IDs against [the English exercises](../../docs/notebook.json). The 15 include p308 on animation evaluation and p857 on morph weights. Reading outside that set recovered p331 on experience, p341 on world and HUD placement, p403 on prior lessons and p977 on preserving a setup. We reused these questions. We did not find a worked example there of an order-balanced reversal at a deadline under a common time shift. That narrow gap led to the [plan](plan.md).
