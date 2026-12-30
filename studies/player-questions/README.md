# Who gets to keep going right?

One courier holds right through a camera turn. The other pushes right just after it. Each has one movement stick. In our first simulation, **both finish alone in all 112 cases**. Put them together and one misses the destination in 104.

The controller remembers the camera heading at the start of a command. The catch is that it remembers only **one** heading for everyone.

![Three drawings of one 2D turn. Sharing the older heading gets one courier home. Splitting the angle gets neither home despite a lower mean squared error. With separate headings both reach their gates.](gates.svg)

[Try your own turn](#try-your-own-turn) · [Read the eight questions](cards.md) · [Compare the advice](matches.md) · [Inspect the geometry](results.md)

## How a player report changed the test

The German project [Gaming ohne Grenzen](https://www.gaming-ohne-grenzen.de/) publishes group tests with young players. We [grouped its page addresses](plan.md) by the first word of the game slug. We wanted two platform adventures in the same series on one console, one with side-plane movement and one with depth. We took the first qualifying pair among [38 entries](index.tsv).

We checked the [index](https://www.gaming-ohne-grenzen.de/spiele/) and reports on 30 December 2026. The site warns that games can change. We could not verify the dates or builds tested.

- In [Kirby Star Allies](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-star-allies/#motorized) the group valued a small controller with one stick. That suggests checking every required action with the smaller device.
- In [Kirby and the Forgotten Land](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#motorized) an automatic camera helped make one-stick play possible for both roles. The [vision section](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#visual) says the camera follows the lead. Some found it convenient, others confusing. Changes of direction could be hard to follow.

That second account made us try **the partner’s first step while the lead is already moving**. We invented the couriers and their control problem. Neither report describes this bug.

### Would the usual advice catch it?

Before reopening the lab exercises, we took the first qualifying example in each of four sections per report. We [wrote down](questions.tsv) the task, the condition, what to observe and a mistake that could slip through. The two hearing examples gave the same test. That left **seven distinct questions**.

| Where we looked next | Which complete tests we recovered |
| --- | --- |
| The matching [short accounts](matches.md#what-the-shorter-accounts-kept) | Separate music and effects levels, play with one stick |
| [Six exercises per question](matches.md#the-six-retrieved-exercises) from the 1,000 English notes | Separate music and effects levels, perform a pictured move without written help |
| [Up to two Xbox Accessibility Guidelines chapters per question](matches.md#the-published-advice) | Separate music and effects levels, play with one stick |

Each route recovered two of seven. Only the audio test appeared in all three. The counts depend on which substitutions and general instructions we accept. Even generous readings of these candidates leave the steering test open. One assistant selected, translated and scored the examples. These related reports cannot establish how often a barrier occurs. [All scores and alternate readings](matches.md)

The highest-ranked steering exercise, [p964](https://dlcksghl159.github.io/realism-lab/library/?note=p964#results), swaps two sticks and tests one-handed play. One hand can still use both sticks in sequence. [Xbox 107](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input) advises against requiring a second stick. [Xbox 117](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion) asks for a way to turn automatic camera motion off. We checked both on 30 December 2026. A game can follow both and still redirect a partner who never touched the camera.

### Try this with the next report

Pick a feature the group **praised**. Look for the same feature under a different heading. In the [3D summary](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#overview), checked 30 December 2026, the stick count, automatic camera and lead role appear in three separate sections. Reading them together could already suggest the test. Searching only under controls can hide that connection.

Imagine a build where the aid works for one person and fails their partner or their next action. Follow the closest existing instruction literally. If the build could pass that check, add the missing condition. Otherwise keep the existing test.

## Pick the promise before choosing the fix

On a marked trail, holding the stick steady should carry the courier along the original path. A fresh command should follow the new view. We [set the gates before measuring](turn-plan.md). Each segment is five units long and its gate has radius 1.25. The 112 paired trials vary turn, role and stick direction. We used a rotating map in 2D and a perspective floor in 3D. With no camera turn every method passes.

| Which heading controls movement? | Pairs reaching both gates out of 112 | Individual arrivals out of 224 |
| --- | ---: | ---: |
| Oldest active command | 8 | 120 |
| Halfway between both commands | 24 | 48 |
| Each command keeps its own | 112 | 224 |

Compared with keeping the oldest heading, splitting the angle **triples the number of complete pairs** and loses 72 individual arrivals. It gives the lowest mean squared error possible for one shared heading. In 88 cases no single constant direction at full speed can hit both gates. [Derivation and controls](results.md)

Now promise to keep moving across the screen in the direction of the stick. Aim both gates along current camera right or left. Keeping separate starting headings now passes **8 of 112** pairs. Using the live camera passes all 112. Even the projection matters when judging what a person sees.

![The same five-unit world step after an 87.2 degree turn. Horizontal travel is positive on both 2D lanes. In perspective it is positive on one lane and negative on the other.](drift.svg)

In eight of 112 held commands, horizontal motion agrees with the stick on the chart and opposes it in perspective. The paths hit their world gates. Most motion in this example is vertical on screen. The geometry cannot tell us whether people expect or notice the drift.

## Try your own turn

1. Choose a real route. Mark what should happen after a view change **before** reading the controller output. For a rotating 2D map, draw the promised paths on the map. For a 3D floor, put markers in the world and record the final camera as well.
2. Replay the same camera motion with each role alone and together. Hold one input across the turn. Start the other afterward. Swap their order. Repeat with both held, both fresh and no turn. Log each start, projected path and endpoint, including failures.
3. For two equal steps to the right, translate their starts to the same point. Measure the distance between the two promised endpoints in world units. Use the step length, gate radius and that distance in order. Perspective pixels cannot substitute for floor distances.

```sh
python -B -S studies/player-questions/check.py --gates 5 1.25 6
python -B -S studies/player-questions/check.py --question 3C
python -B -S studies/player-questions/check.py
```

The first command checks whether one common full-length step could hit both gates. Try gaps of **2.48 and 2.49** in place of 6. The disks overlap in both cases. Only 2.48 allows a shared step. The second command shows how we read the steering advice. The third checks the study offline. Run them from the repository root with Python 3.10 or newer.

Keep separate records for each role, joint completion and the person’s account of the turn. If a role needs a release, a camera correction or a restart, record that action too. The [field method](../choice-of-test/) helps separate learning on a second attempt from the effect of the change.
