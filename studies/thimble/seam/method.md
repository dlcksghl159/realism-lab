# Measuring the apprentice

[See the comparison](README.md). The artist's question and the first comparisons are in the [workshop plan](../critique/seam.md). This is an exploratory staging exercise with one new character. We designed the lights, workbench and choreography together. During rough production we also looked at a side camera and added table supports. That view was never unknown to the maker. The grid of cameras and the choice of a revealing frame came **after** looking at the close staging. Neither the camera grid nor the changes of costume are a blind evaluation.

## Time and contact

All times are drawing indices from zero at 24 Hz. The seven-second shot contains 168 frames. The [timing](timing.py) interpolates between authored targets with a cubic ease. All five branches separate at 80. They share 0–79 and 140–167. We shoot the shared drawings once. Hand coordinates agree to within 1e−12 mm on the shared integers. Interpolating into the same endpoint via two paths can differ at the last bit. The earlier and later frames of the **film** use the same source.

- The near hand meets its loose thread through 20. The end slips. The surfaces first intersect again at 54, three drawings before the pad target reaches the catch key at 57. The mitten holds the end through 72. Both ends then lie along the work.
- In A and C the near hand touches a crossing at 98–103 and 111–113. The same hand also meets the parked end at 101–102 and 111–113. In B and D the near hand touches the crossing at 96–122 and the far at 99–125. These are **intersecting surfaces**, an intentional overlap between soft pieces. A collision manifold, a grip force and a believable tap are different questions.
- In E the near hand meets its own end at 87–129 and the far at 88–130. All five resume contact with the ends at 147.
- The [head measurement](contact.py) uses a segment from the head pivot toward a marker on the muzzle. We compare its direction with a ray from the pivot toward (28, 82, 62) mm, a mark in the doorway. During 80–139 the smallest angle is 82.31° in A and D, 3.55° in B and C at tick 90, and 78.24° in E. We never infer where a viewer looked. We do not even model independent eyeball aim.

The [fabric](cloth.py) uses two moving cut edges. The eyelets follow the surface and cubics guide the loose ends. We key the opening, bounce and hand attachments for a particular shot. Thread lengths can change. The two upper threads are individual sweeps with a lighter helical accent. There is no needle simulation, conserved length, cloth pressure or simulated friction.

## A grip can reach through the table

The [two-link solve](rig.py) starts at the shoulder. Subtract the rotated pad offset from the grip target to find the wrist. Write `d` for the shoulder-to-wrist distance and `u` and `v` for the lengths from the shoulder to the elbow and the elbow to the wrist. Here they are 10.19 and 8.95 mm. Keep `|u−v| < d < u+v`. Full extension leaves no choice of bend.

The elbow belongs to a circle. Its center is `x = (u² − v² + d²) / (2d)` along the reach direction from the shoulder. Its radius is `sqrt(u² − x²)`. Project a guide perpendicular to the reach, normalize it and go that radius from the center. The key poses keep the guide clear of the reach axis. The constraint fixes the pad position. Measuring the elbow angle or the sleeve volume needs more information.

We tried a different pole and wrist direction, lowered the bench 8.5 mm, moved the shoulder rest 2 mm forward and 3.24 mm down, and tucked two rows of the scarf. The higher ring rises 1.17 mm, the lower 3 mm. We scale the rings as well. These are choices about the toy, recorded in [six configurations](contact.py). The first three reuse the final wedge and thread paths for comparison, including the way the ends are parked. They are reconstructions of the poses we rejected. The original blocking included a different wedge.

The same solver and all five performances run in every configuration. In addition to the pairs in the main table we observed these drawings.

| Setup | Hand and wood | Hand and face | Hand and scarf | Sleeve and laces or ends | Left arm and right arm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Low | 0 | 0 | 400 | 95 | 0 |
| Wide | 0 | 0 | 400 | 0 | 0 |
| High | 0 | 27 | 340 | 0 | 0 |
| New bench and shoulders | 0 | 0 | 10 | 0 | 0 |
| Scarf tucked, catch too low | 0 | 0 | 0 | 0 | 0 |
| Finished pose | 0 | 0 | 0 | 0 | 0 |

