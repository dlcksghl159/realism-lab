# Does the installed skill change a repair?

This protocol precedes writing the tasks. No game, prompt, validator or solution has been selected. The aim is to find something worth changing in the skill. A test may help us decide even if the answer is “we haven’t shown an improvement”.

## A different kind of evidence

The [last study](../second-route/) judged whether a proposed test was relevant. This one will run changed code. Two sets of results worth tensioning against each other are [SkillsBench](https://arxiv.org/abs/2602.12670v4) and [SWE-Skills-Bench](https://arxiv.org/abs/2603.15401v2). The former reports average benefits for curated skills across its tasks and configurations. In the latter, many individual software skills showed no clear benefit. The authors describe tools or procedures that might help and guidance that could get in the way. Different tasks, agents, skill sets and denominators limit comparisons. We read the abstracts as motivation. We will not use either paper’s success rate as an expected effect here.

- [Repository context files](https://arxiv.org/abs/2602.11988) can add work. Check what the solver chose to consult and what it may have missed. We cannot measure inference cost with this design.
- [An audit of coding tasks](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/) discusses overly restrictive tests, unclear requirements and prior exposure. Use new tasks, save the examples, try to falsify the evaluator and grade outputs rather than implementation signatures.
- [A study with experienced developers](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf) assigned work under different access conditions. It illustrates why a claim about time saved by developers needs a different measurement. Here programs and AI assistants supply outcomes. There are no participants.

## Freeze one treatment

Use [the same skill files](https://github.com/dlcksghl159/realism-lab/tree/5e3841d31ed30439b9301610842eed47edde6b5e/skills/realism-lab) throughout. Git tree `d1832ffb3443dbb10ba4ca6e8950fd06daad55ad`. Later fixes and additions cannot count. Supply a clean copy of that directory to the assisted attempts, with an instruction to read its entry point and use any relevant content. The other attempts receive the project alone. Both get the same task wording and project files. This estimates what happens **when asked to use the skill**. Automatic discovery is a separate question.

Use a new assistant context for each attempt. Match the parent model and tool policy. Local code and tests only. The assigned files contain all required dependencies and Node 22 is available. Solvers may write and run their own checks, but may not access the other attempt, the task writer’s checks, unrelated project files, the internet, outside assistants or other skills. Local directories are logically separated by instruction, not operating system isolation. Save submitted source and a short list of reported checks or consulted paths. Do not publish private conversations or reasoning. Declare any known exposure.

## Cases from independent writers

Use three fresh writers, one per area. Ask each to invent **three** small, self-contained repairs, a case in 2D, a case in 3D and one in either. The writers know an evaluation will follow. They get no copy of this skill, search corpus or scoring history. The areas are control and visible response, image and motion, and information and interaction. The [instructions](writers.md) include the conditions for the cases. Preserve the public module interface and the creator's rules. The test cannot rate beauty, ease of use or comfort.

Before solving, a fresh reviewer will try to reject ambiguous or implementation-dependent checks. Run each unchanged example and reference patch. A starter must fail a requested behavior and pass preservation checks. A reference must pass all. Revise the wording, scenario or check before the freeze where needed. Record the problem. Pin the tasks and validators in Git before requests go to solvers. Afterward retain a bad item in the original scores, explain the flaw and provide a separate result with the affected pair excluded. Do not replace the item or count a modified submission as the original.

## Paired attempts

Two blocks. Each block runs every case once in each condition. Intended total **36 fresh contexts, 18 pairs, nine cases**. Draw a reproducible shuffled order and which condition starts each pair before opening the tasks. The second block reverses the condition order for the same case. Allow concurrency across and within pairs. The recorded order is dispatch order, not a guarantee about completion order. Do not leak one result to another solver.

Use the same prompt except for the working folder and access instruction. Keep the common language of the nine briefs English to isolate the procedure. A worker returning a wrong answer, trying no change or giving up gets no second try. If infrastructure prevents a worker from receiving a task, record the failure and dispatch the same condition again in a fresh context. If an outcome is unavailable despite delivery, preserve it as missing and give both extremes for the difference. Record protocol deviations.

## Decision

Each case gets **three separate booleans**. A group passes only if every named assertion in it passes.

1. **Reproduce and repair.** Did the reported behavior meet the stated contract?
2. **Transfer.** Does it still work after an allowed change of conditions?
3. **Preserve.** Do the already working cases still work?

A complete repair passes all three. Follow the public API with inputs covered by the request and the documented project. A broken import fails all three. A runner fault needs a replay before scoring. Count ties, wins and losses **within matched pairs**. Primary summary is the number of additional complete repairs per 18 paired attempts. Report each case and block. Do the same for the three groups separately. Cases, grouped assertions, attempts, solutions and play sessions are different units. Multiple attempts on one item do not make the selection of cases representative.

**Prioritize the next investigation** as follows. A preservation loss in both blocks of one task takes priority. Then prefer a repeated loss on transfer, then a repeated loss on the reported case. Next inspect a repeated gain to see what should be retained. If all differences change by block, investigate a discordant case and the limits of stability before editing a guide. If both arms make the same mistake, inspect the missing operation. If both solve everything, try harder original tasks. Within a tier use case ID order and show ties. Always test one counterexample to the winning interpretation. A difference in a tiny synthetic selection cannot justify a general productivity claim.

Share the full table, the tests, versions and rerun procedure. An implementation that solves one invented game does not certify a production engine, a player’s perception or the quality of a code review.
