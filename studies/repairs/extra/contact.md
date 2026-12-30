# The third flower goes dark

[Question fixed after seeing the programs](contact-plan.md) · [All single contacts](contact.tsv) · [Three flowers](charges.tsv) · [Original repair scores](../)

A brush has two charges. Place three flowers along its path. Its edge grazes the first and goes through the other two. All five implementations light **1 and 2**.

Now move the path away from the first flower by the smallest representable step above 5 in binary64. The other two flowers are still well inside the stroke. At **5.000000000000001** the [reference](../cases/A3/reference.mjs) and two submitted programs still spend a charge on flower 1. They never light flower 3.

The difference in position is microscopic. The game event can still name **a different object**. That is the point of this test. There was no test with players. We have no estimate of how often such a path would occur in play.

## Why try this?

The [pilot](../) and [extra probes](README.md) left all solutions tied. Reading the programs revealed two approaches to a grazing contact. Some allow a neighborhood around a tangent. Others test a sign exactly on a common integer grid. An author had also flagged sensitivity to tangencies. We chose this test **after inspecting those answers**. Even the [pilot inventory](../before.md) needed corrections near boundaries.

The [CGAL robustness notes](https://doc.cgal.org/latest/Manual/devman_robustness.html) distinguish decisions that steer an algorithm from the numbers returned by constructions. [Shewchuk’s discussion of geometric predicates](https://www.cs.cmu.edu/~quake/robust.html) describes how roundoff can change a sign near zero. These readings help interpret the result. We did not use either library to compute it.

## Which error changes the picture?

A radius 2 tip moves horizontally from −H to +H past a stationary radius 3 disc. The combined radius is 5. For a positive height y the answer is determined by the sign of **25 − y²**. At contact the first x coordinate is −√((5 − y)(5 + y)). A tiny change in y near tangency can move x by much more.

Use H = 8, 128 or 2048 pixels. Test exact touch and all 43 binary distances from 2⁻⁸ to 2⁻⁵⁰ pixels on **each side**. The project gives a reporting tolerance on contact positions and times, and a tie policy. It gives no permission to close a positive gap. We use the represented coordinates literally. A design with deliberate contact padding needs a different rule and check.

| Implementation | Correct out of 261 | Extra spark | Missing spark | Contact with incorrect report | IDs just above 5 |
| --- | ---: | ---: | ---: | ---: | --- |
| [Reference](../cases/A3/reference.mjs) | 234 | 18 | 0 | 9 | 1, 2 |
| [R07](../answers/R07.mjs) · project | 261 | 0 | 0 | 0 | 2, 3 |
| [R13](../answers/R13.mjs) · guided | 226 | 22 | 0 | 13 | 1, 2 |
| [R21](../answers/R21.mjs) · project | 261 | 0 | 0 | 0 | 2, 3 |
| [R30](../answers/R30.mjs) · guided | 220 | 25 | 0 | 16 | 1, 2 |

All programs passed the 1/256 pixel controls on both sides and the exact tangent at every length. The extra sparks occurred at extremely small offsets. An incorrect report here means there really was a hit, but the first contact coordinates or time exceeded the stated tolerance.

### Does changing only the distance traveled matter?

Read k as a positive gap of 2⁻ᵏ pixels. The table gives the **largest gap with an extra spark**. Larger exponents mean smaller gaps. In each affected column all smaller positive gaps in the sweep were also misclassified.

| Half span H | Reference | R13 | R30 |
| ---: | ---: | ---: | ---: |
| 8 | 45 | 47 | 46 |
| 128 | 45 | 44 | 43 |
| 2048 | 45 | 40 | 39 |

At a gap of 2⁻⁴⁰ pixels the reference still correctly sees a miss at every length. R13 and R30 change from a miss to a hit on the long path. On the inner side the reporting failures start at the same exponents and continue through k = 47. The smaller inward changes are close enough to a tangent to pass the position tolerance. R07 and R21 produced no mismatches on these paths. That says nothing about all possible motions.

**Interpretation.** Both guided attempts missed this adversarial case. The reference missed cases too. These are four programs for one request, with an extra check selected after seeing the code. The result overturns a claim of perfect coverage. It cannot identify an effect of reading a guide. Keep the pilot scores intact. The most useful change for a developer is to ask separately whether contact occurred, where to show it, and how to spend a charge.

## Repeat

```sh
node studies/repairs/extra/contact.mjs
python -B -S studies/repairs/extra/verify.py
```

The [Node probe](contact.mjs) repeats all 1,305 single traces and ten three-flower strokes. The [independent check](verify.py) reads the displayed decimals back to binary64, uses rational arithmetic for the sign and 90-digit decimal arithmetic for the reference x and time. The JavaScript also checks the returned height. A dash in the position or time columns denotes no spark. An exponent of zero denotes exact tangency. No output is written in either command.

## A repeatable check for new traces

The [ball diagnostic](../../../skills/realism-lab/scripts/ball-contact.mjs) in the skill was written after identifying this problem. [Repeat the sweep](balls.mjs) with `node studies/repairs/extra/balls.mjs`. It classifies all 261 paths as expected in 2D and in a reflected 3D plane. For 132 entries it brackets the first phase. We checked both ends against integer distances on a separate local grid. This is a check of the new tool, outside the original trials.

Each finite binary64 value is an integer multiple of 2⁻¹⁰⁷⁴. Put the recorded coordinates and radii on that grid **before** forming differences. Relative position and total radius are then linear functions of phase. The squared distance minus squared radius has the form f(t) = At² + 2Bt + C. An initial f(0) ≤ 0 is immediate contact. For a clear start and a minimum strictly inside (0, 1), compare AC with B² to include tangencies. Otherwise check the end. When a contact exists, locate its first phase among the nonnegative binary64 values up to 1. After passing an interior minimum, a positive value can mean the shapes have separated again. Keep the first entry on the earlier side of that minimum. The [tests](../../../tests/ball-contact.mjs) include changes of radius and a contact too brief to have a representable interior sample.

**Make the recording coarser first.** Convert y to binary32, then repeat the same calculation. Exactly 87 of the 129 original misses become contacts. At this scale k = 22 through 50 round to 5. That fraction comes from deliberately dense sampling around a boundary. It says nothing about the frequency of changes during play. The three-flower stroke also switches back to 1 and 2 because the recorded path now genuinely touches the first flower. Even an exact predicate answers a question about the data it receives.

Use the diagnostic on a disputed interval, with both original and recorded poses if available. It uses large integers and assumes linear interpolation, so we make no claim about its suitability for a real-time collision loop.
