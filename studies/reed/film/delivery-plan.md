# Check the film in its delivery format

The gallery plays the MP4. A good-looking render on disk does not settle the question. The first draft also reports 24.000 seconds in one browser and 24.021333 in another. That difference is almost exactly one AAC block at 48 kHz.

1. Inspect the timestamps in decoded presentation order. Check how much audio the container says to skip, then decode it. Compare the original stereo waveform and the file at the start, end and around key sounds. A clock check cannot tell us when a browser, display or loudspeaker presents the event.
2. Compare the final image sequence with two H.264 encodes. Keep scaling, color conversion, key frames and AAC settings constant. Use CRF 16 and 19 at the slow preset. Check file size, exact repeated frames, full-frame RGB differences against the print and the worst small patch. Compare the same aligned sample grid on every frame. Look at consecutive frames of the fast turn, fine spray and a landing. We care about the result at full size and in motion.
3. Pick a cut for web delivery. Keep one public file if size and quality allow. Check chapter starts, replay, descriptions, captions, a playback failure and the controls for comparing matched pairs on several browsers. Report exactly which parts of the tests are synthetic.
