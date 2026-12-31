# Menu check handoff

The [plan](https://github.com/dlcksghl159/realism-lab/blob/e2c50c5/studies/keepers/before.md) fixes the source, both cues and the decision rule. The source reader prepared these cards before seeing submissions. A line count and a separate token scan agreed on the inventory. The reader checked the exported packets for source references, descriptions, method names and answers.

The [first cards](handoff/main.tsv), [later cards](handoff/later.tsv) and [controls](handoff/controls.tsv) each have a separate order determined by random IDs. Each reader gets one cue and the same instructions, roles and vocabulary. Release one group at a time without feedback. The later cards include their own action history.

The lock below is SHA-256 over 32 random bytes followed by the exact UTF-8 key file, including its final line ending. The key covers all source methods, adjudicated observations and alternatives, dispositions, reader assignment, calibration and packet digests. Release the key and salt only after the last submissions are frozen.

| File | SHA-256 |
| --- | --- |
| Salt and key | 6d2dc2b69821e6f1d38b3bc04e67c86f2c2699d32942fe7c8660b2661bbdb213 |
| main.tsv | 4094adf87b1bcef6c10f10eba35eea97a782aae9457f1ec47dad6e3bc0bdac76 |
| later.tsv | 2a6e95b925ccaaaef64e19c467ef1c02f217bac18ea872dd641a3eb9fb771418 |
| controls.tsv | efa735cea50dc74548610fe844ed9a3a3c0fec8f22632661c72205a6934d8b2d |
