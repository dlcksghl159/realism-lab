# Can I find the mail chute and still get back?

[Player accounts and limits](evidence.md) · [First developer checks](from-guides.md) · [Plan](plan.md) · [Movement amendment](plan-steps.md) · [Replay](replay.md)

A ferry terminal has a clear route to boarding. Two public signs mark one-way chutes off to either side. Before committing, can you tell which side accepts mail on this floor, including the possibility that neither does?

The nearest-sign command correctly identifies the service counter on **every** flat layout. Let the player walk two steps either way and the command still cannot distinguish west mail from east mail. Allow a third step and it works. Including the return to the fork, that takes twelve steps and two requests in the worst case.

This is a synthetic test of what information reaches a player. The first tests give exact labels, bearings and ranges. A later test rounds distance. We played no audio and tested no people.

![The counter is two units north. The side signs are five units west and east. The nearest sign changes at the third step. In the side view, moving one step breaks the distance tie between two floors.](landing.svg)

## What changed the test?

[RNIB's developer guide, §9](https://github.com/RNIB-MediaAndCulture/Gaming_Devkit/blob/main/Devkit.md) already raises the choice of a side quest. The [spoken GPS recommendation](https://gameaccessibilityguidelines.com/provide-a-voiced-gps/) suggests giving an overview of nearby objects. Either could prompt a test beyond reaching the main objective. Testing one sound at a time would miss a different problem. An object can have a perfectly distinct cue and never be the one the game reports.

[SightlessKombat](https://www.sightlesskombat.com/the-last-of-us-part-i-accessibility-review/) describes having to approach likely item locations and the risk of losing a way back. In [和久井香菜子's Japanese interview and play report](https://www.famitsu.com/article/202510/55150), 野澤幸男 describes the advantages of a short horizontal space and a cue when close enough to talk. [Ross Minor](https://rossminor.com/2023/06/08/diablo-iv-blind-accessibility-review/) describes the difference between finding a door and recognizing a later passage through it. These accounts led us to **vary how far a player can explore without committing, then check the return after an unsuccessful try**. We invented the depot and its selection rules. The accounts describe other games.

## Try the smallest check first

Stand at the fork facing north. The counter is two units ahead. The side signs are five units west and east. Switch the mail sign between west, east and absent. Hold the boarding route and counter label fixed. Ask for the nearest sign at each safe position.

Two steps east, the east sign is 3 units away and the counter is about 2.83 away. One more step puts the east sign 2 away and the counter about 3.61 away. The same holds to the west. This is a competition for selection, even when both signs are in range.

[Minimum commands in the worst case](flat.tsv), including the walk back. Each request, one-unit step or quarter turn costs one. A dash means identical reports can require different choices.

| Available command | Range 5, stay put | Range 5, up to three steps | Range 4, stay put | Range 4, up to one step |
| --- | ---: | ---: | ---: | ---: |
| Nearest sign | — | 14 | — | — |
| Nearest in facing sector | 5 | 5 | — | 9 |
| Next in the local list | 3 | 3 | — | 8 |
| Entire local list | 1 | 1 | — | 6 |
| Nearest mail sign | 1 | 1 | — | 6 |

A single overview reports three signs at the fork. A single mail request reports at most one. It assumes the player knows what category to ask for. A short command count does not establish which is easier to understand. When range falls to four, **one reversible step restores a choice that more requests from the centre cannot**.

## Keep the empty trip

Give each sign an automatic entry cue within two units. In the [no-mail walk](contact.tsv), west reports freight on step 3. The counter signals the return on step 6. East reports freight on step 9. The counter signals again on step 12.

Suppress each sign after its first report and the mail answer is still correct. Both return cues disappear. The model can count steps exactly. Whether the repeated landmark helps or annoys someone is an open question. Restrict travel to two steps and neither side is examined. Silence there cannot establish that mail is absent.

## The upper floor changes the choice

In the [reserved depot](stacked.tsv), place another sign on each side, three units across and four up. From the fork it has the same horizontal direction and the same five-unit distance as the sign on the boarding floor.

- A complete list can report all five signs and leave the correct chute ambiguous. Adding the level to **each** entry resolves the choice in one request.
- Adding the level to **only the first mail result** can still leave the same upper sign hiding either lower choice. A floor label does not force a second result.
- One step east puts the lower east sign 4 away and the upper one about 4.47 away. One step to either side is enough to recover the choice in six commands with the ordinary list. A permanent ground-only sector succeeds from the centre in five commands, but [both upper signs disappear](stacked-coverage.tsv).

## Rounding can change the winner

In a [follow-up chosen after seeing the reserve](distance-plan.md), we tried reporting whole units. The two east signs now both say four. If the list still ranks them by their exact distances, its first east entry is the lower one. A mail-only search loses that clue when it omits the other sign. Round **before sorting** too and even a complete list can give identical answers in two depots requiring opposite choices. [Compare the two readings](replay.md#where-rounding-matters).

| One reversible step each way | Exact | Round the report | Round report and ranking |
| --- | ---: | ---: | ---: |
| Nearest mail sign | 6 | — | — |
| Nearest mail sign with level | 6 | 6 | — |
| Entire local list | 6 | 6 | — |
| Entire local list with each level | 1 | 1 | 1 |

These are [worst-case command counts](rounding.tsv) under the same rules. A dash marks an unresolved choice. The model knows the sorting rule. It cannot tell us whether anyone would infer a floor from order.

For a local inspection tool, keep existing controls when the actual landing allows both visits and a reliable return. At an irreversible fork, let the player ask for the next eligible public sign and identify the floor when needed. Preserve the option to explore upstairs. Read the information the game intends to offer and leave the route choice to the player.

[Inspect the unresolved pairs](stacked-pairs.tsv) · [Check the action counts](replay.md) · [Review the source decisions](screen.tsv)

Original code [MIT](../../LICENSE). Original illustration, observations and writing [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Realism Lab. Publications retain their own terms.
