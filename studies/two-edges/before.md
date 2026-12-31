# Can a break in the sound suggest a hit?

Two equal discs meet, fully overlap and part. Some viewers report a bounce. Imagine tuning the mix for a crossing with **no** collision. A short sound can suggest impact. Does a brief gap in an existing sound deserve its own test? If short sounds and gaps have similar averages, can we use one to predict a particular listener’s responses to the other?

## What led here

- [Sekuler, Sekuler and Lau](https://people.brandeis.edu/~sekuler/papers/SekulerNature1997.pdf) describe an interruption of 100 ms at coincidence. They report no detectable difference from the silent condition for that manipulation. They did not include an uninterrupted tone there.
- [Meyerhoff and Suzuki](https://pubmed.ncbi.nlm.nih.gov/30475053/) tested both baselines. The [author manuscript](https://bpb-us-e1.wpmucdn.com/sites.northwestern.edu/dist/a/1711/files/2025/04/2018_Meyerhoff-Beep.pdf#page=10) reports more bounce judgments with two sound changes. We know the published results.
- [A Japanese game audio interview](https://criware.info/cedec2020_interview/) describes reducing repeated sounds and changing levels across frequency ranges. A reduced level can leave an audible signal, a very different intervention from a complete break in a single tone. The archive is a reason to test the mix. It cannot tell us how to set a compressor.

We inspected the [archive](https://osf.io/3jngc/) file inventory, field names, study scripts and analysis code, including condition names and a response key mapping. This is our plan before tallying outcomes from the public files.

## Conditions and counting

Start with [Experiment 1](https://osf.io/download/7exp3/). The tone or gap begins at full overlap. Reserve [Experiment 4](https://osf.io/download/nr38a/) with the end of the tone or gap at overlap for a comparison on new listeners. The first study helps choose the question. Process the two independently with the same rules. Their groups cannot identify the effect of changing timing within one listener.

Use one file per listener. Do not merge records by a repeating ID. Check for duplicate files and duplicate block/trial keys. Omit the first practice block. Expect 24 files per experiment, 10 retained blocks each with four examples per condition. Confirm the response encoding from program and analysis before interpreting it. Keep only the response, condition, block and trial position for calculation. Do not use demographic columns or reaction times. Report missing, duplicate or unusable rows and exclude an incomplete file from the matched analyses. Stop the affected analysis if coding is ambiguous.

Calculate the fraction of **bounce reports** within each condition for each listener. Weight listeners equally. Report these paired differences in percentage points, separately for each experiment.

1. **Gap minus continuous** is the primary baseline for interrupting a sound.
2. **Gap minus silence** addresses the historical comparison.
3. **Tone minus silence** is the positive control.
4. Compare the two changes from their respective baselines, `(gap − continuous) − (tone − silence)`. Also measure how often the gap and tone changes have different signs within a listener. Keep zero separate.

Use the 100 ms gap and tone for all four. Report all six condition means per experiment. For those four differences, show positive, tied and negative file counts, extrema of means when leaving out each listener and the 2.5th and 97.5th percentiles of 10,000 listener resamples with replacement. Use a local Python random generator seeded with 152 plus experiment number, sorted file order, the same draws for all differences in the experiment and linear interpolation. Retain each listener’s entire condition set. Treat these ranges as descriptive. No test of equivalence or population-wide effect is intended.

## Can one response stand in for another?

Predict the later **gap minus continuous** difference for each listener from blocks 6–10 after practice. Use four predictions, fixed before counting.

- The same listener’s **tone minus silence** in blocks 1–5.
- Their **gap minus continuous** in blocks 1–5.
- Other listeners’ average **gap minus continuous** in blocks 1–5, leaving this listener out.
- Zero.

Measure mean absolute prediction error in percentage points, wins, ties and losses for the tone prediction relative to each alternative and the range of paired mean error differences when omitting one evaluation file. Hold the original predictions fixed for that range. Repeat with odd blocks predicting even blocks to check how much the split matters. Use exact counts or fractions to determine ties.

A shared group result gives us no reason to replace a direct check on gaps unless the tone beats both early gap observations and the other-listeners baseline across both experiments. Even if it does, short sessions include sampling noise and the trials share a visual task. This comparison cannot tell us why a listener responded, whether they heard a gap, or when physical contact occurred.

## Game transfer

Inspect a known crossing and a known hit with marked objects as well as ambiguous ones. Preserve the exact picture sequence across mixes. Keep silence, the uninterrupted background, one added effect and a background cut as separate controls. Instrument voice starts, gain changes, the signal in each output channel, time of first edge contact, maximum overlap and repeated displayed frames. Distinguish device presentation from a software schedule. Count false hits as well as correct ones. No automatic playback.
