# Did the player have a choice?

Start with one sentence a player could say, such as “I saw the lunge, pressed guard and took damage anyway.” Pick a successful attempt and a failure on the same encounter. The cheapest useful change depends on where those two accounts diverge.

## Find a relevant test

Use the [local index](field-notes.jsonl) one line at a time. Search from the installed skill directory. No web request or package install is needed.

```sh
python scripts/notes.py hitstop
python scripts/notes.py --edition ko --lang en "자막"
python scripts/notes.py --partial "손전등을 꺼도 안개에 빛줄기가 남아요"
python scripts/notes.py --topic interface --limit 3
python scripts/notes.py p340 --json
```

Choose the reading edition with `--edition`. Use `en`, `ko`, `ja`, `zh-Hans`, `zh-Hant`, `es`, `pt-BR`, `de` or `fr`. With no option the command looks for Hangul, then kana, then Han characters and otherwise searches in English. Give a language explicitly for Latin script, Traditional Chinese or a Japanese title with only kanji. Set `--lang` only to constrain the source language. `--scope paper` limits the kind of material reviewed. Explicit editions add `title`, `test` and `edition` to `--json` records.

When the list is empty, try a shorter verb or an English term. `--partial` can additionally return up to four notes with overlapping characters, labeled with the shared fragments. Read the action in the note. A sliding foot can bring up waves. Never use these matches as evidence of relevance. With no Python, search the [translated tables](editions/ko.tsv) in `references/editions` and look up the ID in the original file. The local guide is `references/<guide>.md`. Each `related` example explores a nearby technique. It may use a different engine or omit the problem entirely.

To look up an exercise you saw in [the field guide](../scripts/guide.html), copy the title in its original language. Try `node scripts/start.mjs --guide --edition ko "스틱 하나"`. Use `--prompts` instead for the longer examples. Both commands return up to three matches with links to open in the installed copy. Include the edition for English words in another language's list.

