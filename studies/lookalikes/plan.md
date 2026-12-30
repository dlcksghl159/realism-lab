# When the same picture calls for different repairs

The [first pilot](../repairs/) ended at the ceiling. The requests named functions, described the mathematics and came with very little unrelated code. Solving those tasks cannot tell us who can locate a defect in a running game. A [later brush test](../repairs/extra/contact.md) also showed what the first judges missed. This time start with a report about something the player sees. Include a build where the apparent problem is intentional.

This plan is being written **before game or judge construction**. The earlier diagnostic studies and the external leads below are already known to the editor. We will publish the final instrument and any departures before starting attempts.

## First question

Given a report, can an assistant return a working scene that respects the design when the fault is in either of two places? Will it leave a correct build alone? Compare three conditions on each build.

| Condition | Additional material |
| --- | --- |
| Project | None |
| Note | [A short review card](note.md) written before the games |
| Skill | [Realism Lab](https://github.com/dlcksghl159/realism-lab/tree/d2cc806b2f36243fe01ea077ad1abebe3cc25cd7/skills/realism-lab) at one fixed revision |

The short card is an active comparison. If it works just as well on these cases, we have a reason to consider a shorter route into the guide. The card and skill arms are explicitly instructed to read their entry point. This cannot measure automatic discovery, productivity, time saved, human learning or aesthetic preference. The card does not control for length.

## What changed the protocol?

- [Task scenarios for usability testing](https://www.nngroup.com/articles/task-scenarios-usability-testing/) distinguish the goal from instructions that give away a path. Keep the goal, reproduction path and design rules. Remove names of faulty functions, solution algorithms and debugging instructions from tickets.
- [TempGlitch, section 3.2](https://arxiv.org/html/2605.21443v1) describes ordinary game motion that can resemble a glitch. We borrow that control, then ask for a working program. Their task is video classification.
- The [Web Platform Tests guide](https://web-platform-tests.org/writing-tests/reftests.html) discusses reference images, readiness and bounded visual differences. Check the delivered pixels at specified moments. Allow multiple correct implementations. Keep key game events as an independent reference.
- [Using Hypotheses as a Debugging Aid](https://arxiv.org/pdf/2005.13652) reports benefits from offering hypotheses in a study of developers. Listing possible causes could itself be an intervention. Do not require a new diagnostic checklist from every arm. A final description cannot establish when the diagnosis happened.
- [Practical evaluation guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) recommends a solvable reference and investigating unreliable grading. Require a known repair and try to disprove the instrument. Audit common failures before drawing conclusions.

## Six original situations

Use six families, three primarily 2D and three 3D. Give each a distinct design decision. Each must be a small playable scene. For each family keep the **same ticket** and three starting versions. Two show a similar symptom from different causes. One has a legitimate lookalike. Do not hand out comparisons between starting versions. Each solver receives just one version of one scene.

Use [production leads](reading.md) to choose contrasting failures. Keep all original games, names, mechanics, code and artwork ours. We are borrowing questions, with no assets from those sources. A source can describe an intentional choice.

### Before running a solver

1. Give the [construction brief](build.md) and a topic to one fresh writer per family. Separate the visible project from the grading material. Writers see the requirements for a test and know it will be scored. They receive no trial solutions or copies of the treatments.
2. Keep both a public example and one or more undisclosed changes of condition per family. Capture actual frames. A hidden change must be in the stated domain of the game. Judge the requested behavior, a transfer and something already working separately. Avoid coloring a test-only pixel or reading a private variable as evidence of display.
3. Check the unmodified project, a valid alternative, the two genuine faults, an attempted evasion such as hiding the cue, and an unchanged internal event paired with the wrong screen. Repeat the clean captures at least three times. Record platform, thresholds, disagreements and changes made before freezing. Ask a fresh reviewer whether a design rule or a capture could give a false result. If a family cannot be validated, remove the entire family and document why, without substituting a different one after testing.
4. Try the common harness on a discarded example. Freeze case files, judges, assignment, evaluation procedure and reference results in Git before dispatch. The guide is already fixed above. It includes prior studies, including a Godot example that may directly inform one family. Disclose close matches. Do not present those as unseen techniques.

## Assignment

Six related families × three versions × three conditions give 54 attempts if all qualify. Give every attempt a fresh assistant context with the same parent model and tool policy. Each version is a matched triple. Balance the six possible treatment orders over the 18 triples and permute the version order using a recorded seed. Allow concurrency. Keep dispatch order and any deviations. Shared host and files separated by instructions only. No network, other assistants, other attempts or extra skills for solvers. Use local Chromium, Playwright and Node 22, with the same harness and editing scope. No artificial speed cutoff. Do not compare elapsed time.

A solver may leave the scene alone. Request a public result of **change**, **keep** or **uncertain** and a brief description of an observation and checks performed. Never ask for private reasoning. Technical details of the response format will be pinned with the harness. Log missing work. Retry only infrastructure failures before any work is delivered or an established grader fault. Retain original submissions, including answers that fail. Review code before executing it. Do not publish local paths or personal data.

## Primary scores

- **Correct repairs, out of 12 defective builds per arm.** Require a change decision, an eligible modification and every symptom, transfer and preservation group passing. An absent change, uncertainty or failure to load cannot count as a repair.
- **Unnecessary edits, out of six correct builds per arm.** Count a change to the allowed source file after normalizing line endings, even if behavior still passes. Report separately a false alarm (a change decision), preservation loss, uncertainty and a correct keep (keep decision, untouched eligible file and all groups passing). Do not count absence as a correct keep.
- Compare Skill to Project first, then Skill to Note and Note to Project. Count wins, ties and losses on the same builds. Show both faulty versions and the correct one for each family. Keep cases, conditions, named checks, individual frames and families as different counting units. If a comparison is missing, show both possible extremes. If a judge is flawed, preserve the original table and also report results excluding that matched version. Never silently grade an amended submission in place of the original.
- Record the checks reported and whether a solver reported consulting material. An observed improvement cannot prove a specific paragraph caused it. Read the explanation as secondary evidence. Do not score the quality of internal reasoning or establish that a human can tell two images apart from these trials.

## Which finding changes the skill?

First investigate an unnecessary edit that breaks a correct scene. Next investigate a Skill-only failed repair where both other arms pass. Then investigate a unique success, a shared failure, or a Note result matching the Skill on every member of a family. Within a tier follow family ID then version order. If all outcomes tie at success, check the need for a longer guide on these projects and seek a counterexample before changing advice. Check a contrasting case at the same time. Keep this priority order even if the result is inconvenient.

One run per build and condition is sensitive to variation. These are six deliberately selected problems. We do not estimate a success rate on arbitrary games.
