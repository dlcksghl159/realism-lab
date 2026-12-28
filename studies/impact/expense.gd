extends SceneTree
const Sweep = preload("res://swing.gd")
const Native = preload("res://native.gd")


func vectors(group: Dictionary, names: Array) -> void:
	for key in names:
		var p = group[key]
		group[key] = Vector3(p[0], p[1], p[2])


func once(queries: Array) -> Array:
	var hits := 0
	var samples := 0
	var start := Time.get_ticks_usec()
	for q in queries:
		var result: Dictionary = q.trace()
		hits += int(result.state == "hit")
		samples += result.samples
	return [Time.get_ticks_usec() - start, hits, samples]


func _initialize() -> void:
	var fixtures = JSON.parse_string(FileAccess.get_file_as_string("res://cases.json"))
	var jobs := {"N": [], "V": [], "S": []}
	for item in fixtures:
		var scalar = Sweep.new()
		var vector = Sweep.new()
		var native = Native.new()
		if not scalar.setup(item):
			quit(1)
			return
		vectors(item, ["hub", "move", "axis"])
		vectors(item.blade, ["a", "b"])
		vectors(item.target, ["a", "b", "move"])
		if not vector.setup(item) or not native.setup(item):
			quit(1)
			return
		jobs.N.append(native)
		jobs.S.append(scalar)
		jobs.V.append(vector)
	for key in "NSV":
		once(jobs[key])
	var rows := []
	for order in ["NSV", "SVN", "VNS", "VSN", "SNV", "NVS"]:
		var group := []
		for key in order:
			group.append([key] + once(jobs[key]))
		rows.append(group)
	var file := FileAccess.open("res://expense.json", FileAccess.WRITE)
	file.store_string(JSON.stringify(rows))
	file.close()
	quit(0)
