# Thimble

A tailor’s apprentice with a thimble for a hat, a needle in his pack and a problem with his knees.

![Three views of the original felt toy, facing the light, mid-stride and showing the spool on his back.](studio/turn.webp)

Start with [what fits in 48 pixels](cloth/). Zoom in on the eye. Now pick a material you would protect in a smaller drawing. It is surprisingly easy to improve the average and lose that detail.

- **[Watch a seven-second film](https://dlcksghl159.github.io/realism-lab/quiet/)** · Write down what happened before seeing the [other takes](quiet/).
- **[Where can I put the elbow?](elbows/)** · Keep the mitten still. Turn the sleeve away from the face. [See where it went](elbows/one-wrist.webp).
- **[What covers the stitch?](seam/)** · Look at the repair from two angles. Change who seems to be hiding it. [See the arm solve](seam/method.md).
- **[Take the animated toy](https://dlcksghl159.github.io/realism-lab/thimble/Thimble.glb)** · [Dimensions and import advice](transfer/method.md). A rigid model with a run and an idle, ready for a 3D reader.
- **[Did the whole pose come back?](transfer/)** · Try the boot after a run, then the chest. [See a fade separate an ankle](transfer/mixer/).
- **[Watch the boots](mooring/)** · Finish five loops in the right place. [See what moved in between](mooring/five.webp).
- **[Turn at full speed](bearing/)** · Does a delayed turn pass 552 drawings and miss every first step? [Watch the boot change lanes](bearing/slide.webp).
- **[Play the step](https://dlcksghl159.github.io/realism-lab/step/)** · Move the mouse to the left. Point the nose right. Which way do the drawings run? [Take the trial offline](player/).
- **[Which drawing should you keep?](reading/)** · Try a wide stride and a crossing. Can four cards play both ways? [See how sixteen studies change the question](reading/sources.md).
- **[What did the dots miss?](windows/)** · Both boots stay in the same two cells while seven places in the outline change. Reverse all six drawings. Now watch just four ticks.
- **[Make the toy](studio/)** · The geometry, wool, lights and motion are procedural. Render your own pose in Blender.
- **[Try to break the gait](studio/reach.py)** · In the first sketch, the leg could not reach the boot in two of 24 drawings. Compare all the requested lengths.
- **[Check the evidence](cloth/method.md)** · Recompute the measurements on the two smallest grids with Python alone.

## Why make a new character?

Two reports in [our search study](../find-it/#five-tests-worth-trying-next) ask about a figure drifting away from its collision body and one that seems to run backward. We wanted to try both problems with the **same** actor, its 3D movement and its drawings. A soft surface also lets us ask how far we need to carry a detail as the actor shrinks.

[Original plan](plan.md) · [Side view markers](studio/poses.json) · [Lighting and camera](studio/show.py) · [Render log](cloth/renders.tsv)

[Read the original cut test](transfer/before.md) or [choose what to study when the numbers look good](critique/). The [skill](../../skills/realism-lab/) works without the artwork or Blender.

Thimble and the study illustrations are original work by Realism Lab, shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source code is [MIT licensed](../../LICENSE).
