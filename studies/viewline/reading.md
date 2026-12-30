# When the way we ask changes what we can learn

[Plan](plan.md) · [The paper and light](../shade/) · [Decisions about research](../../skills/realism-lab/references/scouting.md)

The original problem was how to keep a drawing on a moving shade. A separate question came up as we prepared to show it. **If someone can see it moving, what more could a playable camera tell them?** Look at the same choice as a renderer author, a material researcher, a player and an evaluator. A different source should be able to change the trial.

## What can the camera see?

- Marc Levoy and Pat Hanrahan describe [sampling views in a light field](https://graphics.stanford.edu/papers/light/). A change of ray direction and a change of origin are different opportunities for new information. We borrow that distinction. The multi-view method does much more than our single plane. See their SIGGRAPH 1996 project abstract, including the assumption of a fixed scene.
- Mark Harris uses [images as stand-ins for clouds](https://markmark.net/PDFs/RTCloudsForGames_HarrisGDC2002.pdf) in a GDC paper. Pages 9–10 distinguish a translation error criterion from the texture resolution check. We measure displacement of specific marks and omit texture resolution. A zoom can still expose the pixels. A stand-in can be a deliberate production choice. Give our baseline a perfect new source for each instant. Reusing one still would let the folds betray it even if the camera never moved.
- Eric Risser’s [True Impostors](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-21-true-impostors) describes looking up intersections through a volume with depth information. See sections 21.1 and 21.2. An impostor can encode more than the first visible layer. Test both a plane and a hypothetical perfect first surface. Keep a count for newly exposed information. This comparison cannot rule out a multilayer method.

## What can the viewer see?

- A [Japanese curtain animation study](https://www.jstage.jst.go.jp/article/itetr/36.8/0/36.8_147/_article/-char/ja/) connects motion impressions with perceived stiffness and weight as well as material characteristics. We read the Japanese abstract on J-STAGE. It prompted us to keep the painted texture and lighting constant when comparing the motion. The abstract cannot specify how to simulate paper.
- Wenyan Bi, Hendrikje Nienborg and Bei Xiao discuss [deforming cloth](https://2018.ccneuro.org/proceedings/1275.pdf) at CCN 2018. Compare their image and video conditions and their separate motion manipulation. An impression can change with motion even when material labels do not. A shot that matches in a still deserves a second check in motion. Their judgments concerned fabric under different conditions from our lantern.
- David Eby and Jack Loomis report [shape judgments with occluding bars](https://link.springer.com/content/pdf/10.3758/BF03334921.pdf). Despite substantial obstruction their observers could often judge depth in their display. We therefore keep a **visibility count** separate from asking how well a form reads. A missed surface sample cannot prove a missed impression.

## What does the question allow them to say?

- Aline Normoyle and Sophie Jörg found [differences between watching motion and controlling a character](https://alinen.net/research/normoyle14Tradeoffs.pdf) in a platform game. We read the paper and the abstract of [the later avatar study](https://onlinelibrary.wiley.com/doi/full/10.1002/cav.1731). They share work. They are not two independent replications. An observer and a player can attend to different things. Keep the passive path and the free move separate. A camera slide alone is a different task from controlling a character.
- Rafał Mantiuk, Anna Tomaszewska and Radosław Mantiuk [compare image quality methods](https://www.cl.cam.ac.uk/~rkm38/pdfs/mantiuk12cfms.pdf). Their forced choice can be efficient for ranking a moderate number of conditions. See their description of the options in the pairwise task. Here we want to know when a viewer cannot distinguish versions and when they would not choose either. Keep those answers, include identical pairs and reveal the labels only on request. The resulting exercise is **not** their forced-choice protocol. A preference for the delivery cannot tell us which action the viewer could perform.

## Where this pass stopped

We searched for cloth stiffness in motion, curtain animation and sensory qualities in Japanese, visual texture and fabric in Korean, the responsiveness of animation controllers, subjective comparisons with ties, cloud rendering for games, impostors with parallax, and perceived depth through occluders. Searches were by topic and citation, not a systematic sample of publications. We read the linked passages. A few direct article and standards pages returned empty shells, browser checks or errors. We did not infer their methods from snippets. Some adjacent results concerned general impressions of motion, unrelated coding schemes or touching actual fabric. They were poor controls for this task.

The first set of leads changed what motion we try. The second changed what information we count separately. The last changed the response choices. None supplies participant data for this project. A translation or a second listing of the same study carries no extra vote here.
