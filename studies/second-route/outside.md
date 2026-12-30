# Which end of the tire track disappeared?

N20 had no accepted test in any of the five lists. The [German question](https://forum.giants-software.com/viewtopic.php?t=79386) is about a vehicle coming off a field. A number of metres is given as an estimate. The important line describes **when new marks stop appearing on the road**. A visually shorter trail could also come from older marks disappearing.

## Check the best-looking matches

| Frozen passage | What it gives us | How a change could pass while the problem remains |
| --- | --- | --- |
| P1368 · First for C and D | A painted point on the tread, a stop at a support change and a reversal | Eliminate wheel slip. The tire can still stop marking the road at the original distance. |
| P0429 · E's only choice, third for D | Contact events, a rigid road, print lifetime and reappearing at a streaming boundary | Double each mark’s lifetime. The camera can see a longer tail, even if the tire runs out of material at the same place. |

Both readers marked both passages P. The [proposed observation](sealed/goals.tsv) was distance to the **last fresh imprint**, time until prior prints fade and a clean tire control. The new critic required comparing the first of these across speeds or deposition settings.

## Try outside the pool

I also looked at material on a [wheel shedding mud](passages.tsv) (P1219). It asks whether a particle separates from the correct place with the expected velocity. This is closer to **emission**. It never tests when emission should end. P1001 integrates signed travel and treats reversal separately. P0511 ties a footprint to an accepted event. A wheel can roll correctly, shed the first particle correctly and create one durable record per contact, yet load its tires forever.

To reproduce the broader screening, match these case-insensitive whole words on the `test` field. The [offline check](check.py) counts 57 passages, 55 outside the N20 results. I screened the matching contexts and read the promising passages. A second scan for deposition and wheel-mark phrases returned four passages using the word “stamp” in other senses. This cannot establish that no better example exists.

```text
wheels?|tires?|tyres?|tread|lugs?|wheelbase|mud|imprints?|footprints?|decals?|skid|soil
muddy|stamps?|impression|wheel marks?|tire tracks?|tyre tracks?|paint trails?|skid marks?|tarmac|stain|deposit|deposition|ink trail|coated wheels?|dirt road|residue|road marks?
```

## Change what the next test measures

Mark the field boundary. Drive the same path twice at different speeds. Stop on the road before repeating. Log an ID and distance at every new imprint, then the first frame it becomes invisible. If extending the lifetime changes the last new ID, check storage or allocation coupling. Try a clean approach. Apply material to a short part of one tire and inspect the gaps as well as the last mark.

This is a proposed test for an original game. [Kiln Run](../treads/) uses an original vehicle and transfer rules. Its [plan](../treads/plan.md) preceded the trials. The historical report cannot establish their implementation in the original game. A later addition to the skill cannot earn credit in this frozen comparison.
