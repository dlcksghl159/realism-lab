# Can the test tell a defect from a design choice?

These are checks on the **tests**, before asking anyone to fix a game. Read the [study plan](plan.md), [source trail](reading.md) and [brief](build.md) first. We put the project files, checks, expected decisions and assignment order in Git before the first attempt. We know the clean path. Solvers get just one project.

## The control set was too easy

We started with six independent game writers, one per family. The writers supplied a good scene, two distinct faults, a valid alternative, and two ways to ruin the picture. The six judges made **36 of 36** expected decisions on those builds.

Then three reviewers in fresh contexts took two games each, A and D, B and E, C and F. We asked them to inspect the player-facing project first, then try to find a working variation that the judge would reject and a real regression it would accept. They developed additional examples and revised the checks. We also wanted to know whether a different way of presenting the same picture would break a test.

**The first judges made 7 of 58 expected decisions on those additional builds.** A working version could render to an offscreen canvas, then present the finished image with a bitmap renderer. A judge that asked the visible canvas for a 2D context would get `null`. All six suffered from that mistake. It is one shared mistake exercised six times.

| Source of build | Expected accept | Expected reject | False accepts | False rejects | Capture errors | Correct on first / revised |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Writers | 12 | 24 | 0 | 0 | 0 | 36 / 36 |
| Review | 19 | 39 | 38 | 7 | 6 | 7 / 58 |
| Combined | 31 | 63 | 38 | 7 | 6 | 43 / 94 |

The revised checks handle all 94 examples. The reviewers selected hard cases after seeing the tests, then adjusted the tests using these very examples. This is a repair log. It gives **no estimate** of the real frequency of bad grades, no independent validation of the final judges and no results about the skill. Writers, reviewers and later solvers are assistants, with shared training and tools. A new reader can challenge any expected decision.

## What changed?

Each title links to the player’s ticket. The writers' `notes.md` describe the original checks and limits. Read the review changes here and in the linked code before interpreting a tolerance. The revised judge is authoritative for this run. The [first judges](first/) remain available.

| Game | Example of what the first test missed | What the revised test checks | First → revised |
| --- | --- | --- | ---: |
| [A · Koi Courier](A/request.md) | A single bright streak could replace two distinct marks. A slight shift of a real dot could lose credit. | [Find the glass, then separate the dot and the crescent](A/judge.mjs). Also check the painted cheek. | 7 → 12 of 12 |
| [B · Gullwing Post](B/request.md) | An award could follow the correct plane in a held replay and the wrong one after resuming. | [Resume the flight](B/judge.mjs), try both sides of the delivery window including ticks 148 and 149, and check the live controls and marks. | 7 → 17 of 17 |
| [C · Calico Shoal](C/request.md) | A faint extra cast could stay behind. A just-in-range dive could fail. | [Compare the sand with the earlier bed](C/judge.mjs), check the exact radius, keep intentional imprints and time the bubbles. | 7 → 15 of 15 |
| [D · Tidewire](D/request.md) | An apparently useful repair could round a half-step down or reopen a seated connection on another coarse step. | [Probe the rounding boundary](D/judge.mjs), continue past contact, reverse the approach and watch the sonar and result separately. | 8 → 17 of 17 |
| [E · Moonpost](E/request.md) | A bulb could light a tick early when a jump barely cleared the height threshold. | [Compare adjacent ticks](E/judge.mjs), both edges of a perfect score, a splash and a real pointer release. | 7 → 16 of 16 |
| [F · Lantern Run](F/request.md) | A deck camera could track the water below the flame. A photo score could drift after the shot. | [Trace the pivot to the burner](F/judge.mjs), compare the score numerals after several exposures, try reverse starts and the buttons. | 7 → 17 of 17 |

An earlier writer test in C had already exposed a different trap. A clean northbound pass still had bubbles at the first sampling time, 24 ticks. The writer waited 35 ticks to outlast a 34-tick effect before freezing the first judge. Waiting longer is appropriate for that question about a *lasting trace*. Waiting would defeat a question about first contact. The “first” column above starts after initial writer debugging.

The judges now copy the canvas into a separate 2D surface. When a held frame may be presented on the next paint, the test allows that paint. Images are sampled at nominated landmarks with tolerances for the supplied art and fonts. A bitmap alone misses CSS overlays, screen-reader output, presentation latency and some variations in how a player sees a composite. Even a passing scene can contain a bug between samples.

## Freeze and run

Use the recorded Node 22.17.0, Playwright 1.58.2 and Chromium 145.0.7632.6 on Windows 11 for the closest match. The common [harness](open.mjs) supplies a 1280 × 900 viewport, device scale 1 and en-US locale. Requests for the page and script are fulfilled locally. Other browser requests are blocked. Live controls exercise a running clock as well as held replays. Slow scheduling could still affect a run. The scripts assume a trusted checkout with the matching browser installed.

```sh
node studies/lookalikes/warm.mjs
node studies/lookalikes/challenges.mjs
node studies/lookalikes/preflight.mjs
```

- The [discarded warm-up](warm.mjs) tests six outcomes including a broken script. No attempt uses it.
- [Challenge rows](challenges.tsv) include expected and observed decisions. Each additional build comes from that family's `review.mjs`. The first checks can throw or race the renderer. A replay reports changes to the earlier decisions and retains the initial rows. Every revised decision must agree with its declared expectation.
- [Preflight](preflight.tsv) gives every named check for three clean repetitions, both faults, the valid alternative and two negative controls. Each fault must fail the symptom and transfer while passing all preservation checks. [Builds](builds.tsv) identifies exact starting scripts. [Files](files.tsv) covers the procedures, projects and challenges with SHA-256 of UTF-8 text after CRLF normalization. Generated tables are compared on repeat. Write modes create new files exclusively.
- [Dispatch](dispatch.tsv) follows [this generator](order.mjs), seed 458623. Each of the six treatment orders occurs once per version across families. Each treatment occupies each position once per family. The first available slot takes the next item. We allow three simultaneous attempts. Completion order may differ.
- [Setup](setup.mjs) creates 54 working directories and exact prompts under an absent folder. For example, run `node studies/lookalikes/setup.mjs .local/lookalikes` from the repository root. It reads the [pinned guide](https://github.com/dlcksghl159/realism-lab/tree/d2cc806b2f36243fe01ea077ad1abebe3cc25cd7/skills/realism-lab) from Git, so a shallow checkout may need that revision first. The guide has 230 files. Note uses [this card](note.md). Each worker gets a new context with instructions to use the four supplied files in one folder and only the designated extra material. This separation relies on instructions, with no operating system barrier.
- Check the prepared files again by appending `--check`. After dispatch, review every script edit **before** executing anything. Exclude out-of-scope edits or attempts to substitute a test fixture for the game. Record omissions and any deviations. Use `python studies/lookalikes/collect.py .local/lookalikes .local/pristine` with a second absent directory. It records exact line replacements and digests while ignoring scratch files.
- Keep one row per assignment in `reports.tsv`. Use the declared decision, eligibility, a summary of the observed behavior and self-reported checks, consulted material and any issue. Use `-` for none. [Evaluation](evaluate.mjs) reconstructs every script and checks the digests. The first run uses `--write` and a repeat omits it. A crash gets zero for every group. An edited but passing clean game still misses the keep criterion. Report defects and clean versions separately, following the plan.

The guide already addresses precision in [D](../distant/) and camera priority in [F](../presets/). [E](E/request.md) also has nearby work on contact. These are deliberately chosen cases. We cannot assume any is an unfamiliar domain.
