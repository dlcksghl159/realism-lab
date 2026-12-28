# Let the hand turn on the grip

[Reaching the hand target](reach.md) hid a bad bend. In the guard response pose, the forearm and the line from wrist to grip differed by about 171°. A glove can look fine from one side and fold back on itself from the other.

Keep both sword transforms and the five scoring pieces exactly as they are. Compare the original attachment with a free turn around the handle and a turn planned over the next five samples of the current clip. Use two arm links of 307 and 263 mm and an effective 81.4 mm from wrist to grip. Keep the original finger socket. Give the glove an extra joint near the cuff. Fit the pressure side of the upper sleeve under the shoulder plates separately.

## Development history

We examined the 20 poses, their 190 unordered pairs, the victory and defeat routes and 16 mixed routes beginning at seed 6200. The guide project uses a longer second arm segment to locate an initial elbow. We tried fixed pitches from 5 to 41 degrees. We also tried the guide pitch clamped to 7–45°. Reusing the original pole vector on the second solve caused large bends with the sword near the shoulder. The vector to the guide elbow worked better.

Free rotation was still unstable when looking down the arm. On the mixed set, 119 changes exceeded 60° in a tick. Testing a limit **after** the turn began led to large catch-up rotations. A short forecast using only the current clip worked better. The current prototype uses a nominal extra twist limit of 16° per tick and five samples. Preserve reachable poses as the higher priority. The 60° wrist threshold is a visual screen for this rig, with no anatomical or clinical claim.

## Next checks

- Repeat the keys and pairs. Sample each pair at 65 phases. Evaluate the free turn on these independent poses. Also inspect roll changes. A static solve cannot use the player's motion history.
- Check the held position, guidance and withdrawal in both authored fights. For moving samples report changes in glove orientation relative to the character, wrist angles, elbow travel and remaining arm error. Include individual fast transitions. A change of glove **orientation** around the shaft differs from the angle between wrist and forearm.
- Repeat on 64 unseen mixed routes at seeds 31001–31064, 1,050 ticks each. Count both actors. Check resolved events against the original and include a halfway sample on moving ticks. Inspect every miss above 1 mm of reach or 60° of wrist angle and any remaining rotation above 60° in a tick. Keep the earlier routes for tuning.
- Test the proposed sleeve fit against the actual metal triangles on the 20 keys and two live sequences. Intersections can be internal or at a natural seam. Report the measure separately from visual review.
- Measure the angular planner against discrete enumeration. A coupled joint constraint can invalidate the free angle in the game. Check it again after planning.

## After the 64 held routes

The fixed boundaries passed. Halfway between them we found 55 excursions over 60° on the held routes and 15 on the early routes. Every one was on entry to guard age four. The worst was 62.102°. Keep those results. Test a correction that rechecks the bend at the time the picture is sampled. If needed, move toward the free roll about the shaft. Inspect **every eighth** of each interval on the first and held sets and 32 more routes from seeds 45101–45132. Report the extra correction and the largest jump over one eighth. Never change the sword transform.
