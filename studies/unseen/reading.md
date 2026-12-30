# Ask what could enter the count

A report of a failed command is already a selection. Someone reached the relevant screen, noticed the problem and found a way to describe it. Even two automatic counters may share a blind spot. Our search began with a practical question. **What could fail before either counter started?**

This was a targeted reading on 30 December 2026 by the assistant who designed the example. The published sources motivated different parts of the [plan](plan.md). They provide no input traces or estimates for our layouts.

## How a field survey changed the test

- **Separate availability and detection.** In [a scrub-jay study](https://www.usgs.gov/publications/tailoring-point-counts-inference-about-avian-density-dealing-nondetection-and), Johnson and colleagues distinguished a bird's availability for observation at a site from detection given availability. They combined repeated counts and distances. This distinction suggested separating a switch closure, a report the game could receive and the action the game accepted.
- **Ask what the second observer adds.** In [Nichols and colleagues’ double-observer study](https://academic.oup.com/auk/article-pdf/117/2/393/29685348/auk0393.pdf#page=3), the secondary observer recorded birds missed by the primary observer as well as the primary detections. The observers switched roles. The [discussion of assumptions](https://academic.oup.com/auk/article-pdf/117/2/393/29685348/auk0393.pdf#page=8) considers dependence and differences in the distances at which the two can detect birds. In our model the action handler receives only keys that have already been reported. It cannot find an extra switch closure on its own.
- **Supply known targets.** [Simons and colleagues](https://academic.oup.com/auk/article/124/3/986/5562805) controlled the locations and timing of simulated birdsong. In their first open-field experiment 30 playback units supplied a known schedule. Observer maps could be checked against it. We wrote a list of intended switch closures before generating any software events, then compared each received report with its source. A real game's request to press a key would establish an opportunity. It could never establish the closure by itself.

We borrow the design questions only. We do not estimate a hidden population from traces. The [distinction between what a model can identify and what an estimator recovers](https://projecteuclid.org/journals/electronic-journal-of-statistics/volume-6/issue-none/Identifiability-and-inferential-issues-in-capture-recapture-experiments-with-heterogeneous/10.1214/12-EJS758.pdf#page=2) matters in capture–recapture studies. Our much simpler claim needs only two different scripts with identical outputs.

## Why this input can disappear

[Microsoft Applied Sciences](https://www.microsoft.com/applied-sciences/projects/anti-ghosting) describes a switch matrix in which pressing three corners of a rectangle connects the same two rows and columns as pressing all four. The scan cannot distinguish the four possible triples or the quartet. The article describes withholding new reports to avoid a wrong one. The [accompanying FAQ](https://www.microsoft.com/applied-sciences/projects/anti-ghosting-faq) also names protocol and software limitations.

The word *ghosting* has more than one use here. [QMK's explanation](https://docs.qmk.fm/how_a_matrix_works) shows a phantom fourth contact. [Zephyr's keyboard documentation](https://docs.zephyrproject.org/latest/services/input/gpio-kbd.html) explains how isolation diodes can change detection. We model just one policy that **suppresses the third switch** on an ambiguous triple. This is a simplified device, with equally idealized controls that report any triple or at most two switches.

In Godot 4.7 the word *physical* describes key position. The [physical key query](https://docs.godotengine.org/en/4.7/classes/class_input.html#class-input-method-is-physical-key-pressed), [held action](https://docs.godotengine.org/en/4.7/classes/class_input.html#class-input-method-is-action-pressed) and [new action](https://docs.godotengine.org/en/4.7/classes/class_input.html#class-input-method-is-action-just-pressed) all carry warnings about false negatives from keyboard ghosting. A test that starts by [injecting an action](https://docs.godotengine.org/en/4.7/classes/class_input.html#class-input-method-action-press) can exercise downstream logic while entirely skipping the keyboard.

The [SuperTuxKart FAQ](https://www.supertuxkart.net/FAQ) addresses missing simultaneous presses in its input troubleshooting answer. It suggests trying different bindings. The [osu! client help](https://osu.ppy.sh/wiki/en/Help_centre/Client#keyboard-ghosting) also discusses limits on concurrent inputs during play. These are support examples. We make no claims about either game's engine, internal logging, current defect rate or particular keyboards.

## What was already covered?

The [symptom guide](../../skills/realism-lab/references/diagnosis.md) separates events, handling, ticks and presentation. [Changing a binding](../../skills/realism-lab/references/controls.md#change-bindings-safely) includes checking the visible prompt. [One input study](../route/delivery-plan.md) already states that the device can miss a physical input.

The [first-use comparison](../choice-of-test/) starts with a known set of attempts and considers missing outcomes. [Forecast](../forecast/) follows changes into later releases. [Player questions](../player-questions/) follows reports of an adaptation. [Dissent](../dissent/) compares indistinguishable views of a signal. [Horizon](../horizon/) searches headings that fell outside the topic map.

The additional test starts **before the first report**. Write down what is supposed to arrive, include a case that should produce nothing, and look for a pair that gives the same evidence on two logs. Then ask whether the checks that distinguish the proposed fixes change when an old binding must survive.