If the list misses the moment, [use your own case](../scripts/guide.html#en/own). Enter the failure, a working comparison and what must stay. The last two are optional. The form prepares a prompt locally. Replace `en` in the address with your edition. Searching inside the guide also lets you carry your words into this form. Read the copy before sharing it. Keep project details private.

An optional [Node 22 search](../scripts/start.mjs) also looks in guide summaries, prompts and short tests. Try `node scripts/start.mjs --edition ko "스틱 하나"`. Compare each suggested change and observation with the intended action. In [an independent set of paired phrases](https://github.com/dlcksghl159/realism-lab/tree/main/studies/first-route/), both readers rejected 13 of the 18 first positions as off target. If you cannot defend the match, follow the [symptom](diagnosis.md) into the guide and state the [missing check](scouting.md#check-whether-the-gap-is-in-the-search).

**If the list is empty**, describe the action that must survive. For a left drag lost when a right finger lifts, try [the two-touch exercise](../scripts/guide.html#en/t-touch). Check for **new** drag values after the second release. A stuck turn can look like a working drag. In [18 new cases](https://github.com/dlcksghl159/realism-lab/tree/main/studies/find-it/), the exact title check succeeded across nine editions but every short search from an outside report missed the reader's lists. Search titles when you know them. Keep your own request when you don't.

Carry the working case into the search. For a tire that stops printing after leaving a field, look under both contact and persistent marks. A longer visible trail could mean that old marks last longer. Record the distance to the last **new** print, then time that print until it disappears. [Compare the plausible matches](https://github.com/dlcksghl159/realism-lab/tree/main/studies/second-route/outside.md) against what each observation could rule out.

A note is our test proposal. Cite the linked source and the scope actually reviewed if you use its ideas. An abstract supplies a lead. A selected caption segment can be mistranscribed. Treat a studio report as a description of that production. Read the relevant material before extending a claim. Keep notes, published observations and measurements in this project separate.

### Read the neighboring tests

The [guide reader](../scripts/browse.mjs) works offline with Node 22. From the installed skill directory, try

```sh
node scripts/browse.mjs
node scripts/browse.mjs --guide camera
node scripts/browse.mjs "contact" "shadow"
node scripts/browse.mjs --read camera:1 --near 1
```

The first two commands show guides and headings. The third finds English sections containing both fragments, ignoring case and normalizing spaces. Quote a phrase to keep it together. The tool lists matches in file order. Words in a link or two different rows of one table can count. Check whether the action and observation go together.

For the last command use a guide and line number from your current installation. `--near 1` includes one neighboring section on either side where available. Use zero through three. `--json` returns line ranges. Installing an update can move those lines. Cite a heading when sharing the check.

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

## Should this prompt still be on screen?

A warning says what is happening. A button says what to do. Keep the warning while the threat continues. Remove the button when a new press can no longer help. A receipt like “Gate unlocked” may need to last longer than either. Do not extend an expired instruction to make it easier to read.

| Situation | Branch on the same tick | Check the next consequence |
| --- | --- | --- |
| Pick up an item | Tap or wait while the target crosses the reticle. | Did that item enter the inventory exactly once? What if the inventory was full? |
| Leap to a moving ledge | Tap jump or continue the same stick movement. | Was there a new launch and a stable landing? A queued jump may already be on its way. |
| Parry or dodge | Press once or keep the same direction without pressing. | Did a new command cause the parry or avoid damage? Could the player have stayed safe without it? |
| Puzzle hint | Offer the next *relationship* or let the player ask for help. | Does the player still discover the solution? Use different first-time players here. A simulator cannot answer that question. |

**Branch offline first.** Replay to a boundary. Copy timers, queue, held axes, camera-dependent targeting, random state and relevant world state. Preserve the identity of the action and object. Run a single press and a matched no-press branch to a defined outcome. Check copied state against a fresh replay. Keep test branches away from saves, rewards, analytics, network sends, audio and the live random stream. For a networked interaction, log prediction, acknowledgment and any reversal separately.

Put one uninterrupted recording per line in `probes.jsonl`. This example follows a moving pickup. Each row is **[tick, prompt shown, new command fired, desired outcome with tap, same outcome without tap]**. Use 0 or 1. Use `null` for an untested no-press branch. The tap is issued at the first input opportunity after the recorded state. Specify whether “shown” is a rule, submitted frame or observed display.

```json
{"id":"pickup-6","rows":[[10,0,1,1,0],[11,1,1,1,0],[12,1,0,1,1],[13,1,1,0,1],[14,1,1,0,null]]}
```

```sh
python scripts/prompts.py probes.jsonl
python scripts/prompts.py probes.jsonl --delay 1
```

Only tick 11 has both a visible invitation and a successful new command. Tick 10 was a hidden opportunity. At 12 the item arrived without another press. At 13 tapping made the outcome worse. At 14 we can only assess the tap. The same row can contribute to both the command and the paired comparison.

- `worked`, `no_command`, `failed` and `unobserved` add up to `shown`. A successful new command outside the prompt counts as `successful_hidden`. Count these to detect a rule that almost never offers help.
- `helped` counts shown taps with a new command and success where waiting failed. `helped_hidden` counts their hidden counterparts. `both_succeeded` and `worse` compare outcomes regardless of which command fired. `paired` and `unpaired` cover the observed prompts.
- `--delay` keeps the prompt at the original tick and reads both branches that many ticks later, even if the prompt disappeared. Split at gaps, unrelated commands or changes to the control assumptions. The last delayed prompt in this example is unobserved. Report that count. `longest_run` counts consecutive shown probes with a successful new command. It cannot measure how long a person read a message.

In the [duel experiment](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/prompts.md), direction alone missed a back against the boundary. Predicting a short movement before showing the button helped. Reuse the movement rule if cheap. For an unpredictable opponent, express danger, range or uncertainty and keep the player in control. Do not promise a result that depends on hidden state. See [teaching and practice](teaching.md) for the first few attempts.

## Can someone answer without looking where we expect?

Suppose the courier passes two moving signs. The artist wants to know whether the player can read both arrows in time to turn. Ask for the arrows in order. Keep the individual answers and misses even if the game just asks whether they match.

1. Draw the view at play size. Check that each arrow survives the render, the HUD and any crop. Include a still, a single arrow, the whole sequence and a new camera heading. Record input deadlines separately.
2. Try to predict the answer using just one constant reply, the first frame, a bright area, the number of pixels changing at each cue or a vibration. For each group with identical evidence, count the most frequent correct reply. Add those counts and divide by the total trials. Keep strata the player could actually know. This is an upper bound for a lookup given that evidence and these trial frequencies.
3. Repeat for the first arrow alone, the second alone and the ordered pair. Check which information each answer demands. A sound cue may be a useful part of the game. Vary it independently if the question concerns vision.
4. Remove one shortcut while keeping the intended action possible. Record what else changed. Preserve the original scene and repeat on a different sign before recommending an art change.

In [the loom test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/eyes/), changes alone gave the same best binary score for three printing rules. For the **two slants in order**, the same lookup could recover 8, 8 and 5 of 16 answers. A permanent white band brought all three to 4 but cost half the moving pattern. Nobody took this test. [The observer review](https://github.com/dlcksghl159/realism-lab/blob/main/studies/eyes/observers.md) explains why finding a target, recognizing a mark and correcting an alignment need different controls.

## Test with people

Ask permission for any recording. Let people use their preferred equipment and settings. Start with a neutral task, such as “reach the upper gate without taking a hit.” Let the first attempt run without coaching. Ask what signaled danger and whether the result made sense. Think-aloud is useful for finding misunderstandings. Talking during a timed response changes the task.

1. **Pick one contrast.** Add a pose hold, change a binding or move the warning. Keep mechanics, route, opponent and camera constant unless one is the contrast.
2. **Control practice.** Alternate which version comes first across players. Pair routes of comparable difficulty when the solution can be learned. Only one introduction can be a player's first. Test first-use onboarding with separate newcomers.
3. **Keep different questions separate.** Collect task success, recognition, comfort and preference. Include abandoned attempts. Show individual changes and count participants separately from repeated attempts. A preferred effect can reduce accuracy.
4. **Test the trade.** A longer warning might hide a second threat. A toggle might survive a menu transition. A slower opponent might expose an animation seam. Repeat a previously successful route before keeping the fix.
5. **Report who was missing.** Say which input, language, experience level and access needs the session actually covered. Simulated controls and a muted playthrough can find defects. Invite affected players to judge the result.

For further contrasts, see [Juul and Begy's preliminary comparison](https://www.jesperjuul.net/text/juiciness.pdf), [Andersen and colleagues on tutorial complexity](https://grail.cs.washington.edu/wp-content/uploads/2015/08/andersen2012tio.pdf) and [a collaborative prototype evaluation with visually impaired players](https://educa.fcc.org.br/scielo.php?pid=S1413-65382021000100337&script=sci_arttext).

## Is the first attempt the question?

Decide in advance whether the change must help on a first encounter, a return to the same build, or a switch from one version to another. Keep each denominator. Alternating AB and BA does not give a second first encounter.

- For a first look, assign different new participants to the two versions. Keep the rule, device path, layout constraints and deadline fixed. Reserve a new group or task for an unseen test.
- Record opportunities where acting was correct and opportunities where restraint was correct. Track failures to show the cue, mistaken commands and ambiguous outcomes, including interrupted attempts. Never count repeated trials as independent participants.
- If the question concerns a return, include same-build returns AA and BB. Keep them separate from AB and BA. A prior version may teach a habit specific to that version. Do not reconstruct the missing same-build results from switches.

[Copy this tally](../scripts/first_try.tsv) to a private file. Use one panel per condition. A and B mean first encounters. Two-letter rows record only the second encounter, earlier version first. Use nonnegative whole counts. Each assigned opportunity ends as accepted, late, silent or unknown. An accepted action on an `other` row is an error.

```sh
python -S scripts/first_try.py my-panel.tsv
```

The [reader](../scripts/first_try.py) bounds the effect of unresolved outcomes. The range leaves sampling uncertainty and differences between people open. In a [scripted counterexample](https://github.com/dlcksghl159/realism-lab/tree/main/studies/choice-of-test/), getting two ticks faster on every second encounter reversed the pooled result even with equal orders. See the [worksheet](https://github.com/dlcksghl159/realism-lab/tree/main/studies/choice-of-test/worksheet.md) for design and reporting limits.
