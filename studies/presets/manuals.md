# Four retests from published game controls

I checked the official pages on 31 December 2026 (KST). Each describes separate controls. The combinations, scenes and measurements below are proposed tests. I have not run the games or verified a defect.

For each test, check that both choices persist independently on the build under test. Run all four combinations of A and B in changing order, both with circumstance C and with the comparison scene. Keep other settings fixed. Compare how much changing A matters at each value of B. Record the build, input device and each tester’s results separately.

## 1. Follow a moving group through a melee swing

### Published controls

[PlayStation’s God of War Ragnarök accessibility guide](https://www.playstation.com/en-us/games/god-of-war-ragnarok/accessibility/) describes two camera behaviors under Assistance. Strafing can make the camera follow a group. A swing can turn it toward the closest visible enemy with Priority or include enemies outside the frame with Priority+. The guide gives no publication date, build number or rule for which behavior takes precedence.

### Proposed retest

Set **A** to strafe assist off or on. Set **B** to attack recentering on Priority or Priority+. **C** is a closer enemy just outside the right edge while the visible group moves left.

Keep target lock off and the camera stick neutral. Strafe alongside the group, swing once just after the nearer enemy leaves the frame, then keep strafing. Mark which way the view turns first, whether it reverses and how many frames the original group stays out of view. Repeat the swing just before the nearer enemy leaves the frame. Also confirm that the camera follows the group during an uninterrupted strafe with A on.

A turn toward the nearest enemy could follow B alone. Give the pair lower priority if switching to Priority+ changes the turn and recovery equally with A off and on, even though the uninterrupted strafe confirms A works.

## 2. Hear when to slow down while steering

### Published controls

[Forza Support’s Forza Motorsport accessibility guide](https://support.forza.net/hc/en-us/articles/46524064744851-Forza-Motorsport-Accessibility-Support), dated 13 November 2025, describes separate Blind Driving Assists. The timing of the deceleration signal is adjustable. A different assist counts down to a turn in three tones. A linked series gets that countdown only on approach to its first turn.

### Proposed retest

Keep the deceleration signal enabled. Choose **A** from two available lookahead settings, one earlier than the other. Switch **B**, turn cues, off or on. **C** is a steering correction on approach to the first turn of a series. The driver may need to distinguish the first deceleration pulse from the countdown during that correction.

Match the car, entry speed and line. First confirm that the driver can identify the pulse at both offsets with B off. With B on, find an approach with audible overlap at one offset and separation at the other. If neither overlaps, record that limit and skip the masking test. While steering, mark the first pulse with a separate response button. Log delay from the audible pulse, early presses and misses before turn entry. Repeat with the same cues on a straight approach requiring no correction.

A driver may anticipate a familiar braking point. Vary the offset without announcing it. Drop the overlap concern if responses follow the pulse equally well at both offsets and B adds no extra misses during steering.

## 3. Read a party member’s name and select the right character

### Published controls

[Square Enix’s Japanese Final Fantasy XIV walkthrough of settings and commands](https://jp.finalfantasyxiv.com/blog/003850.html), dated 21 April 2026, shows where to change party members’ nameplate color and, separately, where to enable overhead chat bubbles by chat type. The Japanese instructions distinguish the party category within other characters’ nameplates from the settings for chat display. They make no claim that a bubble covers a name.

### Proposed retest

For **A**, let the tester pick two available colors for party names. Choose one the tester can easily distinguish from surrounding nonparty labels and one that looks similar. For **B**, hide or show bubbles for one chat type while keeping the chat log unchanged. **C** is a nearby character speaking as the tester chooses between two similar names in a crowd.

In a private test scene, give a party member and a nonmember fictional names with the same prefix. Confirm both can be selected. Give only the prefix and ask for the party member. Trigger the neighbor’s line, then have the tester read the name ending and click the character. Record the ending read, the first target selected and elapsed time. Repeat with the same line delayed until after selection. Swap the two characters’ positions between trials.

A neighboring character might receive the click even when the name was read correctly. Deprioritize the color and bubble pairing if reading stays accurate and wrong selections follow character position across both colors and bubble states.

## 4. Hold a spell key as the selected enemy falls

### Published controls

[Blizzard’s Korean World of Warcraft accessibility walkthrough for Dragonflight](https://news.blizzard.com/ko-kr/article/23876525/%EC%9A%A9%EA%B5%B0%EB%8B%A8%2B%EC%86%90%EC%89%AC%EC%9A%B4%2B%EC%82%AC%EC%9A%A9%2B%EC%97%85%EB%8D%B0%EC%9D%B4%ED%8A%B8) describes repeating an action-bar spell with a held keyboard shortcut. It treats charging an empowered spell separately. The Korean text ties action targeting to the direction the character faces and retains Tab targeting. The page identifies the expansion but shows no article date in the text accessed. It does not specify what happens to a held input after target loss.

### Proposed retest

Switch **A**, press-and-hold casting, and **B**, action targeting, independently off or on. **C** is the selected enemy dying with a second enemy in range directly ahead.

Bind a single-target spell directly to a key. First verify repetition with A on against a durable enemy and confirm that a fresh press can reach the second enemy after the first falls with B on. Use a test encounter where the first enemy falls at a fixed time regardless of the tester’s damage. Select it with Tab, hold the key through its defeat and the next opportunity to cast, then release. Log target changes, new cast starts, recipients and key transitions. Compare with the first enemy surviving. In another run release just before defeat and press again afterward.

An earlier cast may land late. Count starts after defeat separately from impacts. Drop the concern about a held input transferring if the second enemy is acquired but only a fresh press starts a cast on it, even with both options enabled.

## Search and evidence record

- English searches for camera tracking and attack recentering returned regional copies of the PlayStation guide. The US page counts once. Searches for braking and turn cues also found [Forza’s January 2024 guide](https://support.forza.net/hc/en-us/articles/20964254277267-Forza-Motorsport-Accessibility-Support). Its matching cue descriptions count with the later guide.
- Japanese searches on 混雑 (crowding), ネームプレート (nameplates) and party display led to [Square Enix’s crowded NPC selection help](https://jp.finalfantasyxiv.com/uiguide/faq/faq-other/setting_tgfilter.html). It documents a temporary filter and its key binding. The April walkthrough supplied two independently adjustable display choices.
- English and Korean searches for casting with a held key (길게 누르기 means pressing and holding) and action targeting led to the same Blizzard article. The [English edition](https://news.blizzard.com/en-gb/article/23876525/accessibility-updates-in-dragonflight) served as a language check. Short article-number URLs failed to open in the research tool. Both full Blizzard News links opened.
- All four primary pages were directly readable. No player posts or comments were used. The evidence covers the published descriptions only. Each proposed combination still needs verification on the intended build.

Original report licensed under CC BY 4.0. Linked material remains with its respective publishers.
