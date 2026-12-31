# Repeat the mixer test

[Result](README.md) · [Plan](../before.md) · [Marker source](../../studio/poses.json) · [Cross-reader probe](../probe.gd)

From the repository root, this read-only Python 3.10+ command uses only the standard library and checked-in records.

~~~sh
python -B -S studies/thimble/transfer/mixer/check.py
~~~

[check.py](check.py) reads the recordings, recomputes distances, compares every entry to the source and its cold visit, checks the track sets, tests the solved angles independently and verifies the illustration. Replaying Three.js itself requires Node with the project dependencies and the seven local GLBs. We used Node 22.17.0 and Three.js r180. Replace LOCAL_DIRECTORY with a directory containing sparse, feet, upper, both, cover-run, launch and Thimble, each ending in .glb. No copies are needed here.

~~~sh
node studies/thimble/transfer/mixer/sample.mjs LOCAL_DIRECTORY
node studies/thimble/transfer/mixer/knees.mjs LOCAL_DIRECTORY
~~~

These commands compare the uncompressed data byte for byte. The first includes model hashes. The second checks the final model and verifies that all observations outside the leg adjustment agree with the first recording. Each script accepts **--write NEW_FILE.gz** to save a new copy without overwriting an existing file. The second uses the first published recording as its control. Different builds or inputs may differ in the last digits or in metadata.

## Clock and geometry

Run starts at step / 60 seconds, Rest at 4 × step / 60. Each switch evaluates the outgoing action first, then the chosen operation and the destination at zero additional elapsed time. A cold visit skips the outgoing action. Each trial clones the imported scene. The first four exports omit shading and vary the Rest tracks. The next two change the display pose. The last adds the 64-ray shading treatment. All Run clips contain 25 tracks. In order, the Rest counts are 14, 18, 21, 25, 25, 25 and 25.

Measure in world coordinates. Map glTF (X, Y, Z) in metres to studio (X, −Z, Y) in millimetres. Use the same nine points, local chest and two attachment distances as the cross-reader probe. The chest reference is (0, 0, 4) in Rest and (3.75, 0, 4) in Run from [the pose functions](../../studio/boots.py). Keep each three-dimensional position error separate. Any position error or attachment distance above 0.05 mm flags that entry. All unflagged switches exactly matched their cold records at the stored precision.

The fade and leg solve are follow-ups on the final file. The first sample shows the outgoing pose. For a cut use the next six ticks of the incoming action running alone. For a fade, advance both clocks by 1/60 second six times with no time warping. Both cases start at the same outgoing pose and end within 0.000002 mm. Measure the largest step between consecutive samples of either sole and the largest attachment distance. The parent stays fixed. There is no travel or renderer.

At the five interior samples we used [local and world transforms](https://threejs.org/docs/pages/Object3D.html) to locate the socket in the hip plane. For a target at distance d, the thigh and shin of lengths 11.33 and 10.84 mm can reach with a bent knee when 0.49 < d < 22.17 mm. The measured range was 10.340 to 21.280 mm. The [helper](knees.mjs) sets the forward bend using [axis-angle rotations](https://threejs.org/docs/pages/Quaternion.html), runs a synchronous callback and restores both rotations even if the callback throws. Call it after the mixer evaluates. The ankle check measures two points meeting. The sole paths of the uncorrected fade, including any errors in them, stay unchanged.

## Recording layout

- [rows.gz](rows.gz) starts with a single JSON line. It includes file digests, loaded tracks and SHA-256 over the raw input then output accessor bytes of each sampler in sequence. The remaining data are little-endian binary32 values. First come 32 numbers for each distinct marker set. Zero-based indices in the header select these sets. The order is hips, head, nose, near and far soles, near and far heels, near and far toes, local chest, near and far socket distances.
- In each operation the destination cycles through Rest then Run. Inside that, outgoing indices run from 0 to 23, omitted for cold. The incoming index varies fastest. **handoff** disables then changes mixer. **tick** first adds a zero-time update on the old mixer. **retire** stops before changing mixer.
- Next are two distances per sample for the unblended Rest then Run. Each has 192 nominal instants over one loop, alternating key and half interval. Last are seven samples each for 48 single-action paths and 1,152 fades in the order above. Each stores both sole positions and both attachment distances.
- [knees.gz](knees.gz) has five little-endian binary32 values per leg, near then far, at interior ticks 1 through 5 of each fade. These are socket X and Y relative to the hip in glTF axes in mm, solved thigh angle in radians, knee displacement and final attachment distance in mm. The solve uses unrounded scene transforms. The Python check allows for the reduced precision of the archived targets.
