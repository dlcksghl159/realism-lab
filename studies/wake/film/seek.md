# Does one step seek one frame?

A paused frame in the first Chromium rehearsal displayed 3.300 s. The link below it opened the pennant at 3.292 s. We had sampled the playback cursor while the picture could be ahead. Subscribing to submitted frames fixed the next preview at 3.208 s. A step test then disagreed on the water at frame 283. Another browser briefly reported the beginning during a language change. These were interactive checks on an earlier preview.

## Independent measurement

Use the final English MP4. Leave its frame times intact. Seek to a series of known numbers in the three intervals with changing digits on every frame. Keep away from the cut and the held section. The camera chapter deliberately repeats frames, so exclude it. Use consecutive frames at starts 277, 637 and 1357, taking 36 per interval. Reverse the order for a second pass. Compare the boundary with a target one eighth of a frame inside the interval. Keep the same positions in every browser. Inspect the readout independently by drawing the paused video to a canvas, then compare that image with the neighboring time patches decoded by FFmpeg. Record the closest match, its margin and the browser clock. Count ties explicitly. Measure the last compositor report separately where available. Wait for decoding and give the browser time to submit the still.

Select a rule that addresses the original failures without harming the other engines. Recheck both the picture and generated links with a different distribution of sample times. Change languages, go back one frame and step across an edit. Keep a still-image fallback when video is unavailable. Do not treat canvas readback, media timestamps and physical screen presentation as interchangeable.

## What if a phase offset is insufficient?

The 1/8-frame shift cleared Chromium and Firefox on the initial 216 requests each. The WebKit build still missed the nearest picture in 140. On first load we also saw its clock return close to zero for a nonzero chapter. Check two more offsets there, 1/2 and 7/8 of a frame, on the original sample. This is exploration after the first results.

For an independent fallback, use only the printed time that viewers can already see. Build a small monochrome stencil from the encoded English numbers, then test every printed clock in both editions. Keep the nearest comparison narrow, reject weak matches and use the browser's report when the clock cannot be read. Include groups with identical printed time, including the hold. No extra watermark or tracking. Read only the same-origin film inside its own player. Never send any pixels off the page. A manual step may retry a nearby position. If the requested number cannot be reached, favor a link to the actual picture.

The next live targets are offsets 5, 7, 13, 20, 28, 35, 89, 93, 106, 153, 177, 181, 210, 229, 243 and 258 from the same three chapter starts. Double the list for both directions. Count exact targets separately from links that match their own picture. Preserve the larger decoded crop as a second reading. It uses many more samples of the same ink, so these two readings can share an error. Also test the visible response on both sides of an edit, where reading the old chapter as the new one would be especially misleading.

## Does the film shrink before the comparison?

In a browser trial with the actual player, the Windows WebKit build reported an 880 × 495 video after initially reporting 1920 × 1080. Reading the source rectangle at the encoded coordinates gave empty pixels. The [failed reading](blank-webkit.tsv) is included to document the mistake. It cannot tell us which frame was visible. Correcting the sampled rectangle gave ink but still weak separation between neighboring times. Compare the other two engines and record this [second attempt](follow-webkit.tsv) separately. Small images are not an oracle.

A development trial sizing the video at 1920 × 1080 and scaling it to the same visible width improved the agreement considerably in WebKit. Keep the visible size, repeat with the same player and a fixed internal rectangle, and test different positions with the Korean print. Use offsets 4, 8, 15, 16, 21, 22, 42, 69, 117, 123, 150, 169, 200, 227, 238 and 264, two orders as before. Also test selected frames around **every** cut and their links. A player that shows a neighboring frame at the same simulation time is still useful for the link. Distinguish this from a wrong chapter. Titles have no printed clock. An edit into or out of a title can be identified by the change in the picture, but adjacent title frames can be ambiguous.

Keep normal playback and sizing functional without a reader. Never treat a requested frame number as independent evidence that a decoder found it. A selected time can be precise even when the display cannot be certified.

## When does the picture settle?

The fitted player kept the links at the requested instants on the English tests but the independent crop still disagreed on three WebKit cases. The Korean test disagreed with more targets, and there were two wrong sides of edits in the English cut test. An exploratory run of 80 Korean seeks in WebKit found three cases where the numeral read at the first animation callback differed from a second read with the same playback time. The later readings held through three callbacks and a short delay. We did not save that exploratory trace.

Use a second animation opportunity before reading on ports without a video frame callback. Let a step retry once more. Retry a missing numeral at the first or last numbered frame once toward the interior. Repeat the English, Korean and cut trials. Retain both sets. Simultaneous load differs among runs. Check residual disagreements between link and picture separately from reaching the requested number. Step onto and away from each boundary on both prints. Do not infer that a particular number of waits always suffices.

## When a reader follows the link

After the second wait, the passive English links agreed with all three sets of number crops. The Korean WebKit pass still had a disagreement at frame 478 in the return direction. The links already take another reading on activation. Check that path separately with the current player. Read both the waiting URL and the URL after invoking the element’s click handler in the same page task as the independent crop. Cancel navigation only. This excludes actual input and lifetime effects after the navigation. Alternate A and B by frame parity. Keep their intended time the same.

Use a narrow 390 × 800 viewport. Revisit the troublesome offset 238, then sample offsets 6, 11, 18, 23, 29, 37, 45, 53, 70, 100, 143, 187, 199, 228 and 262. Use increasing order and its reverse, both languages, all three engines. Five names here matter separately. They are the request, the media clock, the independent crop, the passive link and the activated link. Report mismatches between the crop and each link even when the request succeeds.
