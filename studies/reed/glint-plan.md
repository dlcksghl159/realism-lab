# Can the eye hold a catchlight?

The [portrait sweep](portrait.csv) found only one to three bright pixels in several play views. A moving light should change the eye. Sliding the sampling grid by a fraction of a pixel should have little effect on the total brightness of the same highlight.

[Kaplanyan et al.](https://diglib.eg.org/items/8a23c0fd-2da5-4ade-8c69-6426e074da49) and [Tokuyoshi and Kaplanyan](https://www.jcgt.org/published/0010/02/02/) explore filtering specular highlights. [HDRP exposes controls](https://docs.unity.cn/Packages/com.unity.render-pipelines.high-definition%4010.1/manual/Geometric-Specular-Anti-Aliasing.html) over this behavior. Our small eye uses an authored environment and a soft point of light. Try a simpler local integration. This is an experiment on that shader.

- Keep the eye, shadow and light frozen. Translate a small crop over an 8 × 8 set of subpixel phases around the same projection. Use a 235 mm lens at 360, 720 and 1,080 pixels on the short side. Include a closer lens. Repeat on a turned head. Isolate the eye from the foreground and post effect.
- Compare MSAA to single sampling, four and nine local evaluations along the reflection derivatives, and an 8 × 8 supersampled image of the actual triangles. Remove the pin in a control. Convert the rendered samples to approximate energy before averaging. Compare the total energy range, peak and local error. Check if smoothing makes a bright spot go away. Keep the sharp case in view and flag frame-edge conditions.
- A shader can spend much more work inside a tiny eye than across a polished floor. Keep any extra evaluations local. Carry the measurement method into the general guide even if the chosen filter stays here.
