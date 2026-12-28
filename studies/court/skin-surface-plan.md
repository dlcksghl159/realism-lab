# Do the animated surfaces pass away from the markers?

[First protocol](skin-plan.md) · [Key choice](skin-pick.md) · [Three import](skin-imports.json)

The first release candidate meets the 1 and 2 mm budgets on all 42 selected markers in three readers. The same vertices were used to spend the key budget. They include a palm and an armour corner, but a small error at the palm can hide a large error at the elbow.

1. Gather all position and joint streams. Check winding, weights and binds, including material seams. Compare the final weighted surface of the paired glTF in Three.js with the original game skin at every time in the existing import test, including the backward seeks. Check the narrow budget on every vertex attached to either foot or the sword. Allow 2 mm elsewhere. Apply a blend before measuring distance. Count results by vertex and sample, without counting a tangent split twice. Compare independently with the 42 measured markers.
2. Report a counterexample even if the marker tests pass. Leave the single-actor data sealed until the exchange check identifies whether there is a problem. If coverage is insufficient, try a small automatic set of probes from the source skin. Give it the first five seconds. Compare size and error. Hold the remainder and the individual moves for a fresh test, including times absent from the previous checks. Do not imply that a grid of position samples certifies arbitrary times, normals, contact, lighting or appearance.
3. Keep the first candidate's results available. If expanding the budget, repeat imports with the changed files and tell the reader what the extra samples cost. If the variation does not affect the chosen budgets, keep the smaller file.
