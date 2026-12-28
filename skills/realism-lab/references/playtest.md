# Did the player have a choice?

Start with one sentence a player could say, such as “I saw the lunge, pressed guard and took damage anyway.” Pick a successful attempt and a failure on the same encounter. The cheapest useful change depends on where those two accounts diverge.

## Find a relevant test

Use the [local index](field-notes.jsonl) one line at a time. Search from the installed skill directory. No web request or package install is needed.

```sh
python scripts/notes.py hitstop
python scripts/notes.py --topic interface --limit 3
python scripts/notes.py p340 --json
```

Search words are combined. Limit to a language (`--lang ko`) or a review scope (`--scope paper`) where useful. Run `--help` for available filters. Without Python, search the file for a tag or a quoted ID. The local guide is `references/<guide>.md`. Each `related` example explores a nearby technique. It may use a different engine or omit the problem entirely.

A note is our test proposal. Cite the linked source and the scope actually reviewed if you use its ideas. An abstract supplies a lead. A selected caption segment can be mistranscribed. Treat a studio report as a description of that production. Read the relevant material before extending a claim. Keep notes, published observations and measurements in this project separate.

## Locate the first disagreement

For a guard, draw these rows on one time axis. For a puzzle substitute the prompt and its action, for a vehicle use a turn indication and the steering decision.

| Row | What to record | First intervention |
| --- | --- | --- |
| Rule | First valid response, last accepted input, event order on equality | Test one step to either side and the exact boundary. Verify [the hit itself](impact.md) first. |
| Presentation | First identifiable pose, direction, contrast, caption and sound from the play camera | Mute, remove shake and disable optional particles in separate passes. Test under occlusion. |
| Decision | What the player thought was possible and what they meant to do | Replay the frame after the timed run and ask what they saw. Avoid explaining the answer first. |
| Device | Press, release, action mapping, queue, simulation consumption | Follow a [single press](controls.md) through a hitch and a pause. Split invalid presses from late handling. |
| Consequence | First visible or audible result, actual damage, recovery and retry | Separate the [rule](strike.md) from extra emphasis. Verify the interrupted path too. |

A bright hit spark can communicate a result perfectly and still provide no advance warning. Preserve a readable anticipation pose and an alternative cue before the decision. Check the muted game and the [audio route](hearing.md) separately.

## Measure the opportunity

Use [cues.py](../scripts/cues.py) for events with an opening and a deadline. Each picture lasts until the next. The tool counts distinct warning pictures and sums their visible time within the window. It also measures time from the first picture to the deadline, even if the warning disappears sooner. These answer different questions.

Save one JSON object per line as `warnings.jsonl`. All times for an event are integer microseconds on the same clock. Use `model` for synthetic schedules, `submitted` for render submissions and `capture` for observed output. Distinguish a camera recording from a screen capture in the accompanying run log. A submitted frame can be dropped.

```json
{"id":"lane-7","basis":"model","start_us":0,"close_us":150000,"pictures":[[-1000,false],[18000,true],[49000,false],[122000,false],[155000,false]],"sound_us":20000,"press_us":124000,"handled_us":155000}
```

```sh
python scripts/cues.py warnings.jsonl
```

The warning occupied one picture for 31 ms. There were 132 ms from its first appearance to closure. The button was pressed with 26 ms left. The action reached the handler 5 ms after closure. Find out whether this game uses original timestamps, polls or another authority before changing a deadline.

- Include a picture at or before `start_us` and at or after `close_us`. Mark each picture `[time, visible]` using the actual cue in that picture. Identify the same event throughout. A warning already present before the start needs a wider interval.
- Supply `sound_us`, `press_us` and `handled_us` only if known. Omit absent channels. A zero lead means no opportunity detected on that channel in this interval. A missing press stays missing. An exact closing timestamp is late in this report.
- Keep clock uncertainty. Record input sampling, output refresh, camera exposure and clock alignment. Shift the boundary both ways by the uncertainty. Do not turn a tie into a precision claim. Avoid accumulating rounded frame periods.
- In the [paired timing study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/impact/cues.md), changing the order of identical frame intervals could remove every picture of a short cue. Holding a cue recovered the picture in that fixture. A late poll could still miss the deadline.

## Test with people

Ask permission for any recording. Let people use their preferred equipment and settings. Start with a neutral task, such as “reach the upper gate without taking a hit.” Let the first attempt run without coaching. Ask what signaled danger and whether the result made sense. Think-aloud is useful for finding misunderstandings. Talking during a timed response changes the task.

1. **Pick one contrast.** Add a pose hold, change a binding or move the warning. Keep mechanics, route, opponent and camera constant unless one is the contrast.
2. **Control practice.** Alternate which version comes first across players. Pair routes of comparable difficulty when the solution can be learned. Only one introduction can be a player's first. Test first-use onboarding with separate newcomers.
3. **Keep different questions separate.** Collect task success, recognition, comfort and preference. Include abandoned attempts. Show individual changes and count participants separately from repeated attempts. A preferred effect can reduce accuracy.
4. **Test the trade.** A longer warning might hide a second threat. A toggle might survive a menu transition. A slower opponent might expose an animation seam. Repeat a previously successful route before keeping the fix.
5. **Report who was missing.** Say which input, language, experience level and access needs the session actually covered. Simulated controls and a muted playthrough can find defects. Invite affected players to judge the result.

For further contrasts, see [Juul and Begy's preliminary comparison](https://www.jesperjuul.net/text/juiciness.pdf), [Andersen and colleagues on tutorial complexity](https://grail.cs.washington.edu/wp-content/uploads/2015/08/andersen2012tio.pdf) and [a collaborative prototype evaluation with visually impaired players](https://educa.fcc.org.br/scielo.php?pid=S1413-65382021000100337&script=sci_arttext).
