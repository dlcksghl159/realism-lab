# Three linear keys. This test needs no imported file, GPU or editor plugin.
extends SceneTree


func probe(last: Vector3, strict: bool) -> Array:
	var a := Animation.new()
	var i := a.add_track(Animation.TYPE_POSITION_3D)
	a.track_set_interpolation_type(i, Animation.INTERPOLATION_LINEAR)
	a.position_track_insert_key(i, 0.0, Vector3.ZERO)
	a.position_track_insert_key(i, 0.5, Vector3.RIGHT)
	a.position_track_insert_key(i, 1.0, last)
	var before := a.position_track_interpolate(i, 0.5)
	if strict:
		a.optimize(0.0, 0.0, 6)
	else:
		a.optimize()
	var after := a.position_track_interpolate(i, 0.5)
	return [a.track_get_key_count(i), after.x, after.y, before.distance_to(after)]


func _initialize() -> void:
	var points := {
		"straight": Vector3(2, 0, 0),
		"bend": Vector3(1, 1, 0),
		"return": Vector3.ZERO,
		"longer": Vector3(1, 1.125, 0)
	}
	for strict in [false, true]:
		var found := {}
		for k in points:
			found[k] = probe(points[k], strict)
		print("strict " if strict else "default ", JSON.stringify(found))
	quit()
