# A joint looks fine at both ends

A glove should hold a lever and miss its guard. A visor should turn past the cheek plates while staying on its hinge. Ask two questions separately. Which parts must stay apart? Which attachment must survive?

## Check the actual movement

1. Pick a neutral pose and a contact pose. Identify the smallest relevant features, the source units and the final screen size. Decide whether the issue is a physics hit, a mesh crossing, a visible gap, or some combination.
2. Write a short table of pairs. Include the part on the other side, the frame that houses the joint and anything it carries. Include the remaining gap to the environment. Group a hinge pin separately from a panel that must clear the case. For two independently moving parts, vary their relative timing.
3. Record the engine's final pose after animation, constraints, interpolation, parent motion and any runtime correction. Sample between keys. Include maximum extension, overshoot, reversals, low frame rates, interruptions, held inputs, and a fast camera cut that can swap geometry levels. A nonmoving capture needs a positive control. Check that an off-axis marker moved as expected.
4. Screen broad bounds first. Use actual evaluated triangles just for plausible pairs, including smaller budgets that may fill gaps. For a required gap use a distance query with a margin in world units. A collision mesh can miss a visible part. A mesh crossing can also be an intentional weld.
5. Scrub the first failing interval and refine around it. Try pivot placement, trim, reach, or sequencing one at a time. Rotating a lid after it rises can cost time and headroom. Move the hand or release the grip with the new path. Retest the attachment and the closest alternative obstacle.
6. Check the exported result after reimport and inside the game. Keep the visual and gameplay clocks consistent. Verify the time the opening becomes traversable, the sound, and any change to cover or visibility.

## Sample surfaces in Blender

Use the optional `scripts/clearance.py` from a separate **background** Blender process. Tested in Blender 4.5.11. No Python package installation. Use trusted local assets. The following commands run from the skill folder. Choose your own names and clip range. The asset path loads the importer’s active animation, with 60 frames per second unless you set `--fps`. Confirm the action before drawing conclusions. A single-clip export is convenient.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/clearance.py -- --asset lid.glb --list
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/clearance.py -- --asset lid.glb --a Lid --b Case Handle --frames 0 60 --samples 241 --out sweep.json
```

For the current action in a saved Blender scene, use `blender -b --disable-autoexec model.blend --python-exit-code 1 --python scripts/clearance.py -- --list`, then supply the same selection flags without `--asset`. Work on a copy. Disabled scripts can change custom drivers. Check that the evaluated movement still matches.

For multiple groups pass `--pairs pairs.json` in place of `--a … --b …`. Use mesh object names from `--list`. Explicitly name the moving children. Empty nodes, unlisted descendants, instanced copies and shader displacement are outside the comparison.

```json
[
  {"label":"must clear","a":["Lid"],"b":["Case","Handle"]},
  {"label":"weld","a":["Pin"],"b":["Lid"]}
]
```

The output lists each tested object pair, other combinations within the selection, and meshes left out. The sample grid includes both ends. Each nonempty hit entry contains the two object names, number of overlapping face pairs and one example face index on each **evaluated** object. Indices may change across poses. Use a new report filename, or `--replace` when overwriting your own report. The optional `--rigid` cache assumes vertex positions cannot change in object space. Leave it off for deformation.

Blender's BVH tests surface overlap. A small object entirely inside a larger one can have zero surface overlap. A fitted pin may sit in a bore without any intersection. For containment use an appropriate solid query. For a mechanical fit measure pivot separation, radial gap and angle. For high speeds use swept collision in the engine. Dense sampling can still skip narrow events.

In the [clockwork study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/fit.md), a readable wide stance cleared the legs at both endpoints, but the lid passed through a knee in between. Changing the path exposed two more problem pairs.

For an exported walk, hand attachment or other constrained motion, [check between animation keys](keys.md) in the actual reader. A pair can remain connected but drift away from its support.
