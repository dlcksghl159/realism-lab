extends SceneTree
const Sweep = preload("res://swing.gd")


func decode_vectors(group: Dictionary, names: Array) -> void:
	for key in names:
		var p = group[key]
		group[key] = Vector3(p[0], p[1], p[2])


func _initialize() -> void:
	var cases = JSON.parse_string(FileAccess.get_file_as_string("res://cases.json"))
	var use_vectors := not OS.get_cmdline_user_args().has("scalar")
	var query = Sweep.new()
	var result := []
	for item in cases:
		if use_vectors:
			decode_vectors(item, ["hub", "move", "axis"])
			decode_vectors(item.blade, ["a", "b"])
			decode_vectors(item.target, ["a", "b", "move"])
		if not query.setup(item):
			quit(1)
			return
		var hit = query.trace()
		var window = hit.window if hit.window.size() else [null, null]
		var why = hit.limit if hit.limit else null
		result.append([hit.state, window[0], window[1], hit.samples, hit.precise, why])
	var out := FileAccess.open("res://rows.json", FileAccess.WRITE)
	out.store_string(JSON.stringify(result, "", true, true))
	out.close()
	quit(0)
