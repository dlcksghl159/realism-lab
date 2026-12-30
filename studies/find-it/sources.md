# What the reports establish

A report is evidence that somebody described a problem. We did not run their project or verify its cause. The searches, requests, distinguishing observations and controls in [the case file](questions.tsv) were written for this study. They were never sent to the original posters.

| ID | Edition | First-hand source | Observation |
| --- | --- | --- | --- |
| Q01 | en | [Godot Forum](https://forum.godotengine.org/t/which-approach-is-best-for-handling-input-with-analog-stick-joypad/14042) | A platformer developer saw some jump presses go unanswered even with the character on the ground. |
| Q02 | en | [Epic Developer Community](https://forums.unrealengine.com/t/having-an-issue-with-a-third-person-spring-boom-camera-clipping-slightly-through-walls/49211) | A developer saw through walls at oblique angles with a camera over the right shoulder and found that centering the camera stopped it. |
| Q05 | ko | [Inflearn](https://www.inflearn.com/community/questions/1169441/6%EA%B0%95-objectmanager%EC%97%90%EC%84%9C-ui-joystick) | A developer found that a virtual stick responded only within its own graphic until a larger UI image expanded the touch area. |
| Q06 | ko | [Inflearn](https://www.inflearn.com/community/questions/723217/nma-setdestination-%EC%9D%B4%EB%8F%99%EC%9D%B4-%EB%AA%AC%EC%8A%A4%ED%84%B0-%EB%96%A8%EB%A6%BC-%ED%98%84%EC%83%81?focusComment=230186) | A developer noticed visible shaking after increasing the speed of a monster that uses a navigation mesh to pursue the player. |
| Q09 | zh-Hans | [Cocos](https://forum.cocos.org/t/topic/144939) | A developer reported that lifting a second finger on the right stopped drag updates on the left until another right-side drag. |
| Q10 | zh-Hans | [Cocos](https://forum.cocos.org/t/topic/165693) | A developer reported tiles flashing and appearing out of place during camera movement in mobile builds while the browser view stayed stable. |
| Q13 | ja | [teratail](https://teratail.com/questions/357786) | A developer found that an Android game button sometimes missed taps and sometimes fired outside its bounds, while its tutorial counterpart worked. |
| Q14 | ja | [teratail](https://teratail.com/questions/236869) | A developer saw the screen shake as the character repeatedly sank into a wall and bounced out. |
| Q17 | fr | [OpenClassrooms](https://openclassrooms.com/forum/sujet/deplacement-dun-personnage-unity) | A developer reported unlimited repeat jumps while trying to restrict takeoff to the ground and prevent climbing steep slopes. |
| Q18 | fr | [OpenClassrooms](https://openclassrooms.com/forum/sujet/animation-images-avec-pygame) | A creator with four walking poses per direction saw successive images pile up over the map. |
| Q21 | pt-BR | [SchultzGames](https://www.schultzgames.com/t7645-apertar-mais-de-um-botao-no-unity) | A developer reported that an augmented reality app built in a game engine registered only one of two simultaneous button presses. |
| Q22 | pt-BR | [SchultzGames](https://www.schultzgames.com/t6652-animacao-fora-de-ordem-atravessando-o-chao) | A developer saw an imported idle animation drift away from its collider even though the movement controller followed the terrain. |
| Q25 | zh-Hant | [Bahamut](https://forum.gamer.com.tw/C.php?bsn=36730&snA=2394) | A mobile player reported one-way camera rotation with one touch mapping for the right stick and regained both directions with two mappings. |
| Q26 | zh-Hant | [Bahamut](https://forum.gamer.com.tw/C.php?bsn=7648&snA=3264) | A player testing a 2D fighter saw characters travel left while their sprites still faced right. |
| Q29 | de | [EA Forums](https://forums.ea.com/discussions/fc-24-technical-issues-de/controller-bugs-in-menu/7759553/replies/7759556) | A player saw two controller icons mirror a single pad and a rightward flick advance the menu twice. |
| Q30 | de | [ComputerBase](https://www.computerbase.de/forum/threads/cod-textur-schatten-flackern.2121111/) | A player reported flicker around door edges and shadows disappearing indoors. |
| Q33 | es | [ElOtroLado](https://www.elotrolado.net/hilo_tutorial-dualshock-4-en-pc_1959308_s100) | A player could change a controller's light in a PC utility while the game failed to detect the pad. |
| Q34 | es | [Stack Overflow en español](https://es.stackoverflow.com/questions/184247/unity-polygon-collider-2d-no-sigue-a-mi-personaje) | A platformer creator saw the collision shape stay behind during a jump driven entirely by animation. |

## Scope of the review

The implementer checked the 18 links or relevant public excerpts against the collectors’ descriptions before judging results. All 18 slots had support. No two rows use the same source. This was a check of the symptom only. We did not reconstruct the order of web search results or prove the selections were the first available ones.

- The two Korean reports concern the input area for a stick and a change of pursuit speed. Our proposals to mark the starting point and compare time series add procedures. In Q06 the view might contribute to the shake.
- Q13's difference between the tutorial and the game makes the working comparison important. Q17 combines two concerns in one source. Our mid-descent press on a steep surface is an invented test.
- Q21 is an augmented reality application made in a game engine. The report supports the overlapping input problem. It does not establish that the app was a game.
- The single mapping and two mappings in Q25 are described in [this individual post](https://forum.gamer.com.tw/Co.php?bPage=0&bsn=36730&sn=12652&subbsn=20). Q26 reports a sprite moving opposite its facing. The request to turn it is ours. A different project might require backpedaling or facing a rival.
- Q29 describes a duplicated response. Q33 describes a utility controlling a light while the game fails to see the controller. We count just the light example from that Spanish discussion. Another report in it also mentions double movement.
- Q34 supports the difference between visible movement and the collision shape. We added the low projectile and the standing shot to make the problem testable.

The 18 other requests came from the [topic assignments](collection.md). Neither half samples actual searches, prevalence of defects, or the distribution of languages in games. A collector picked two reports per edition. Several editions use the same forum for both.
