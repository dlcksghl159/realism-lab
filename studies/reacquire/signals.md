# One drawing, three different questions

[Back to the pen](README.md) · [Change of coordinates](basis.md) · [Read the replay](results.md)

Can I read this pose? Does this revision belong to the drawing? Can I still place a point in the original room? A single `trackingOK` flag answers none of them reliably.

## Which members can I read?

Check the result of the call and the lifetime of the returned data first. On successful OpenXR queries, keep the source, the space relative to which a pose was located and the bits for **each** member. This table concerns the spatial data needed by the pen example. The application still has to follow its runtime's frame and session rules.

| Source | What to preserve |
| --- | --- |
| [Space location flags](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrSpaceLocationFlagBits.html) | Position and orientation each have a valid bit and a tracked bit. Never read a member with its valid bit clear. A position can remain valid while inferred or held from an earlier observation. |
| [View state flags](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrViewStateFlagBits.html) | Each validity bit covers the corresponding component across all returned views. When position is invalid, skip the positions even if the orientations remain tracked. Keep each view's own projection data. |
| [Hand joint array](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrHandJointLocationsEXT.html) and [joint member](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrHandJointLocationEXT.html) | In `XR_EXT_hand_tracking`, an active array gives valid positions and orientations for all joints. Check the tracked bits per joint. An inactive array has neither valid component on any joint. Inactivity can follow loss of input focus as well as failure to detect a hand. |

An important counterexample comes from [locating two spaces relative to one another](https://registry.khronos.org/OpenXR/specs/1.1/man/html/xrLocateSpace.html). Two spaces defined against the same entity can have a known, tracked **relative position** while that entity is untracked in the room. Stamping a device-wide label on the result loses the meaning of the query.

The [adapter in this exercise](replay.py) encodes each component as `T` for valid and tracked, `E` for valid without tracking, or `-` for unavailable. A missing member carries no value. Trying to read it fails the test. A derived output receives `-` if it lacks a required input, `E` if any remaining required component is estimated, and `T` otherwise. This is our accounting convention for the following four calculations. It cannot create an API tracking claim for a new object.

| Output | Hand | View | Independent room mapping |
| --- | --- | --- | --- |
| Ring on the tip | Position and orientation | Position and orientation | Unneeded |
| Bearing of the pen axis | Orientation | Orientation | Unneeded |
| Room coordinates of the tip | Position and orientation | Unneeded | Required |
| Room guide in pixels | Unneeded | Position and orientation | Required |

Both hand outputs involving a position need orientation because the pen has a nonzero lever arm. The bearing uses only rotations to express a direction in the eye frame. It projects a vanishing point. For an offset hand this need not be where the pen touches anything. The synthetic projections all face forward. In a real viewport check depth and clipping as well.

If the design calls for a frozen silhouette while a joint is unavailable, give the cached drawing an age and its own status. Keep the consumed pose unavailable. A valid estimate can be deliberately withheld from a layer too. Record that display choice separately so it remains possible to diagnose a lost input.

## Which sample belongs to the draw?

OpenXR's [frame state](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrFrameState.html) gives an anticipated display time at the midpoint of the display interval. [Locating views](https://registry.khronos.org/OpenXR/specs/1.1/man/html/xrLocateViews.html) twice for that target can yield different predictions. The [hand query](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrHandJointsLocateInfoEXT.html) also takes a time and a base space.

In the lab one application update produces one coherent hand and view record for the same target in a common frame. The producer numbers revisions in order of intended replacement. A worker may finish old work late. A revision is meaningful **within** its target and producer. The experiment makes no assumption that a runtime provides these revision numbers, queues such messages or makes multiple calls atomic.

A practical record should also identify the session, hand or controller, joint, base space, application offset version, view configuration and owning interaction. Record the original query time separately from any local completion timestamp. Only compare times expressed on a common clock. Save the flags and the valid components together so a reader cannot see a new position with stale flags.

```text
for a requested target and a drawing cutoff
    take completed records belonging to this source, space and target
    if the set is empty, mark the draw inputs unavailable
    otherwise take the highest eligible producer revision as a unit
    find the room mapping for that record's requested time
    evaluate each output from its own required members
    keep the chosen key and the reasons for any missing outputs
```

A newer revision reporting loss supersedes an older valid one in this contract. Do not search backwards for validity and call the result current. A design that reprojects older estimates needs to keep their real timestamps and describe how they were advanced. If producers run independently, define the time alignment first. The replay tests the consumer of complete records.

The same distinction matters in a game engine. [Unity XR Hands 1.7](https://docs.unity3d.com/Packages/com.unity.xr.hands@1.7/api/UnityEngine.XR.Hands.XRHandSubsystem.html) describes a `Dynamic` update and a `BeforeRender` opportunity for hand visuals. The latter arrives too late to change that physics step. A second drawing update should not emit a second copy of an already consumed command. Retain an independent input sequence and check the owning hand on return. [Meta's recovery guidance](https://developers.meta.com/vr/design/hands-limitations-mitigations/) specifically tests loss during an interaction, the identity of the returning hand and duplicated actions. The intended response to interruption belongs to the creator.

## Which origin applies?

In OpenXR [the pending change event](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrEventDataReferenceSpaceChangePending.html) identifies a session and reference space type. Match them before using the change. For `xrLocateSpace` and `xrLocateViews`, a requested time **equal to or after** `changeTime` uses the new definition. Receiving the event can be much earlier. Retain the old definition while draws still refer to it.

| Given a change at 90 ms, announced at 60 ms | Record target | Correct natural frame |
| --- | ---: | --- |
| Drawing at a cutoff of 78 ms | 80 ms | Previous |
| Drawing at a cutoff of 88 ms | 90 ms | New |
| A late result arriving at 87 ms | 80 ms | Previous, ineligible for the 90 ms drawing |

Process the changes in effective order from a known alignment. When `poseValid` is true, the event describes the new **natural** frame in its predecessor. [Account for app offsets](basis.md#the-offset-that-went-missing) on each side. When false, leave the transform unread. A later relative change cannot fill the hole. This fixture places its hand and view records in the same target frame by construction. Verify that relationship for each extension or engine adapter, including any recentering it already applies.

## Where the contracts differ

The [WebXR Device API draft](https://www.w3.org/TR/webxr/) describes `emulatedPosition` for a relative pose. It also specifies `reset` on a significant origin discontinuity or changed bounds. A viewer jumping after tracking loss while the physical reference stays stable does **not** by itself trigger that event. The event's optional transform locates the new native origin in the previous coordinates. It may be null.

The [WebXR Hand Input draft](https://www.w3.org/TR/webxr-hand-input-1/) allows the browser to emulate hidden joints of a partially obscured hand or return null poses for every joint of that hand. Preserve the information that API actually gives you. Filling in the OpenXR per-component tracking bits from an unrelated boolean would manufacture evidence.

## What this exercise cannot tell us

[Gemici, Phadnis and Batmaz, 2025](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0323796) studied warnings during manipulation and assembly. Their pilots identified overlapping hands, hands leaving view and dim lighting as distinct problems. Their low-light warning used scheduled timing with an experimenter controlling the light. A flag turning off in a replay does not predict a real failure three seconds in advance.

[Ferstl, McDonnell and Neff, 2021](https://www.cs.ucdavis.edu/~neff/papers/HandTrackingLossAndStudyDesign_SAP21.pdf) tested how observers perceive losses in a conversational avatar. In their study a simultaneous recall task changed sensitivity to motion errors. An observer judging a speaker and a person aligning a pen have different evidence. The tests here establish which quantities survive a loss. They leave appearance, perceived disruption and tolerable delay open.
