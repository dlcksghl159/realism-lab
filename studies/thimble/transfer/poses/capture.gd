# Godot 4.8. A separate import and fresh instance for each path.
extends SceneTree

var helper: GDScript
var builder: GDScript


func _initialize():
	main.call_deferred()


func flat(t: Transform3D) -> Array:
	var row := []
	for vector in [t.origin, t.basis.x, t.basis.y, t.basis.z]:
		row.append_array([vector.x, vector.y, vector.z])
	return row


func read_joint(node: Node3D, data: Dictionary):
	var parent := "" if node.name == "Motion" else String(node.get_parent().name)
	data[String(node.name)] = [parent, flat(node.transform), flat(node.global_transform)]
	for child in node.get_children():
		if child is Node3D:
			read_joint(child, data)


func read_pose(toy: Node) -> Dictionary:
	var result := {}
	read_joint(toy.get_node("Motion"), result)
	return result


func play(player: AnimationPlayer, action: String, time: float, owner) -> bool:
	if owner:
		if not owner.restart(action):
			return false
	else:
		player.play(action)
	player.seek(time, true)
	player.advance(0.0)
	return true


func record(path: String, mode: String) -> Dictionary:
	var model: Node = helper.from_file(path, 60.0)
	if not model:
		return {}
	var source: AnimationPlayer = model.get_node("AnimationPlayer")
	if mode == "full":
		var library: AnimationLibrary = builder.build(source, PackedStringArray(["Rest", "Run"]))
		if not library:
			return {}
		source.remove_animation_library("")
		if source.add_animation_library("", library) != OK:
			return {}
	var toy := model.duplicate()
	root.add_child(toy)
	var player: AnimationPlayer = toy.get_node("AnimationPlayer")
	var owner = helper.new(toy, player) if mode == "restart" else null
	var tracks := [player.get_animation("Run").get_track_count(), player.get_animation("Rest").get_track_count()]
	if not play(player, "Run", 11.0 / 60.0, owner):
		return {}
	var run := read_pose(toy)
	if not play(player, "Rest", 0.0, owner):
		return {}
	var entry := read_pose(toy)
	toy.free()
	model.free()
	return {"tracks": tracks, "run": run, "entry": entry}


func main():
	var args := OS.get_cmdline_user_args()
	if args.size() != 4 or FileAccess.file_exists(args[3]):
		printerr("Supply sparse.glb, rigid_player.gd, rigid_tracks.gd and a new output filename")
		quit(2)
		return
	helper = load(args[1])
	builder = load(args[2])
	if not helper or not builder:
		quit(1)
		return
	var result := {"engine": Engine.get_version_info().string, "model": FileAccess.get_sha256(args[0])}
	for mode in ["plain", "restart", "full"]:
		var data := record(args[0], mode)
		if data.is_empty():
			printerr("Pose read failed for ", mode)
			quit(1)
			return
		print(mode, " tracks ", data.tracks, " nodes ", data.entry.size(), " chest ", data.entry.Chest[1][1])
		result[mode] = data
	var dest := FileAccess.open(args[3], FileAccess.WRITE)
	if not dest:
		quit(1)
		return
	dest.store_line(JSON.stringify(result, "", true, true))
	dest.close()
	quit(0)
