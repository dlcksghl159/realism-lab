---
name: realism-lab
description: Improve or diagnose photorealism in 3D games, interactive scenes, models and renders. Use for plastic PBR materials, brushed metal, glTF import errors, hovering props, ground penetration, floating contact, implausible scale, foliage, wet surfaces, light leaks, shimmer, foot sliding, frame pacing, or controlled before/after tests in Blender, Unreal, Unity, Godot and WebGL. Also for 3D 실사감, 그래픽 리얼리티, 재질·조명·접지·잔상 개선, 게임 전후 비교. Skip unrelated image retouching, generic code changes and web layout tasks.
---

# Realism Lab

Work in the user's engine, art direction and language. Deliver the improvement or the requested diagnosis, with the smallest useful piece of evidence. Do not depend on this skill's source repository or a network connection.

## Establish the shot

1. Inspect the local project, versions, renderer, target device, available captures and performance constraints. Locate the path from source asset through import settings to the final frame. Respect local project instructions and existing edits.
2. Pick a task the player performs and its usual viewing distance. State a visible failure and a way to disprove the leading explanation. A screenshot supports hypotheses. Request a short path only when motion evidence would change the decision and cannot be captured locally.
3. If starting from nothing, build a small playable or inspectable slice. Include a scale anchor, a near contact, grazing light, a moving viewpoint and a fallback for the intended hardware. Preserve stylization and readability. Use original or cleared assets and record sources. See [building a slice](references/build.md).

## Route from the symptom

Read only the relevant pages. Prefer fixing lost information at its source.

| Observation | First test | Next |
| --- | --- | --- |
| Looks miniature, weightless or too clean | View a known-size reference and the unlit silhouette. Trace one load-bearing contact. | [Geometry and lighting](references/space.md) |
| Prop floats, clips or hops when rotated | Check signed distance to the real support. Compare the original box, a fitted proxy and the transformed vertices. | [Rigid contact](references/space.md#measure-rigid-contact-before-changing-light) |
| Black mirror, glowing corner, flat light | Lock exposure, separate diffuse and specular, move the reflected source off camera. | [Geometry and lighting](references/space.md) |
| Plastic metal, wrong relief, missing holes | Check channel roles and normals at mip zero. Read local glTF descriptors if present. | [Surface intake](references/surface.md) |
| Wrong brushed reflection, rotating streaks | Check the tangent frame, a quarter turn and a new light before fitting another lobe. | [Directional response](references/surface.md#when-the-reflection-stretches-along-a-surface) |
| Square leaves, shrinking tree line, waxy plants | Split near opacity, distance filtering, backlight and motion into separate checks. | [Surface intake](references/surface.md) |
| Constant wet gloss or reflections swimming | Separate porous darkening, water coverage and reflection validity. | [Water and landscape](references/environment.md) |
| Glints, trails, ghost limbs, disocclusion | Compare stationary and moving clips, history reset and velocity passes. | [Motion stability](references/temporal.md) |
| Sliding feet, stiff characters, late impacts | Inspect markers relative to the support, clip phase, contacts and response timing. | [Embodiment](references/contact.md) |
| High FPS but judder, spikes, expensive candidates | Capture matched frame intervals, CPU submit and GPU time separately. | [Measurement](references/evidence.md) |

If symptoms overlap, order checks by reach and reversibility. Repair a broken UV set before changing a shader. A perfect still does not clear a temporal failure. For a production change look for a second scene, a different asset or a contrary lighting angle.

## Make and test the change

- For implementation requests, modify the real project with a reversible patch or a variant. Save the original view first. For analysis alone, leave source assets untouched.
- Lock the scene, replay, pose, camera, light, exposure, output transform, dimensions, random seed and quality settings outside the stated treatment. Test one lever per pair. Mark grouped changes as bundles and isolate a contributor before assigning cause.
- Match the target runtime. Judge the frame at normal speed and size, then inspect a crop and one stress case. Compare with a physical reference, higher-quality render or declared artistic goal as appropriate. Document what the reference cannot prove.
- Recheck cost on the actual path. Label offline renders, analytic simulations, descriptor hints and measured timings separately. Keep a cheap fallback. If evidence disagrees, report the regression and scope or revert only your own experimental change. Never turn one successful preset into a universal default.

## Use local tools when they answer the question

Run scripts relative to this skill directory. Use Python 3.10+ and the project's existing environment. All tools are local and opt-in. See [input formats and examples](references/evidence.md) before preparing data.

| Tool | Purpose | Extras |
| --- | --- | --- |
| `scripts/gltf_audit.py` | Descriptor signals, UVs, tangents and anisotropic widths | None |
| `scripts/ground.py` | Rigid glTF plane gap, optional placed copy or support points for `scripts/support.mjs` | NumPy, optional SciPy for hulls |
| `scripts/alpha_mips.py` | Predict alpha-test area loss and local occupancy error | NumPy, Pillow |
| `scripts/compare.py` | Inspect two matching captures in an offline wipe, optionally conceal labels | Pillow |
| `scripts/temporal.py` | Score aligned RGB frames and signed change against a supplied reference, optionally inside masks | NumPy, Pillow |
| `scripts/frames.py` | Check paired intervals and tails, including frame-budget misses | None |
| `scripts/contacts.py` | Measure sliding during planted support-relative marker windows | None |

Do not install dependencies globally, upload a project, fetch assets or publish captures just to run the skill. When a tool is unavailable, use an equivalent engine view or manual check and name the limitation.

## Return a decision

Lead with the visible finding and the actual change. Include the artifact or precise file locations, matched conditions, one result, a counterexample or limit, and the keep/reject decision. Report unmeasured costs plainly. If useful, include a short reproduction command. Keep the depth proportional to the request. For research questions, give source links alongside hypotheses and separate experiments run here from [prior evidence](references/findings.md).
