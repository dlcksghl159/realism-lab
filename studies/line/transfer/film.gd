# Run inside an extracted workshop. All frames, text and measurements are drawn in Godot.
extends SceneTree
const FRAMES := 1410
const PAPER := Color("fff6dc")
const INK := Color("092522")
const GOLD := Color("ffce7e")
const MINT := Color("acffcd")
var room
var plate := Control.new()
var fade := GradientTexture2D.new()
var desk
var train
var current := -1
var frame := 0
var phase := 0.0


func _initialize():
	call_deferred("capture")


func capture():
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_NO_FOCUS, true)
	var view := SubViewport.new()
	view.size = Vector2i(2560, 1440)
	view.size_2d_override = Vector2i(1920, 1080)
	view.size_2d_override_stretch = true
	view.msaa_3d = Viewport.MSAA_4X
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(view)
	room = preload("res://workshop.tscn").instantiate()
	view.add_child(room)
	train = room.train
	desk = room.desk
	desk.hide()
	var overlay := CanvasLayer.new()
	overlay.add_child(plate)
	view.add_child(overlay)
	plate.size = Vector2(1920, 1080)
	plate.draw.connect(annotate)
	fade.gradient = Gradient.new()
	fade.gradient.colors = PackedColorArray([Color("06221b00"), Color("041613fa")])
	fade.fill_to = Vector2(0, 1)
	fade.width = 2
	fade.height = 256
	var proof := "--proof" in OS.get_cmdline_user_args()
	var ticks := range(FRAMES)
	if proof:
		ticks = [
			0,
			115,
			207,
			223,
			344,
			389,
			471,
			530,
			600,
			656,
			770,
			828,
			974,
			1080,
			1151,
			1190,
			1300,
			1409
		]
	var folder := "res://../frames/"
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(folder))
	for i in ticks:
		frame = i
		var edit := shot_at(i)
		var cut := edit != current
		if cut:
			match edit:
				0, 1, 3, 5, 6:
					train.select_clip(false)
				2:
					train.select_clip(true)
				4:
					train.select_clip(false, true)
			if edit == 5:
				train.cargo(1)
			current = edit
		update_view()
		plate.queue_redraw()
		for n in 5 if cut or proof else 1:
			await RenderingServer.frame_post_draw
		var img := view.get_texture().get_image()
		assert(img.get_width() * 9 == img.get_height() * 16)
		var path := ProjectSettings.globalize_path(folder + ("%04d.jpg" % i))
		var err := img.save_jpg(path, .987)
		if err != OK:
			push_error("Cannot store frame")
			quit(1)
			return
		if i % 120 == 0 or proof:
			print(i, " ", img.get_size(), " ", train.piston_error("f"))
	print("Workshop capture complete")
	quit()


func shot_at(i: int) -> int:
	var n := 0
	for at in [210, 390, 630, 810, 1050, 1170]:
		if i >= at:
			n += 1
	return n


func move_view(edit: int, focus: Vector3, yaw: float, slope: float, w: float) -> void:
	room.shot = edit
	room.center = focus
	room.yaw = yaw
	room.elevation = slope
	room.width = w * .9
	train.pose(phase * TAU * 10.5)
	room.aim()


func update_view():
	match current:
		0:
			var u := frame / 210.0
			phase = -.82 + .855 * u
			move_view(0, Vector3(5, 17.25, 0), -.92 + .338 * u, .36 - .101 * u, 166 - 18 * u)
		1:
			var u := (frame - 210) / 180.0
			phase = .035 + .93 * u
			move_view(
				1, Vector3(-1 - 6 * u, 10.85, 13), -.26 + .37 * u, .11 + .047 * u, 86 - 13 * u
			)
		2, 3, 4:
			phase = 47.0 / 60.0
			if current == 2:
				phase -= .37 * pow(maxf(0, 1 - (frame - 390) / 158.0), 1.68)
			if current == 4:
				phase += .324 * pow(maxf(0, (frame - 890) / 160.0), 1.57)
			move_view(2, Vector3(-26.01, 10.41, -14.41), PI - .065, .153, 27.8)
		5:
			var u := (frame - 1050) / 120.0
			phase = .262 + .303 * u
			move_view(3, Vector3(82, 21, 0), .68 - .36 * u, .6 - .15 * u, 94 + 5 * u)
		6:
			var u := (frame - 1170) / 240.0
			phase = -.64 + 1.44 * u
			move_view(
				4, Vector3(42 - 2 * u, 17.8, 0), -.328 - .31 * u, .399 + .175 * u, 209 + 13 * u
			)


