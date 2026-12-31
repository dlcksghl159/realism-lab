# Private key and study notes

Keep this file, the runner and the verifier away from the people selecting experiments. Give them only briefs.json. Each request is a single JSON array. Call the named ES module export play(id, input) with the case letter and the parsed array. Each run starts fresh. Unknown IDs and malformed or out-of-range requests raise RangeError. An invalid request provides no evidence about the case.

## How I chose the six cases

I chose three flat interfaces and three spatial views. I started with actions a player can describe in one sentence. For each I looked for a measurable result, a short replay and a nearby control that would distinguish two implementations. The six checks exercise space for a label, rotation on a circle, handoff between controls, a sight line, the shape of a stick's neutral region and the history of a gesture. The review comments give a plausible cosmetic suggestion without changing the contract.

I set aside frame drops on specific hardware, judging type or color by eye, matters of difficulty or game balance, and errors tied to a single magic input. The camera and focus tests use elementary geometry. The held inputs and gesture tests use discrete observations. The marker test is a control because its explicit visibility rule can be mistaken for accidental show-through. I chose all cases from scratch without reference material or prior experiments. These finite domains are for reproducible probes. The counts below describe those domains and say nothing about how often players encounter a problem.

## A. Harbor atlas

The side decision uses the width at 100% before text scaling. The renderer obeys the chosen side and paints at the requested size. Let R be width minus pin x minus 28 and B be 8 times the letter count plus 16. A failure occurs exactly when B <= R < B times zoom / 100. At least one side can always hold the rendered label. Even the largest label is 288 px wide and the larger side has at least 292 px free.

- [640,421,14,150] draws from 437 to 629. Only 11 px remain on the right. [640,420,14,150] leaves exactly 12 px and passes.
- [640,484,14,150] extends 52 px beyond the edge. [640,485,14,150] flips left and passes. [640,421,14,100] also fits.
- Compare available space with the rendered width before choosing a side. Shadow softness cannot change the span.

## B. Observatory

The blend interpolates two raw heading numbers. A pair more than 180 degrees apart numerically travels the long arc. The reported total is the sum of absolute steps before display rounding.

- [350,10] turns 340 degrees. A shortest turn takes 20. [0,181] turns 181 degrees where 179 suffice.
- [350,170] takes 180 degrees and passes. [5,184] takes 179 degrees. [2,2] stays still.
- Interpolate the shortest signed angular displacement and wrap the displayed heading. Motion blur leaves the distance unchanged.

## C. Dye book

The scroll action uses one latch for both devices. Either release clears it. If the holds overlap, releasing one device can suppress scheduled repeats while the other stays down. With keyboard duration k, pad start p and duration n, overlap requires p < k. Set a to min(k,p+n) and b to max(k,p+n). An overlap fails exactly when some scheduled repeat at 12, 16, 20 and so on lies in [a,b). Simultaneous release and press on a handoff preserve continuity.

- [12,8,5] advances on frame 0 alone. Both switches together cover frames 0 through 12, so frame 12 is missing. [12,8,4] ends just before it and passes.
- [17,4,12] advances on 0 and 12 and misses 16 after the pad release. [17,4,13] gives the full sequence. [12,12,1] passes with advances on 0 and 12.
- Track each control and compute their union once per frame. A different tick sound will leave the missed steps in place.

## D. Foundry tour

This is the sole clean case. With z > 6, the ray intersects the wall at x coordinate 6x/z. Coverage is equivalent to 3 times the absolute value of x being at most z. Behind the wall, the selected marker deliberately keeps a hollow dot. This occurs for 192 inputs. Hiding it would violate the brief.

- [4,12,true] touches the wall edge and shows only the hollow dot. [4,12,false] hides both elements.
- [5,12,true] clears the edge and shows a solid dot and the name. [2,6,false] is on the wall plane and also shows both.
- Every legal observation meets the visibility rule. Outline thickness is a separate preference.

## E. Model stage

The stick gate checks whether either component exceeds 25 in absolute value. This leaves a square of silence. The prescribed neutral region is circular. Failure requires a squared length above 625 while both component magnitudes are at most 25. Rotating the camera preserves this defect.

- [0,15,21] stays still. The required travel is about 1.61 cm. [0,15,20] has length 25 exactly and correctly stays still.
- [270,-25,-1] also stays still despite crossing the circle. [0,0,26] moves 2 cm as required. [240,26,1] crosses the component gate and passes.
- Apply the gate to the combined magnitude. Changing the neutral indicator leaves the focus in the same place.

## F. Print drawer

The drag recognizer remembers both samples. The open action checks only the release distance. A held sample at radius 8 px or above followed by a release within the circle triggers both actions.

- [8,0,7,0] starts dragging and opens the print. [7,0,7,0] is a valid tap. [8,0,8,0] is a valid drag with no open.
- [6,6,0,0] crosses the circle diagonally and returns home, producing the same failure. [0,0,6,6] crosses only on release and passes.
- Let the drag state cancel the tap for the rest of that gesture. The surrounding glow has no effect on recognition.

## Verification

Run `node verify.mjs` to replay the six public examples, 29 edge checks, 43 invalid requests and every legal input. The verifier derives required behavior from the public geometry or timing and compares it with the reported observations and the predicted failure sets above. Rounding checks allow half a displayed unit in the final decimal place. The runner compares unrounded quantities.

| Case | Legal inputs | Failures |
| --- | ---: | ---: |
| A | 575,190 | 28,980 |
| B | 129,600 | 32,220 |
| C | 33,792 | 14,496 |
| D | 1,144 | 0 |
| E | 377,004 | 7,680 |
| F | 2,825,761 | 287,184 |
| Total | 3,942,491 | 370,560 |

SHA256SUMS binds the complete public brief array, the simulation, this key and the verifier as one set. Each digest covers the file bytes on disk.
