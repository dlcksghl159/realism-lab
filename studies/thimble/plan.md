# Thimble · Before drawing the mouse

Two of our [outside requests](../find-it/#five-tests-worth-trying-next) still lack a direct test among the suggestions we reviewed. A [Brazilian developer](https://www.schultzgames.com/t6652-animacao-fora-de-ordem-atravessando-o-chao) reported an idle character drifting from its collider. A [player on a Traditional Chinese forum](https://forum.gamer.com.tw/C.php?bsn=7648&snA=3264) described leftward travel with a right-facing sprite. We want to know which measurements transfer between a 3D action and its 2D drawings.

Build one original needle-felt mouse on a maker’s desk. Use the same anatomy and motion to make a posed 3D model and to render frames for a sprite. Scale is in millimetres in the workshop. Try the design at its intended size in play. Work on these cases without changing any of the earlier reader judgments.

## Which pose is moving?

- Compare the character with the **collision body** at the same phase of five consecutive idle cycles. Save the whole trace too. Try different beginnings, a moving support, a moving camera, an intentional sway and at least one attack on the test itself. Give the character a separate walk up a ramp. Keep travel, slope and the intended bob.
- In the test where a character should face the new direction, check the **first** leftward run drawing and one stride each way. Try a mid-stride reversal, a mirrored view or atlas, an intentional backward walk and a second carrier moving under the character. Measure what a camera actually projects. Mark ambiguous directions explicitly. Do not use screen travel alone as the desired heading.
- Keep facing, contact and location errors separate. If one improves while another gets worse, show the trade. Compare a tempting partial fix with the reference and the failure. Include a way to pass one check while still failing the original request.

## When does surface detail survive?

Try the same lighting and view with and without thread geometry. Keep a detailed close-up and a play-size view. Compare the outer silhouette separately from the interior. Include a repeated render or a change of sample seed to learn how much the renderer itself can change the comparison. Test another view and at least one moving edge before drawing conclusions. Record dimensions, modes and costs. If the treatment changes lighting, say so.

If the detail is only distinguishable at larger sizes, keep that cost in the close view. If frame noise or motion dominates the difference, leave the choice open. Pixel differences do not measure player preference or prove an object looks convincing.

## What will count

Show the inputs, tick and frame convention, at least one working control and the smallest timing or geometry change that alters the decision. Judge position against known local transforms and the outcomes of authored movement, then compare with the final drawings. Give failures, measurements and an alternative that could also explain the observation. Separate visual judgments from numerical tests.

This is a development plan. It fixes the questions before commissioning art. No unknown cases or people are being used to estimate prevalence or quality. Publish changes to the plan next to the results.
