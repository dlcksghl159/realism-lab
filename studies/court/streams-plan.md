# The same vertex crossed the API three times

[The first look](https://github.com/dlcksghl159/realism-lab/tree/2fb2013/web/court) had 80,283,916 bytes of live WebGL vertex and index stores by the first side cut. Inspect why before changing geometry. The 24-byte source layout shares an ArrayBuffer across three typed views. Those views belong to three different Three.js interleaved buffers. A layout convenient for the asset loader can be costly at upload time.

1. Record WebGL buffer creation, replacement and deletion for the current assets. Compare source buffer identities and ranges with destination objects. Count bytes of data stores requested. Do not infer physical VRAM use or actual bus traffic from this. Keep textures, render targets and program memory separate.
2. Try splitting by component type. Supply the same six attributes on animated assets. Skip joint indices and weights where the mesh has no skeleton. Try tight and four-byte stride layouts. Choose 16-bit indices only for meshes with at most 65,535 vertices, reserving the all-ones value. Keep the on-disk stream unchanged.
3. Check every supplied component and every triangle against the earlier layout. Test the fitted guards, materials, shadow receivers and dynamic light on the same browser and device, in the same frame. Require byte-identical matching display samples. Check a close camera too.
4. Inspect steady-state GPU time and the cost of splitting in the loader. Do not assume fewer bytes always improve performance. Test the game on all three browser engines. Keep packing separate from any later attempt to reduce the mesh.

[WebGL component and alignment rules](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/vertexAttribPointer) · [Three.js r180 geometry updates](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLGeometries.js) · [Three.js r180 attribute stores](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLAttributes.js)
