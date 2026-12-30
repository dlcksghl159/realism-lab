# Where the eighteen requests came from

One AI collector started with the subject and a language list in a fresh context. It had no access in its assignment to this skill, our examples, our comparison or the readers' choices. It wrote a plan before browsing on 30 December 2026. Each reading edition had a slot for a visible or audible problem and one for interaction or movement. The first leads and eventual choices follow.

| Writing | First two leads | Cases selected |
| --- | --- | --- |
| English | Screen cues, remapping | Crop maturity, a nested activity |
| Korean | 2D art in motion, camera | Damage labels, orbit pitch |
| Japanese | Sound transitions, pointing | Interrupted dialogue sounds, rendered buttons |
| Spanish | Sprite animation, collision | A four-pose walk, sinking feet |
| Brazilian Portuguese | Display sizes, aim | Two corner controls, sideways movement |
| German | Surfaces or light, camera motion | Trees changing shape, seat and head motion |
| French | Styled UI, player input | Pixel lettering, lost menu focus |
| Simplified Chinese | Graphics or spatial audio, touch | Particle order, two fingers |
| Traditional Chinese | Text or effects, contact | Missing glyphs, shudder at a wall |

The collector looked in local-language maker forums, game communities, Q&A, issue discussions and development write-ups. It preferred one firsthand report per thread, a specific observation, distinct apparent authors and varied tools. It dropped leads seen only in snippets, advice alone, reposts and reports about game rules. It changed subtopics before changing a language. One example is the German search for lighting problems leading to a player who specifically separated tree shape from shadow changes.

There are **18 source pages on 15 hosts**. The [sources](sources.tsv) summarize each report. The [requests](questions.tsv) and [criteria](rubric.tsv) are new adaptations. In F15 the [original post](https://ask.layabox.com/d/16387) concerns a transparent road and two effects. The fireflies, pillar and reverse trip are ours. In F16 a [follow-up](https://forum.cocos.org/t/topic/144939) points to the host platform. Tracing which touch survived can help localize the problem even if a game script cannot fix the host.

## What was held back

The collector saved the cases and their checks before we opened the set. We read them only after publishing the [plan](plan.md), [judging rules](judging.md) and [candidate](https://github.com/dlcksghl159/realism-lab/tree/0306c39bf116f034b830458e8cd3d6217ce814c9/). The [audit](check.py) reconstructs the two original tab-separated exports and checks the digests the collector supplied. This checks content. It provides no independent timestamp. The supplementary runs respond to the [two phrases](phrases.md) we found in every case.

We kept all 18, including seven questions, eight statements and three instructions. We found no exact match for the decoded source URLs in the frozen skill, studies or translation sources. We checked the 12 [development cases](../doors/probes.tsv) for the same failure and observation. Nearby examples worth flagging include the following.

- F02 shares a reach problem with D05. The cabinet ignores an action setting. D05 needs automatic scanning.
- F04 and D06 involve the same kind of camera. Orbiting to reveal a floor marker and changing views during inspection have different failure conditions.
- F06 and D10 both involve displayed coordinates. One must preserve an existing button's events. The other checks inclusion in a photo.
- F08 and D01 both show a hidden foot. One tests contact height, the other which pixels cover a shoe on a stair. The [new platform test](../../skills/realism-lab/references/starts/es.tsv) helped on F08.
- F10 and D03 both involve moving while aiming. The new request asks for the correct signed perpendicular, the older one for using a single stick in several modes.

Topics recur elsewhere in the existing collection. A new source URL cannot establish independent subject matter, an unfamiliar page for a language model or a unique author.

## Selection limits

The collector read the original pages. In a second pass, we found material supporting all 18 observations. Five pages had intermittent retrieval errors and required indexed text on repeat, F05, F06, F12, F14 and F16. No account establishes the current behavior of an engine. The language describes the writing. We made no inquiries into authors' locations or identities. No native-speaker panel checked the adaptations.

These are proposed searches inspired by reports. We have no logs of what the authors actually typed. The format and fixed quotas favor indexable public material and pairs of symptoms. Future collection should start with unprompted scenes from creators willing to share them, before offering categories. Include assistive devices, work done offline and communities with little search visibility.
