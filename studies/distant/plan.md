# When do two moving contacts appear to meet?

A player inspects a power coupler on a moving carriage. Two brass contacts travel together with a fixed air gap. The inspection overlay lights a lamp when its two bars meet. Can the lamp blink while the switch is open? Would moving the scene closer to the origin fix it?

This plan precedes engine measurements. The [Godot 4.8 precision guide](https://docs.godotengine.org/en/4.8/tutorials/physics/large_world_coordinates.html#how-large-world-coordinates-work) describes a useful distinction. A GDScript scalar can retain a displacement that the default vector representation loses. A separate loss could occur when the game rounds positions for its overlay.

## Prescribed motion

- Use metres in Godot 4.8 stable, headless. At ticks 0 through 60 inclusive, set the left tip to `X + n / 1000` and the right tip another 2 mm along +X. At 60 Hz that is one second at 60 mm/s. Calculate each pose from the tick. Both tips stay at y = z = 0.
- Put a fixed orthographic camera at (X, 0, 1) looking down −Z. Keep a 720 mm vertical field in a 1280 × 720 viewport. Expect one pixel of travel per interval and two pixels of clear space. Move the whole setup to X = 0, 4,000, 20,000, 40,000 and 1,000,000 m. The last is a stress test.
- At every setting also try a closed switch (0 mm) and a wide opening (125 mm). Expect the lamp to stay on and off respectively, even if the bars move unevenly.

## Follow the same two tips

1. Assign the absolute positions to two 3D nodes and read their global coordinates. Use [Camera3D.unproject_position](https://docs.godotengine.org/en/4.8/classes/class_camera3d.html#class-camera3d-method-unproject-position) for the two inner edges. Round each projected x to the nearest whole pixel in the application. Place two horizontal ColorRects extending outward. Disable automatic GUI snapping.
2. Read the bars' [canvas rectangles](https://docs.godotengine.org/en/4.8/classes/class_control.html#class-control-method-get-global-rect). Use [Rect2.intersects](https://docs.godotengine.org/en/4.8/classes/class_rect2.html#class-rect2-method-intersects) with borders included to set a third ColorRect's visibility. Record the actual lamp state, both edge positions, projections and stored coordinates. Count lit samples, starts of lit runs including tick zero, repeated left edges and largest left step. Keep the first failure.
3. At 40,000 and 1,000,000 m also test two ways to centre the scene. Subtract X in scalar arithmetic before constructing vectors, or subtract the camera anchor from already stored world vectors. In both cases project with the camera centred at x = 0. Keep the gaps, clocks and overlay code fixed.
4. Independently compute separation in integer millimetres. Predict where each stored coordinate should fall using binary32 rounding. Compare the camera readings to the orthographic geometry of those stored positions, then check the bar positions and lamp separately. Treat any discrepancy as evidence against that stage of the explanation.

At 20 km I expect repeated edges without a false light. At 40 km I expect some false lights because adjacent representable x values are farther apart than the air gap. Early centring should restore the close view. Late centring cannot separate identical stored coordinates. Reject early centring as sufficient for this view if any open sample lights, any true contact goes dark or the one-pixel steps fail to return.

## A second view

After the close view, widen the vertical field to 2.88 m. Keep the same ticks, 2 mm opening and camera direction. Run at the origin and at 40 km with both centring orders and the absolute path there. Compare whole-pixel and unrounded bars in this view. The ideal gap now spans half a pixel. Expect rounding alone to allow a false light even at the origin. If the unrounded local bars still meet, investigate the projection and control layout before blaming rounding.

This is a test of a game's inspection overlay. It measures engine node state and a feedback rule. It excludes collision response, GPU pixels, display timing and human judgments.
