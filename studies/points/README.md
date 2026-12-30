# Which socket lit up?

A model railway has a signal rack. Two lamps in the middle tell you which siding has power. Pull the camera back to 6 m. At a budget of 11 points, the smallest whole-image error comes from keeping an extra highlight at the top right. **Switching the siding now leaves every pixel unchanged.** Spend the same number of points with one split reserved for the lamps and the switch changes a pixel by 53 display codes.

![The left and right states of a signal rack. The middle column shows an identical image twice. The other columns show a light changing sides. A signed difference grid identifies which pixels brighten in each state.](rack.svg)

This is a numerical render at the first reduction in detail, frame 16, perspective, alignment 0. Compare the middle pair of lights between rows. The enlarged patch below each column covers that pair. Every other pair is decoration.

[Why this question](plan.md) · [From production tools to astronomy](reading.md) · [Equations and checks](protocol.md) · [Raw results](results.tsv) · [Run offline](#reproduce)

## Try three captures

At the same camera pose and animation time, render both lamps off, then A on the left, then B on the right. Repeat at the next level of detail. Keep the exposure, random samples, depth mask and history identical within each set. When you test a temporal effect, replay the same lead-in to each branch.

1. **Did the image change?** Subtract A and B pixel by pixel after display encoding. Zero everywhere means a still of this output contains no way to tell those states apart. A nonzero difference can be much too small to use.
2. **Where did the change land?** Subtract the unlit frame from each live state in linear light. Compare both responses with their counterparts at full detail. Deliberately swap the wires. A test that only measures change size will still pass.
3. **Should it have changed?** Put a solid post in front of the lamp. Activate the hidden socket in isolation. Check for light leaking onto the adjacent socket or through the post.

We borrowed the idea of locating the changing source from [Kepler transit checks](reading.md#ask-which-source-changed). The [standalone Python probe](../../skills/realism-lab/scripts/cue_pair.py) needs only six registered arrays of samples. [An example](protocol.md#try-the-probe-on-your-own-capture) shows why even a correct signed difference can miss a second light.

## Which changes survive?

At 8 m, center the pair on a pixel boundary. The response of each full-detail lamp is confined to its own pixel. Fit each test response as a weighted sum of those two reference responses. A correct A should give 1 on the left and 0 on the right. The middle four numbers below show both fits.

| Representation | A left | A right | B left | B right | Peak codes | Signed gain | Residual |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fine | 1.000 | 0.000 | 0.000 | 1.000 | 38 | 1.000 | 0.000 |
| Parent | 0.485 | 0.485 | 0.485 | 0.485 | 0 | 0.000 | 0.030 |
| Dimmer B in parent | 0.485 | 0.485 | 0.243 | 0.243 | 10 | 0.000 | 0.030 |
| Point | 1.000 | 0.000 | 0.000 | 1.000 | 43 | 1.000 | 0.000 |
| Reversed | 0.000 | 1.000 | 1.000 | 0.000 | 43 | -1.000 | 0.000 |

**Parent** replaces the two points with one wider Gaussian at their midpoint. Its integrated light is correct on an unobstructed view. Both inputs change precisely the same pixels by the same amount. Halving B's extra light gives a 10-code difference but the two spatial patterns are still proportional. Brightness alone could carry a deliberately designed code.

**Point** moves a single spot to the active socket and omits both dim bases. The linear changes match the reference exactly. Encoding against a darker base changes the peak. **Reversed** lights the opposite socket. It still scores 43 codes, while the projection of A minus B onto the reference difference changes sign. The residual measures how much of the responses lies outside the two reference patterns. A small residual can accompany a completely wrong assignment.

## Spend the same number of points

The 2D board pans and zooms. The perspective camera moves past lamps at several depths. Both views give the center pair the same size and path. Each of nine pairs can use one broad point or two small ones. Splitting a pair costs one additional record.

- **Span** spends the available splits on the largest projected center separations.
- **Image** spends them to minimize squared error in linear light over both possible states, using the full render as an offline reference. This is optimal among the allowed split and merge choices.
- **Keep** reserves a split for the control pair, then minimizes the remaining error. The center is exact by construction. The interesting cost is what happens elsewhere.

Each row covers 1,288 poses at or beyond 6 m, with no post. In 10 of these even the full render produces identical codes for A and B. **Lost** counts exact ties among the remaining 1,278. **Run** is the longest consecutive loss. **Wait** counts frames from a switch at frame 96 to the first output different from leaving A on. A wait of 81 lasts until full detail returns.

| View | Points | Rule | RMS × 1,000 | Visits | Lost | Run | Wait |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| Board | 18 | Fine | 0.00 | 54.12 | 0/1278 | 0 | 0 |
| Board | 11 | Span | 11.67 | 54.94 | 1278/1278 | 161 | 81 |
| Board | 11 | Image | 9.93 | 55.09 | 1019/1278 | 36 | 0-8 |
| Board | 11 | Keep | 12.23 | 55.59 | 0/1278 | 0 | 0 |
| Board | 15 | Span | 4.80 | 53.66 | 1278/1278 | 161 | 81 |
| Board | 15 | Image | 1.95 | 53.98 | 57/1278 | 3 | 0 |
| Board | 15 | Keep | 1.96 | 54.03 | 0/1278 | 0 | 0 |
| Board | 9 | Parent | 16.66 | 56.29 | 1278/1278 | 161 | 81 |
| Board | 9 | Point | 16.21 | 53.74 | 0/1278 | 0 | 0 |
| Camera | 18 | Fine | 0.00 | 54.00 | 0/1278 | 0 | 0 |
| Camera | 11 | Span | 12.28 | 54.80 | 1278/1278 | 161 | 81 |
| Camera | 11 | Image | 9.54 | 54.88 | 1027/1278 | 35 | 0-7 |
| Camera | 11 | Keep | 11.99 | 55.34 | 0/1278 | 0 | 0 |
| Camera | 15 | Span | 2.77 | 53.53 | 0/1278 | 0 | 0 |
| Camera | 15 | Image | 2.00 | 53.84 | 75/1278 | 4 | 0 |
| Camera | 15 | Keep | 2.02 | 53.87 | 0/1278 | 0 | 0 |
| Camera | 9 | Parent | 16.54 | 56.11 | 1278/1278 | 161 | 81 |
| Camera | 9 | Point | 16.08 | 53.57 | 0/1278 | 0 | 0 |

RMS uses a common set of pixels touched by any representation. Visits count the pixels in the submitted point rectangles, averaged per live image before masking. Overlapping rectangles count twice. The nine broad parents actually visit **more** pixels than the 18 fine points. Neither count is GPU time.

In perspective at 11 points, Image loses 1,027 distinctions. This includes 180 of the 191 poses with a reference change of at least 32 codes. At 15 points only 75 distinctions are lost overall and the increase in RMS for protecting the pair is much smaller. [Change the reference cutoff](protocol.md#change-the-reference-cutoff).

Span appears to rescue all 1,278 cases at 15 points in perspective while losing all of them on the board. Two pairs have the same separation in 2D. The earlier one wins the last split. Moving that decoration 280 mm behind the center in perspective breaks the tie. A file-order change could reverse the board result.

## What happens behind a post?

![Across eight camera alignments, a point drawn over the post reacts before the lamp emerges. The full reference first changes after 6 to 9 frames. Minimizing image error with 11 points takes 25 to 63 frames.](post.svg)

Switch from A to B when both are hidden. A correct response takes some time to emerge. An early change can reveal a hidden event. In the first alignment, the post still hides both complete footprints at the switch. The full render first differs at frame 105. Image with 11 points first differs at 151.

Count **leaks** separately for each fully hidden lamp. If turning it on changes even one display code from the unlit case, count a leak. A parent can be clipped correctly and still leak. Its wider footprint reaches around the obstruction.

| View | Points | Rule | Lost | Leaks | Wait |
| --- | ---: | --- | ---: | ---: | ---: |
| Board | 18 | Fine | 0/1206 | 0/224 | 5-6 |
| Board | 11 | Span | 1206/1206 | 140/224 | 81 |
| Board | 11 | Image | 921/1206 | 137/224 | 9-20 |
| Board | 11 | Keep | 0/1206 | 0/224 | 5-6 |
| Board | 15 | Span | 1206/1206 | 140/224 | 81 |
| Board | 15 | Image | 40/1206 | 82/224 | 6-7 |
| Board | 15 | Keep | 0/1206 | 0/224 | 5-6 |
| Board | 9 | Parent | 1206/1206 | 140/224 | 81 |
| Board | 9 | Point | 0/1206 | 0/224 | 5-6 |
| Board | 9 | Above | 0/1206 | 224/224 | 0-1 |
| Camera | 18 | Fine | 0/1178 | 0/592 | 6-9 |
| Camera | 11 | Span | 1178/1178 | 576/592 | 81 |
| Camera | 11 | Image | 1069/1178 | 543/592 | 25-63 |
| Camera | 11 | Keep | 0/1178 | 0/592 | 6-9 |
| Camera | 15 | Span | 0/1178 | 0/592 | 6-9 |
| Camera | 15 | Image | 155/1178 | 267/592 | 6-15 |
| Camera | 15 | Keep | 0/1178 | 0/592 | 6-9 |
| Camera | 9 | Parent | 1178/1178 | 576/592 | 81 |
| Camera | 9 | Point | 3/1178 | 0/592 | 6-9 |
| Camera | 9 | Above | 2/1178 | 592/592 | 0-1 |

A one-point fallback with the correct foreground test loses three one-code differences in perspective. [Inspect one pixel](protocol.md#one-code-on-the-other-side-of-rounding). Drawing the point above the post produces a response for **all 592** fully hidden activations. That could be appropriate for an intentional through-wall overlay. Here the game requires the lamp itself to be exposed.

## A decision for the artist

- **Two independently driven lights.** Keep separate controls and check the most distant setting that actually ships. If merged imagery contains the old lit state, remove that contribution before adding live markers. At 11 points we could repair 817 of the 1,027 clear perspective losses without exceeding the old rectangle visits. The remaining 210 require relaxing a constraint in this representation. [Inspect the second budget](protocol.md#match-the-rectangle-work-too).
- **Only one can light.** On a tighter tier, try a single masked sprite at the active socket. Keep the two anchors in scene coordinates. Check the inactive appearance and force a both-on request during testing. Our single slot gives A priority and cannot show B in that case. A different state contract needs another representation.
- **Both already fall inside one pixel.** Additional points alone may accomplish nothing. Try moving the sockets apart, preserving a labeled secondary cue or offering a closer inspection view. Test it again under occlusion and with a player identifying the destination. [Smoothing the transition](protocol.md#smooth-the-change-of-detail) alone can end on the same ambiguous image.

These findings concern a procedural rack with additive, front-facing Gaussian points. We held the scene still apart from the camera and control inputs. The experiment does not measure human recognition, engine latency, training quality, battery use or production throughput.

## Reproduce

Run from the repository root with Python 3.10 or later. The first command recomputes the tables, individual delays and both diagrams and fails on a mismatch. It needs no network, assets or installed packages. The optional commands print to standard output.

```sh
python -S studies/points/check.py
python -S studies/points/check.py --tables
python -S studies/points/check.py --detail
python -S studies/points/check.py --plot rack
python -S studies/points/check.py --plot post
```

[Point renderer](rack.py) · [Tests](check.py) · [Diagram source](draw.py) · [All studies](../)
