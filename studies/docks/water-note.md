# Reflection pilot and a size correction

The [plan](water-plan.md) called for a 960 × 540 canvas with the production reflection scale and a full-size comparison. The first capture produced the requested 960 × 540 main pixels. Its mirror sizes were **602 × 338 and 1280 × 720**. The project uses a logical 1280 × 720 canvas for layout. We had used `get_visible_rect().size` to size the reflection too. The second case is an oversized control at 960 × 540.

Across the original 12 orbit views there were 1,984 red and 543,417 green pixels at 602 × 338 and 549 red and 544,754 green at 1280 × 720. Both clip runs retained all original green and produced zero red. All disabled controls were black. Six of seven photo subjects revealed red at the production size.

Keep all those captures and counts. Before taking the additional measurements, add two more orbit groups with the same geometry and settings. Use the actual output size for a **960 × 540 mirror**, then repeat with a mirror at 47% of the physical output (451 × 254). Check the same criteria per group. Compare red counts at matched and unmatched grids. Do not pool different resolutions into a single improvement ratio. Both misregistration of the two grids and truly occluding submerged geometry can contribute to red pixels. These color masks use point sampling. The apparent brightness after warping, bilinear filtering and Fresnel weighting remains unmeasured.

Also check the current and proposed texture dimensions on portrait and landscape devices, including high-density displays, and measure the time spent on the production render separately. A smaller texture alone cannot establish a faster game.
