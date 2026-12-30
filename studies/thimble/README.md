# Thimble

A tailor’s apprentice with a thimble for a hat, a needle in his pack and a problem with his knees.

![Three views of the original felt toy, facing the light, mid-stride and showing the spool on his back.](studio/turn.webp)

Start with [what fits in 48 pixels](cloth/). Zoom in on the eye. Now pick a material you would protect in a smaller drawing. It is surprisingly easy to improve the average and lose that detail.

- **[Make the toy](studio/)** · The geometry, wool, lights and motion are procedural. Render your own pose in Blender.
- **[Try to break the gait](studio/reach.py)** · In the first sketch, the leg could not reach the boot in two of 24 drawings. Compare all the requested lengths.
- **[Check the evidence](cloth/method.md)** · Recompute the measurements on the two smallest grids with Python alone.

## Why make a new character?

Two reports in [our search study](../find-it/#five-tests-worth-trying-next) ask about a figure drifting away from its collision body and one that seems to run backward. We wanted to try both problems with the **same** actor, its 3D movement and its drawings. A soft surface also lets us ask how far we need to carry a detail as the actor shrinks.

[Original plan](plan.md) · [Side view markers](studio/poses.json) · [Lighting and camera](studio/show.py) · [Render log](cloth/renders.tsv)

This first part covers the model, the reach check and the fiber comparison. The [skill](../../skills/realism-lab/) works without the artwork or Blender.

Thimble and the study illustrations are original work by Realism Lab, shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source code is [MIT licensed](../../LICENSE).
