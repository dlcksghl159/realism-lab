# Four retests from players’ own accounts

Start where a player could still do the task, then change one thing at a time. Each retest below crosses two preferences, **A** and **B**, in all four combinations. Repeat each combination with and without circumstance **C**. Look for a change in the effect of A when B changes. Check whether that difference also appears in the working comparison.

The linked reports describe individual experiences. The test plans are proposals for a development build. I did not run the games or verify which combinations are available today.

## 1. Follow a mount after releasing the camera

**Account.** In [Final Fantasy XIV’s Japanese forum thread on holding the camera angle during mounted travel](https://forum.square-enix.com/ffxiv/threads/505339), the Windows player reported a useful distinction on 14 July 2024 (posts 1 and 3). After a left drag during auto-run, the chosen view stayed put on the ground but swung behind the rider in flight. With Legacy movement, they listed the camera pivot lock as unchecked and Standard auto-run for flying and diving as checked.

**Language note.** In context, the Japanese term for fixing the view refers to retaining an angle while moving. The author was uncertain whether this had changed with Dawntrail. The forum lists the report as unreproduced.

**Retest.** Switch the camera pivot lock (**A**) and the Standard flight auto-run override (**B**) on and off independently. Keep Legacy movement and third-person view. For **C**, fly level in open space. Start auto-run, drag the view 60° sideways, release and leave the controls alone for two seconds. Repeat along the same bearing on the ground. Record the camera bearing and the mount’s course separately at release and two seconds later.

**What would change the priority.** The mount could turn under a steady camera. If only its course changes and the view keeps the same world bearing in every combination, investigate steering first.

## 2. Hear a bite while looking away

**Account.** In a [Stardew Valley forum report about fishing on Mac through Steam](https://forums.stardewvalley.net/threads/bug-mac-steam-no-bite-sound-while-fishing.3583/) on 26 December 2020, a player looking at another screen missed catches. They reported losing the default bite sound around the time the music stopped. Casting and hit sounds remained audible. Switching to bite sounds 2, 3 or 4 restored the cue for them. They did not report adjusting music volume.

**Retest.** Try the default bite sound and sound 2 (**A**) at both quiet and normal music levels (**B**). Keep effects volume fixed. Cast, then have the tester proofread a sentence beside the screen without changing window focus. Include a pass with no reading task. For **C**, schedule a bite just after the music ends. Compare with a bite midway through the same track. Vary the wait so timing alone cannot reveal the bite. Check the output for the selected tone and record whether the tester reels in before the bite expires.

**What would change the priority.** Divided attention could explain the misses. If every tone reaches the output and reading increases misses equally in all four combinations, give the volume and tone pairing lower priority.

## 3. Choose gear with the character sheet covered

**Account.** In [Diablo IV’s technical support thread about item panels covering character statistics](https://us.forums.blizzard.com/en/d4/t/character-menu-item-selection-pop-up-box-covers-stats/126250), an Xbox player reported on 23 September 2023 that a blank or outer slot let them see the numbers again. They later specified 1080p and unchanged fonts. On 4 October a different player reported checking small and large fonts, described larger panels for more detailed gear and noted that comparison could be switched off (posts 1, 3 and 6). The thread leaves the combined effect on Xbox open.

**Retest.** Try small and large text (**A**) with equipment comparison off and on (**B**). At 1080p, fill the inventory and place two similar items with long descriptions in central slots (**C**). Give the tester an armor threshold only one item meets. Ask them to equip each in turn, read the resulting total and keep the qualifying item. Repeat with the same items at the outer edge. Record whether the total stays visible, extra focus moves needed to uncover it and which item remains equipped.

**What would change the priority.** Slot position alone could determine overlap. If the same central cells hide the total and require the same detour in all four combinations, retest panel placement first.

## 4. Keep the intended recipient through the second heal

**Account.** In a [World of Warcraft forum report on repeated mouseover healing](https://us.forums.blizzard.com/en/wow/t/mouseover-cast-not-working-with-press-and-hold-casting/1379575) on 26 October 2022, the priest player said the first heal reached the hovered ally. The next cast waited for a target in one case. With automatic self-casting enabled, later heals went to the caster.

**Retest.** Keep mouseover healing enabled. Switch repeat while held (**A**) and automatic self-casting (**B**) on and off independently. For **C**, hover a valid injured ally without selecting anyone. Hold the heal key through the first cast and recovery into the next opportunity, then release. With repeat off, tap at the same two opportunities. Compare with the same ally explicitly selected and hovered. Log the hovered unit, any target prompt and each recipient. The first heal is a built-in check that the pointer found the ally.

**What would change the priority.** A frame refresh could remove the hover between casts. If two heals reach the ally under every setting while hover stays valid, and redirection only follows a logged loss of hover, inspect the frame refresh first.

## Search record

Public player forums checked 31 December 2026 (Korea). I opened the four linked threads and read the relevant posts in Japanese or English. Dates are those displayed in the threads.

- Searched for Legacy movement and camera correction in English and Japanese, including レガシー and カメラ補正. The short and hybrid views of thread 505339 are one account.
- Searched for fishing bite sounds, music and volume, plus elimination cues in English and Korean. The Stardew Valley Mac tag page repeated the same report. The player asking how to boost an elimination sound reported no improvement from raising the music level.
- Searched for tooltip size, comparison panels and inventory overlap. Factorio topic 119509 would not open through either address tried. The Diablo IV link to post 6 alone also failed, but the full thread displayed it.
- Searched for sprint toggles and held casting with mouseover or automatic self-casting. The priest report distinguishes the first recipient from later recipients under one held input.

Original analysis and test plans licensed under CC BY 4.0. Linked posts remain with their respective authors.
