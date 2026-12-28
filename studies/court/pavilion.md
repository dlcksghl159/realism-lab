# Make a landmark useful at three distances

At the start the two blades point towards a pair of small lamps. Between them, an open bell house holds one suspended mass. Turn to the side to see the log, then move in to see where the log should strike.

The house belongs to a fictional training ground. Sources from different periods inform its parts. They do not establish that those parts coexisted in a particular building. All meshes and ornaments were constructed for this scene. The linked works supplied observations only.

## Start with the empty space

The [Korea Heritage Service record of Pihyangjeong Pavilion](https://digital.khs.go.kr/heri/heriDetail.do?ctptNo=1123502890000&ctptUid=13898859668983200276) describes an open building with a hip-and-gable roof, projecting supports and a plan of five bays by four. The negative space under those eaves remains identifiable long after paint patterns disappear. Here three front bays and two side bays frame a bell, with a wider central opening for the first shot. Count bays between posts. A row of four posts gives three bays.

- In [eaves.py](eaves.py), a shared height curve meets the side slope along the hip. A narrow raised gable starts partway up. The tiles use real valleys in the surface. A highlight should travel across the ribs as the camera moves.
- A [Balhae tile end in the National Museum of Korea](https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?relicId=3051&schM=view&searchId=search) is 16.9 cm across, with six petals. Our repeating cap is 15 cm with eight invented lobes. Even when individual studs are lost at game distance, the row makes a dark dotted line between the roof and its painted underside.
- [Park Geun-deok's account of dancheong](https://koreana.or.kr/koreana/na/ntt/selectNttInfo.do?bbsId=1115&nttSn=125740) gives context on decoration, wood and contemporary interpretation. The colors, beam diamonds and tiered floral pieces in [pavilion.py](pavilion.py) are independent designs. Color helps the eye separate the supporting arms from the eaves. Some overlaps and hidden joints are simplified for this camera.

## Make the striking point plausible

Compare the [Academy of Korean Studies entry on Korean bells](https://encykorea.aks.ac.kr/Article/E0022598) with the [National Museum's bell from Cheonheungsa](https://www.museum.go.kr/ENG/contents/E0401000000.do?relicRecommendId=519690&schM=view). On the latter, look for the handle, the adjacent tube, four panels with nine bosses each and the striking points.

[belfry.py](belfry.py) turns a continuous inner and outer wall around the vertical axis. Place each shoulder stud at the radius interpolated for its own height. A separately modeled rosette faces the log. Its center is 452 + 483 = 935 mm above the floor. The log center is 942 mm up. From the side check the gap between the two, then look up the ropes to the overhead beam. The five bands, stylized handle and buds use modest cross sections so their outer shapes still catch light. The floral motifs, dimensions and decoration differ from historical artifacts. There is no acoustic or structural simulation.

## Place the house through the player camera

An early placement 18 m from the center put a roof edge directly behind one fighter's crest. It also moved a long shadow across the red side of the court. Try moving the building along an arc while keeping both actors, the sun and the lens fixed. Refresh the static shadow map after each move. Then repeat for a high attack, a parry and a sidestep. Changing the sun at the same time makes the cause of a bright edge ambiguous.

The opening layout uses a radius of 23.08 m, azimuth 1.967 radians from +Z towards +X, a base at −1.02 m and 0.958 scale. This is a composition choice. An attractive first frame does not establish that a swing is easy to read.

## Inspect the high detail source

After setting up the court dependencies, run from the repository root.

```sh
python studies/court/pavilion.py --samples 52
node studies/court/press.mjs pavilion
node studies/court/turntable.mjs
python -m http.server --bind 127.0.0.1 --directory .local/court/site 4192
```

With the other court assets present, open `/spar.html?yard&study=hall` and `/spar.html?yard&study=bell` on the local server. Drag to orbit or scroll to change distance. The source mesh has 358,584 triangles after zero-area removal. Its independently adjustable details are useful for inspection. Check the game budget separately.
