# Compare the new library with fresh starts on our earlier models.
# Use only the three trusted models in the Moonwinder kit. Godot 4.8.
extends SceneTree

const MODELS := ["Field", "Table", "Macro"]
const ACTIONS := ["Across", "Walk", "Creep", "Wake"]
const COUNT := 25
var reader: GDScript
var builder: GDScript
var guides: Array
var actor: Node3D


func _initialize():
	main.call_deferred()


func parts(toy: Node) -> Array:
	var found := []
	for row in guides:
		var joint := toy.find_child(row[0], true, false)
		if not joint or not joint is Node3D:
			return []
		found.append([joint, Vector3(row[1], row[2], row[3]) * 0.01])
	return found


func take(player: AnimationPlayer, label: String, marks: Array) -> Array:
	player.play(label, 0.0)
	var capture := []
	for t in COUNT:
		player.seek(t * player.current_animation_length / (COUNT - 1), true, true)
		var pose := PackedVector3Array()
		for pair in marks:
			pose.append(pair[0].to_global(pair[1]))
		capture.append(pose)
	return capture


func trial(folder: String, tag: String) -> Array:
	var path := folder.path_join(tag + ".glb")
	var original: Node = reader.from_file(path, 120.0)
	var home := actor.transform
	var cold := {}
	var result := []
	var labels := PackedStringArray(ACTIONS)
	for name in ACTIONS:
		var fresh := original.duplicate()
		actor.add_child(fresh)
		cold[name] = take(fresh.get_node("AnimationPlayer"), name, parts(fresh))
		fresh.free()
	for prior in ACTIONS:
		for target in ACTIONS:
			for phase in [0.37, 1.0]:
				var toy := original.duplicate()
				actor.add_child(toy)
				var marks := parts(toy)
				var player: AnimationPlayer = toy.get_node("AnimationPlayer")
				var ready: AnimationLibrary = builder.build(player, labels)
				if ready == null or player.add_animation_library("full", ready) != OK:
					push_error("Could not make a library for " + tag)
					quit(1)
					return []
				player.play("full/" + prior, 0.0)
				player.seek(phase * player.current_animation_length, true, true)
				var capture := take(player, "full/" + target, marks)
				var largest := 0.0
				for i in COUNT:
					for j in marks.size():
						var delta: float = capture[i][j].distance_to(cold[target][i][j])
						largest = maxf(largest, delta * 1000)
				result.append([tag, prior, target, phase, marks.size(), home == actor.transform, largest])
				toy.free()
	original.free()
	return result


func main():
	var args := OS.get_cmdline_user_args()
	if args.size() != 5 or FileAccess.file_exists(args[4]):
		quit(2)
		return
	reader = load(args[1])
	builder = load(args[2])
	guides = JSON.parse_string(FileAccess.get_file_as_string(args[3]))
	actor = Node3D.new()
	actor.transform = Transform3D(Basis(Vector3.UP, 0.7), Vector3(1.25, 0.32, -1.866))
	root.add_child(actor)
	var result := []
	for model in MODELS:
		var rows := trial(args[0], model)
		if rows.size() != 32:
			quit(1)
			return
		result.append_array(rows)
	var file := FileAccess.open(args[4], FileAccess.WRITE)
	file.store_line(JSON.stringify(result))
	file.close()
	print("Checked ", result.size(), " transitions at ", COUNT, " samples on the three earlier models.")
	quit(0)
