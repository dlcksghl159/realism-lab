# Can I carry this through?

A player wants to move a parcel through a doorway, keep hold of it and miss both posts. The parcel is 1.20 game units wide and 0.40 deep. The opening is 1.24 wide. Straight ahead, there is room on both sides.

Now ask for a turn on the way through. In the two attempts pictured below, **starting the same turn about a tenth of a second earlier changes a collision into a clean pass.** A check at the center accepts both attempts. Comparing bounding boxes rejects both. Before widening the door, find out which question the check answers.

[Rebuild the turn](turn.md) · [Reference rows](cases.tsv) · [Read-only Python check](check.py)

## One door, four approaches

The parcel moves straight up the page at one unit per second while turning from 0° to 60°. The turn takes one second. At 18.43° the corners stick out farthest. The **lead** measures how early that widest pose occurs relative to the instant the center crosses the wall. We change only when the turn starts.

![Two overhead views. In B, the left corner reaches past the post a tenth of a second before the center crosses. In C, the outer box overlaps the wall, yet only a short tip of the parcel has reached the opening. A chart compares the turn leads flagged by each test.](turn.svg)

| Approach | Lead, seconds | Check once at center | Check the moving parcel | Check its outer box throughout | Smallest gap |
| --- | ---: | --- | --- | --- | ---: |
| A | 0 | Hit | Hit | Hit | −0.01246 |
| B | 0.25162 | Clear | Hit | Hit | −0.00450 |
| C | 0.35000 | Clear | Clear | Hit | +0.00296 |
| D | 1.00000 | Clear | Clear | Clear | +0.11561 |

Imagine cutting the parcel along the wall as it crosses. Compare the ends of that cut with the two posts. The smallest sideways gap over the trip is negative if a corner goes through a post. Touch counts as a hit. We test just the parcel and let it keep moving through a hit to measure the overlap.

- **B fools the center check.** By the time the center reaches the wall, the corner that caught has already gone through.
- **C fools the box check.** The box encloses empty space. The two widest corners are still in front of the wall when the tip enters.

Each shortcut scores **three right out of four**. One promises a route the parcel cannot take. The other removes a route that works. We chose these four examples to expose the errors. Their frequency says nothing about a game or its players.

