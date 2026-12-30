# What disappears between a button and its description?

[Search design](search.md) · Outside observations recorded before comparing this list with the project

A menu item can have a name, a voice, a highlighted row and a vibration and still leave the player wondering which of two objects they are about to inspect. Start by collecting cases where a check for the presence of a feature would pass. Then ask what evidence could overturn each idea.

This is a small, deliberately varied set of leads. The accounts describe particular versions and circumstances. The interpretations and proposed tests below are ours. Language identifies the material read. Neither language nor publication venue establishes a person's nationality.

## Who decides which fields matter?

**Japan, Japanese, two player accounts.** In [北村直也's baseball account for ePARA](https://epara.jp/pawapuro-epara-200629/), the last two requests concern sound for the direction and speed of the ball and narration of menus. Knowing how to save and load still left the author dependent for lineup decisions and trades. He would prioritize choices ahead of player statistics. In [猫's review](https://yncat.github.io/2026/07/08/%E3%83%AA%E3%82%BA%E3%83%A0%E5%A4%A9%E5%9B%BD-%E3%83%9F%E3%83%A9%E3%82%AF%E3%83%AB%E3%82%B9%E3%82%BF%E3%83%BC%E3%82%BA%E3%81%AE%E3%83%AC%E3%83%93%E3%83%A5%E3%83%BC.html), the sections on narration and ノリカン praise optional scene descriptions and spoken changes in upgrade values. A missing numerical rating mattered to this fan even though it did not directly affect play.

**Test.** On a 2D comparison card and a rotating 3D exhibit, record which values can be inspected, compared and heard again after closing a detail panel. Start at boot with saved preferences cleared. Compare speaking everything on arrival with brief identification plus an accessible detail command. A short version fails if an optional value becomes undiscoverable. A complete version can bury the choice. Verify independently chosen tasks with players, including one about a detail the team considers optional.

## Can two distinct addresses sound alike?

**Brazilian Portuguese, developer report.** In [Fernando de Paula Zamboni's release notes](https://www.blog.fernandozamboni.com/2026/11/29/01/36/o-verificador-ganhou-ferramentas-novas-o-xadrez-aprendeu-a-soletrar-e-chegou-o-dama-acessivel/), the section on Xadrez Acessível 1.2.3 identifies B4 and D4 as confusable with some voices. A saved option gives columns spoken code words. The change covers the screen reader, internal speech and history, while the board retains letters. This is an implementation account with no measured confusion rate.

**Test.** Trace the same address on a 2D map, a 3D rack, the detail view and history. Compare a short code with a longer spoken alias. Longer names might leave less time to deliver a changing value. Before recommending a vocabulary, have listeners identify both the object and its state in each supported language, voice and rate. Count wrong choices separately from requests to repeat. A distinct text string proves very little about the generated sound.

## Can a repeat mean two different things?

**Spanish, community guide.** [FabiG94's post on playing Japanese audio games in Spanish](https://www.tiflojuegos.com/forum/guias-walkthroughs-y-tutoriales/780/guia-completa-de-como-jugar-audiojuegos-japoneses-en-espanol/?p=1) describes translated clipboard text being read twice in one configuration. The first post's procedure and statistics example also recommend selecting individual lines to shorten the output. [The site's radio announcement](https://www.tiflojuegos.com/forum/tiflojuegos-com/86/tiflojuegos-com-tiene-un-programa-en-la-radio/) documents its connection to a Colombian station. This is evidence of a multilingual workflow, with no assumption that the particular tools behave that way today.

**Test.** Introduce a duplicated callback and a late translation during a 2D row change or a 3D focus change. Then deliberately ask to repeat the same line. Record the target, revision and request for every emission. Suppression by equal text could silence a second object with the same name or erase the explicit replay. Compare event logs with actual reader output. The application may have no way of observing an external echo.

## What if the player never knows a signal existed?

**English, Deaf player's account.** [Troy Beissel's reflection in Can I Play That?](https://caniplaythat.com/2019/10/01/lack-of-accessibility-ignorance-ghost-recon-breakpoint/) opens with an example of a visible explosion that needed no extra description for him. Later he explains that another review alerted him to conversations he had missed because they lacked subtitles. Asking whether the captions he saw were satisfactory could have missed this omission.

**Test.** Build a reference list independently of caption output. Include ordinary exchanges, interrupted speech and sources that become obscured by a 2D panel or pass behind the camera in 3D. Reconcile delivered audio events with visible speaker, text and direction over time. A line cut off before it plays should not count as missing. Adding every incidental sound could crowd out dialogue. Compare comprehension and unwanted occlusion with Deaf and hard of hearing players, including those who prefer more description.

## Is one more command inexpensive?

**English, player and assistive technology practitioner.** In [Alex Squire's first-person QuadStick review](https://quadlifeblog.com/quadstick-game-controller-review/), the paragraphs on mapping sip and puff inputs describe setup effort, shared profiles and adaptation. [SpecialEffect's Open Drive transcript](https://gameaccess.info/open-drive-on-eyegazegames-com-eye-gaze-controls-options-video/) distinguishes continuous pointer control from movement in stages. Its dwell options include looking away and back to repeat or staying on the button to repeat. These are different input paths with different costs.

**Test.** Record how someone replays a label twice and returns to an object. Compare 2D scrolling controls and 3D projected labels while the camera eases to a stop. Replay stationary and discontinuous pointer traces during relayout. Does the next item inherit partial dwell progress? A forced exit can prevent an unwanted repeat but make intentional repeats expensive. Count physical actions, required configuration and spurious activations, then try each path on the person's own setup. A cursor trace alone cannot tell whether a pause meant intent.

## What did the listener actually recover?

**English, two open conference papers.** In [Guerreiro and Gonçalves, ASSETS 2014, sections 4–5](https://web.ist.utl.pt/~daniel.j.goncalves/publications/2014/fp043-guerreiro.pdf)), participants with visual impairments received advance hints for concurrent Portuguese news snippets. With two voices, 20 of 23 identified the relevant source in all six trials. Seven averaged more than half of its content in their reports. Identification and recall measure different things. The study used a fixed order of increasing voice counts. Ten-second news passages with advance hints give very different opportunities from brief game prompts.

[Biggs, Coughlan and Coppin, ICAD 2019, sections 5–6](https://repository.gatech.edu/bitstreams/1f35a17b-71c8-43b4-993e-9bd70f3297e3/download) report on an audio map with ten blind male participants recruited through an audio game forum. Nine used both directions and a jump to an object at least once. This was an exploratory study with prompts. It does not establish which route is faster for a particular player.

**Test.** In a 2D atlas and a 3D walk-through, let someone move to an object by step or by direct lookup. Carry the selected object and orientation across the change. Ask separately where the callout came from, what it said and how to return. A jump can find the object while skipping landmarks someone uses to retrace a route. Compare route descriptions with the recorded paths.

## Challenge the simplest fix

**English and Japanese, evidence against two opposite defaults.** Serializing speech would avoid some overlap. In [Famitsu's interview with 野澤幸男](https://www.famitsu.com/article/202510/55150), the player praised hearing a notification while ongoing narration became quieter, avoiding a wait for the sentence to finish. Count this as a different observation, with no assumption of an independent respondent from the Japanese reviews above. Always interrupting speech also has a cost. In [SightlessKombat's closed beta report](https://www.sightlesskombat.com/minecraft-dungeons-closed-beta-accessibility-review/), the section on narration describes a fast pickup cutting off what the item does.

**Test.** During a 2D list move or a 3D close-up, deliver a new focus label, a persistent change and an unrelated notice. Try queuing, replacing and optional overlap. Check each obligation independently. An obsolete location should expire, an acquired item's description may need to remain available and a notice may be time sensitive. Record what finished before attention moved, what kept playing afterward and what could still be recovered. Determining which combination is usable calls for tests with people in the actual mix.

## Search trail and omissions

Representative terms are included so another reader can seek different accounts. Search rankings change. This is a record of selection, with no claim of exhaustive retrieval.

| Channel | Phrases and follow-up | What stayed out |
| --- | --- | --- |
| Japanese accounts | `全盲 ゲーム 音だけ オーディオゲーム 開発者 当事者`, `視覚障害 全盲 ゲーマー 読み上げ メニュー 音 探索`, then personal reviews | [Event coverage](https://www.4gamer.net/games/999/G999901/20181002079/) where a reporter's interpretation could be mistaken for a player's account |
| Independent games and translation | `jogos para cegos audiogames brasileiro desenvolvedor blog NVDA`, `jogos deficientes visuais criação audiogames Brasil dosvox`, `audiojuegos guía tecla repetir lector de pantalla` | [A production interview about BREU](https://estacaonerd.com/breu-ataque-das-sombras-entrevistamos-felipe-barros-e-tharcisio-vaz-criadores-do-jogo/) offered another mixing example. The two selected cases expose different problems in how labels travel. |
| Deaf and hard of hearing players | `joueuse sourde jeux vidéo sous-titres sons hors champ témoignage`, `joueur sourd indications jeux vidéo sons bruit de pas`, then English searches for Deaf reviews of directional captions and speaker identity | The French results inspected did not yield a firsthand case as specific as Beissel's. A single English account leaves a large gap, especially for signed languages. |
| Alternative input | `switch scanning speed game controls held`, `eye gaze game dwell moving menu cancel`, `quadriplegic controller review mouth` | [A general switch scanning introduction](https://oneswitch.org.uk/page/scanning) was useful background. The selected examples document setup and repeat costs. |
| Open research | `ICAD audio game blind navigation interface`, `screen reader blind concurrent speech menus` | [A target acquisition study](https://perso.lisn.upsaclay.fr/apavou/icad.html) used sighted participants, so it cannot answer the question about experienced nonvisual strategies here. |
| Opposite cases | `blind player game interrupt narration prompts overlap`, `音声読み上げ ゲーム 割り込み 通知 同時に 読み上げ` | Kept both cases. A notification mixed over narration and two successive item prompts serve different purposes. |

## Shortlist for comparison with existing work

1. Test whether the **current object and its current value** can still be distinguished after a focus change, a delayed callback and a deliberate replay. Look for a stronger test than counting nonempty labels.
2. Audit omissions against an independent record of events. Verify that the test itself could detect material nobody saw.
3. Check repeat and recovery under moving targets and alternative input. Include the effort needed to start using the path.

This order favors tests that a small team can run immediately on the same scripted interaction in two presentation formats. Change it when existing work already covers a failure or new evidence exposes a more important one.
