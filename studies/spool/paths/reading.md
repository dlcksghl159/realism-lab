# Where the movements came from

[Results and figure](README.md) · [Decisions before collecting distances](before.md) · [Input helper](../../../skills/realism-lab/scripts/pickup.mjs)

**Credit.** L. Findlater and L. Zhang, [*Input Accessibility*](https://doi.org/10.1145/3373625.3417031), ASSETS 2020. [Source repository](https://github.com/leahkf/mouseandtouchinput) and [the revision used for this study](https://github.com/leahkf/mouseandtouchinput/tree/376fbd0640d99f1ae89d6384a42d51966e4a04f5), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The authors describe 735 participants, four tasks and collection in 2015–16. Realism Lab contributors selected two tasks, reconstructed contacts, removed ambiguous sequences, binned distances, aggregated events and created the timing, sensitivity and game examples here. The calculations and interpretation are ours. Data tables and chart are CC BY 4.0. Our analysis scripts are MIT licensed.

The [authors’ field definitions](https://github.com/leahkf/mouseandtouchinput/blob/376fbd0640d99f1ae89d6384a42d51966e4a04f5/Data%20description.xlsx) distinguish indirect input from direct touch. We say desktop because the first category can include more than a mouse. We use event times in milliseconds. Display scales and actual sampling intervals can differ. The repository includes more than one experiment. We do not assume uniform hardware or a common relationship between raw positions and physical distances.

## Which choices came from outside games?

- [Kong and colleagues](https://junhankong.com/assets/files/kong2021new.pdf#page=2) separated several characteristics of movement on **pointing** trials in the same archive. An endpoint and the extent of a motion answer different questions. We keep one paired histogram of endpoint and peak for each task. Our peak is straight-line distance from the initial contact to its furthest observation. Their metrics have their own definitions.
- In [Moffatt and McGrenere’s pen study](https://www.cs.ubc.ca/labs/edapt/papers/moffatt2007.pdf#page=5) the median slip in a tapping task was 9 device pixels. That is a distribution of slips under their conditions. It does not set a threshold for taps in a phone game. Keep the path of a deliberate tiny drag as well as an imperfect tap.
- [Trewin and colleagues, sections 6.1 and 6.6](https://www.cs.washington.edu/education/courses/590w/06au/resources/p26-trewin.pdf#page=5) reported a tradeoff with an aid that held the cursor still. In a separate dragging task some participants stopped and tried again when a drag appeared to do nothing. This is one reason to measure how much motion a rule can absorb before responding. We did not reproduce that aid or its test.
- An [earlier paper on the task design](https://obj.umiacs.umd.edu/chi2017/Findlater_DifferencesInCrowdsourcedVsLabBasedMobileAndDesktopInputPerformanceData_CHI2017.pdf#page=4) describes 55 test trials and appending repeats after spatial outliers. [The archive](targets.tsv) contains other target sizes and amplitudes too. For example we find amplitudes 172, 226 and 292 in a small fraction of touch logs. We used the actual logged trials in our first analysis. An extra check takes only the opening 25 and 30 by file order. The cutoff comes from observed [file lengths](lengths.tsv). We cannot identify every later trial as a retry from its position.
- [A separate lab study](https://makeabilitylab.cs.washington.edu/media/publications/Findlater_ComparingTouchscreenAndMouseInputPerformanceByPeopleWithAndWithoutUpperBodyMotorImpairments_CHI2017.pdf#page=4) reported markedly different rates of extra touch contacts between participants. A single-contact filter can omit exactly the motions that need support. We kept the filter to make one rule testable. We do not estimate performance for any accessibility group. Test contact ownership and recovery separately.

## Which events did we count?

We streamed every pointing and dragging JSON block matching the pinned repository. The collector checks the tree is complete and verifies each selected object’s size and Git blob identifier. No file from that archive is written by the streaming path. Only counts and aggregates appear here.

1. Require block 0 or 1, no practice or skipped block, no recorded restart in the trial and exactly one start-area activation. All 3,137 selected files passed the block checks.
2. Reconstruct non-overlapping primary mouse presses or single active touches with the same contact ID through release. Ignore click notifications and mouse movement between presses. Check event order on the contact stream. A repeated timestamp is allowed. Missing or unsupported contact events can exclude a trial.
3. In pointing, require two complete presses with activation between their start times, inclusive. In every retained pointing trial activation came [before the second press](start.tsv). Measure the second press. In dragging require one press starting at activation and measure it through release. Include unsuccessful trials by default.
4. Give an excluded trial its first rejection reason. Of 4,448 exclusions, 3,174 had the wrong number of contacts, 420 could not be paired, 242 used a different button, 210 had the wrong activation count, 206 had an unsupported touch set, 126 had an unsupported event during a mouse press, 31 restarted, 23 had out-of-order timestamps and 16 had a nested press. See [block totals](logs.tsv), [trial ledger](trials.tsv) and [samples within each contact](middle.tsv).
5. Keep counts by task, device, block and a separate clean flag. Clean means success, no recorded errors and no spatial outlier flag. The two distances in [each row](distances.tsv) are inclusive **bin upper edges**. For example 48 means over 32 through 48. `more` means over 128. Never interpolate the number of trials at 40 from this table.

## Where could the answer move?

We treat a participant and experiment ID pair within a device category as a session. The [coverage table](coverage.tsv) counts sessions with any eligible trial in each task. Desktop has 414 present in both blocks of each task. Touch has 367 in both pointing blocks and 366 in both dragging blocks. These are overlapping counts.

The [additional audit](audit.py) keeps counts by session in memory to reselect each limit after removing one session at a time. Six sessions have repeated log keys, two on desktop and four on touch. The first analysis keeps all logged attempts. The [paired subset](paired.tsv) requires exactly one file per task and block plus an included trial in each opening segment. See [opening and later counts](span.tsv), [trial-weighted rates by subset](subset.tsv) and [selection counts after omissions](omit.tsv). This is a sensitivity test. An omission count is not a confidence interval.

For each drag that crossed a given limit we recorded the first logged crossing at that limit and the difference from the first crossing of 6. The [onset table](onset.tsv) uses nearest ranks, indexing from one at the ceiling of 0.5 or 0.9 times the count. A zero difference can include separate events with the same timestamp. Never-crossing trials remain in the total. They have no assigned delay. This check and the [artificial substitutions](substitute.py) were added after the main analysis. For the latter the paired subset provides peak bins only. Each hypothetical edit applies to a separate table, keeping that table’s two task totals fixed.

## Which motion should we seek next?

[Look for a requested return in another task](../returns/before.md). The first job concerned a tap or a drag. A person tracing a shape can have a reason to return deliberately. That lets us test the observation method on a different job, with different units.

## Reproduce

From this directory with Python 3.10 or later, no packages required.

~~~sh
python -B -S check.py
python -B -S score.py
~~~

The first checks eligibility on small examples, reconciles counts, verifies all transfer rates and compares the generated chart and substitution results. It checks timing totals against distances, not the order of the original events. The second prints the rates including exact fractions. `--write` replaces [rates.tsv](rates.tsv). [figure.py](figure.py) and [substitute.py](substitute.py) regenerate the included SVG and [six.tsv](six.tsv).

### Recount from the archive

The following **optional online** runs each request the revision tree and stream a large compressed archive. Use two new output directories. A local copy of that revision's GitHub tarball can replace each archive download via `--archive path.tar.gz`. The pinned tree request is still needed.

~~~sh
python -B -S collect.py recount
python -B -S audit.py audit-run --tables recount
python -B -S score.py --tables recount --write
~~~

Compare the five files in `recount` from [collect.py](collect.py) plus the new rates, and the eight files in `audit-run`, against the corresponding TSVs here. We checked the main trial counts and distance bins on two reads of 3,137 source files. The passes share event parsing. A successful replay cannot correct a mistaken definition. An earlier audit attempt failed when formatting an exact fraction as a decimal. The revised calculation formats a copy for display and compares the fractions directly.

**Privacy.** The source is public. Published outputs here contain aggregate cells and constructed examples. Some cells are small. Avoid interpreting individual behavior from them. The tests and guide need no raw trajectories, questionnaires, identifiers or network access.
