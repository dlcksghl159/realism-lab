# A blink under a lock of hair

**Start with finished work.** Before searching our guides I read all five entries under ビジュアルアーツ部門 on the [2025 CEDEC nomination page](https://cedec.cesa.or.jp/2025/event/awards/category_excellence/). I used one complete edition from Japan’s developer community. The [organizers describe the selection](https://cedec.cesa.or.jp/2025/event/awards/). This is a small, curated set. It favors publicly discussed work and tells us little about how often an artist faces a given problem.

After reading the entries I followed the one citation that specifically paired a mobile character production pipeline with facial work and technical disclosure. **Gakuen Idolmaster** led to [QualiArts’ production session](https://cedil.cesa.or.jp/cedil_sessions/view/3000). The abstract is public. The slides require login. A [report on the talk](https://news.denfaminicogamer.jp/news/240909a) describes controlling how much eye and brow can show through the fringe with a texture and view angle. The internal shader remains unknown.

The other four entries stayed in the log. The citations for *Metaphor* and *Zenless Zone Zero* describe several visual systems working together. *Pokémon Trading Card Game Pocket* offered a different lead on animating an illustration. *3D人* is a publication. These are reasons for following one thread. The other productions may have equally specific lessons.

## Where the first question failed

I searched the game name with `前髪`, `眉` and `透け`. [An independent shader artist](https://gam0022.net/blog/2024/05/29/gakumasu-mayuge-shader/) tried two ways to keep a brow visible and flagged a problem with pushing an entire eyeball to the front. My first question about brows was already close to [field note q288](../../skills/realism-lab/references/field-notes.jsonl) and its [Cygames demonstration](https://tech.cygames.co.jp/archives/2588/).

I changed communities and searched `site:live2d.com` with `Live2D 眉毛 前髪 透かす 操作 マスク 角度 公式`. A [creator working on a partly covered eye](https://creatorsforum.live2d.com/t/topic/1545) reported seeing the dark center through the lashes. A reply proposed placing the eye between copies of the fringe and fading the upper copy. The creator intended to try it. The thread gives no result. Live2D describes [inverted clipping](https://docs.live2d.com/cubism-editor-manual/reversed-mask/?locale=ja) and, in a later editor, [group drawing with a performance cost](https://docs.live2d.com/cubism-editor-manual/offscreen-drawing/).

This suggested a check our [layer guide](../../skills/realism-lab/references/layers.md) leaves open. What happens when one surface is allowed to show through another, but a third must stay hidden? Our [earlier eye study](../portraits/) measures exposure before lashes and glints. The [painted shadow study](../horizon/studios/) varies light across the cheek. Here we will change the gaze **behind a shut lid** and inspect the final drawing.

I have seen those earlier results and the public examples. I have yet to draw, tune or score the [planned comparison](before.md). The report, implementation notes and forum exchange motivate a test in original art. They supply no measured outcomes for these treatments.
