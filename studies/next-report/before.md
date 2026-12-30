# Nine proposed selection rules

We asked [the planned question](plan.md) in three blocks of three fresh assistant contexts on the same model. Paths in the public prompt stand for the prepared read-only study folder. All nine submissions were retained on the first attempt. We reviewed each function for the stated constraints before executing it. The [summaries](received.tsv) paraphrase the rules. Each submitted guide list is self-reported.

- [R1](rules/R1.py), [R2](rules/R2.py), [R3](rules/R3.py)
- [R4](rules/R4.py), [R5](rules/R5.py), [R6](rules/R6.py)
- [R7](rules/R7.py), [R8](rules/R8.py), [R9](rules/R9.py)

[Checksums](methods.tsv) cover the plan, summaries and functions. Run `python -B studies/next-report/freeze.py` to check these and test the rules with synthetic input. Each gets 3,330 calls plus repetitions and relabeled copies. Some calls repeat the same event and timestamp. Changing nonzero action and target codes within their own namespaces must leave scores alone.

Before applying any rule, a structural check on the source data matched all 747 questionnaire submissions by session and second. Appearance and submission alternate within every session. The session associated with the pilot contains 37 reports. Event order in the files is chronological within sessions. We found no structural exception requiring a new pairing rule. Intervention times include minutes. All 100 fall in the minute ranges from first to last survey within their corresponding sessions.

We excluded the pilot before any comparison. We had already seen the information listed in the plan. No paired outcome evaluation has been run at this freeze.
