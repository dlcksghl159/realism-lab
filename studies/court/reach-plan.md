# Can both hands reach the pose?

Plan written after seeing the first model and before measuring transitions. A spot check of the initial poses found a miss of about 68 mm at the low finish. A hand attached to the grip can look correct even when the chain drags the entire blade away from the intended target.

## Character and scope

The masked guards and their decoration are original. We took scale cues from a [museum coat and helmet](https://www.museum.go.kr/ENG/contents/E0403000000.do?relicId=4461&schM=relic_represent_view). The [construction of dujeonggap](https://encykorea.aks.ac.kr/Article/E0069891) suggested showing fasteners on the fabric while keeping most plates out of sight. The exposed shoulder and leg guards, metal mask and bladed training rules are fictional. A [curved sabre and wrapped grip](https://portal.nrich.go.kr/kor/overseasSearchView.do?menuIdx=840&mseq=51116) and a [note on overall length](https://encykorea.aks.ac.kr/Article/E0064978) informed proportions. No photographs or scans from these records are distributed.

The [footplant work by Kovar, Schreiner and Gleicher](https://graphics.cs.wisc.edu/Papers/2002/KSG02/) treats the pose after constraint correction as part of the problem. We apply that question to a wrist and an attached blade. An [animator's discussion of silhouette](https://www.animotionx.com/post/interview-jonathan-colin-readability-silhouette-and-gameplay-animation-secrets) suggests looking at the camera too. The measurements here are purely geometric.

## Test panel

Save the twenty named targets from the first working model. Try **every unordered pair**, including transitions the game will never request. Use 65 evenly spaced phases including both ends. Report authored keys separately. The grip is 81 mm below and 8 mm ahead of the wrist in hand space. Upper arm and forearm lengths are 307 and 263 mm. Leave 0.1 mm of space inside both singular limits. Trace a point 926 mm down the weapon and 43 mm toward its spine in grip space.

1. Blend the grip by position and orientation channels, the pelvis by position and yaw, and the torso by its angles. Derive the wrist from the current grip. Clamp the wrist to the reachable interval and place the grip and tip from the solved wrist.
2. Edit only unreachable endpoints, leaving at least 5 mm of spare extension on both arms where possible. Keep the foot targets fixed. Repeat. Among pairs with two feasible endpoints, count pairs and interior samples still requiring correction. Record maximum displacement in mm.
3. At both keys compute wrist position relative to the shoulder in common axes. Blend those offsets, add the shoulder at the sampled pose and rebuild the grip. Keep the same orientation. Repeat the reach test. Measure how far the blade tip moves from the **intended path in step 2**, including samples where no reach correction was needed. A perfect reach score at the cost of a different strike is a trade.

## Decision

Use the smallest intervention that keeps the played transitions reachable. Preserve the authored blade arc during active frames unless the collision test is changed and checked with it. Inspect any large shifts from the player and opponent views. Verify lengths and arm residuals with an independent implementation. This check does not constrain wrist rotation, solve interpenetration, establish pose naturalness or certify the continuous path between samples.
