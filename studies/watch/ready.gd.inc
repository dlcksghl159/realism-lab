# Inserted into a private copy of moving.gd by ready.py.
var readiness := []


func has_path(x: float) -> bool:
	var start := Vector3(x, 0, 0)
	var finish := Vector3(0, 0, 6)
	var path := NavigationServer3D.map_get_path(nav, start, finish, true)
	if path.size() < 2:
		return false
	if path[0].distance_to(start) > 0.001 or path[-1].distance_to(finish) > 0.001:
		return false
	for i in range(1, path.size()):
		var a := path[i-1]
		var b := path[i]
		if a.z <= 3 and b.z > 3:
			return absf(lerpf(a.x, b.x, (3.0 - a.z) / (b.z - a.z))) >= 2.249
	return false


func wait_for_paths() -> bool:
	var ok := 0
	for x in [-0.9, -0.15, 0.15, 0.9]:
		ok += int(has_path(x))
	readiness.append([NavigationServer3D.map_get_iteration_id(nav), ok])
	if ok < 4 and readiness.size() <= 120:
		return true
	if PROBE_ONLY or ok < 4:
		log_file.store_line(JSON.stringify({
			"state": PhysicsServer3D.body_get_direct_state(wall.get_rid()).get_class(),
			"rate": rate, "observations": readiness
		}))
		log_file.close()
		quit(0 if ok == 4 or PROBE_ONLY else 1)
		return true
	return false
