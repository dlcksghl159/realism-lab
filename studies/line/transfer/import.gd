# Run against a temporary project containing only the local trial models.
extends SceneTree


func _initialize() -> void:
	call_deferred("sample_all")


func model(case: Dictionary) -> Dictionary:
	var tree := (load("res://" + case.file + ".glb") as PackedScene).instantiate()
	root.add_child(tree)
	var player := tree.find_child("AnimationPlayer", true, false) as AnimationPlayer
	var name := player.get_animation_list()[-1]
	var clip := player.get_animation(name)
	var summary := {
		"duration": clip.length,
		"loop": clip.loop_mode,
		"name": name,
		"samples": [],
		"surfaces": 0,
		"vertices": 0,
		"faces": 0,
		"parts": {}
	}
	if case.has("edit"):
		var action = preload("res://contacts.gd").trial(clip, case.edit, summary)
		var library := AnimationLibrary.new()
		library.add_animation("Review", action)
		player.add_animation_library("Local", library)
		name = &"Local/Review"
		clip = action
	var bodies: Array[MeshInstance3D] = []
	for key in case.parts:
		var mesh := tree.find_child(key, true, false) as MeshInstance3D
		bodies.append(mesh)
		var first := mesh.get_active_material(0) as StandardMaterial3D
		var fmt: int = (mesh.mesh as ArrayMesh).surface_get_format(0)
		summary.parts[key] = {
			"uv2": bool(fmt & Mesh.ARRAY_FORMAT_TEX_UV2),
			"ao2": first.ao_on_uv2,
			"filter": first.texture_filter,
			"roughChannel": first.roughness_texture_channel,
			"metalChannel": first.metallic_texture_channel
		}
		summary.surfaces += mesh.mesh.get_surface_count()
		var points := FileAccess.open(
			"res://" + case.file + "." + key + ".points", FileAccess.WRITE
		)
		for i in mesh.mesh.get_surface_count():
			var arrays := mesh.mesh.surface_get_arrays(i)
			summary.vertices += arrays[Mesh.ARRAY_VERTEX].size()
			summary.faces += arrays[Mesh.ARRAY_INDEX].size() / 3
			for v: Vector3 in arrays[Mesh.ARRAY_VERTEX]:
				points.store_float(v.x)
				points.store_float(v.y)
				points.store_float(v.z)
		points.close()
	for k in clip.get_track_count():
		summary.samples.append(
			[str(clip.track_get_path(k)), clip.track_get_type(k), clip.track_get_key_count(k)]
		)
	# Force sampling at 1.0 instead of accidentally evaluating the start twice.
	clip.loop_mode = Animation.LOOP_NONE
	player.play(name)
	var out := FileAccess.open("res://" + case.file + ".poses", FileAccess.WRITE)
	for t in case.times:
		player.seek(t, true, true)
		for mesh in bodies:
			var tr := mesh.global_transform
			for col: Vector3 in [tr.basis.x, tr.basis.y, tr.basis.z, tr.origin]:
				out.store_float(col.x)
				out.store_float(col.y)
				out.store_float(col.z)
				out.store_float(0.0)
			out.seek(out.get_position() - 4)
			out.store_float(1.0)
	out.close()
	tree.free()
	return summary


func sample_all() -> void:
	var cases: Array = JSON.parse_string(FileAccess.get_file_as_string("res://requests.json"))
	var results := {"build": Engine.get_version_info().string}
	for item in cases:
		results[item.file] = model(item)
	var out := FileAccess.open("res://import-results.json", FileAccess.WRITE)
	out.store_string(JSON.stringify(results, "  "))
	out.close()
	quit()
