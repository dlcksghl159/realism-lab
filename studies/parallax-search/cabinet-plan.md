# Before testing the cabinet

The [first lead](matches.tsv) is p429. Its two named roles are a decoration that allows input to continue and a noninteractive panel that stops input. The [selection study](../choice/) varies assistance around an exact hit. The [shutter](../window/) varies view time and sampling. Both can supply a complete answer at the queried point. Here the question is whether reducing a list of intersections *before* assigning their roles preserves the answer.

Use a small game cabinet. A release button sits in front of a locked band. The shelf behind the band allows taking a parcel. Decorative paint admits clicks. **Take** on the band would be a leak. **Release** is a different valid action even where it covers the band. A view of empty space should stay blank. Each plate has uniform input behavior over a filled rectangle. The art can be translucent. The response is authored independently of color.

| Depth | Part | Owner | X interval | Y interval | Response |
| ---: | --- | --- | --- | --- | --- |
| 1 | Glint | Frame | −2.6 to 2.6 | −1.8 to 1.8 | Pass |
| 2 | Filigree | Frame | −1.8 to 1.2 | −1.2 to 1.4 | Pass |
| 3 | Etching | Pane | −1.1 to 1.6 | −0.9 to 1.1 | Pass |
| 4 | Stripe | Pane | −0.7 to 0.8 | −0.6 to 0.6 | Pass |
| 5 | Button | Button | 0.3 to 0.9 | −0.4 to 0.4 | Release |
| 6 | Band | Frame | −1.3 to 1.3 | −0.8 to 0.8 | Block |
| 8 | Shelf | Shelf | −3.1 to 3.1 | −1.6 to 1.6 | Take |

## Pair the addresses

Use 33 columns from −16 to 16 and 17 rows from −8 to 8. Repeat at camera offsets `c` of −1, 0 and 1. For the 2D board sample each layer at `(c + u/4, v/4)` and treat lower depth as higher input priority. For the perspective camera look down +Z from `(c, 0, 0)`, with focal length 32 pixels. At depth `d` the sample is `(c + du/32, dv/32)`. Both views therefore land on the **same spot on the shelf**. The foreground changes. Count all 1,683 addresses per view, including repeated world locations. Cross-check point inclusion against independently projected rectangles. No sample should hit a boundary.

Read every part in depth order. The first response other than Pass defines the answer. Retain separate counts for Take, Release, Block and Blank. No tolerance, timing, physics step or rendering assumptions enter the rule.

## Test the loss

1. Retain the first k intersections delivered in arbitrary order, for k from 1 to 7. Sort the retained hits by depth, skip Pass and decide. Enumerate all orders, equally weighted **within each address**, and check against all subsets of the corresponding size. Check the center at `c = u = v = 0` separately. Test whether retaining one more hit can increase wrong actions even as exact answers improve.
2. Count blocked addresses that permit a leak in at least one order, the mean share of orders leaking per blocked address, overall exact answers, dropped actions and actions sent to the other button. Apply the same scoring to a prefix guaranteed to arrive nearest first. Treat an all-Pass list as Blank even if the physical list is incomplete. Separately try withholding the result whenever the buffer is full, including exactly full. Count legitimate actions withheld.
3. Keep the nearest part of each owner before filtering by role. Repeat after giving the band a separate owner. Repeat by skipping Pass *before* keeping the nearest decisive part in a complete stream, including every delivery order. The latter should agree with the reference unless the implementation or stated assumptions fail.

These are invented delivery orders. No random-order law, engine timing or user error rate is assumed. A positive result here is a counterexample to a general claim. It cannot establish what a particular engine will do on a specific device.
