# Before carving the stamps

Can grain leave exactly one enclosed opening on a tiny emblem, on the **wrong side**? Would keeping the cuts farther from the opening help? If the plain version fails too, change the size or the opening before blaming the grain.

We chose this synthetic stress test after reading [Lucas Araujo’s account of using empty space and masked texture](https://medium.com/@lucasaraujo_74930/xilogravura-aplicada-a-jogos-e-interfaces-digitais-um-case-cuca-catch-54287855f026). We have not counted outcomes. No game assets or player data enter the test.

## Keep the pair matched

Draw a symmetric shield on a 192 × 192 grid. Carve a diamond with horizontal and vertical radii 10 and 15 at (64, 90) or its mirror. The opening distinguishes the two signs. Compare plain ink, seven tapered cuts entering from each edge and the same cuts stopped earlier. Mirror every cut. Use seeds 0 through 63. Jitter the seven heights around 34, 53, 72, 91, 110, 129 and 148. From column 24 vary reach from 16 to 54 pixels, rise from −4 to 4 and peak half-width from 2 to 8. The narrow entry and tapered end can disappear under reduction.

Stop each cut before it comes within a square margin of one source pixel of either possible opening. Try eight pixels for the wider margin. Check equal source areas within each pair, one original pocket and identical texture outside the two possible openings. Do not select or redraw seeds by outcome.

## Count the same views

Average exact ink area into 8, 12, 16 and 24 pixel cells across the whole stamp. Shift the stamp independently by −½, −¼, 0 and ¼ of an output pixel on both axes. Include both signs at each position. Leave transparent space around the stamp. Ink wins ties at half coverage. Flood the empty pixels from the frame with four neighbors, then count the enclosed regions.

For each size and treatment report how often exactly one region survives. Within those cases count a **wrong side** when its pixel-center centroid lies strictly across the translated centerline and its pixels have zero overlap with the source opening. Mark a single region on the intended side with positive overlap as aligned. Keep other single regions separate. Also count paired transitions from aligned plain to wrong side with grain and how often the wider margin restores alignment. Check the opposite direction too. Repeated plain views, mirror partners and phases are dependent.

Repeat at ⅜ and ⅝ ink coverage and separately with diagonal neighbors at half. Show the first primary example in size, seed, horizontal phase, vertical phase and left-before-right order where plain aligns, grain gives one wrong side and the wider margin restores alignment. Failing that, relax the restoration condition, then the plain condition, then show the first view. Report a zero if no wrong side occurs. These rules describe sampled masks. Testing whether a player can choose the right sign is a separate task.