func words(
	text: String, pos: Vector2, font: Font, size: int, ink: Color = PAPER, end: bool = false
):
	var start := pos.x - 1560 if end else pos.x
	var alignment := HORIZONTAL_ALIGNMENT_RIGHT if end else HORIZONTAL_ALIGNMENT_LEFT
	plate.draw_string(
		font, Vector2(start, pos.y + 2.5), text, alignment, 1560, size, Color("0a140caa")
	)
	plate.draw_string(font, Vector2(start, pos.y), text, alignment, 1560, size, ink)


func pin(key: String, x: float) -> Vector2:
	var mesh: Node3D = train.joints[key]
	return room.camera.unproject_position(mesh.to_global(Vector3(x, 0, 0)))


func offset():
	var a := pin("shaftf", .001)
	var b := pin("slidef", -.00096)
	var y := 728
	var value: float = train.piston_error("f")
	var ink := GOLD if value > .017 else MINT
	for stroke in [true, false]:
		var thickness := 9.0 if stroke else 3.5
		var tone := INK if stroke else ink
		plate.draw_polyline(
			PackedVector2Array([a, Vector2(a.x, y), Vector2(b.x, y), b]), tone, thickness, true
		)
	for p in [a, b]:
		plate.draw_circle(p, 14, INK)
		plate.draw_circle(p, 9, ink)
	var left: float = (a.x + b.x) * .5 - 191
	plate.draw_style_box(desk.paper(Color("0a2421fa"), 12, ink), Rect2(left, y + 18, 382, 86))
	plate.draw_string(
		desk.bold,
		Vector2(left, y + 75),
		"%.4f mm" % value,
		HORIZONTAL_ALIGNMENT_CENTER,
		382,
		45,
		ink
	)


func annotate():
	plate.draw_texture_rect(fade, Rect2(0, 696, 1920, 384), false)
	var title := ""
	var subtitle := ""
	var right := ""
	match current:
		0:
			title = "The missing turn"
			subtitle = "REALISM LAB     /     NO. 27"
			right = "Godot 4.8"
		1:
			subtitle = "ONE REVOLUTION     /     TEN JOINTS"
			title = "Watch the piston."
		2:
			subtitle = "311 KEYS     /     OPTIMIZED"
			title = "The shaft and socket drift apart."
			offset()
		3:
			subtitle = "854 KEYS     /     INTACT"
			title = "Restore the original keys."
			offset()
		4:
			subtitle = "618 KEYS     /     PINNED"
			title = "Keep the contact times and quarter turns."
			offset()
		5:
			subtitle = "THE ORCHARD LINE     /     ROLLING STOCK"
			title = "Eight loads. Two model sizes."
		6:
			subtitle = "REALISM LAB     /     OPEN SOURCE"
			title = "Take the engine apart."
			right = "GLB  +  Godot project"
	words(subtitle, Vector2(90, 894), desk.bold, 29, GOLD)
	words(title, Vector2(86, 996), desk.serif, 92 if current == 0 else 69)
	if right:
		words(right, Vector2(1830, 989), desk.bold, 33, PAPER, true)
	if current >= 2 and current <= 4:
		words("PISTON OFFSET", Vector2(1830, 894), desk.bold, 29, GOLD, true)
