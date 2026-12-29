# Tiny deterministic tracks for native key and interpolation comparisons.
extends SceneTree
const Linear = preload("res://linear_track.gd")


func make(times: PackedFloat64Array, points: PackedVector3Array) -> Animation:
	var a := Animation.new()
	var i := a.add_track(Animation.TYPE_POSITION_3D)
	a.track_set_path(i, NodePath("Pin"))
	a.track_set_interpolation_type(i, Animation.INTERPOLATION_LINEAR)
	for j in times.size():
		a.position_track_insert_key(i, times[j], points[j])
	return a


func inspect(cases: Array) -> Dictionary:
	var reports := {}
	for name in ["intact", "default", "strict", "subset"]:
		var rows := []
		for test in cases:
			var times := PackedFloat64Array(test.times)
			var points := PackedVector3Array()
			for p in test.points:
				points.append(Vector3(p[0], p[1], p[2]))
			var a := make(times, points)
			var count := a.track_get_key_count(0)
			assert(count == times.size())
			var b := a.duplicate() as Animation
			if name == "default":
				b.optimize()
			elif name == "strict":
				b.optimize(0, 0, 6)
			elif name == "subset":
				b = Linear.reduced_copy(a, 0, test.limit, PackedInt32Array(test.pins))
			assert(a.track_get_key_count(0) == count)
			if b == null:
				rows.append(null)
				continue
			var key_times := []
			for i in b.track_get_key_count(0):
				key_times.append(b.track_get_key_time(0, i))
			var peak := 0.0
			for j in times.size():
				peak = max(peak, points[j].distance_to(b.position_track_interpolate(0, times[j])))
			var fine := 0.0
			for k in range(0, 129):
				var t := k / 128.0
				fine = max(
					fine,
					a.position_track_interpolate(0, t).distance_to(
						b.position_track_interpolate(0, t)
					)
				)
			rows.append([key_times, peak, fine])
		reports[name] = rows
	return reports


func _initialize() -> void:
	var a := make(
		PackedFloat64Array([0, .5, 1]),
		PackedVector3Array([Vector3.ZERO, Vector3.RIGHT, Vector3.RIGHT * 2])
	)
	assert(Linear.reduced_copy(a, 0, 0).track_get_key_count(0) == 2)
	assert(Linear.reduced_copy(a, 0, 0, PackedInt32Array([1])).track_get_key_count(0) == 3)
	assert(Linear.reduced_copy(a, 0, 0, PackedInt32Array([3])) == null)
	assert(Linear.reduced_copy(a, 0, -1) == null)
	assert(Linear.reduced_copy(a, 1, 1) == null)
	a.loop_mode = Animation.LOOP_LINEAR
	assert(Linear.reduced_copy(a, 0, 1) == null)
	a.loop_mode = Animation.LOOP_NONE
	a.track_set_interpolation_type(0, Animation.INTERPOLATION_CUBIC)
	assert(Linear.reduced_copy(a, 0, 1) == null)
	var rows: Array = JSON.parse_string(FileAccess.get_file_as_string("res://paths.json"))
	var data := inspect(rows)
	data["release"] = Engine.get_version_info().string
	var output := FileAccess.open("res://turns.json", FileAccess.WRITE)
	output.store_string(JSON.stringify(data, "", true, true))
	output.close()
	quit()
