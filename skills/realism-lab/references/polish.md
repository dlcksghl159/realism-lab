# A close review of one playable moment

Use this for a broad request about quality, realism, controls or game UX. Pick **one** passage you can play repeatedly. A single moment may include a character, the camera, a prompt, contact with a surface and the return of control. Spare the player a new rule just to explain an old one.

## Before moving a pixel

Fill in one line in the project's terms.

> From ___, the player should notice ___, do ___, receive ___ and be ready to ___, while ___ stays unchanged.

For a dim station, it might read “From the carriage, spot the door edge, reach the handle, see the latch give, then step onto the platform. Keep the far end of the platform dark.” For a quiet landscape, the action may be simply to turn and look. The creator chooses what deserves attention and what should stay ambiguous.

Watch one uninterrupted attempt with the actual HUD. Keep its input, build, viewport, render scale, camera, exposure and timing. Mark the first mismatch, its nearest competing cue and a view where it works. Delay the zoom and overlays until after this pass. If only a screenshot exists, separate visible observations from questions about motion or response.

## Where to look closely

Choose a row from what you observed. Each comparison changes one thing. The right column protects against an attractive change with a cost elsewhere.

| First sign | Isolate a detail | Try to break the edit |
| --- | --- | --- |
| A silhouette merges on approach | Hide the busiest background object. Check the gap between a hand and the torso, a tool and a roof, or a wheel and the rail. Try moving one background edge. | Cross the same line in reverse with the camera lower. Preserve the intended reveal and the collision shape. [Composition](direction.md) |
| An object seems pasted on | Follow the last millimetres at a support. Compare the actual gap, the start of the shadow, the highlight at the bevel and the reflection of the support. Change one. | Lift the object. A painted contact shadow can make it stick to the table. [Contact](contact.md) · [Light](space.md) |
| Glass, wet paint and metal all look alike | Under one moving light, watch the width and trajectory of a highlight. Inspect normals and roughness at the shipped mip level. Keep the base color fixed. | Turn off the hero light. Test grazing angles and a distant view. A finer normal can turn into noise. [Materials](surface.md) · [Reflections](mirror.md) |
| The eye loses a moving target | Plot the target and the nearest competing edge in final pixels. Toggle camera lag, exposure recovery or effects one at a time. | Reverse direction, pass behind a post and test a narrow aspect ratio. Preserve intentional blind spots. [Camera](camera.md) · [History](temporal.md) |
| A label steals attention or disappears | Compare cap height, weight, baseline and backing under the brightest moving patch. Check the final composited glyphs at actual size and in the player's language. | Use a wide translation, larger text, a bright flash and muted sound. Can the objective and the next hazard still be seen together? [HUD](hud.md) · [Localization](locale.md) |
| A control promises the wrong action | Put visible bounds, focus, hit region and the resolved action on separate overlays. Try the inside edge, outside edge and a gap to a neighbor. | Press, move, release. Swap devices and cancel before acceptance. Check focus returns once to a meaningful place. [Picking](selection.md) · [Menus](menus.md) |
| A turn or release feels late | Mark device sample, accepted action, first changed pose and first completed draw. Look for a second filter, stale aim or a repeated event. | Try a small diagonal, reversal and one long frame. A completed draw is only a proxy for light on a screen. [Aim](look.md) · [Shutter](shutter.md) |
| An action feels weak or noisy | Separate anticipation, contact, follow-through and return. Mute one layer at a time. Compare the animation accent, sound onset, vibration, particle origin and the time control returns. | Repeat rapidly, then interrupt. An effect can fire twice, hide the next cue or imply a success before acceptance. [Events](markers.md) · [Effects](release.md) |
| Motion looks good but the player loses their place | Mark the focus target before, during and after the transition. Compare a cut, a shorter motion and the project's reduced-motion path. | Back out mid-transition. Try the same path with one device and no sound. Keep the result and next action legible. [Access](access.md) |

## Work the smallest credible change

1. **Play A and B at speed.** Replay the same passage from the same camera. If one version needs different timing, show the shared clock and name the changed interval. See [matched comparisons](evidence.md).
2. **Explain the visible cause.** Freeze at the first divergence. Show the final image beside one diagnostic view, such as depth, normal, a cue boundary or input ownership. Remove the overlay and check the claim again. A higher score on a proxy cannot rescue an edit that hurts the intended image.
3. **Protect the rest of the game.** Repeat the counterexample. Check the smallest supported layout or a constrained device when relevant. Measure a cost on the actual path, including first use. Say what remains unmeasured.
4. **Decide.** Keep the original if the edit solves the wrong problem. If the two choices express different intent, give the creator a matched pair and one concrete tradeoff. When a judgment needs people, ask an unfamiliar player to perform the action without coaching and record where they hesitate. Keep that observation separate from test inputs. See [playtest](playtest.md).

### Example review

A brass latch is visible in the close-up. On the actual approach its edge coincides with a lamp reflection. Freeze exposure and move only the reflection source. If the contour reappears, check the reverse walk, then inspect the wet floor for a new distraction. If the contour was already clear when the prompt failed, follow the selection ray and input state instead. Increasing global brightness could destroy the darkness the scene needs.

Report the view, one change, the comparison and its limit. “At the carriage door, the prompt now stays on the handle through the turn. Both captures use the same gamepad trace. The other side of the door is still untested.” This is an example of the form. Substitute observations from the actual project.

## Further reading

- [Riot's visual clarity discussion](https://www.leagueoflegends.com/ko-kr/news/dev/clarity-in-league/) connects facing direction to silhouette and attention to importance. Try a facing test on your own moving character.
- [Lydia Zanotti on map art](https://playvalorant.com/en-gb/news/dev/the-art-of-valorant-map-environments/) describes looking for visual competition while testing the space. Try subtracting a background feature before adding a character outline.
- [Xbox input guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107) and [UI navigation](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) inform the device and return checks. A successful pass here covers one route. It cannot establish accessibility for the entire game.
