# Could the answer change our advice?

**The German list cannot clear one of our tests.** We can tell from the [choices](choices.tsv) alone. This note follows the [published plan](https://github.com/dlcksghl159/realism-lab/blob/46dd0a55626feed06ac79d5a7f2b539739e3bf60/studies/horizon/preis/before.md) and precedes the first German Deck report request. It changes no rule.

| Matched games | Type slots | Symbol slots | Best possible lead over both fixed choices after any one deletion |
| --- | ---: | ---: | ---: |
| Earlier festival, 33 | 26 | 7 | 6 |
| German prize, 11 | 10 | 1 | 0 |

The label differs from always inspecting type on just one German title, **The Bear**. Even a perfect warning there disappears if we leave that game out. An incomplete answer there would leave identical choices on every complete game.

Each different choice can earn at most one point. Even under ideal complete answers, the smaller of the two slot counts limits the lead over both fixed questions. Leaving out a game on the smaller side removes one more point. A strict lead needs at least two slots of each kind. This only checks whether success is possible.

Run `python -B studies/horizon/preis/reach.py` before fetching answers. It reads the two assignment sheets. For a new list pass its path as an argument. If adoption is the only decision and the best possible lead is zero, stop there. We still have a second question here. Could two games with the same clues require us to inspect different parts of the screen?

We kept the frozen matching rule. Three listings carried extra subtitles and one name had no match. The short name Peppered also matched a different studio's game. We checked the [prize entry](https://deutscher-computerspielpreis.de/chronik/peppered/) and the two store records for [1213600](https://store.steampowered.com/api/appdetails?appids=1213600&filters=basic%2Cdevelopers) and [1883370](https://store.steampowered.com/api/appdetails?appids=1883370&filters=basic%2Cdevelopers). Only the longer title was by the nominated studio. No eligible ID repeats an earlier game or pilot.
