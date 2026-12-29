# A very specific edit for the known wheel motion in the test rig.
extends RefCounted
const Linear = preload("res://linear_track.gd")


static func trial(source: Animation, mode: String, summary: Dictionary) -> Animation:
	var a := source.duplicate() as Animation
	a.loop_mode = Animation.LOOP_NONE
	var pins := PackedInt32Array([15, 45])
	var count := a.get_track_count()
	var stats := {"mode": mode, "positions": 0, "wheels": 0, "missed": 0, "before": 0}
	summary.edit = stats
	for j in count:
		assert(source.track_get_key_count(j) == 61)
		stats.before += 61
	if mode == "Default":
		a.optimize()
	elif mode == "Strict":
		a.optimize(0, 0, 6)
	else:
		for j in count:
			var kind := a.track_get_type(j)
			if (
				kind == Animation.TYPE_POSITION_3D
				and mode in ["Position", "Pinned", "Both", "Loose"]
			):
				var limit := 0.00005 if mode == "Loose" else 0.000005
				var keep := PackedInt32Array() if mode == "Position" else pins
				a = Linear.reduced_copy(a, j, limit, keep)
				assert(a != null, "Unsupported clip or failed native interpolation check")
			elif kind == Animation.TYPE_ROTATION_3D and mode in ["Wheels", "Both"]:
				var part := str(a.track_get_path(j)).get_file()
				if part.begins_with("tyre") or part.begins_with("axle"):
					stats.wheels += 1
					for i in range(60, -1, -1):
						if i % 15 != 0:
							a.track_remove_key(j, i)
	for j in count:
		assert(source.track_get_key_count(j) == 61)
		if a.track_get_type(j) == Animation.TYPE_POSITION_3D:
			stats.positions += 1
			if count == 1:
				var ticks := []
				for k in a.track_get_key_count(j):
					var frame := a.track_get_key_time(j, k) * 60
					assert(abs(frame - round(frame)) < 0.00001)
					ticks.append(roundi(frame))
				stats.ticks = ticks
			for pin in pins:
				var t := source.track_get_key_time(j, pin)
				assert(is_equal_approx(t, pin / 60.0))
				if a.track_find_key(j, t, Animation.FIND_MODE_EXACT) < 0:
					stats.missed += 1
	if mode in ["Pinned", "Both", "Loose", "Intact", "Wheels"]:
		assert(stats.missed == 0)
	return a
