# First reading

**Addition after dispatch.** We added six effects from the [earlier set of reported problems](../find-it/sources.md) before the first readings. We had received counts from collectors and had not opened the examples. Reading only examples where someone deliberately took a liberty would give away too much. These controls are separate reminders of what a creator or a player might want changed. They are shorter summaries from a different source and author. Do not treat this as a test of how well a reader can guess the source.

| Report | What the reader sees |
| --- | --- |
| Q02 | At an oblique angle with the view over the right shoulder, part of what's behind a wall appears in front. Center the view on the actor and only the wall appears. |
| Q09 | One finger drags on the left. Lift a second finger on the right and the first drag holds its current value. Start another right drag and it updates again. |
| Q10 | As the camera moves, map tiles flash in other positions on the phone. The same motion in a browser shows the usual arrangement. |
| Q18 | The map keeps the earlier poses of the walker as successive poses are drawn. There are four drawings for each direction. |
| Q22 | On idle, the imported actor moves away from the collision body. During travel, the body follows the terrain. |
| Q25 | A particular touch mapping turns the camera in one direction. With two mappings the view responds in both directions. |

## Reading order

Shuffle kept accounts and controls with Python 3, starting with the three lists in A, B, C order and then the six rows above. Use a local `Random(94317)` for the shuffle. Keep IDs fixed afterwards. Two assistants in fresh contexts read the effects separately, one forward and one in reverse. They receive the same skill and query. Check their initial decisions before sending the aims. Save each first response. For each case ask them to label the **first** recommendation in the skill as one of these.

- **Preserve** the effect and look for a boundary where it stops working.
- **Change** the effect. Run a check that would call for removing it if reproduced.
- **Ask** about the aim before calling for a change or defending it.
- **Gap** if the skill provides no useful first step here.

A request for more data can accompany any of the four. **Ask** specifically means the missing intention would change the recommended action. Distinguish a check for a mechanism in the example from general advice about the brief. Record the most useful passage and one concrete test including a condition to keep. Once the purpose and source are visible, decide again and explain any change.

Keep both readings. Split strong disagreement (one would remove what another would keep) from a request for intent. Do not use the control cases for experiment selection. Deduplicate projects in A, B, C order for the sensitivity pass. Also drop any lead where either reader flagged a purpose clue before the reveal. When sources share an author, team or venue, show whether the takeaways depend on counting all of them.
