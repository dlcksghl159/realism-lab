# Follow the reference trail past a short video

[Plan](plan.md) · [Compare the four routes](README.md)

Start with a [Korean creator](https://www.youtube.com/@%EC%A0%80%EC%84%B8%EC%83%81%EA%B0%9C%EB%B0%9C%EC%9E%90). We could inspect indexed descriptions and a [channel listing](https://ranktube.co.kr/channel/UCRIomWe2by56WTTeoRFdEJA), with uneven direct access to individual watch pages. We did not watch the clips or hear the narration. Titles suggested subjects. Follow-up material below supports the technical observations. All proposed shots and tests are ours.

## Three ways to meet the same two talks

A search for `저세상개발자 게임 그래픽 기법` turned up a [short on destruction](https://www.youtube.com/watch?v=QSqcR2sLkdo). Its indexed description names two talks. We followed their titles in Korean and English and looked for other explanatory material referencing them. This search **selected for overlap**. It cannot estimate how often explainers share a bibliography.

| Discovery path | What we could check | Siege | Control |
| --- | --- | --- | --- |
| Korean short | Indexed reference list, talk titles | Yes | Yes |
| [Game Maker's Toolkit](https://www.youtube.com/watch?v=JZ9GRFD-mSc) | Indexed description, items 4 and 2 | Yes | Yes |
| [GAMES104, lecture 11](https://games-1312234642.cos.ap-guangzhou.myqcloud.com/course/GAMES104/GAMES104_Lecture11.pdf#page=91) | References on PDF page 91. Also inspected the actual fracture discussion on pages 46–55. | Yes | Yes |

Six title mentions lead to two named production accounts. The [first GDC summary](https://www.gdcvault.com/play/1023307/The-Art-of-Destruction-in) covers integrating a destruction system with other game systems. The [second](https://www.gdcvault.com/play/1030643/Destructible-Environments-in-Control-Lessons) describes the path of destructible assets through a procedural pipeline. The older Control URL in the lecture failed for us. We matched title, speaker and project. We inspected the public summaries, not the sessions. Shared references establish neither influence between creators nor support for a particular solver.

**Where a different decision came from.** Lecture 11 points out that new surfaces need triangles and texture coordinates. Searching `破壊表現 CEDEC 断面 破片` found reports on [fibers along an angled beam](https://cgworld.jp/article/202310-cedec04-ff.html) and [patterns extending inside terrain](https://gamemakers.jp/article/2026_07_31_142312/). A [tool manual](https://www.sidefx.com/docs/houdini/destruction/wood.html) distinguishes grain lines, crosscuts and collision proxies. An [animation production note](https://media.disneyanimation.com/uploads/production/publication_asset/61/asset/geomFractureModeling.pdf) describes transferring surface appearance to new geometry. These led to a question about the coordinates of a moving cut face.

### E1 · What holds the grain on a broken piece?

Break a striped timber tile, roll one piece, then bring the two cut faces together. Sample the same continuous material in world space or the original timber's rest space. Keep the same geometry, motion, lighting and attached end. First verify registration while the prop is whole. Then trace a stripe at both sides of the cut and at a fixed point on the turning piece. A stationary texture can match perfectly before motion. Prefer the cheaper coordinates if play distance hides every difference. Separate a moving highlight by rendering color alone. Reserve a second cut after the first turn. Wood and a painted surface require different interior rules. The [asset guide](../../skills/realism-lab/references/build.md) asks for detached interiors. This comparison asks whether they retain their material history.

### E2 · Does one room stay put behind two panes?

The [window topic](https://ranktube.co.kr/video/-gaC6ZtDqDc) suggested `interior mapping windows`. In Andrew Gotow's [box intersection](https://andrewgotow.com/2018/09/09/interior-mapping-part-1/) and [surface-relative implementation](https://andrewgotow.com/2018/09/09/interior-mapping-part-2/), an implicit room supplies the hit behind a façade. We did not rely on a full reading of the original conference paper, which did not open consistently.

Strafe past a bench spanning two panes. Compare one virtual box per pane with one box anchored to the whole bay. Match the head-on view and leave a separate control window unchanged. Project the same bench endpoint through both apertures. Can the player follow it past the divider? Prefer separate boxes for distinct rooms. Repeat without reflections to isolate duplicate furniture. Reserve an angled bay. An opaque window shader need not provide depth to picking or particles. The [visible surface guide](../../skills/realism-lab/references/visible.md) helps test that extra contract.

### E3 · Does changing the shoe move the hand?

A [shoe topic](https://ranktube.co.kr/video/UqMLCjSqwyA) led to `high heel problem game animation` and [Simon Trümpler's examples](https://simonschreibt.de/gat/the-high-heel-problem/) of changes to height and interactions. Observations about shipped animation do not establish how the game is implemented.

Have a courier hold a rail on a train. Change shoe height, then bank the floor. Compare lifting the whole pose with preserving the hand target while fitting heel, ball and knee. Keep an unmodified flat-shoe pass. Track hand and support errors in train coordinates. Reject a hand fix that locks the knee. Rule out camera movement with a side elevation. Reserve climbing onto the carriage. [The existing stride check](../../skills/realism-lab/references/stride.md) already asks for both contacts and hand reach. Reuse that first.

### E4 · Is the mirrored ridge actually a groove?

An [indexed normal-map topic](https://www.youtube.com/watch?v=i6Mu34lCSb0) led to `glTF tangent sign mirrored UV`. The [glTF specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#meshes) gives a signed bitangent convention. Match two raised ridges across mirrored UVs. Compare a fixed bitangent sign and the exported sign as a lamp crosses the seam. Keep a flat-normal strip. Ask which ridge stands proud. Revert the import change if the non-mirrored side also flips. Check green-channel convention separately. Reserve negative object scale. [The existing surface check](../../skills/realism-lab/references/surface.md) already describes the moving light and tangent signs. A technically correct tangent frame leaves [the cost of authoring tiny details](artists.md) open.

We set aside a popular question about probability and reward schedules at the title stage. The question would change the rules of play. The order here prioritizes gaps in presentation, independent of view counts.
