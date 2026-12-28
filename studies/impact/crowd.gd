extends SceneTree
const Query = preload("res://swing.gd")
const Gate = preload("res://swing_gate.gd")
const LEVELS = [1, 8, 32, 128]
const ORDERS = ["ABCDE", "BCDEA", "CDEAB", "DEABC", "EABCD"]
var groups := []


func unpack_vectors(item: Dictionary, keys: Array) -> void:
	for k in keys:
		var a = item[k]
		item[k] = Vector3(a[0], a[1], a[2])


func test(mode: String, arrangements: Array, size: int, capture: bool) -> Array:
	var gate = Gate.new()
	var query = Query.new()
	var detail := []
	var pieces: int = {"A": -2, "B": -1, "C": 0, "D": 1, "E": 4}[mode]
	var count := 0
	var hits := 0
	var flags := 0
	var then := Time.get_ticks_usec()
	for row in arrangements:
		var spec: Dictionary = row.attack
		var reach := 0.0
		if pieces >= 0:
			if not gate.setup(spec, pieces):
				return []
		elif mode == "B":
			reach = maxf(spec.blade.a.length(), spec.blade.b.length()) + spec.blade.radius
		var kept := []
		var contact := []
		for i in size:
			var victim: Dictionary = row.others[i]
			if pieces >= 0:
				if not gate.candidate(victim):
					continue
			elif mode == "B":
				var nearest := Geometry3D.get_closest_point_to_segment(spec.hub, victim.a, victim.b)
				if nearest.distance_to(spec.hub) > reach + victim.radius:
					continue
			count += 1
			spec.target = victim
			if not query.setup(spec):
				return []
			var hit = query.trace()
			flags += int(not hit.precise)
			if hit.state == "hit":
				hits += 1
				if capture:
					contact.append(i)
			if capture:
				kept.append(i)
		if capture:
			detail.append([kept, contact])
	var usec := Time.get_ticks_usec() - then
	return [mode, usec, count, hits, flags, detail] if capture else [mode, usec, count, hits, flags]


func _initialize() -> void:
	groups = JSON.parse_string(FileAccess.get_file_as_string("res://cases.json"))
	var result := []
	for arrangements in groups:
		for row in arrangements:
			unpack_vectors(row.attack, ["hub", "move", "axis"])
			unpack_vectors(row.attack.blade, ["a", "b"])
			for item in row.others:
				unpack_vectors(item, ["a", "b", "move"])
		for size in LEVELS:
			var full := []
			var trials := []
			for method in "ABCDE":
				full.append(test(method, arrangements, size, true))
			for order in ORDERS:
				var block := []
				for method in order:
					block.append(test(method, arrangements, size, false))
				trials.append(block)
			print(size, " ", full[0][3], " total")
			result.append([size, full, trials])
	var file := FileAccess.open("res://crowd.json", FileAccess.WRITE)
	file.store_string(JSON.stringify(result))
	file.close()
	quit(0)
