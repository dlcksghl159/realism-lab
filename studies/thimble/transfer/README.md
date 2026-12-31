# A perfect loop in the wrong pose

A plain cut from **Run** to **Rest** left a boot in midair. Our restart tool put it down. Look along the dotted line at the mouse’s coat. The second copy is still **4 mm too low**.

![Three copies of the same felt mouse. A dangling boot, a repaired boot with a low chest, and the complete pose. The lower diagram shows both sides of each ankle joint.](poses/return.webp)

[How the picture was made](poses/) · [Download the animated mouse](https://dlcksghl159.github.io/realism-lab/thimble/Thimble.glb) · [Use the skill](../../../skills/realism-lab/references/keys.md#check-a-missing-component) · [Three.js and a fading step](mixer/)

All three copies were meant to look alike. These are poses from an intentionally sparse export in Godot 4.8, with the studio wool and lighting put back in Blender. The downloadable toy carries both sets of tracks. Try a copy in your own engine.

## Two questions to ask at a cut

1. **Would I get the same pose if I opened this action first?** Look at a raised heel as you enter idle. Repeat from the opposite part of the stride. In our first file, the near heel could miss by **20.75 mm**. How we got there mattered.
2. **Is that first pose right?** Compare it with the model in the art tool. The chest rotated in the idle but it had no position keys in that action. Even without a preceding run the chest began at the wrong height. No amount of comparing one visit with another could find that.

The first problem came from a whole part going silent. The second came from a silent component of a part that was **still moving**. We had gone looking for slow drift between idle loops. Either mistake can survive five perfect repeats.

## Which change fixes which part?

We tried each of the 24 outgoing poses with every incoming pose, both ways, and opened each pose by itself. Here is the **Run to Rest** direction through Godot’s runtime reader at 60 Hz with removal of immutable tracks off. These outcomes held in all five builds we tried, from 4.4.1 to 4.8. The threshold for investigation was 0.05 mm on this particular toy.

| What we put back in the idle | Rest tracks | Wrong on first visit / 24 | Wrong after running / 576 | Changed from first visit / 576 |
| --- | ---: | ---: | ---: | ---: |
| Nothing | 14 | 24 | 576 | 576 |
| Two boots | 18 | 24 | 576 | 0 |
| Other joints | 21 | 0 | 576 | 576 |
| Both | 25 | 0 | 0 | 0 |

Turn removal on and all four versions collapse to the first result. They all start with the same unanimated still. Some constant channels match it exactly. Try changing **only the still**. The complete exports below have byte-identical binary chunks. The JSON gives the model a different starting pose.

| Display pose with removal on | Broken action | Peak discrepancy |
| --- | --- | ---: |
| First resting pose | Rest | 20.754 mm |
| Run 10 | Run | 5.483 mm |
| Run 10 with the chest drawn back 1.30 mm | Neither at these ticks | Under 0.00002 mm |

We used the third still for the download. It suits this mouse and makes a good preview. **Keep a commissioned still.** When you control import, it is easier to explain which values you need and verify that they survived.

## Do we need a new tool?

For a single faulty clip, try the smallest change first. Our [existing restart](../../../skills/realism-lab/scripts/rigid_player.gd) restored the idle boots. Adding **one position key** at the right height on the chest restored the rest. The key alone left the boot behind. A `RESET` clip containing just that key did too. Switching to deterministic mixing made the visits agree but left the pose wrong by up to 7.58 mm.

For a set of full-body rigid clips that should own the whole pose, [copy the missing components from a fresh model](../../../skills/realism-lab/references/keys.md#check-a-missing-component). At 60 Hz in Godot 4.8 the copies came within 0.00002 mm in all 8,400 visits across seven files. This adds keys and claims control of components the artist may have intended to leave free.

**Try to break it.** Play Run 11, stop with the current pose retained, then build the library. All 600 Rest visits now agree with their respective first visits. Every one is wrong. The tool cannot infer the original pose from a stopped player.

## The editor can change the answer again

We put the shaded model through Godot 4.8’s editor importer. **Both actions kept all 25 tracks in every row.** Only the fourth setting below reproduced all 48 sampled poses within the chosen tolerance.

| Import | Keys across both actions | Rest misses / 24 | Run misses / 24 | Peak in either clip |
| --- | ---: | ---: | ---: | ---: |
| Default 30 Hz | 791 | 23 | 22 | 1.512 mm |
| 30 Hz without optimization | 1,550 | 0 | 12 | 0.786 mm |
| 60 Hz with optimization | 1,259 | 23 | 22 | 1.022 mm |
| 60 Hz without optimization | 3,050 | 0 | 0 | Under 0.00002 mm |
| 60 Hz, precision 6 | 1,625 | 0 | 8 | 0.373 mm |
| Same, both other limits at 0.000001 | 1,790 | 0 | 4 | 0.373 mm |

For this file start with **60 fps in Import** and **Optimizer disabled on the AnimationPlayer** in Advanced Import Settings. Reimport. Use that as a reference before deciding how many keys the game needs. A smaller asset may well look just as good from the game camera. Try the [short reversal test](../../line/transfer/) with the settings you plan to ship.

The editor also **rescued** the sparse file at 60 Hz with optimization off. It supplied missing tracks by default. Telling it to import only the supplied components brought both errors back. A test that loads the GLB at runtime cannot stand in for a second test using the imported scene.

## Would a softer transition help?

In [Three.js](mixer/) we could cut cleanly by stopping the first action while its mixer still owned the model. A 100 ms fade reduced the largest step of either sole in **all 1,152 changes**. It also opened a gap between the ends of two linked parts in **all 1,152**. The largest separation was 2.364 mm. A [two-joint correction](mixer/knees.mjs) closed the gap at the sampled instants and moved the knee by as much as 2.618 mm. Look at the knee, the cloth and the ground before choosing that version.

[How to repeat the tests](method.md) · [All rows](markers.tsv) · [Plan](before.md) · [Follow-up](again.md) · [The original gait questions](../plan.md)

These are internal positions and distances, measured on one rigid character. They do not establish how many people could see a difference, whether two meshes intersect or which transition an animator should prefer.
