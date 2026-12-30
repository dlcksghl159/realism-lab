# What this case measures

A spark tells the player which flower cost a charge and where the brush touched it. Using the flower's last pose for a whole frame can light one behind the brush. Sorting by distance to the final pose can also spend both charges on the wrong pair. The checks observe the spark stream and charge effects over time. They do not measure touch hardware, drawing delay, particle appearance or the cost of large gardens.

The symptom checks use constant radii. Straight paths either cross between samples, stay separated at equal speed or close at a known rate. The three-flower case changes list order and makes the last flower to arrive look closest at the end. The two charges must go to the first two contacts.

For transfer, try keeping the tip still while a flower moves away and grows. Its rim can catch the tip. Shrinkage, growth equal to travel, a single grazing instant and an almost identical miss also follow from linear interpolation of the poses. An offset pass across a growing flower changes the line between the centres. Treating growth as motion along its initial direction gives the wrong time. A split-interval trace repeats two straight paths with different sampling and checks both against times obtained from the initial gaps and closing rates. A fixed number of substeps can miss a tangent.

Three flowers travelling at very different speeds all touch a still tip halfway through a frame. The same two IDs must win with a single sample and with a sample ending exactly at contact. Floating-point noise in the fastest sweep can otherwise spend a charge on a different flower. A second trace separates adjacent arrivals by 0.00000075 ms. Only the first two fit inside the one-millionth of a millisecond measured from the earliest. Pairwise comparisons alone can chain three contacts into one tie.

The preservation group checks static sweeps, first-touch timing, numeric ties, a finite budget, lingering overlap and lifting between strokes. The expected coordinates and milliseconds have scale-aware tolerances. Solving a relative-motion equation and finding the minimum gap followed by a bounded search for its first zero are both possible approaches.
