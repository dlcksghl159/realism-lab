extends SceneTree
## A coupler inspection overlay. One prescribed pose per physics tick.

func _initialize() -> void:
	root.add_child(Bench.new())


class Bench extends SubViewport:
	var camera := Camera3D.new()
	var left := Node3D.new()
	var right := Node3D.new()
	var bar_l := ColorRect.new()
	var bar_r := ColorRect.new()
	var lamp := ColorRect.new()
	var starts := 0
	var trace: FileAccess
	var cases := []
	var samples := []
	var case_index := 0

	func _ready() -> void:
		var view := OS.get_cmdline_user_args()[0]
		size = Vector2i(1280, 720)
		gui_snap_controls_to_pixels = false
		add_child(camera)
		camera.make_current()
		camera.keep_aspect = Camera3D.KEEP_HEIGHT
		camera.set_orthogonal(0.72 if view == "close" else 2.88, 0.05, 10.0)
		add_child(left)
		add_child(right)
		for bar in [bar_l, bar_r]:
			add_child(bar)
			bar.size = Vector2(96, 20)
			bar.color = Color("dfb569")
		add_child(lamp)
		lamp.size = Vector2(20, 20)
		lamp.position = Vector2(630, 300)
		lamp.color = Color("fa6245")
		lamp.visibility_changed.connect(count_start)

		trace = FileAccess.open("res://trace.jsonl", FileAccess.WRITE)
		var version := Engine.get_version_info()
		write_row([view, version.string, version.hash, Engine.physics_ticks_per_second,
			size.x, size.y, camera.size, gui_snap_controls_to_pixels])
		if view == "close":
			for anchor in [0, 4000, 20000, 40000, 1000000]:
				var paths := ["world", "early", "late"] if anchor >= 40000 else ["world"]
				for path in paths:
					for gap in [2, 0, 125]:
						cases.append([anchor, path, gap, true])
		else:
			for anchor in [0, 40000]:
				var paths := ["world", "early", "late"] if anchor == 40000 else ["world"]
				for path in paths:
					for whole in [true, false]:
						cases.append([anchor, path, 2, whole])

	func count_start() -> void:
		if lamp.is_visible_in_tree():
			starts += 1

	func write_row(row: Array) -> void:
		trace.store_line(JSON.stringify(row, "", true, true))

	func place(tip: Node3D, anchor: float, mm: int, path: String) -> Vector2:
		var world_x := anchor + mm / 1000.0
		if path == "early":
			tip.global_position = Vector3(world_x - anchor, 0, 0)
		else:
			tip.global_position = Vector3(world_x, 0, 0)
			if path == "late":
				tip.global_position -= Vector3(anchor, 0, 0)
		return camera.unproject_position(tip.global_position)

	func observe(anchor: int, path: String, gap: int, whole: bool) -> void:
		var n := samples.size()
		if n == 0:
			camera.global_position = Vector3(anchor if path == "world" else 0, 0, 1)
			lamp.hide()
			starts = 0
		var a := place(left, anchor, n, path)
		var b := place(right, anchor, n + gap, path)
		bar_l.position = Vector2((roundf(a.x) if whole else a.x) - bar_l.size.x, a.y - 10)
		bar_r.position = Vector2(roundf(b.x) if whole else b.x, b.y - 10)
		var l := bar_l.get_global_rect()
		var r := bar_r.get_global_rect()
		lamp.visible = l.intersects(r, true)
		samples.append([left.global_position.x, right.global_position.x,
			a.x, b.x, l.end.x, r.position.x, lamp.is_visible_in_tree()])

	func _physics_process(_delta: float) -> void:
		var trial: Array = cases[case_index]
		observe.callv(trial)
		if samples.size() == 61:
			write_row(trial + [camera.global_position.x, starts, samples])
			samples.clear()
			case_index += 1
			if case_index == cases.size():
				trace.close()
				set_physics_process(false)
				get_tree().quit()
