# Before opening external sources

30 December 2026. I read the lab's [scouting guide](../../skills/realism-lab/references/scouting.md), [horizon](../horizon/), [release study](../forecast/) and [graphics regressions](../traces/). A local check for IME, preedit, input method, composition events and text fields found no exercise about confirming a candidate in a live game. I have not looked up external examples for this pass. These notes record the order of work internally. One assistant will collect and judge both routes.

## Decision

Which operations would we try before shipping a game's chat line or name field? A plausible starting check types text in another script and verifies the final string. My concern is that a keyboard can still be choosing the string while the game sees a command. Enter could send a message, Escape could close a field or Space could operate the game. A necessary alternative is that display, placement or field activation dominates the concrete problems in game reports.

Read two routes first. Freeze the checks before exposing the independent outcome reports.

- **Game implementation.** Use the SDL 2 text input tutorial and the Godot 4.4 LineEdit reference, one page each. These represent an event interface and a ready-made control.
- **Operating the keyboard.** Use Microsoft's Japanese-language instructions for Japanese IME on Windows and Apple's Chinese-language instructions for Pinyin keyboard operations on Mac. Prefer the Microsoft IME support overview and Apple's keyboard shortcuts for simplified Chinese. Read one page each, including tables. Use manufacturer documentation meant for someone entering text. If a page cannot be checked, record that fact and use the corresponding official instructions for that input method before opening outcomes.

Do not follow related articles into either test list. Record actual support and weak readings separately. The same physical key may have a meaning in both contexts. Look for a **different expected action before and after composition**. A longer page can include more opportunities. Compare equal test budgets independently of page count. Freeze a concrete score sheet before reading the four pages and a selection before reading outcomes. A negative or inconclusive comparison stays.

## Independent game reports

Use the public issue trackers of **ddnet/ddnet** (2D) and **luanti-org/luanti** (3D). Each is a multiplayer game or game platform with a text entry path and its own codebase. Use issues created from 1 January 2018 through 31 December 2025 UTC. Exclude pull requests. Use both open and closed reports. Keep two title routes per project.

1. A technical route matches the word IME, its plural or the phrase input method.
2. A language route matches Chinese, Japanese, Korean or CJK. Omit IDs already in the technical route. This deliberately permits reports about translations or fonts and avoids filtering by any proposed key or operation.

Use case-insensitive English terms with word boundaries. Sort issue numbers in ascending order. Take all if there are six or fewer in a stratum. Otherwise take six at centered rank fractions (2i + 1)/12 for i = 0 through 5, rounding down to a zero-based index. Keep the misses. Retrieve public counts and IDs only before the lock if needed to check access. Inspect opening reports after the lock. Keep links, IDs and original judgments. Omit identities, quotes, screenshots and unrelated personal or technical details.

If an issue index cannot be read reliably, record the failure first and try another public route for the same index. If an entire project's inventory remains inaccessible, use **ppy/osu** and then **OpenRA/OpenRA** as replacements, in that order. If fewer than four reports across the primary projects describe a specific failure in text entry, keep the first results and add those two projects separately with the same selection. Do not replace a thin result merely to improve a score.

The projects and terminology are purposeful selections. Game libraries, reports and operator guides can share implementation lineage. This is a test of transfer between reading tasks, with no claim that the issues are newly filed, still reproduce, represent players or measure language coverage.
