# Can the skill help fix a game?

**18 complete repairs with the guide. 18 with the project alone.** There were no wins or losses in either direction on the published checks. These tasks gave us no way to distinguish the two conditions. We cannot claim that the guide helped, that it was unnecessary on a larger project or that somebody would save time.

[Question and decision rule](plan.md) · [Projects](cases/) · [Submitted solutions](answers/) · [All judgments](scores.tsv) · [Pair table](pairs.tsv) · [Try to break a pass](challenge.md)

## An example you can inspect

A new rail takes a camera almost vertically over a loop. The car roof suddenly appears on the other side of the frame. [The request](cases/B2/request.md) says how to resolve a complete reversal and even which rotation to use along the track. It names the function to change.

[One solution without a guide](answers/R11.mjs) and [another with the guide](answers/R20.mjs) both carry the previous orientation into the next turn. Both preserve the bank as a temporary effect. Both pass. A developer who only sees the roof flip would still have to distinguish a broken frame from a bank, a projection issue or a camera cut. The project had already made those decisions.

## Four attempts on each problem

A pair is two fresh attempts on the same project within one block. Each cell below is **complete repairs out of one attempt**. IDs link the submitted modules. A complete repair needs every assertion in all three groups.

| Project | Block 1 · Alone | Block 1 · Guide | Block 2 · Alone | Block 2 · Guide |
| --- | ---: | ---: | ---: | ---: |
| [A1 · Short hop](cases/A1/request.md) | 1 · [R31](answers/R31.mjs) | 1 · [R06](answers/R06.mjs) | 1 · [R08](answers/R08.mjs) | 1 · [R10](answers/R10.mjs) |
| [A2 · Changing deck normals](cases/A2/request.md) | 1 · [R19](answers/R19.mjs) | 1 · [R01](answers/R01.mjs) | 1 · [R03](answers/R03.mjs) | 1 · [R36](answers/R36.mjs) |
| [A3 · Moving brush contact](cases/A3/request.md) | 1 · [R07](answers/R07.mjs) | 1 · [R13](answers/R13.mjs) | 1 · [R21](answers/R21.mjs) | 1 · [R30](answers/R30.mjs) |
| [B1 · Trimmed and mirrored cel](cases/B1/request.md) | 1 · [R35](answers/R35.mjs) | 1 · [R32](answers/R32.mjs) | 1 · [R02](answers/R02.mjs) | 1 · [R12](answers/R12.mjs) |
| [B2 · Bank through a loop](cases/B2/request.md) | 1 · [R25](answers/R25.mjs) | 1 · [R27](answers/R27.mjs) | 1 · [R11](answers/R11.mjs) | 1 · [R20](answers/R20.mjs) |
| [B3 · Skiff wake](cases/B3/request.md) | 1 · [R23](answers/R23.mjs) | 1 · [R16](answers/R16.mjs) | 1 · [R04](answers/R04.mjs) | 1 · [R14](answers/R14.mjs) |
| [C1 · Last observed ship](cases/C1/request.md) | 1 · [R18](answers/R18.mjs) | 1 · [R33](answers/R33.mjs) | 1 · [R09](answers/R09.mjs) | 1 · [R17](answers/R17.mjs) |
| [C2 · Cockpit bearings](cases/C2/request.md) | 1 · [R24](answers/R24.mjs) | 1 · [R29](answers/R29.mjs) | 1 · [R34](answers/R34.mjs) | 1 · [R26](answers/R26.mjs) |
| [C3 · Reordered shop](cases/C3/request.md) | 1 · [R15](answers/R15.mjs) | 1 · [R05](answers/R05.mjs) | 1 · [R22](answers/R22.mjs) | 1 · [R28](answers/R28.mjs) |

The counting units matter here. We have 9 projects, 18 pairs, 36 submissions and 137 distinct checks repeated four times. The 548 entries include related checks of the same behavior.

| Outcome | Passed named checks across submissions | Guide wins | Ties | Guide losses |
| --- | ---: | ---: | ---: | ---: |
| Reported symptom | 148 / 148 | 0 | 18 | 0 |
| Changed conditions | 228 / 228 | 0 | 18 | 0 |
| Preserve existing behavior | 172 / 172 | 0 | 18 | 0 |
| Complete repairs | 36 / 36 programs | 0 | 18 | 0 |

**Paired difference** is zero additional complete repairs out of 18. Both blocks have nine ties, including each group separately. A ceiling is a poor place to estimate an improvement. Nine small related projects do not support a statement of equivalence.

## What the comparison measured

- One AI model configuration supplied the solvers in fresh contexts on one host. The harness inherited the session model. No independently pinned model checkpoint or inference costs are available. Node 22.17.0 on Windows. No human participants. No renderer, measurement of time saved or private diagnostic transcripts.
- One fresh reader per attempt received a small project with an English request and an example. The assisted condition explicitly invited use of [one fixed version](https://github.com/dlcksghl159/realism-lab/tree/5e3841d31ed30439b9301610842eed47edde6b5e/skills/realism-lab). There was no automatic discovery test or imposed work timer. The host assigned up to three concurrent jobs in [dispatch order](dispatch.tsv). In block two the condition offered first was reversed for every case.
- [Preparation](before.md) includes early validator failures. The [freeze](https://github.com/dlcksghl159/realism-lab/commit/9d6f2249ae05ab4d30b35cf869c57d95e25864a8) preceded dispatch. A [setup correction](https://github.com/dlcksghl159/realism-lab/commit/5cc07902eb2c155890e1f853034c2d5f631e9d70) made the archive independent of the working directory. The tasks and checks were unchanged.
- Each solver was asked to stay offline in its work folder with access restricted by the instructions. The guide, when provided, was shared read-only by instruction. Folders were on the same machine without an OS sandbox. We checked all 228 guide files, the generated instructions and the supplied requests and examples after collection. No known cross-exposure, missing attempts or rerolls. A public rerun cannot assume the same lack of exposure.
- [Attempt notes](attempts.tsv) summarize self-reported checks and guide reading. All 18 invited solvers reported guide paths. Some reported searches or excerpts. None of that proves which passage changed the implementation. The programs, including local style choices, were kept as submitted with line endings normalized. Private folders and scratch tests are excluded.

## Reproduce the scores

From the repository root, run the first command with Python 3.10 or later. It checks the 54 fixed project files, normalized submission digests, design balance and the complete per-check table, then recomputes each grouped decision. The second also executes the JavaScript with Node 22. Review any untrusted code separately before running a replacement.

```sh
python -B -S studies/repairs/check.py
python -B -S studies/repairs/check.py --run
```

A `1` is a pass. A group passes only if every named check in that group passes. In [pairs.tsv](pairs.tsv), `project` and `guided` give the program IDs. The remaining columns give each condition’s outcome in the named group. In [attempts.tsv](attempts.tsv) a dash means no reported material or no known deviation. Hashes cover the exact UTF-8 bytes after CRLF to LF normalization.

## What changes now?

The [new checks](extra/) also failed on every starter and passed on all 36 submissions. That gives us a useful boundary. A second author can choose harder inputs and still test the same well-specified operations. After seeing those results and the code, we also proposed an explicitly exploratory [near-contact test](extra/contact-plan.md). It found [a wrong charge on a miss](extra/contact.md) in two guided programs and the original reference. Because the new question was selected after inspecting the code, we keep those results separate.

By the [decision rule](plan.md#decision), keep these small programs as regression cases. The [counterexample search](challenge.md) is separate. Build harder original tasks. Preserve the developer’s design but remove the answer from the ticket. Show the failure in a working scene. Include a similar-looking scene where changing the code would be a mistake.
