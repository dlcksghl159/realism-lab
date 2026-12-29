# Godot 4. Offline position keys, measured at the same time in one coordinate space.
# Keep short clips here. This exact subset search is cubic in the worst case.
extends RefCounted


static func _fits(
	times: PackedFloat64Array, points: PackedVector3Array, limit: float, a: int, b: int
) -> bool:
	for k in range(a + 1, b):
		var u := (times[k] - times[a]) / (times[b] - times[a])
		var value := points[a].lerp(points[b], u)
		if not value.is_finite() or value.distance_to(points[k]) > limit:
			return false
	return true


# Empty output means unsupported input. Both endpoints and all pins survive.
static func select_keys(
	times: PackedFloat64Array,
	points: PackedVector3Array,
	limit: float,
	pins: PackedInt32Array = PackedInt32Array()
) -> PackedInt32Array:
	var empty := PackedInt32Array()
	var n := times.size()
	if n != points.size() or n < 1 or not is_finite(limit) or limit < 0.0:
		return empty
	for i in n:
		if (
			not is_finite(times[i])
			or not points[i].is_finite()
			or not is_finite(times[i] - times[0])
		):
			return empty
		if i > 0 and times[i] <= times[i - 1]:
			return empty
	var required := pins.duplicate()
	required.append(n - 1)
	required.sort()
	var previous := PackedInt32Array()
	var cost := PackedInt32Array()
	previous.resize(n)
	cost.resize(n)
	var start := 0
	for end in required:
		if end < 0 or end >= n:
			return empty
		if start == end:
			continue
		if _fits(times, points, limit, start, end):
			previous[end] = start
		else:
			cost[start] = 0
			for j in range(start + 1, end + 1):
				cost[j] = n + 1
				for i in range(start, j):
					if cost[i] + 1 >= cost[j] or not _fits(times, points, limit, i, j):
						continue
					cost[j] = cost[i] + 1
					previous[j] = i
					if cost[j] == 1:
						break
		start = end
	var keep := PackedInt32Array()
	var k := n - 1
	while k > 0:
		keep.append(k)
		k = previous[k]
	keep.append(0)
	keep.reverse()
	return keep


# Pass an uncompressed, non-looping clip with a full-duration linear position track.
# Returns a private copy for review or null on unsupported input or a failed replay.
static func reduced_copy(
	source: Animation, track: int, limit: float, pins: PackedInt32Array = PackedInt32Array()
) -> Animation:
	if source == null or track < 0 or track >= source.get_track_count():
		return null
	if (
		source.track_get_type(track) != Animation.TYPE_POSITION_3D
		or source.track_is_compressed(track)
	):
		return null
	if (
		source.loop_mode != Animation.LOOP_NONE
		or source.track_get_interpolation_type(track) != Animation.INTERPOLATION_LINEAR
	):
		return null
	var times := PackedFloat64Array()
	var points := PackedVector3Array()
	for i in source.track_get_key_count(track):
		if source.track_get_key_transition(track, i) != 1.0:
			return null
		times.append(source.track_get_key_time(track, i))
		points.append(source.track_get_key_value(track, i))
	if times.is_empty() or times[0] != 0.0 or times[-1] != source.length:
		return null
	var keep := select_keys(times, points, limit, pins)
	if keep.is_empty():
		return null
	var result := source.duplicate() as Animation
	for i in range(times.size() - 1, -1, -1):
		if not keep.has(i):
			result.track_remove_key(track, i)
	for i in times.size():
		var value := result.position_track_interpolate(track, times[i])
		if not value.is_finite() or points[i].distance_to(value) > limit:
			return null
	return result
