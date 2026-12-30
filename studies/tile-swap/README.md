# The fish under the boot

The bird stands on a fish tile between two stars. On the first step back, the fish jumps one tile left. The boot still touches the ledge. Even the three pale bolts and the count of every color in the image agree with the reference.

![Two views of the quay. A star replaces the fish beneath the bird. A separate exchange of the identical stars shows up only when their painted numbers change from 1, 2, 3 to 3, 2, 1.](quay.svg)

A [Cocos developer](https://forum.cocos.org/t/topic/165693) reported flashing and misplaced tiles during camera motion in mobile builds while the browser stayed stable. For [Q10](../find-it/questions.tsv), [M018](../find-it/second-items.tsv) suggests tracking the foot and platform edge after scaling. How much does that catch? We drew this flat scene and introduced the faults ourselves. We did not test the original project or devices.

## First step back

In the 2.5× reference the boot ends on row 65 and the ledge starts on row 66. The bolts begin at x 19, 69 and 119. Pixel coordinates start at zero. Cells run from 1 to 3, left to right.

| Change at tick 9 | Map read, left to right | Gap in pixels | Wrong pictures by cell | Changed output pixels |
| --- | --- | ---: | --- | ---: |
| Raise bird one art pixel | Star, fish, star | 2 | None | 1,212 |
| Exchange requests during lookup | Fish, star, star | 0 | 1 and 2 | 1,608 |
| Exchange artwork after lookup | Star, fish, star | 0 | 1 and 2 | 1,608 |
| Exchange matching stars | Star, fish, star | 0 | None | 0 |
| Repeat with numbers on the art | Star, fish, star | 0 | 1 and 3 | 104 |

The two fish exchanges produced identical images at each zoom. The map read tells them apart. The numbered replay has its own numbered reference. It reveals which copy traveled in that run. Identical stars alone give no visual evidence of a fault.

## Try it in a build

1. Pick three neighboring world cells and a contact near them. Replay the same diagonal pan and reversal on the device and in the browser. Match the layer, camera pose, animation time and final display scale. Mark clipped or hidden cells as unknown.
2. Log each cell’s tile and transform. [Cocos Creator 3.8.5](https://github.com/cocos/cocos-engine/blob/v3.8.5/cocos/tiledmap/tiled-layer.ts#L675-L714) exposes `getTileGIDAt` and `getTileFlagsAt`. Across maps, resolve the tileset and local ID because [Tiled IDs are map specific](https://docs.mapeditor.org/en/latest/reference/global-tile-ids/).
3. Follow each cell into the final image. Measure the contact and read the picture separately. If lookup agrees and the picture differs, inspect the submitted tile and texture rectangle. If a visible tile disappears, check the draw list and overlapping layers.
4. For repeated art, give each copy a distinct mark **before** the suspected exchange. A screen overlay can still read 1, 2, 3 over swapped pictures. Repeat with the original art in case the marks change batching.

## Two false alarms

At each zoom, a fixed screen sample at the fish’s starting center differed from its initial color on 13 of 17 clean frames. By the turn it covered the right tile. Even with the camera matched, six of eight return views differed from the outward pass because the fish blinks. At 2.5× the blink changes 12 pixels between ticks 7 and 9. Compare the [scheduled animation frame](https://docs.mapeditor.org/en/latest/manual/editing-tilesets/#tile-animation-editor) or freeze it.

## Replay

From the repository root, run `python -B -S studies/tile-swap/check.py`. It verifies [the trace](trace.tsv) and [figure](quay.svg) offline without writing. Add `--build` to replace them.

The camera moves from (−6, −2) to (6, 2) and back in steps of (1.5, 0.5) art pixels. At 2×, 2.5× and 3×, the software renderer samples output pixel centers. The checker projects cell edges forward, reconstructs each 20 × 20 tile from its output pixels and verifies the expanded crop. Exact matching assumes unobstructed nearest-neighbor rendering. The 51 reference frames and 18 additional captures at tick 9 include both numbered controls and deliberate faults.

Original code under [MIT](https://opensource.org/license/mit). Art by the realism-lab contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
