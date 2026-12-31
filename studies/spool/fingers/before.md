# The hand is still on the prop

When a player lowers an object, can the artist show it supported while both fingers are still in place? [Our spool](../settle/before.md) uses six simulation ticks at 60 Hz to lower the object in one version. This is a design choice. Here we ask a different question. How often does a 100 ms interval exist **after support** in a real lifting task? Could the answer depend on which finger ends the hold?

## What is available

[Luciw, Jarocka and Edin](https://doi.org/10.1038/sdata.2014.47) recorded people lifting an object with finger and thumb and replacing it on a support. We will use only the behavioral event summaries in [the public collection](https://doi.org/10.6084/m9.figshare.988376). They describe single vertical lifts with varied weight and surface. We have read the paper and checked the directory, field names and dimensions of the small P8 summary. That matrix has 294 rows. The article describes one weight series withheld in each record. We have not analyzed any event values. Our [static tests](../paint/) and first scripted pose comparisons are already known.

The [authors' detector](https://github.com/luciw/way-eeg-gal-utilities/blob/c81320ab5da20de83b09ec62167200abdcf8c88c/Utilities/WEEG_FindEvents.m#L390-L404) searches from replacement onward at 500 Hz for the end of a force change. This gives a time label, with support already built into the search. These records cannot tell us how often a finger leaves **before** replacement. Record timestamps to the nearest microsecond with halves away from zero and keep the frame boundaries exact. Check for times away from the 2 ms grid.

For all twelve public archives read `P*_AllLifts.mat`. Keep the computed support time (`tReplace`), release times for index and thumb, `tBothReleased` and `Dur_Release`. Verify the latter two against the later finger and its time since support. Check differences above one microsecond. Use individual times as primary. Count missing, non-finite, nonpositive or reversed timestamps separately. Require all three timestamps for contacts to be positive and finite with neither release before support. Include exact ties. Show how keeping valid but negative intervals as misses would change the result. Inspect intervals longer than one second and report their influence separately.

## Which pose is available?

Let E be the first finger to let go according to those labels and L the last. Compute both times relative to support. Use the same valid lifts for both. Average a person's trials first, then weight the people equally. Also report the pooled result, per-file spread without names, omission of each file and the effect of removing time ties.

1. Compare the fraction of lifts offering at least 100 ms until E with the fraction until L. Report how many clear that bar only when counting time with just one digit left. Expect more using L. We do not know whether they will disagree over which intervals clear the bar in at least half the lifts. This criterion chooses a pose to illustrate. It does not set a rule for players.
2. Repeat at 50, 150 and 200 ms. Use the individual digit columns to report the three orders of release and a median for each of E, L and L−E. Retain a mismatch with the published duration as its own result.
3. A rendered sample can show supported contact if it lands on or after support and strictly before the relevant release. At 30, 60 and 120 Hz, sweep eight evenly spaced initial phases from zero through seven eighths of a tick. Report the fraction with at least **one** such sample, and with 3, 6 or 12 samples respectively. Compare earliest and latest phase, and the full range. Try again with the first valid sample omitted. Count how often the brief one-finger state between E and L would be sampled.

Save the extraction method, archive identities, aggregate tables and offline checks. Use a common rounding convention for recording times and frame tests. Record failures to retrieve a member. No substitution or imputation.

A measured gap after replacement cannot justify delaying input, shortening a grab or adding an automatic drop to a game. Releasing a mouse button supplies one transition. If both poses are useful, try them in a character animation while the game acknowledges the actual release once.