`left` is the near arm, `right` the far one. We run [surface overlap](../../../skills/realism-lab/scripts/clearance.py) on evaluated meshes. The selected sleeve includes the cuff, cap, sleeve and slip stitches. The hand includes the paw, finger and thumb. Face means the head, two muzzle pads and nose. Scarf includes the two knitted bands and knot. Wood means the wedge, cloth means the two blue panels. The crossings test all six main swept laces but omit highlights. We exclude hair, embroidery on the fabric, eyelets, eyes, mouth, other wardrobe, furniture and internal rig joints from this check. Containment can escape a surface test.

We repeated the final take settings at all whole and half ticks, now including the shared action five times, once on each branch. All 1,675 poses passed the ten selected separation checks. This leaves time between samples unexamined. We do not require the toy to avoid all self-contact, or certify distances.

## Camera sweep

[36 cameras](light.py) use the same point of interest (14, 6, 53.4) mm and a distance of 303 mm. Azimuth turns from −Y toward +X. Elevation rises above the table. For each of the two top cords, take the centers of rings 3, 8, 13, 17, 22 and 27 of 30, ordered from one eyelet toward the other. Cast from the lens center through each mark. A mark inside the model can be hidden by another part of the same thread. Count either top cord or its thin accent as a hit.

[The table](rays.tsv.gz) has one twelve-character sequence per drawing and view. For the midsection there are 5 × 60 × 36 × 12 = 129,600 first surfaces. Only the first row below contributes to the yellow counts in the plate.

| Key | First surface | Rays |
| --- | --- | ---: |
| Y | Upper tie or its accent | 88,635 |
| y | Another crossing or its accent | 1,800 |
| K | Loose end | 352 |
| H | Mitten | 11,672 |
| A | Sleeve group | 7,215 |
| F | Head assembly including ears and hat | 16,326 |
| R | Other geometry in the room | 3,600 |

Codes T and C allow for the rest of the actor and for the cloth assembly. Neither was the first surface. The room takes all twelve samples throughout all five branches at 20° azimuth, 0° elevation. At the main angle the hand counts also agree with `covered` in the contact tables. That column asks only whether a hand or sleeve crosses the segment. Our second pass checks the **first** surface across the scene.

The test casts against scene geometry before extra strands of nap are added, with no blur, lens diameter, depth threshold or image filter. It gives neither visible area nor the number of independent pieces of evidence a person could use. The stills use full hair geometry, a finite aperture, light transport and denoising.

## Reproduce

From the repository root run `python -B -S studies/thimble/seam/check.py`. Python 3.10 or later reads [poses](poses.tsv.gz), [between drawings](between.tsv.gz) and [rays](rays.tsv.gz). Run `python -B -S studies/thimble/seam/angles.py` to check [the plot](angles.svg). Neither command renders anything.

To repeat the observations in Blender 4.5.11, choose a fresh folder and run each command in its own process. On a different build you may see small differences at tangent surfaces. The optional last command checks the new uncompressed files against the published results.

```sh
mkdir seam-data
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/thimble/seam/contact.py -- --out seam-data/poses.tsv
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/thimble/seam/contact.py -- --out seam-data/between.tsv --half --trials shot
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/thimble/seam/light.py -- --out seam-data/rays.tsv
python -B -S studies/thimble/seam/check.py seam-data
```

For the plate, use [the same actor](../studio/), Cycles, 64 samples, AgX Medium High Contrast, a fixed seed and denoising. We used OptiX. Replace `--device OPTIX` with `--device CPU` for the CPU. [The scene](room.py) includes the workbench, spools, props and lamps. [The camera script](shoot.py) writes into new directories. Leave out `--frames` to shoot all 408 drawings. To make the plate install the repository's Playwright dependency and Chromium. For conversion we used ImageMagick. Fonts and graphics devices can change the exact picture.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/thimble/seam/shoot.py -- --device OPTIX --out close102 --width 1200 --samples 64 --frames A102 B102
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/thimble/seam/shoot.py -- --device OPTIX --out up102 --width 1200 --samples 64 --pitch 70 --frames A102 B102
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/thimble/seam/shoot.py -- --device OPTIX --out occlude --width 1200 --samples 64 --pitch 0 --angle 20 --frames A102
node studies/thimble/seam/plate.mjs close102 up102 matrix.png
magick matrix.png -strip -define webp:method=6 -quality 94 plate.webp
magick occlude/A102.png -strip -resize 880x -define webp:method=6 -quality 92 near.webp
```
