# Does the way we got here change the picture?

While checking the tail of the film we also rendered 26 earlier frames in a separate job. In the first comparison 24 PNGs were identical. One had one channel one code apart on a single pixel. The alarming case was **frame 651**. It differed at 5,291 pixels, with a maximum channel difference of 142. The difference followed spray against a crown of water. There should be no change to that shot. The two runs also differed in source revision. Isolate the history before drawing a conclusion.

## Suspect

In the project's Three.js version, [the renderer](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js) can use a bounding sphere for the center of a draw even if frustum culling is disabled. The [transparent list](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLRenderLists.js) sorts on several fields including order and projected depth. Both the spray [instance transforms](https://threejs.org/docs/pages/InstancedMesh.html#computeBoundingSphere) and the sheet [vertex positions](https://threejs.org/docs/pages/BufferGeometry.html#computeBoundingSphere) change. Their first computed bounds can outlive that first pose.

## Separate the effects

- In one compiled build, reset the cached bounds. Prime with an earlier instant of the splash, a later one or a different splash. Then draw the **same** camera and pose. Check the final pixels and the order of actual transparent draws. Include a control without spray. Repeat for a stationary camera used by a player and a moving film camera.
- Compare the original, recomputing bounds, and intentional draw priorities. A deterministic order can be wrong for a particular view. Watch for a discontinuity between adjacent frames. Check whether any large residual remains when order agrees.
- Keep the reproducibility check separate from optical quality. A cloud of drops can sit on both sides of a sheet even if a single draw has a repeatable center. Inspect overlaps from opposite sides and a close camera. Test the result with individual frame rendering and a running sequence.
