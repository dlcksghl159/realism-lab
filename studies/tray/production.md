# How to carry this into a shot

[Try the tray](https://dlcksghl159.github.io/realism-lab/tray/) · [Results](README.md) · [Geometry and replay](method.md)

Give the artist a freeze frame just after the **second** break, a second camera and the original unbroken pattern. Ask which painted mark stayed with the object and which support took the weight. Rewind, change just the release cue and repeat at the same age of the loose piece. Those two clocks gave different answers on [this tray](views.tsv).

## Decide how the prop was made

The [Honma workshop and museum](https://www.yoseki-museum.com/about/yosegizaiku-qu/) describe cutting a decorative sheet from an assembled pattern and also working the patterned stock itself. The [Hakone craft account](https://www.hakone.or.jp/yosegizaiku/about/) gives a sheet thickness of 0.15–0.2 mm. Those Japanese accounts changed this test. A stripe can move with the exterior and end just beneath the surface.

Our invented pattern uses six colors and straight layer boundaries within each chevron. A real board can expose different material on its ends and along its length. Ask the artist for a section or a construction note before extending a surface pattern. On an actual painted rail, model a thin chipped rim over the substrate if the camera gets that close. A cut through a sticker can need a third treatment.

### For illustrated sprites

1. Keep an untrimmed reference drawing and a local origin for each child. Mark the joint and one asymmetric spot on the piece. Store the position of that spot in the original drawing, including any crop offset.
2. For a rigid translation or rotation, transform the sprite with its marks. A packed texture rectangle only tells you where its pixels are stored. Keep the transform back to the untrimmed drawing through a second crop or an alternate pose.
3. Draw the new side separately. Give a striped core a cross-section strip keyed by the original cut. Give a faced rail its plain core. View opposing sides in a common orientation before comparing. A mirrored atlas entry needs its mirror undone for this comparison.
4. Scrub a single frame before release, the first open frame and the return view. Temporarily hide glints, outlines and cast shadows. If a two-pixel edge shows no difference under the production filter, use the simpler strip there. Keep the close-up as a separate case.

For a moving highlight, check a second pass after restoring the light. Painting a highlight into a stable texture can make it travel with the board.

### For meshes and cut surfaces

[SideFX’s Rest Position guide](https://www.sidefx.com/docs/houdini/nodes/sop/rest.html) describes retaining original positions and the matching-topology condition on a reference input. Its [Voronoi Fracture guide](https://www.sidefx.com/docs/houdini/nodes/sop/voronoifracture.html) describes adjacent piece IDs and an interior group that can accumulate faces across cuts. Keep the generation of a face if new and old interiors need different treatment.

For column vectors, let P and C put the parent and child mesh spaces into the same world at the instant of the cut. Let S map the parent mesh into the unbroken stock. Save this child mapping at the cut.

```
stockFromChild = S × inverse(P) × C
materialPoint  = stockFromChild × localPoint
```

Use the result for the procedural volume. Apply the exterior finish only to surviving exterior faces. A cut through the volume needs an interior material and the same original coordinate frame. A point on an old triangle can inherit its original attributes by barycentric interpolation. A new point deep inside a closed surface has no unique exterior triangle. Supply a volume, an authored section or another explicit rule there.

On the second break, feed the saved child mapping back in as S. Using C alone captures the new point’s current world position. That shortcut kept both cut faces in agreement on the tray. It misplaced the color at 100 of 128 original points. With only rigid pieces, a transform per piece may suffice. Deformation, rescaling, skin weights or a changing pivot may require more data. Refit against known points after import.

## Decide which event actually releases the object

The [interview with miniature effects supervisor Ian Hunter](https://www.fxguide.com/fxpodcasts/inception/) describes rehearsing the sequence of falls and adjusting timing on set. The [University of Toronto free-fall experiment](https://faraday.physics.utoronto.ca/IYearLab/Intros/FreeFall/FreeFall.html) explains a different issue. A magnetic release can lag behind the electrical switch, so that experiment times the object between gates. The same distinction guided our choice of an independent contact measurement. Neither source supplies this tray’s dimensions or cue times.

In a sprite sequence, add contact intervals to the actual supporting teeth. Review them in scene coordinates so changing the camera cannot exchange the identities of two cups. During the handoff, draw the foot and both active patches with the decorative layer off. If a slow close-up exposes a missed gap, split the interval at clearance and integrate only the remaining time in flight.

For a simulated prop, inspect contacts, constraints and ownership separately.

- [Box2D’s event reference](https://box2d.org/documentation/group__events.html) explains that contact events arrive after the step. A reconstructed hit point can trail moving bodies. Record which time the transform belongs to. A render frame can include several simulation steps.
- [Epic’s Chaos Fields guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/chaos-fields-user-guide-in-unreal-engine) describes anchor fields that keep selected parts static. Check for an anchor, weld or scripted handhold before concluding a visible gap should release an object.
- When the support itself moves, save the pose and velocity at the handoff. Include the velocity of the attachment point during rotation. The [release guide](../../skills/realism-lab/references/release.md) gives a worked example. Rewind across the boundary and check that the same child, texture and attachment return together.

**A place to change the rule.** Replace the four symmetrical inner teeth with one long tooth on the right. The center of mass may now lie outside the remaining support patch. The cup can start tipping while contact remains. A hinged shelf can also rotate while its hinge still holds. Test moments, allowable motion and constraints in those cases. The last-gap rule alone would delay the action.

## Research trail

The two [origin proposals](../origins/README.md#put-two-decisions-in-the-same-shot) supplied the initial questions. We read the written miniature interview, the position and fracture documentation, the Japanese process descriptions and the timing discussion in the laboratory guide. Searches around `箱根寄木細工 ムク ヅク` led to the distinction between surface and core. Searches for free-fall release timing led to the separate clocks. A reference-mesh transfer alone left the new interior points undefined. We set aside an uneven stack because loss of the last visible contact would not settle when it began to tip. No production footage, supplied assets or physical load tests were used.
