# Independent preflight of the nine repair cases

I reviewed each public request, starter and example before reading the references, judges and notes. On Node 22.17.0 all nine unchanged examples ran. The starters passed 0 of 37 symptom checks, 0 of 44 transfer checks and 42 of 42 preservation checks. The references passed all 123. Repeat evaluations agreed. Each judge returned the three required groups of named booleans and failed every check for a module with no exports.

## Findings that affect acceptance

- **B1 — Reject one fixture.** In `turnedStrideAtPageEdge`, clockwise storage of a 52 × 64 tile gives 64 visible drawing pixels across. With left trim 3 the right edge is 67. The wick at 67.25 violates the promised crop. A reference wrapped in a public precondition check failed exactly this test. Use left trim 4 or move the wick inside.
- **A3 — Revise the reference.** Hold the tip at the origin. Three flowers of radius 3 on the x axis, IDs 1 through 3, move from x values `[3449.125, 8, 9]` to `[-3439.125, 2, 1]` in 100 ms. All first touch at 50 ms. The reference awards IDs 2 and 3. Splitting at the midpoint awards 1 and 2. Define a numerical tie convention and test both samplings.
- **B3 — Revise the reference.** With gap 0.1 m and lifetime 1 ms, alternate between x = 0 and 50 at y = 0, taking 10,000 ms per move. On move 23 the reference draws nothing. The endpoint fleck should have full opacity. Repeated additions of the gap accumulate error. Test several long legs and stabilize the distance carried across them.
- **C2 — Revise the reference.** With the example camera, radius 8 and position `[0, 8, 9]`, the projected y is exactly 20. Rounding turns the required dot into an arrow. Allow roundoff at the inclusive boundary and test both sides of the reticle.

## Judge coverage

Each incorrect variation below passed its entire judge. These probes are also the verdicts for the remaining cases. I would strengthen coverage before scoring.

| ID | Passing defect | Suggested check |
| --- | --- | --- |
| A1 | Stop aging a request on release | Tap on tick one of a five-tick fall. Expect landing alone. |
| A2 | Round steering to quarter turns | Turn by π/6 during a fold and check pose and thrust. |
| A3 | Model radius growth as motion along the initial line of centers | Sweep from (0,0) to (40,0) past (20,8) with radius growing from 3 to 9. Contact is halfway. |
| B1 | Overwrite the input trim | Compare inputs before and after placement. |
| B2 | Infer every tangent after the first from consecutive centers | Shift one center independently of its tangent. Every current step follows the tangent exactly. |
| B3 | Reset partial spacing on a pause | Move 2 m, wait, then move 3 m with a 5 m gap. |
| C1 | Leave memory pins in insertion order | Observe adjacent IDs 2 then 1, lose both, and click their overlap. ID 2's cell wins. |
| C2 | Skip sorting arrows | Supply rear beacons at `[4,2,-16]` then `[8,4,-32]`. The nearer one wins the shared hit. |
| C3 | Require both ID and price to retain focus | Insert a row above a repriced held offer. Focus follows it while purchase cancels. |

**B2 numerical domain.** A near-parallel initial hint is allowed. Forward and first tangent `[1,3,5]` with up `[1,3.0000000000000004,5]` produced nonfinite axes. Consider extending the stated angular separation bound to the initial hint.

## Scope

Quaternion alternatives passed A2 and B2, as did a reversed and cyclically shifted B1 fan and C2 angles shifted by one full turn. A2 and B2 share the shortest-rotation problem, so their results can be correlated. This audit samples observable outputs. It cannot establish exhaustive correctness, solver difficulty, rendered quality, player experience or performance under load.
