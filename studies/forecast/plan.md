# Three extra tests per game

**Recorded 30 December 2026 before reading the ten selected sections.** The [project and time rule](scope.md) came before the release indexes. At this point we know the projects' general descriptions, tags, dates and the [structure of the lists](window.tsv), including their lengths and where the headings and bullets sit. A script opened the sources for those facts and checksums. No person or second assistant has witnessed or assessed this study. The same assistant makes all judgments. It may have encountered the games before.

## The wager

A team already rehearses two familiar checks. It can research **three more**. Should it choose other behaviors mentioned in previous repairs, or behaviors the team has recently added or changed? We expect **changes** to win, on the idea that extending a control or a display can expose untested combinations. If repairs cover more distinct tests, they win. An equal count is a tie. Neither wording nor a later count of individual notes may change that call.

Use the same [16 probes](probes.tsv) in both games. The unit of effort is a slot to study a behavior. We cannot equate execution times, measure the teams' real test coverage or predict defect costs. A probe like checking a marker is broader than a regression script for one particular marker. Keep those two questions separate.

## A clock and a reading rule

Use the [OpenRCT2](https://api.github.com/repos/OpenRCT2/OpenRCT2/releases?per_page=100) and [Warzone 2100](https://api.github.com/repos/Warzone2100/warzone2100/releases?per_page=100) release indexes checked on 30 December 2026. A build has an installer or package ending in exe, dmg, msi, AppImage, apk or deb. These are proxies for distribution. For each seat in the calendar, follow the stable tag to its game repository at that commit. Take only the first version heading's items. In OpenRCT2 read physical lines starting with a hyphen and one space. In Warzone read three spaces, an asterisk and one space. Keep the section for context. All item positions are in [the frame](window.tsv). A position like W2.14 means line 14 in the second Warzone file.

- Slots 1–3 in each game give 108 training items in total. Slots 4–5 contain **60 later items**, 39 in the park game and 21 in the battlefield game. Even a release with zero relevant changes remains in the window.
- Treat later stable reports as the outcome. The actual work may have happened earlier. For each later tag we asked GitHub for the latest revision of that changelog on its ancestry with commit time before 1 January 2025 UTC. Both tags per game led to the same [park snapshot](https://github.com/OpenRCT2/OpenRCT2/blob/9ba4beb1dc9a121676e48a55124da2c86f4ce4ae/distribution/changelog.txt) or [battlefield snapshot](https://github.com/Warzone2100/warzone2100/blob/96ce8bf73a90498895b4fa6c2b98eb76a6852cfb/ChangeLog). Do not inspect either snapshot until the choices are locked.
- Exclude later items already present in that project's cutoff snapshot. Compare complete whitespace-normalized bullets or any shared numeric issue reference with at least three digits or explicit commit reference. Count a reference even if the wording changed. This conservative filter can drop a genuinely new repair under an old discussion. Also score all later items with the filter off. A missing match cannot rule out an earlier public report, private work or another branch.
- The Warzone 4.6.0 file also contains 185 positions in beta sections between the stable headings. Keep them outside the main test. Separately add just the explicitly labeled repairs among those positions, still applying the cutoff screen. We cannot assume that a problem fixed during a beta ever affected a stable build.

## What earns a probe

Every row gets a type, one best probe or X, a short reason and at most one alternate probe. Identify the maintainer's first label after the bullet marker. Match complete labels case-insensitively, ending at the first colon.

- **F** covers `Fix`, `Fixed`, `Bugfix` or `Regression`. A fix documents a correction. It need not have been a regression.
- **C** covers `Add`, `Added`, `Feature`, `New`, `Change`, `Changed`, `Improve`, `Improved`, `Enhance`, `Enhanced`, `Update`, `Updated`, `Remove`, `Removed`, `Tweak` or `Revert`. Require the behavior in the probe to be affected.
- **X** covers other labels. Preserve them and check the closest misses. Do not transform a maintainer's improvement into a repair by guessing their motive.

Use the first concrete player operation and observable result a tester could inspect on a named surface. If identical steps support several checks, prefer the narrower one in the exclusions column. If still tied, use the first in table order and flag the other. A mention of a camera, option or text alone earns nothing. Keep a one-line change with several effects together. Use X for internal engineering, crashes alone, file integrity, abstract rules, balance, new content alone, vague changes, editing tools and items outside the menu. Omit any security detail. A visible issue outside the menu belongs in X too. Retain a plausible alternate probe, including X, when the reading is genuinely uncertain.

## Choose without looking ahead

1. Work per game. For each probe compute the number of training releases with a qualifying item, total qualifying items, then most recent slot with one. Rank on those three integers in descending order. Zero evidence gives three zeros. Break any remaining tie by increasing SHA-256 of the ASCII string `2025-01-01/R/A`, substituting the game's initial R or W and probe ID. This just supplies a reproducible order.
2. Reserve the first **two** using F and C together. Call these routine. The other 14 are under-covered only relative to that modeled routine. Play both policies on those same 14, one ranking F only and one ranking C only. Each chooses the top **three**. Retain overlap. Mark any empty-evidence pick so a lucky fill is visible.
3. For each supported pick take the latest matching release and first matching row there as a concrete example to replay. Use the example recorded in the training file. Freeze the files and produce all picks before opening either later set. Keep the generated picks unread during outcome coding. The reader can still anticipate some choices from the training items.
4. Code the 60 later positions in a mixed order with source identifiers hidden where possible. Record all later probes before viewing the picks. For every eligible match also ask whether the same **specific** training example would expose that fault. Require the same affected object or control, action and relevant condition. A new scene, input mode, device or failure check earns no credit. Record links between matching rows and keep uncertain cases out of this stricter score.

## Score and challenge

The primary score counts selected game–probe pairs with at least one eligible F in the two later stable sections. Maximum six per policy. Repetitions earn no extra point. Report each title separately. Also show counts of individual repairs, routine hits, unsupported picks and the stricter replay result. Include unmapped rows and the fraction of the available 14 probes per game with any eligible repair. Enumerate all equally likely sets of three per game for a base rate and exact finite comparison. This describes these particular lists and calls.

Keep the choices fixed while switching eligible outcome rows independently to their written alternatives. Find the lowest and highest possible difference, respecting the fact that one line cannot fill two slots. Separately switch all recorded training alternatives together and select again. Also examine all legal tie resolutions with a shared routine, remove routine reservations, retain early public rows and try the beta supplement. These are sensitivity checks. Never select the most flattering one as the main result.

Prefer a later correction missed by both policies for a worked test. Seek one where reading the note changes an action or assertion a designer could try, especially if a broad topic match hides a narrower miss. Do not infer the prevalence of any bug, actual studio workflow, player cost or performance on future projects.
