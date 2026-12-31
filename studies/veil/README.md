# The red posts at the end of the pier

**[Ride the coastal railway](https://dlcksghl159.github.io/realism-lab/veil/)** · [Stop after 20 metres](https://dlcksghl159.github.io/realism-lab/veil/#en/guess/front/depth/0/4/11/20) · [Compare two frames](https://dlcksghl159.github.io/realism-lab/veil/#en/frames/5/screen)

[![A green tram crosses the pier. Seen looking along the track, red posts frame two lines of steel at sunrise.](coast.jpg)](https://dlcksghl159.github.io/realism-lab/veil/)

A player says the train lost its sense of speed when the fog came in. The speedometer still says 4 m/s. Which change should the artist try first?

## Find something that repeats

Open [the forward view at A](https://dlcksghl159.github.io/realism-lab/veil/#en/ride/front/depth/2500/4/01/20). Switch between A and B. The two red posts come much closer. The ties under the rails stay put. Hide the posts and try again.

The points are 6 m apart. With near detail off, the deck repeats exactly at this spacing. A pair of posts stands every 8 m. This gives us a way to move a landmark without changing the deck pattern. [All 128 matched views](trip/) agreed with posts and near detail off.

## Check what the marker replaces

Turn near detail on. Choose B and step forward. Compare the haze that changes with depth to the uniform veil. Which one makes the marker easier to follow? Now hide the posts, leaving the shadows off too.

We recorded views with and without the posts along the same path. Looking forward, average brightness change between successive frames was greater under depth fog. Yet **hiding the near posts made a smaller brightness difference**. The color channels shifted in opposite directions. The [channel breakdown](trip/#the-prediction-we-missed) shows where our prediction failed.

For a side-scroller, [keep the same travel in metres](https://dlcksghl159.github.io/realism-lab/veil/#en/ride/side/depth/2500/4/11/20). In this view posts pass across the screen at a fixed depth. The order of the two fog treatments by brightness change reversed here. These are two different illustrations. The camera, placement and painted background all change.

## Choose what the next test can tell you

| Question | Start here | What could fool you? |
| --- | --- | --- |
| Are two builds drawing different motion? | [Check frames 0, 5 and 10](bands.md#when-every-tenth-screenshot-agrees). | Repeating stripes can line up at every visit. |
| Can a player still see the cue? | Hide and restore the same post. Ask them to point to the one with a signal on it in a playable build. | A change in a whole-frame statistic can come from the grass. |
| Does one feel faster? | Compare two short rides in both orders with the meter hidden. Include an easy change in actual speed. | A stop can shift with estimation, counting, practice or input timing. |
| Can the player judge the trip? | [Try a stop](https://dlcksghl159.github.io/realism-lab/veil/#en/guess/side/uniform/0/4/11/12), then try marking the end of a fixed trip separately in your game. | A [public VR dataset](stars/) gives different clues for the two tasks. |

Section 3.3 of a [headset study at 2 m/s](https://pmc.ncbi.nlm.nih.gov/articles/PMC12289190/) compares a stop at a remembered target with a rating of felt speed. The association between target-to-travel ratio and that rating varied with the reported experience of self-motion. The correlations used summaries by person within response categories. They do not calibrate an individual player's feeling of speed.

A [study at 6 m/s](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0241087#article1.body1.sec4.sec3.p2) separated the slope from the offset in a line fitted to stopping distances. The authors list reaction time, rendering, input detection and onset of the feeling of motion as possible contributors to that offset. A [Korean timing experiment](https://wikidocs.net/152613) varied target period, cue duration, input delay and the window for a press independently. Its LED task gives a useful way to think about control conditions.

At 4 m/s, pressing 1% early for a 20 m target means pressing 50 ms early. In [a test of 960 scripted stops](lag/), adding 50 ms after the command reversed which of two stops was closer in every one of 16 schedules at that distance. At 40 m the same wait covered only half the lead. Keep the event timestamp and the handler time together.

The tram offers **practice**. Speed is visible during setup. The start is predictable. Players can count posts or seconds, and each result may influence the next. It compares the requested distance with the last view drawn when Stop activates. It cannot record when the display lit up or the person decided to press. No stops leave the page.

[Build and open the offline copy](../../web/veil/) · [Side layers](../../web/veil/shore/) · [Forward projection](../../web/veil/harbor/) · [Rebuild this illustration](cover.mjs)
