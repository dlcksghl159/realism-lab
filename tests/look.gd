extends SceneTree

const Look = preload("res://look.gd")

var cam := Camera3D.new()
var vp := SubViewport.new()
var max_error := 0.0
var projected := 0


func _init() -> void:
	run.call_deferred()


func project(v: Array[float], wide: float, k: float) -> void:
	vp.size = Vector2i(int(v[1]), int(v[2]))
	cam.keep_aspect = Camera3D.KEEP_HEIGHT
	cam.fov = Look.span(v[0], 1.0 / v[3])
	var turn := 0.0 if v[4] == 0 else deg_to_rad(Look.span(wide, v[4]) * 0.5 * k)
	var world := Vector3(sin(turn), 0.0, -cos(turn)) * 3.0
	for i in range(2):
		cam.rotation.y = 0.0 if i == 0 else -turn
		var px := cam.unproject_position(world)
		var want := Vector2(v[1] * (1.0 + v[4]) * 0.5 if i == 0 else v[1] * 0.5, v[2] * 0.5)
		max_error = maxf(max_error, px.distance_to(want))
		projected += 1


func axes() -> bool:
	# Enter through the engine's event and action layers. No hardware claim.
	var actions := ["ln", "lp", "tn", "tp"]
	for i in range(4):
		InputMap.add_action(actions[i], 0.18)
		var binding := InputEventJoypadMotion.new()
		binding.axis = JOY_AXIS_RIGHT_X if i < 2 else JOY_AXIS_RIGHT_Y
		binding.axis_value = -1.0 if i % 2 == 0 else 1.0
		binding.device = 0
		InputMap.action_add_event(actions[i], binding)
	var total := 0
	var peak := 0.0
	var lost := [0, 0, 0]
	for r in [0.19, 0.25, 0.4, 0.7, 0.94, 1.0]:
		for degree in range(360):
			var input := Vector2.from_angle(deg_to_rad(degree)) * float(r)
			for i in range(2):
				var ev := InputEventJoypadMotion.new()
				ev.axis = JOY_AXIS_RIGHT_X if i == 0 else JOY_AXIS_RIGHT_Y
				ev.axis_value = input[i]
				ev.device = 0
				Input.parse_input_event(ev)
			Input.flush_buffered_events()
			var x := Input.get_action_raw_strength("lp") - Input.get_action_raw_strength("ln")
			var y := Input.get_action_raw_strength("tp") - Input.get_action_raw_strength("tn")
			var separate := Vector2(Input.get_axis("ln", "lp"), Input.get_axis("tn", "tp"))
			var together := Input.get_vector("ln", "lp", "tn", "tp")
			var twice := Look.radial(together.x, together.y, 0.18, 1.0)
			if input.distance_to(Vector2(x, y)) > 1e-6 or not twice.is_finite():
				return false
			peak = maxf(peak, together.distance_to(Look.radial(x, y, 0.18, 1.0)))
			if r == 0.25:
				for i in range(3):
					if [separate, together, twice][i] == Vector2.ZERO:
						lost[i] += 1
			total += 1
	print("AXES ", total, " max ", peak, " silent at 0.25 ", lost)
	return peak < 1e-6 and lost == [12, 0, 360]


func run() -> void:
	if not axes():
		quit(7)
		return
	root.add_child(vp)
	vp.add_child(cam)
	cam.make_current()
	var a := Look.new()
	if not a.reset(5.0) or a.reset(-1.0) or a.scale(100, 0.0, 1.0) or a.rate(100, 0.0, NAN):
		quit(1)
		return
	if a.pause(4) or a.drag(20, INF, 1) or not a.at(6).is_finite():
		quit(2)
		return
	if Look.radial(0, 1.5, 0, 1).is_finite() or Look.radial(0, 0, 0.2, 0.2).is_finite():
		quit(3)
		return
	if is_finite(Look.span(180.0, 1.0)) or is_finite(Look.gain(60, 45, -1)):
		quit(4)
		return
	var src := FileAccess.open("res://cases.txt", FileAccess.READ)
	var out := FileAccess.open("res://gd.bin", FileAccess.WRITE)
	var count := 0
	while not src.eof_reached():
		var line := src.get_line()
		if line.is_empty():
			continue
		var row := line.split(" ")
		var v: Array[float] = []
		for j in range(1, row.size()):
			v.push_back(row[j].to_float())
		if row[0] == "lens":
			var wide := Look.span(v[0], v[1] / v[2])
			var active := Look.span(wide, 1.0 / v[3])
			var k := Look.gain(wide, active, v[4])
			out.store_double(active)
			out.store_double(k)
			project(v, wide, k)
		else:
			var valid := true
			match row[0]:
				"reset": valid = a.reset(v[0], v[1], v[2], v[3], v[4])
				"rate": valid = a.rate(v[0], v[1], v[2])
				"drag": valid = a.drag(v[0], v[1], v[2])
				"scale": valid = a.scale(v[0], v[1], v[2])
				"pause": valid = a.pause(v[0])
				"resume": valid = a.pause(v[0], false)
				"at", "stick": pass
				_: valid = false
			if not valid:
				push_error(line)
				quit(5)
				return
			var p := Look.radial(v[0], v[1], v[2], v[3], v[4]) if row[0] == "stick" else a.at(v[0])
			out.store_double(p.x)
			out.store_double(p.y)
		count += 1
	src.close()
	out.close()
	print("LOOK ", count, " ", projected, " max pixels ", max_error)
	if not is_finite(max_error) or max_error > 0.005:
		quit(6)
		return
	quit()
