extends RefCounted
## Make private copies of full-body rigid actions for Godot 4.8.
## Run once on a fresh, stationary model. The selected actions must own every
## transform they address, including on frames where the original is silent.
## Never use this on a layered performance, a skeleton or a gameplay root.

const CHANNELS := [Animation.TYPE_POSITION_3D, Animation.TYPE_ROTATION_3D, Animation.TYPE_SCALE_3D]


static func _owned(root: Node3D, path: NodePath) -> Node3D:
	if path.is_absolute() or path.get_subname_count() or path.is_empty():
		return null
	var target := root.get_node_or_null(path) as Node3D
	if not target or target == root or target is Skeleton3D or target.top_level:
		return null
	if not root.is_ancestor_of(target) or root.get_path_to(target) != path:
		return null
	# This check deliberately declines mirrored, singular and sheared bases.
	var t := target.transform
	if not t.is_finite() or t.basis.determinant() <= 0.0:
		return null
	var scale := target.scale
	if minf(scale.x, minf(scale.y, scale.z)) < 0.000001:
		return null
	var rotation := Basis(target.quaternion)
	for i in 3:
		if not (t.basis[i] / scale[i]).is_equal_approx(rotation[i]):
			return null
	return target


static func _fill(clip: Animation, path: NodePath, node: Node3D, kind: int) -> bool:
	if clip.find_track(path, kind) != -1:
		return true
	var slot := clip.add_track(kind)
	if slot < 0:
		return false
	clip.track_set_path(slot, path)
	match kind:
		Animation.TYPE_POSITION_3D:
			return clip.position_track_insert_key(slot, 0.0, node.position) >= 0
		Animation.TYPE_ROTATION_3D:
			return clip.rotation_track_insert_key(slot, 0.0, node.quaternion) >= 0
		Animation.TYPE_SCALE_3D:
			return clip.scale_track_insert_key(slot, 0.0, node.scale) >= 0
	return false


## Return an unattached library or null. All names refer to the default library.
## Paths must be canonical descendants of the player's 3D animation root.
static func build(player: AnimationPlayer, names: PackedStringArray) -> AnimationLibrary:
	if not is_instance_valid(player) or player.is_playing() or names.is_empty():
		return null
	var root := player.get_node_or_null(player.root_node) as Node3D
	if not root or root is Skeleton3D or not root.is_ancestor_of(player):
		return null
	var poses := {}
	var result := AnimationLibrary.new()
	for label in names:
		if label in ["", "RESET"] or label.contains("/") or result.has_animation(label):
			return null
		if not player.has_animation(label):
			return null
		var original := player.get_animation(label)
		if original.get_track_count() == 0:
			return null
		for slot in original.get_track_count():
			var path := original.track_get_path(slot)
			var kind := original.track_get_type(slot)
			if kind not in CHANNELS or not original.track_is_enabled(slot) or original.track_is_compressed(slot):
				return null
			if original.track_get_key_count(slot) == 0 or original.find_track(path, kind) != slot:
				return null
			if not poses.has(path):
				var target := _owned(root, path)
				if not target:
					return null
				poses[path] = target
		var clip := original.duplicate() as Animation
		if not clip or result.add_animation(label, clip) != OK:
			return null
	for label in names:
		var clip := result.get_animation(label)
		for path in poses:
			for kind in CHANNELS:
				if not _fill(clip, path, poses[path], kind):
					return null
	return result
