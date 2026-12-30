# What the teams wanted

We opened all 18 kept accounts and compared the descriptions with the published passages. These are short readings of the teams’ explanations. We did not run their builds, observe their players or test their code. The [first effects](effects.tsv) were written by collectors. The [measurements](./) are on our own projects.

The letters follow the three searches. The numbers record inspection order within each search. The two-digit **card** is the shuffled number the assistants saw.

## Motion

### A03 · BLUE PROTOCOL

**Card 23** · [Japanese source](https://cgworld.jp/article/202305-blueprotocol1.html) · 平下陽二郎, lead player character animator at Bandai Namco Studios, interviewed by CGWORLD

The team blended twelve upper-body aiming poses with leg movement. They kept an extreme downward pose 135 degrees to the left and allowed the bow to pass into the body in some poses. The player should be able to shoot down at a target even when the legs face elsewhere, including shots straight below.

The lead describes the extreme pose as rarely visible. The angle is a directional label relative to the lower body. The article shows work in development and does not identify which poses contain bow overlap.

*Find the passage.* Caption following the twelve archery poses in ブラストアーチャーの弓を射るモーションの制作. Search for 下方左135度 and 真下.

### A04 · Ghostwire: Tokyo

**Card 15** · [Japanese source](https://cgworld.jp/special-feature/202205-tango-gameworks.html) · Sho Yamasaki (山﨑 彰), enemy animator at Tango Gameworks, interviewed by CGWORLD

Yamasaki added sideways displacement to enemy reactions on impact and exaggerated the motions preceding their own attacks. He wanted the player to feel more tension during combat.

The animator gives a joint aim for both edits. The preceding speaker’s explanation of repeated shots is a general example. The interview gives no distances or durations.

*Find the passage.* Yamasaki’s answer immediately after Honda discusses firing repeatedly. Search for 左右のズレ and 予兆.

### A06 · Signs of Life

**Card 21** · [English source](https://uowmgames.itch.io/signsoflife/devlog/1621277/team-devlog-1-signs-of-life-found) · William, technical and gameplay programmer, writing in a UOWM Game Development team post by sleepy.sketchbook

The programmer changed the mesh scale in stages at takeoff and landing, interpolating back to the original scale after each sequence. The initial compression anticipates the jump. The team wanted the character to feel responsive and the jump and landing to convey weight and impact.

The post documents an early student build. The text describes the apparent sequence. The exact timing relative to physical liftoff and the size of the changes are unspecified.

*Find the passage.* William’s Player Character section under Jumping (Jump Squeeze), especially the two paragraphs below UpdateSquashStretch.

### A07 · Spring Wizard

**Card 01** · [English source](https://iconcede.itch.io/spring-wizard/devlog/805035/09-25-2024) · XanderCwy, credited game coauthor

The team increased the rider’s angular speed during the inverted portion of both flips. They wanted players to finish the rotation more easily and avoid coming down headfirst.

This is player motion in a working prototype. The change concerns how the character rotates during play. The diary leaves the animation and control systems’ individual contributions unspecified.

*Find the passage.* Progress, Mechanics, Steering, second bullet on flips.

### A10 · Pixelaria

**Card 16** · [English source](https://lucie-amrl.itch.io/pixelaria/devlog/1120615/-pixelaria-devlog-behind-the-pixels-of-our-adorable-slimes) · Lucie Amaral, game author, writing for the Pixelaria development team

The team drew three shapes in a repeating pixel animation and compressed the landing shape beyond the resting silhouette. They wanted the creature to appear to bounce like a mass of jelly.

The comparison is between drawn shapes within the cycle. The post gives no frame durations, displacement measurements or evidence about actual travel through the level.

*Find the passage.* The Piskel Stage, item 3, descriptions of frames 1 through 3 and the following bullet.

### A11 · Vaults & Vampires

**Card 03** · [English source](https://rcxa.itch.io/vaults-and-vampires/devlog/662233/jumping-and-landing-feedback) · rcxa, game author

The developer alternated the original jump animation with its horizontal reflection on successive jumps. The developer wanted a rapid series of jumps to look less repetitive.

The account describes a visual change. It gives no indication of any change to the jump trajectory or movement controls.

*Find the passage.* First paragraph above the discussion of landing feedback.

## Images

### B02 · Dragon Quest XI (PS4)

**Card 12** · [Japanese source](https://automaton-media.com/articles/interviewsjp/20171111-57381/) · Hokuto Okamoto (岡本北斗), PS4 producer at Square Enix

The team took the general light from the monster catalogue and kept it on for three metallic enemies during play. The character team wanted the creatures to retain the sheen that identified them as metallic in the cave.

The producer explains the change and the article pairs the original view with the release version. It gives no light intensity or player recognition data.

*Find the passage.* Search for メタルキング and 汎用ライト. Okamoto speaks immediately before and after the paired images in the discussion of UE4 and the character art.

### B07 · NTE: Neverness to Everness

**Card 08** · [Japanese source](https://www.4gamer.net/games/817/G081722/20261127029/) · NTE development team, written answers to 4Gamer

The team selected character colors from ramps for different lighting and shadow conditions and controlled how much point lights and indirect illumination contributed to the figures. The team wanted the figures to share the look of the street while retaining their illustrated colors under changing light.

The team describes limiting environmental influence and treating overlaps separately. The size and direction of any color difference are unspecified.

*Find the passage.* Answer about lighting characters in the changing city, immediately after the Lumen comparison. Search for カラーランプ and 間接光.

### B09 · Valkyria Chronicles

**Card 05** · [Japanese source](https://game.watch.impress.co.jp/docs/20080501/valk.htm) · Ryutaro Nonaka (野中竜太郎), producer at Sega

The artists adjusted character shadows scene by scene and could reverse the shading direction on the face independently of the body. They kept the light-driven result in other shots. The team wanted to bring out each character’s appeal and preserve a cute or striking expression in the shot.

Nonaka describes opposite directions as an extreme case. The interview gives no frequency or specific shader implementation.

*Find the passage.* Opening CANVAS discussion under the heading about character details. Search for 顔の影と体の影, just before the watercolor question.

### B12 · Hyper Light Breaker

**Card 09** · [English source](https://www.creativebloq.com/3d/video-game-design/crafting-the-environment-design-of-hyper-light-breaker) · John DeRiggi, principal character artist at Heart Machine

The team introduced artificial nighttime lights to bring out the bands of shading on figures where the existing light left them flat. The artists wanted the characters to retain a cel animation appearance through the day and night cycle while still belonging to the world.

The interview describes an implemented development build. It specifies neither how the lights are positioned nor which objects receive them.

*Find the passage.* Mastering the cel-shaded style, first two paragraphs after the wolf image. Search for fake lights.

### B14 · 12, Memory Lane

**Card 13** · [English source](https://80.lv/articles/how-an-art-team-created-lived-in-scenes-for-a-detective-game) · Forget-Me-Not Studios art team, including lead artist Lola Huguenin and art director Hermance Bertrand

The artists enabled Sky Light Leaking in the scene’s post-process volume so some sky illumination reached areas shielded from it. The team wanted players to be able to see objects used in the puzzles throughout the house.

The team describes the setting and visibility goal without specifying the amount of light added or providing measurements of player performance.

*Find the passage.* Lighting Process, paragraph beginning with the time the team saved. Search for Sky Light Leaking.

### B15 · SWIFT

**Card 18** · [English source](https://80.lv/articles/developing-swift-part-2-characters-environments-animations) · Pierre-Louis Mabire, SWIFT art team

The team inspected the scene one mesh at a time and turned off dynamic shadows for selected meshes whose shadows they judged expendable. They wanted to reduce the cost of drawing dynamic shadows, which the team identified as a major performance problem.

The benefit is computational. The account names no particular object or measured speedup. Other baked shading may remain.

*Find the passage.* Tools, Mabire’s answer after the discussion of light probe proxy volumes. Search for dynamic shadows.

## Controls and views

### C01 · Shadowborn

**Card 11** · [Spanish source](https://nicohylian.itch.io/shadowborn/devlog/957931/devlog-3) · Nicohylian, game author

The team added coyote time, extending eligibility for a ground jump briefly past the edge. Give players precise jumps with some latitude in when they press the button.

The developer names the technique and its purpose. The post-edge behavior follows from the term. The post gives no timing value or outcome data.

*Find the passage.* List of completed changes, coyote time bullet just below jump buffering.

### C10 · Wheel Runner

**Card 14** · [English source](https://franchovy.itch.io/wheel-runner/devlog/668816/devlog-update-5) · Franchovy, game author

The developer added a dynamic camera that shifts framing forward automatically, placing the wheel toward the trailing edge. Show more of the level ahead as the player moves through it.

The post gives no offset, response curve or comparison of player performance.

*Find the passage.* Camera upgrade, numbered item 1.

### C14 · Factorio

**Card 22** · [English source](https://www.factorio.com/blog/post/fff-83) · Tomas, Wube development team

For each tick the developer team copied relevant state, replayed pending local inputs, then drew the interface and accepted follow-up actions using that copy. Let players proceed with common multiplayer actions without waiting for network confirmation after each input.

The team reports this working in a development build. Concurrent actions could change a prediction. The team excluded combat at this stage.

*Find the passage.* Latency Hiding, list of working actions, then Latency State, example of opening a machine.

### C16 · Brooke Vs. World Doom

**Card 07** · [English source](https://slybalto.itch.io/brooke-vs-world-doom/devlog/217212/cranking-up-the-heat) · SlyBalto, game author

The developer enabled controller aim assistance and separately described smoothing the displayed reticle during turns. Make targeting with a controller more intuitive and preserve response to quick stick changes.

The developer reports both changes. The post does not isolate the contribution of smoothing to easier targeting or specify how assistance acts on shots.

*Find the passage.* January 2021 update, bullets on aim assist and aiming reticles.

### C17 · Kirby and the Forgotten Land

**Card 04** · [German source](https://www.nintendo.com/de-de/News/2022/Marz/Frag-die-Entwickler-Teil-4-Kirby-und-das-vergessene-Land-2187039.html) · Tatsuya Kamiyama, director, HAL Laboratory

The team used character position and camera angle to include certain apparent overlaps in the area that counts as a hit. Reduce the strain of aiming in depth for players with little experience in 3D action games.

The interview gives no tolerance or exhaustive list of affected moves. It does not claim every visible overlap counts.

*Find the passage.* Kapitel 2, first question on attacks, Kamiyama's paragraphs before and after the embedded media.

### C18 · Training Grounds, Kadajah's Action Battle System v5.3 demo

**Card 06** · [English source](https://kadajah.itch.io/kadajah-abs/devlog/1883819/update-v53-combos-the-f7-in-game-editor-smarter-enemies-and-a-brand-new-demo) · Kadajah, creator of the combat system and demo

The developer added a buffer that holds an early attack press for use in the next step of the melee sequence. Let players chain attacks even when a press arrives a little early.

The author describes a playable combat demo with enemies, bosses and a combo coach. The input change is documented for the system used in that demo. Its exact timing and the demo's settings are unspecified.

*Find the passage.* What's New, melee combos, input buffer bullet. New demo, Training Grounds, Plaza and Arena.

## Reports

The [six other cards](reading.md) use the earlier [source list](../find-it/sources.md). The requested outcomes are our readings of the reports with the collectors’ proposed requests. The controls anchor the task. They are outside the search for deliberate exceptions.