Run `python -B -S studies/threshold/sources/check.py` from the repository root. The [derivation](turn.md#find-the-exact-blocking-interval) gives a continuous answer, including contacts that fall between frames. The wall is a line of zero thickness. In 3D, extend the same line and the parcel vertically. The answer holds while their heights overlap and the box stays upright.

## What counts as getting through?

In a [usability test of an early Shadowgrounds build](https://www.gamedeveloper.com/production/better-games-through-usability-evaluation-and-testing), people sometimes mistook windows and structural supports for doors. A team could respond by making the working doors stand out. That advice changes when the window is a good exit.

In [SMG Studio's accounts of The Hoop House and Poolside Pad](https://store.steampowered.com/news/posts/?appids=996770&enddate=1596453726&feed=steam_community_announcements), the designers of *Moving Out* describe an L-shaped sofa, experiments with doors and windows, and a pool that rewards throwing and catching. Even one line of dialogue mattered. [Studio head Ashley Ringrose](https://blog.playstation.com/archive/2020/04/27/how-playtesting-helped-shape-hilarious-multiplayer-puzzler-moving-out-out-on-ps4-tomorrow) reports that testers took a joke about avoiding damage seriously. The team added a clarification.

Write the victory condition next to the opening. Can the carrier walk through empty-handed? Can the carrier stay attached all the way? Can the parcel arrive by a throw? In a delivery challenge the third route may win. In a carry challenge it may lose. Score the action the game offers before treating an unusual route as an error.

## Which width belongs in the test?

[SIEVE's Japanese guide to furniture delivery](https://sieve.jp/shop/pages/carryinroute.aspx) starts with the packed dimensions and considers the door's swing, handle and space to turn. Using the full package can overstate the problem if the load changes on the way in. [Maruta's guide](https://shop.maruta-m.co.jp/view/page/route) describes pieces that travel in sections or receive their legs after delivery. The same catalogue dimensions can describe quite different loads at the doorway.

Freeze the game at the crossing. Draw the shape used by collision, the visible prop and the opening with the door in its current pose. Include the space to rotate on the approach.

Try a handle that projects 0.03 units into the opening from the left. That still leaves 1.21 units for a straight pass with the 1.20 parcel. **Aiming at the middle of the frame now clips the handle by 0.01.** Shift the path 0.015 to the right and both sides clear by 0.005.

- In 2D, check which silhouettes actually block movement. The [side-view games Celeste and TowerFall](https://www.mattmakesgames.com/articles/celeste_and_towerfall_physics/index.html) use axis-aligned rectangles at integer coordinates. With a fixed box, turning the artwork alone cannot cause the collision in B. It can make a valid move look impossible.
- In 3D, the handle may sit entirely above the load. In that case the original centered path still works. A carried object that can tilt needs a fresh test of the upper corners too.

## Does a shoulder-width rule transfer?

[Warren and Whang](https://pubmed.ncbi.nlm.nih.gov/2958586/) reported a doorway-to-shoulder ratio near 1.30 at the transition from walking straight to turning the shoulders. That result concerns a change of action. It leaves open whether a narrower passage is possible with a turn.

[Higuchi, Seya and Imanaka](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0048123) gave eight adults horizontal bars and varied the opening in proportion to the width to be accommodated. At comparable ratios the participants turned less with longer bars. [Higuchi's Japanese explanation](https://locomotion-lab.fpark.tmu.ac.jp/higuchi/therapist/info264_Higuchi_2012.html) shows why the same ratio can leave very different amounts of spare space. The paper also limits the competing idea of a constant gap. The measured margin shrank with the longest bar.

Their margin was an absolute distance on one side at crossing. They counted collisions separately. Our parcel has depth, and a corner can meet a post before the center arrives. Record the side, time and sign of the smallest gap.

Try a controller that nudges the parcel sideways by 0.025 units. One nudge from the center spoils the straight pass. Double the parcel and door together. The width ratio stays the same, yet one nudge now fits. Double the nudge as well and the collision returns.

In a [separate carrying experiment](https://pubmed.ncbi.nlm.nih.gov/16761139/), participants slowed on approach when shoulder turns were restricted. Try locking orientation in the game. Hold speed fixed first, then allow slowing down. In our example, going straight clears by 0.02 on each side at any constant forward speed. A benefit from turning depends on what the player must do next.

## Could the player anticipate the turn?

A [Japanese review of aperture experiments, section 2.4](https://www.jstage.jst.go.jp/article/jcss/27/3/27_2020.035/_pdf) led us to remote control. It separates the person looking at the opening from the object passing through it.

[Moore and colleagues](https://pubmed.ncbi.nlm.nih.gov/19899364/) found that operators sometimes judged openings too small for a robot as passable, especially with a low camera or greater distance. In [another setup, Jones, Johnson and Schmidlin](https://journals.sagepub.com/doi/10.1177/1555343411399074) found accurate judgments of physical fit alongside collisions at wider openings. Judging whether the operator could actually steer through was harder. These results give us separate questions for a game. They provide no camera setting or error rate for it.

The [Japanese report on a 2006 CEDEC talk about Ape Escape](https://game.watch.impress.co.jp/docs/20060902/saru.htm) describes bending a corridor to bring a door into view and checking how a following camera behaves against walls. A bend can improve the view and leave less room to line up. Separate those effects.

1. Hold the view and approach fixed. Move the turn command one input tick at a time. Record when rotation starts after any delay. In the [instant-response version](turn.md#test-an-actual-command), pressing 37 ticks early at 60 Hz hits and 38 clears. Testing only at the ticks misses the hit. Allowing a turn after the crossing gives another way through.
2. Replay one fixed world path and change only the camera. Save the view at the last usable early command. How long had both inside edges been visible by then? In 2D check for foreground art and the screen edge. In 3D check for the carried prop and the camera's final position, including while backing up.
3. Compare a blocked case and a usable case separately. [Schmidlin and Jones](https://pubmed.ncbi.nlm.nih.gov/26721291/) found improvement in judging impassable openings that a single threshold had hidden. Our two shortcuts tie on total score for a different reason. Their mistakes point in opposite directions.

A replay can establish what appeared on screen, which command ran and where contact occurred. A player's prediction needs independent evidence. This study has no player data.
