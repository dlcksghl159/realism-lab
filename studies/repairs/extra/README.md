# Eighteen ways to challenge a passing repair

[Selection rules](../challenge.md) · [First experiment](../) · [Control](A.md) · [Motion](B.md) · [Interaction](C.md)

After seeing a ceiling on the original suite, three fresh readers each received the request, example and starter for **one** group of cases. They were asked to propose at most two checks per case, returning an empty object where appropriate. They got no previous judges, reference programs, responses, scores or guide. Each ran the new checks on the supplied starters. None was asked to maximize disagreement with an existing program. The editor knows the earlier results and reviewed the proposals against the public inputs before running the new checks on submissions.

**Accept all 18.** All slots have a proposal. Here are the boundary conditions we checked.

- The two input batches in A1 differ in an observable release. The first A2 bend has sine 1/8192, over the 0.0001 lower bound. The next is an exact reversal. A3 checks a true tangent and a tie chain with gaps outside the allowed ambiguity. [Inputs and arithmetic](A.md) · [Tests](A.mjs)
- B1 checks a fan including texture coordinates and permits either winding. The tight B2 bend has sine about 0.00002, above the minimum of 0.00001. B3 uses an exact decimal expiry with no near-expiry observation. [Inputs and arithmetic](B.md) · [Tests](B.mjs)
- C1 changes a ship record after the chart has observed it, which the project permits. C2 varies distance at the same small perpendicular displacement. C3 distinguishes the previous index from the new location of a disabled offer. [Inputs and arithmetic](C.md) · [Tests](C.mjs)

The authors' tolerances apply to these extra checks. In particular a small discrepancy in a rotated axis may need review even when the check prints a failure. Keep failures and audit them. A passing program still faces other possible inputs. These probes use fresh constructions but revisit some of the same phenomena as the original judges. The two suites cannot be treated as independent draws from all game bugs.

## After the freeze

All 18 checks rejected their corresponding original starter. The nine reference programs passed 18/18. The 36 submissions passed 72/72. These reports are separate from the pilot. [Frozen checks and programs](https://github.com/dlcksghl159/realism-lab/tree/85421275331a470b53d2d3a3ce47db97b0f2dc68/studies/repairs) · [All 108 observations](replay.tsv)

From the root run `node studies/repairs/extra/replay.mjs` with Node 22. The script runs each pair of checks twice on fresh instances and compares both with the same table. A 1 means every observation in the named composite check passed.

No submission failed this extension. After inspecting the four A3 programs we designed [a different boundary probe](contact-plan.md). Its selection is unblinded. [What changed at the third flower?](contact.md)
