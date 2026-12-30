# Why count new imprints separately?

[Study](README.md) · [Frozen plan](plan.md) · [Searches](search.tsv)

## What the report can establish

The indexed German [GIANTS forum thread, 8–11 March 2015](https://forum.giants-software.com/viewtopic.php?t=79386) begins with a request for longer visibility. It then describes the vehicle ceasing to leave further marks on the road after exiting a field. The writer gives an explicitly guessed distance, wants double or triple and describes already finding a change in intensity. That sequence led me to prioritise **where the next print appears** and to keep initial opacity fixed. A second reading, a longer strip simultaneously visible behind the vehicle, gets its own test.

The index showed the opening message and three replies, including one attributing a length to fixed code and another pointing to general persistence. Two direct page opens failed. Searching for the linked thread number brought back the first discussion. [Opening by that number](https://forum.giants-software.com/viewtopic.php?t=69908) also failed. I could verify neither proposed fix. The source supports a question about a play experience. It cannot decide between ending deposition, rapid fading, a record cap, hidden marks or some other cause.

[Rolling](../rolling/README.md) checks motion at contact. [The ground guide](../../skills/realism-lab/references/environment.md) already asks about a footprint's link to a surface, revisiting a location and its persistence. I also checked [Wake](../wake/README.md), [Rooftop Post](../pixel/README.md) and [Reedlight](../reed/README.md). The missing decision here is what state **travels across the boundary on a particular tire**. A stationary world coordinate, a travel counter and a named tread block can agree on an uninterrupted first pass.

## What the production sources changed

| Inspected directly | What to separate in the test |
| --- | --- |
| [Unity 6000.0, Trail Renderer properties](https://docs.unity.com/en-us/engine/6000.0/manual/visual-effects/lines-trails-billboards/rendering-trails/class-trail-renderer) | Time sets how long a point lasts, Min Vertex Distance concerns spacing and Emitting controls whether points are added. Hold spacing fixed while changing permission and life independently. |
| [Epic, Niagara emitter update group](https://dev.epicgames.com/documentation/unreal-engine/emitter-update-group-reference-for-niagara-effects-in-unreal-engine) | A per-unit spawner follows distance and a rate spawner follows time. Here every candidate still occurs at a tread contact. A clock merely closes the window. This avoids confounding the number of samples per metre with permission to print. |
| [BeamNG, Ground Models, Skid marks](https://documentation.beamng.com/modding/levels/level_formats/groundmodels/) | A receiver can disallow skid marks. Keep the same paving in every trial. Crossing onto receptive paving alone should leave zero clay marks on the dry control. |
| [Madrigal Games, DevShot 5, 2021](https://www.madrigalgames.com/blog/devshot-5-tire-tracks/) | Sebastian describes a work in progress using procedural meshes and a track texture with slip-dependent appearance. The post names overlap and changes of direction as complications. Reverse over existing cells with slip disabled. |
| [Pavel Zagrebelnyy, Mud and Water of Spintires MudRunner, 2017, wheel tracks section](https://www.gamedeveloper.com/programming/mud-and-water-of-spintires-mudrunner) | The lead developer describes a surface mask, a strip following the wheel and explicit depth ordering for recent tracks. Separate a new entry from the latest visible layer. Our last-write rule discards the old appearance at a cell. That choice has consequences for the storage comparison. |

None of these describes the reported implementation. In a game using a continuous ribbon, disappearance between samples or a projected receiver mask could produce gaps with a full supply.

## A challenge from soil measurement

[Lenko, Kranz, McLaughlin and Heitman, IECA, 2025](https://news.ieca.org/how-soil-properties-influence-mud-removal-from-tires/) describe mounting sections of tire with prepared mud, making four or eight contacts on exit treatments and weighing the sections. Their tests included three soils at two chosen moisture levels. Even for a single newly installed stone exit, mean removal after four contacts ranged from **3.6%** for silty clay at 0.4 g water per g soil to **58.2%** for sandy loam at 0.3 g/g. On the subset with more contacts, the two mats did not show a proportional increase. A fixed number of contacts per load is a drawing convention here. These mass differences cannot calibrate mark darkness, track length or a transfer probability.

The [NCDOT project summary, 2023-13](https://connect.ncdot.gov/projects/research/pages/ProjDetails.aspx?ProjectID=2023-13) describes the same comparison. It is one project. NCDOT sponsored it and suppliers provided the mats. Local loading of a tread section inspired the short-strip challenge. The field study did not test our proposed map of tire blocks.

A different measure appears in the [EPA construction study, April 2001, section on the Deramus site](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=900F0B00.TXT). The November 1999 method sampled loose material on asphalt after about 50 vehicle passes across the boundary. I could inspect the text of the method on first open. Follow-up access was unreliable. Even an accurate accumulated mass would not identify which contact stopped making a visible print. I used no emission estimate.

## Screening limits

The [query log](search.tsv) groups paired or related searches by route. These were targeted checks in German and English. Coverage is selective. Repeated snippets, alternate URLs and the second description of the same field study add no independent evidence. The [iRacing article](https://www.iracing.com/dave-kaemmer-comes-clean-on-dirt/) failed to open. The [Minnesota vehicle tracking guidance](https://stormwater.pca.state.mn.us/construction_stormwater_best_management_practice_vehicle_tracking) concerns mitigation, and [California's bulletin on impressions](https://oag.ca.gov/system/files/media/peb-23.pdf#page=8) concerns recording marks. Neither supplied a transfer law. The study includes no third-party imagery, scripts, player identifiers or material constants.
