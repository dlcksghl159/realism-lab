# What should we look at first?

Choose the size of one change before sorting the logs. A camera adjustment can help one arrival angle. A change to a doorway might affect every entrance. A change to an icon can reach several unrelated screens.

## If you can watch one place

- **Frequent interruptions.** Count separate incidents. Collapse a held button's repeat events if the player made just one attempt. Keep genuine retries.
- **How widely the issue appears.** Count distinct units with at least one incident. Use sessions if that is what you can identify. Several sessions might belong to one person.
- **Risk on one approach.** Divide incidents by observed opportunities, including clean visits. Keep the denominator visible. A 1/1 case deserves a second observation before it drives an expensive change.

Keep both the original approach and any group you combine it into. Try the same action from the opposite side or through a second input path. Look for moves that reduce incidents on the busy route but make another route worse. For a rare yet severe failure, such as an unreachable exit, the impact can justify looking there first regardless of rank.

**Example.** In an [indoor navigation reanalysis](https://github.com/dlcksghl159/realism-lab/tree/main/studies/forks/), the stairs had the most wrong turns, tied with the poster for most IDs with a wrong turn and lost to the bookcase on errors per recorded approach. Three approaches met at the stairs. First ask whether the job is to film one view, inspect the junction or change a shared asset.

## Run the local check

From the skill root, use Python 3.10+ with [this invented example](../scripts/visits.tsv). The [reader](../scripts/visits.py) prints JSON and sends nothing. Keep original logs local. Use anonymous codes for every column, including names that appear in the output.

```sh
python scripts/visits.py scripts/visits.tsv
python scripts/visits.py scripts/visits.tsv --split
python scripts/visits.py scripts/visits.tsv --matched
python scripts/visits.py scripts/visits.tsv --bounds
```

The sample gives three different leaders. The lift has six errors in 24 opportunities. The poster reaches four affected IDs. The bridge has the highest observed error rate at 3/8. One poster record is missing. A single additional error there would tie both of the other leaders on their respective measures.

Prepare a UTF-8 tab-separated file with this header. Assign a distinct case to each planned opportunity. Use one row per unit and case. The code fields take 1–80 English letters, digits, underscores, dots or hyphens and start with a letter or digit. Each case has one group across the file.

```text
unit	case	group	error
s1	west	hatch	1
s1	east	hatch	0
s1	top	vent	?
s2	west	hatch	0
s2	top	vent	1
```

A 1 is an incident, a 0 a clean observation. Use `?` for unknown. Omitted rows are also unknown. The tool knows only units and cases that occur at least once. A group with no observations has a null rate and stays out of the observed rankings. The reader rejects duplicate pairs. Aggregate event bursts first, or assign labeled attempts explicitly.

| Switch | What it checks | What can go wrong |
| --- | --- | --- |
| Default | Every tie on counts, affected units and exact observed rates | Frequent routes get more chances to go wrong |
| `--split` | Which individual approach leads | A shared asset can fail on several routes |
| `--matched` | The same units observed on **all** listed cases | Dropping incomplete sessions can drop the people who got stuck. Use a smaller input for a selected pair of cases |
| `--bounds` | Every listed unit could have encountered every case and every missing result could be 0 or 1 | Skip this assumption for exclusive paths, inaccessible devices or logically dependent outcomes |

Under `if_all_cells_possible`, `possible` means first or tied for first in **some** filling of the gaps. `guaranteed` means first or tied in **every** filling. One group's maximum against its rivals' minima tests possibility. Its minimum against their maxima tests certainty. These are logical limits for the given file. They say nothing about future play.

## Which frames should I open?

Start from an obligation. Pick a reversal with the button still held, the instant an action becomes available, or the first new image after a skipped draw. Keep an unchanged control. When all three checks find something, still open a case the rule skipped. A held picture might accompany new steering values. A successful action can hide in the same gap as a failed one.

In [a boat race](https://github.com/dlcksghl159/realism-lab/tree/main/studies/skipped/) evenly spaced checks found one of six known problems across 15 runs. Three checks tied to the script found all six. The same comparison on a pier and moving signs tied. On the signs one **extra distinction** mattered. Move the sign before editing the text. One implementation fails then and a second fails only later. Inspecting later frames alone finds both and hides the difference.

### Try a different review budget

From the skill root run [the reader](../scripts/slices.py) on [the race](../scripts/slices.tsv). The first command reports the full review, first, middle, last, spaced and custom schedule from the file. The second sees just those three positions. The third enumerates the common single positions and triples. The best and worst choices use hindsight.

```sh
python scripts/slices.py scripts/slices.tsv
python scripts/slices.py scripts/slices.tsv --at 10,25,40
python scripts/slices.py scripts/slices.tsv --enumerate
```

Use a local UTF-8 TSV. Give every case the same unique integer steps and include every planned opportunity. The tool sorts steps by number. Spaced checks use the endpoints and middle by row order, both middle choices for even windows. Wall-clock spacing can differ. For a missing observation enter `?`. Leave private identifiers out.

```text
case	step	draw	pick	cached	end
signA	0	1	0	0	0
signA	1	1	1	1	0
signA	2	0	0	-	-
signA	3	1	1	1	1
signA	4	1	0	1	1
```

- `draw` is 1 for new, 0 for held or a dash when drawings are untracked. `pick` is 1 to open this row for the scripted review, 0 to skip. A held image can contain an opportunity to inspect inputs.
- Give each issue its own column with 1 for a failure, 0 for success, `?` for unknown or `-` when inapplicable. Use up to 64 distinct names with the same codes as the visits file. Mark no opportunity only when the contract rules one out. A missing picture that **was due** might itself be a failure.
- `affected_cases` counts a confirmed failure once per case and issue. `unresolved_cases` counts remaining cases with unknown or unreviewed applicable rows. `leaders` includes ties on confirmed counts, empty when none were seen. Compare coverage as well as rank. Score duration, severity and prevalence separately.
- Pass `--contrast cached,end` on this sign example to compare alternatives on exactly the same opportunities. The two implementations first disagree on step 1. Preserve magnitudes and direction too. The binary labels can agree while the errors differ. Only compare methods tested on matched inputs.
- `--enumerate` accepts up to 85 positions for triples. The histogram counts case–issue pairs seen across common position sets. It cannot account for problems missing from the original measurements. Read `per_case` as the minimum and maximum review cost, in rows.

## If you can watch one moment

Decide how to break ties before looking at the reports. Keep a comparison chosen without the suspected symptom, including a quiet or successful moment. Try a short recent window as well as the whole attempt. A burst can stand out because the question followed it immediately.

In [one deliberately ambiguous puzzle](https://github.com/dlcksghl159/realism-lab/tree/main/studies/next-report/), choosing the first or last moment tied for the most failures found 6 or 10 frustration reports in 39 sessions. All three assistant groups averaged 9. Confusion could coexist with engagement. Never assign an emotion from a counter.

Record three things if available and authorized. What could the player see before committing? What did the game acknowledge? What did the player expect next? Preserve the creator's intended uncertainty and a successful comparison. If only logs exist, give a candidate to inspect and say what evidence is missing. [Plan the next test](scouting.md) or [compare actual play](playtest.md).
