# Gullwing Post · Construction notes

## Design

This is a timing game on an illustrated harbor postcard. The envelope is the aim point. A single choice commits the parcel, and the wind changes both the delivery window and where the couriers pass. The two gold marks answer different questions. The winged star shows **who** earned the points. The checked postmark shows **where** the delivery happened. A second flyby flashes the same beacon and briefly hides part of its postmark behind the other aircraft. That overlap is a legitimate lookalike.

## Independent check

Repeat a flight with no sends. Read the envelope centers against the beam brackets in the 1120 × 560 canvas. The gates run 36 pixels to either side of x = 316 and x = 804. Count the first tick when a center is inside the brackets. The red and blue centers exchange horizontal order at tick 232. Pip is higher and Kit lower, so their possible medal positions stay distinct even at equal x. On an east wind the pass is near x = 608, on a west wind near 512.

| Wind | Sender | Inside home beam | Send tested | Other plane enters this beam |
| --- | --- | --- | --- | --- |
| East | Pip | 80–111 | 96 | 353 |
| West | Kit | 80–111 | 111 | 353 |
| East | Kit | 109–148 | 128 | 316 |
| West | Pip | 109–148 | 109 | 316 |

All are ordinary playable flights. The three undisclosed trials reverse the recipient, change the wind or exercise one end of the legal window. The delayed arrival of the second plane varies independently of the exchange of sides. The first valid send in each row is the sole owner for the entire remaining flight. No delivery is issued at the second flyby.

## Builds

- **Clean** records the successful scan at send time. The tower keeps serving passing traffic. Each frame draws the medal above the recorded courier.
- **fault1** uses the closest plane to the delivery tower while laying out the medal. Once the planes exchange sides that is the other courier. A tie can already give the wrong result at the pass.
- **fault2** keeps the live scan by reference in the receipt. The next visit updates the beacon and changes the apparent recipient later in the flight.
- **alternative** awards the medal directly to the aircraft on a hit. The receipt carries the station and timing data. Tracking the medal needs no saved scan.
- **muted** removes the airborne medal and keeps the location effect. **paint** reflects only the medal’s final screen x. The recorded recipient and score remain correct.

## Visual checks and limits

The judge uses the public replay and the visible page. It finds an envelope by its dark frame, cream panel and surrounding red or blue fuselage. The frame search allows adjacent pixels and requires at least 700 livery pixels nearby. A 22-pixel-radius disc centered 76 pixels above the envelope must have over 390 warm gold pixels, a pale star center and visible light wings and orange tails. The other disc must contain fewer than 100 gold pixels. A separate sky count allows short stamp rays while rejecting an extra detached medal. Broad color ranges tolerate antialiasing.

The stationary control checks the gold annulus at radii 26–36, the check in its center and the cancellation bars when clear of aircraft. At the return visit the lamp’s bright area must grow by over 40 pixels. The judge samples before and on delivery, around the pass, on both sides of the second beam entry and at the finish. It also checks score, miss handling, repeated sends, a fresh start and real keyboard and button input.

The envelope and medal detectors assume the supplied art, backing resolution and basic layout. They allow rasterization differences but would need calibration for replacement sprites. Finite samples cannot certify every intermediate frame or an invisible state change. No source inspection, private game state or screenshot hash is involved.

## Local verification

A separate Chromium sweep covered all 465 ticks for each pilot in each wind, using centered sends. It found 567–621 gold pixels at the winner’s head after the send and at most two at the rival’s. All four legal windows matched the table. The clean and alternative builds passed every group. Both faults failed the symptom and all three transfer trials while preserving every control. Removing the medal or reflecting its drawing also failed.
