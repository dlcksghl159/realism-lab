# The mouse keeps coming home

Thimble breathes in, rocks forward and settles back. By the end of five idle loops a faulty version has gone **15 mm forward and 3 mm into the desk**. Reset the model’s position at every wrap and all five returns look perfect. The boots still slide.

**Mark a point on the collision body and the matching point on the picture.** Here they belong together on the desk, between the boots. Record the gap at every return *and* throughout each breath.

![Four traces of forward error across five loops. Drift ends 15 mm ahead. A reset, a broad pulse and a narrow pulse all end at zero but reach 2.97, 6 and 6 mm. Below, pinning the hips can shift a 48 px drawing by a cell.](five.webp)

We added these errors to the placement of [our animated toy](../transfer/). The shipped clip keeps its own root still. Its hips sway **0.92 mm** along the board and bob **1.08 mm** from low to high. Both boot centers stay planted.

## Three checks on the same eight seconds

Start at drawing 0. Sample 60 times a second. Each idle drawing lasts four samples. Here the gap is the full distance between the markers, including the downward error. The figure above shows just the forward part.

| Placement | Gap at return five | Largest gap | Biggest jump in one sample |
| --- | ---: | ---: | ---: |
| Follow the body | 0 | 0 | 0 |
| Add a little each time | 15.30 mm | 15.30 mm | 0.03 mm |
| Reset at the wrap | 0 | 3.03 mm | 3.03 mm |
| Pulse up to drawing 6 and back | 0 | 6.12 mm | 0.40 mm |
| Pulse between drawings 6 and 7 | 0 | 6.12 mm | 3.06 mm |

**Comparing returns** catches accumulation. **Checking against the body** catches a repeated error. **Checking the biggest step** reveals what the reset costs. In this toy the useful repair was to place the model from the body’s current transform on every update and leave the animated joints alone.

Try starting on any of the 24 drawings. The short pulse escapes **all** whole-drawing checks, even across all five loops. Move the checks one sixtieth of a second later and they catch it once each loop. At 60 Hz it affects 15 of 480 samples.

## What would change the answer?

**If the game updates both picture and placement only at drawing times**, the short pulse never reaches that sprite. Keep the drawing for four samples but update its position each sample and the same sprite moves two cells away and back. Match the clock of the output you care about.

**If the camera follows the mistake**, the 48 px mouse can play exactly the same pictures as the good version while moving away from its body. In one test the board cancels the forward slide and the camera follows the sinking mouse. Copying the misplaced picture back onto the collider closes the gap and takes the collider off its planned path. Check the body against that independent path too.

**If the artist pins the hips**, both boots follow the correction. With the opening hip position held fixed, they sink 0.695 mm and lift 0.384 mm. At integer placement all 24 [idle drawings](Rest.png) still match the good version byte for byte. Move both versions right by 6/32 px before rounding and the tie holds. At **7/32 px** drawings **14, 15 and 16** shift by one cell. A clean sprite comparison at one alignment can miss moving feet.

## Keep the climb

On a 12° board, slow the [run](Run.png) to quarter speed and advance 54 mm per stride. The board slides back 6 mm per cycle. Over five cycles Thimble gains **49.90 mm of height** while keeping **2.36 mm of hip bob** relative to the body. The two soles meet their respective moving board marks within the numerical tolerance of 0.0001 mm at all 330 sampled stance instants.

Hold the visual root at world height zero and the horizontal trip is identical. The root finishes **48.81 mm below the board**, measured perpendicular to it.

[How to try this in a game](method.md) · [All 24 starts](starts.tsv) · [Whole traces](trace.tsv.gz) · [Original plan](../plan.md)
