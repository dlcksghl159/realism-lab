# Before the ride

Suppose we choose between depth fog and a uniform veil by the change between frames. Does the choice also keep the route posts distinct from what they cover?

We read the [stripe results](../bands.md) and the drawing code before planning this run. We have not measured the scenes. The [forward deck](../../../web/veil/harbor/road.mjs) repeats after 6 m. The posts repeat after 8 m. The [side view](../../../web/veil/shore/side.mjs) holds its posts at a fixed depth. Use those differences to test a prediction from the geometry.

## Repeat the deck and change the posts

- Run the scene modules directly without the application or HUD. Use a 960 × 540 sRGB canvas in local Chrome. Save no frames. Record renderer versions and browser version.
- Travel from 2.5 to 3.5 m and from 8.5 to 9.5 m. Add the same offset to both windows, first 0, then 24, 48 and 72 m. Each window has 16 positions at intervals of 1/15 m, or 15 steps at 4 m/s and 60 Hz.
- In the forward view the nearest marker centers go from 9 to 8 m and from 3 to 2 m respectively. With both posts and near detail off, require the same forward pixels six metres apart at every paired position. Stop and investigate a mismatch. The side view uses the same travel windows, with a different backdrop and posts always at 4 m.
- At each position cross both modes (`depth`, `uniform`), both `near` settings and both `posts` settings. Read the actual toggle effects. These switches can change occlusion, shadows and several kinds of detail together.

## Compare two decisions

Decode sRGB bytes, combine linear RGB with weights 0.2126, 0.7152 and 0.0722, and round luminance to millionths. Use every pixel including still areas. For each window compute these means.

1. **Frame change** with posts on. Average the absolute luminance difference from one position to the next.
2. **Post difference** at fixed positions. Average the absolute luminance difference between posts on and off. This includes all visible markers and what they cover. Compare modes at the same positions. A larger projected area can raise this measure.
3. Repeat frame change with posts off. Also take the frame change of the signed post difference. Subtracting the two whole-frame means can hide motion where a post covers another moving surface.

Use depth minus uniform. Weight the four offsets equally. Treat differences within two millionths as ties. Keep the individual offsets. **With near detail on**, we expect more frame change under depth fog in both forward windows, yet a smaller post difference with distant markers and a larger one with close markers. Expect a positive post difference change in both side windows. If the signs agree everywhere, report that. Repeat with near detail off. Check the post comparison using the mean absolute difference across linear RGB channels as well.

These are tests of two fixed paintings. The uniform setting matches a statistic of the stripes. The artwork can have different global contrast in the two modes. A pixel difference cannot establish how fast a ride feels or whether players can spot a post.
