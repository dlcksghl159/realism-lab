# Why the next line is quiet

One review, 30 December 2026. The sources below led to different test conditions. I read the relevant text or source code in each case. I ran the synthetic Web Audio experiment described in [the study](README.md). I did not run any of the games or other engines below. Links point to the original material. All the scene art, writing, samples and trace data in the replay are original.

## From a developer's question to a test

- **Japanese, 25 June 2020.** The starting point was [yunagixxxx's Unity 2D question and follow-up on teratail](https://teratail.com/questions/272819). The developer read lines from a CSV, observed overlap on fast advance and considered cutting a sound early or delaying progress. After sakura_hana suggested Play, the author reported success. That report gives no audio capture or specific test of advancing into a quiet line. [F05](../first-route/questions.tsv) added the bell, footsteps and rain. [The acceptance test](../first-route/rubric.tsv) chose immediate advance.
- **Japanese, TyranoScript V6.** Searching `効果音 クリック スキップ 再生 継続 停止 ティラノスクリプト stopse playse buf` found the [tag reference](https://tyrano.jp/tag/). In the entries for `playse` and `stopse`, the buffer chooses a slot. Playing into a used slot replaces its effect. Stopping a chosen slot is a separate operation. The `clear` option can stop effects on other slots too. This suggested testing automatic replacement, an explicit stop even on silence, and rain sharing the effects path.
- **Korean, 1 November 2026.** Searching `Unity 효과음 중첩 오디오소스 PlayOneShot 재생 중지` led to [조재환's development log, section 3-1](https://velog.io/@woghks62/unity-team-project-waglewagle-kitchen-04). In that kitchen game several actions can sound together. The developer deliberately allows effects to overlap and uses a separate path for background audio. In our scene both boots may legitimately sound on one line. A one-voice limit would hide that overlap.
- **Korean, 13 October 2026.** The same search also found a useful qualification in [HY Devlog](https://weedsim.github.io/posts/audiosource-play-oneshot/). The author explicitly identifies the proposed inability of Unity's Stop to stop one-shots as an inference from the docs. The binding below gives a reason to withhold that conclusion.

## Which object can the game actually stop?

| Reading | Consequence to test |
| --- | --- |
| [Unity 6000.0 PlayOneShot](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AudioSource.PlayOneShot.html), [Play](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AudioSource.Play.html) and [Stop](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AudioSource.Stop.html) | One-shots can coexist. The method returns no per-call handle. For a line with one effect, try a dedicated source with its own clip. Stop it explicitly on advance. With overlapping effects use separate sources or a group reserved for the line. |
| [Unity 6000.0.33f1 private binding](https://github.com/Unity-Technologies/UnityCsReference/blob/6000.0.33f1/Modules/Audio/Public/ScriptBindings/Audio.bindings.cs#L640) and [public Stop](https://github.com/Unity-Technologies/UnityCsReference/blob/6000.0.33f1/Modules/Audio/Public/ScriptBindings/Audio.bindings.cs#L780-L785) | The public call forwards `true` to a parameter named `stopOneShots`. The binding supplies no selector for a particular one-shot. Verify the native behavior in the target build before trusting a shared source. |
| [Cocos Creator 3.8 Chinese manual, 音效播放](https://docs.cocos.com/creator/3.8/manual/zh/audio-system/audiosource.html) | A query for `音效 播放 playOneShot 停止 无法 结束 事件` found a different contract. The manual rules out stopping, pausing and listening for completion of that one-shot. Use controllable playback where the script needs those operations. |
| [Ren'Py audio channels](https://www.renpy.org/doc/html/audio.html), [queue callback](https://www.renpy.org/doc/html/audio.html#renpy.music.set_queue_empty_callback) and [voice](https://www.renpy.org/doc/html/voice.html) | `Ren'Py voice skip dialogue audio channel queue stop` led to an exception. The built-in `audio` channel allows concurrent sounds with no stop or queue. Use separately controlled channels for line effects. A queue slot can become free during playback. Voice has its own interaction and sustain handling. Check the actual interaction that commits the next line. |
| [Godot 4.5 polyphonic playback](https://docs.godotengine.org/en/4.5/classes/class_audiostreamplaybackpolyphonic.html) | A search for `stop_stream playback ID invalid` suggests retaining the playback object and its returned ID. Handle allocation failure separately. Follow the ID into the implementation. |

### A stopped stream can still occupy a slot

Godot 4.5-stable [pairs an index with a counter](https://github.com/godotengine/godot/blob/4.5-stable/scene/resources/audio_stream_polyphonic.cpp#L211-L266). [Stopping](https://github.com/godotengine/godot/blob/4.5-stable/scene/resources/audio_stream_polyphonic.cpp#L301-L307) sets a finish request. On the non-sample path [the mixer handles pending and already playing streams differently](https://github.com/godotengine/godot/blob/4.5-stable/scene/resources/audio_stream_polyphonic.cpp#L131-L194). A pending stream can be dropped. A running stream can ramp down over a mix before its slot clears.

Try stopping one stream and immediately allocating another at the polyphony limit, then repeat with one spare slot. Record the returned ID and the first sample of the new cue. The command model here assumes capacity. This engine-specific allocation check remains open.

## Which deadline wins?

Followed the API names into the W3C Web Audio Recommendation of 17 June 2021.

- [Scheduled source stop](https://www.w3.org/TR/2021/REC-webaudio-20210617/#dom-audioscheduledsourcenode-stop) can prevent an already scheduled onset. A later call can replace an earlier deadline before it takes effect. Test both orders.
- [Linear gain automation](https://www.w3.org/TR/2021/REC-webaudio-20210617/#dom-audioparam-linearramptovalueattime) supplies the ramp. [MDN's gain discussion](https://developer.mozilla.org/en-US/docs/Web/API/GainNode) motivates checking abrupt changes. The particular durations and the signal metric here are editorial choices.
- [Offline suspension](https://www.w3.org/TR/2021/REC-webaudio-20210617/#dom-offlineaudiocontext-suspend) rounds the suspension up to a render quantum. Retain requested and actual times. A scheduler with all future inputs already available answers a different question from a game receiving a skip while a buffer is playing.

Searches were targeted and selected for engineering relevance. Translations of the same manual count once. I set aside video descriptions and comments that did not establish which channel or version was in use. None of these sources establishes how often players encounter the issue or what fade they prefer.
