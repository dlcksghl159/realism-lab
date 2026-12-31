# Can a search help you choose the next frame to inspect?

You can check one thing. When a fired arrow reappears, do you check that it moves, or that the previous hit has disappeared? Do you fire once or twice?

![Two shots in two builds. Only firing the same arrow twice and watching the target catches the premature impact mark.](launch.svg)

The [original report](https://github.com/godotengine/godot/issues/102025) describes a brief flash. The drawing and the two builds in this exercise are ours. A useful test has to put the actor in the right state **and** look at the right signal.

We thought an extra research passage would help. All six AI readers made the right choice and decision on all nine problems, including the two readers who saw **only the request and four possible checks**. The experiment could show no benefit. At the same time, both judges together credited **zero** of the selected passages. Choosing a good test from a menu can hide how hard it is to find one.

## What reached the reader?

We sampled [nine public reports](candidates/collection.md) by date under a [published plan](before.md). We wrote each request in Korean and Japanese, gave one query writer per language the request without options and ran one local search per card. We paired two further searches on the same English terms. One looked in 62 installed guides. The other looked in 194 repository articles and indexes. We kept the first three matching sections by file and line. No sampled link required exclusion. Each selector could pass or choose one excerpt before seeing the four checks.

**Every first search came back empty**, including the controls. Of 22 phrases, 21 went to the [notes command](../../skills/realism-lab/scripts/notes.py), one to guide search. The recorded run used the literal phrases, without shortening, partial matches or a second local attempt. This says little about what a freely searching maker could find.

| Main cases | Guide chosen | Article chosen | Both judges credited a passage | Right probe and both decisions |
| --- | ---: | ---: | ---: | ---: |
| Korean | 3 / 9 | 1 / 9 | 0 / 4 chosen | 9 / 9 in each of three arms |
| Japanese | 6 / 9 | 2 / 9 | 0 / 8 chosen | 9 / 9 in each of three arms |

No reader received a local catalog item. Across main cases, there were **no supported passages or joint successes in either reading arm**, retaining all 18 presentations per arm. The judges agreed on 10 of 12 main excerpts and two of three controls. The disagreements were two uses of one shadow exercise and a sound example. [Both readings and reasons](outcomes/) remain separate.

For example, a passage describes varying shadow bias and isolating a caster. One judge found this enough to examine separation. The other wanted a check at the spotlight's default setting. A comparison of two still crops also sounds promising for a shaky menu. Both judges wanted the edge tracked **during** the drag. Passage length, file order and a strict agreement rule all constrain this result.

## What changed the decision?

Each build answered the one chosen yes-or-no question. All three readers per language agreed on both decisions and on the critical observation in every main case. There were zero Korean–Japanese disagreements in the underlying observation or the working and altered verdicts. A and B, X and Y and the two builds were shuffled separately in each language.

| Public issue | Check that separates the builds | Korean cell | Japanese cell | Excerpt received in Korean / Japanese |
| --- | --- | :---: | :---: | --- |
| [2D · 101312](https://github.com/godotengine/godot/issues/101312) | Cross the new shadow edge and look for intermediate brightness | AY | BX | — / Guide |
| [2D · 101686](https://github.com/godotengine/godot/issues/101686) | In the compatibility view, look across distant tiles for bright lines | AX | AX | Guide / Guide |
| [2D · 102025](https://github.com/godotengine/godot/issues/102025) | At the second launch, look at the previous impact point | AY | BY | — / — |
| [3D · 101589](https://github.com/godotengine/godot/issues/101589) | After the new bake, check neutral regions across the scene for red | BY | BY | — / Guide |
| [3D · 101823](https://github.com/godotengine/godot/issues/101823) | On the changed backend, follow body and skeleton throughout the fall | BY | BX | — / Guide |
| [3D · 101857](https://github.com/godotengine/godot/issues/101857) | Under the new defaults, look for light between base and cast shadow | BX | AX | Guide / Guide |
| [UI · 101357](https://github.com/godotengine/godot/issues/101357) | After recentering, compare the window's vertical position to launch | BX | AX | — / — |
| [UI · 101963](https://github.com/godotengine/godot/issues/101963) | On the new build, measure the drawn panel width at launch | BX | AX | — / Report |
| [UI · 102656](https://github.com/godotengine/godot/issues/102656) | Under whole-window scaling, follow the menu image through the resize | AY | BY | Both / Both |

Both means a passage reached the Guide reader and another reached the Report reader. Each saw at most one. [Raw scores](outcomes/score.tsv) give paths and ranges. The `canonical` column maps shuffled cells back to row then column in the [key](outcomes/key.json). Here `10` means challenge and target. Two digits under `readings` instead mean the observed answers for M and N, in that order.

| Use comparison | Korean wins / losses / ties | Japanese wins / losses / ties |
| --- | --- | --- |
| Report against Guide | 0 / 0 / 9 | 0 / 0 / 9 |
| Report against Brief | 0 / 0 / 9 | 0 / 0 / 9 |
| Guide against Brief | 0 / 0 / 9 | 0 / 0 / 9 |

All 54 main decisions used separating probes. There were no false alarms, guesses from equal readings, insufficient judgments, invalid responses or omissions on these cards. On the label control, all six readers checked whether the ink fit after narrowing the menu and classified both builds correctly. On the sound control all six returned two insufficient judgments. A lit button supplies no observation of audio playback.

**Keep the workflow.** Neither reading arm earned a trial under the [rule](before.md#decide-what-to-change). Removing any single problem left eight ties per comparison in each language. No Report win qualified for the extra package search.

## Could the options give it away?

| Pick a cell, ignoring the build judgments | Korean out of 9 | Japanese out of 9 |
| --- | ---: | ---: |
| Always pick AX, AY, BX or BY, respectively | 1, 3, 3, 2 | 4, 0, 2, 3 |
| Best constant in hindsight | 3 | 4 |
| Most overlapping adjacent character pairs | 1 | 4½ |
| All three readers, each | 9 | 9 |

We used NFKC, lowercase, removed whitespace and counted unique adjacent pairs shared with the request. We chose a situation and a question separately, splitting ties uniformly. This rules out one simple way to solve the cards. The request still described the intended result and the options supplied a plausible test. A better challenge would ask the reader to **invent the test**, then run it on a fault and a legitimate variation that look alike at first.

Each arm and language has one AI run. All saw our adaptation and one controlled bit change. This exercise measures neither human ease of use nor engine behavior. A rejected excerpt can still suggest where to look. No score measures the effect of a real fix.

## Replay

[Sources and alternatives](search.md) · [Selection](candidates/proposals.tsv) · [Card commitment](cards/lock.md) · [Queries](query/) · [Passages](selections/) · [Choices](choices/) · [Judgments](judgments/) · [Key and evidence](outcomes/)

Run the offline check from the repository root with Python 3.11 or newer. It reconstructs the cards, the four readings, the vote pairs, comparison and score table. The key recorded the second screening file with Windows line endings. The check restores those 11 line breaks for that one input digest. The key and its salt match the original commitment byte for byte.

```sh
python -X utf8 -B -S studies/borrow/check.py
```

To replay retrieval as well, use Node 22 and a Git checkout containing [the pinned commit](https://github.com/dlcksghl159/realism-lab/commit/587b9ccb63e629d1fbbd2fa070c55d61b5103d89). These steps read historical blobs and rebuild local packets without a network or a model call. The independent replies are fixed observations.

```sh
python -X utf8 -B -S studies/borrow/material.py
node studies/borrow/retrieve.mjs
python -X utf8 -B -S studies/borrow/packets.py
python -X utf8 -B -S studies/borrow/readings.py
python -X utf8 -B -S studies/borrow/evidence.py
```
