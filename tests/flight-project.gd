extends SceneTree
## Run against a freshly extracted, trusted project using a desktop renderer.
## An optional output directory after -- receives illustrations for local review.
var ui
var plate
var out := ""
var checks := 0
var issues := 0
var requested := Vector2i.ZERO


func _initialize():
	test.call_deferred()


func expect(ok: bool, hint: String):
	checks += 1
	if not ok:
		issues += 1
		printerr("FAIL ", hint)


func settle(n := 3):
	for i in n:
		await process_frame
	await RenderingServer.frame_post_draw


func save(name: String):
	if out != "":
		var photo := root.get_texture().get_image()
		if requested != Vector2i.ZERO:
			expect(photo.get_size() == requested, "pixels " + name)
		expect(photo.save_png(out.path_join(name + ".png")) == OK, "save " + name)


func measure(side: int) -> Image:
	return plate.rooms[plate.sides[side]].view.get_texture().get_image()


func delta(left: Image, right: Image) -> int:
	# A small display grid, independent of the offscreen timing study.
	var a := left.duplicate() as Image
	var b := right.duplicate() as Image
	a.resize(320, 240, Image.INTERPOLATE_BILINEAR)
	b.resize(320, 240, Image.INTERPOLATE_BILINEAR)
	var count := 0
	for y in 240:
		for x in 320:
			var d := a.get_pixel(x, y) - b.get_pixel(x, y)
			if maxf(absf(d.r), maxf(absf(d.g), absf(d.b))) >= 16.0 / 255.0:
				count += 1
	return count


func key(code: Key, shift := false):
	var event := InputEventKey.new()
	event.shift_pressed = shift
	event.keycode = code
	event.pressed = true
	root.push_input(event, true)
	event.pressed = false
	root.push_input(event, true)


func mouse(point: Vector2, button: int, value: bool):
	var event := InputEventMouseButton.new()
	event.position = point
	event.global_position = point
	event.button_index = button
	event.pressed = value
	root.push_input(event, true)


func press(button: Control):
	var p := button.get_global_rect().get_center()
	mouse(p, MOUSE_BUTTON_LEFT, true)
	mouse(p, MOUSE_BUTTON_LEFT, false)


func drag(start: Vector2, shift: Vector2, button: int):
	mouse(start, button, true)
	var event := InputEventMouseMotion.new()
	event.position = start + shift
	event.global_position = event.position
	event.relative = shift
	event.button_mask = 1 << (button - 1)
	root.push_input(event, true)
	mouse(event.position, button, false)


func size_check(items: Array):
	var prior := Rect2()
	for node in items:
		var rect: Rect2 = node.get_global_rect()
		expect(
			not rect.intersects(prior),
			ui.language + " collision " + str(node) + str(rect) + " with " + str(prior)
		)
		expect(ui.get_global_rect().encloses(rect), ui.language + " bounds " + str(node))
		if node is Button or node is Label:
			var font: Font = node.get_theme_font("font")
			var points: int = node.get_theme_font_size("font_size")
			var label: String = node.text
			var text_width: float = (
				font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, points).x
			)
			var pad := 0.0
			if node is Button:
				pad = node.get_theme_stylebox("normal").get_minimum_size().x
				if node.icon or node is OptionButton:
					pad += 28
			expect(
				text_width + pad <= rect.size.x + 2,
				(
					ui.language
					+ " text "
					+ label
					+ " / "
					+ str(text_width + pad)
					+ " > "
					+ str(rect.size.x)
				)
			)
		prior = rect


func check_ui():
	size_check([ui.icon, ui.brand] + ui.tabs + [ui.lang])
	size_check([ui.badges[0], ui.selectors[0], ui.badges[1], ui.selectors[1]])
	size_check(
		[ui.run, ui.previous, ui.next, ui.progress, ui.index, ui.time, ui.mark, ui.wipe, ui.flip]
	)
	size_check([ui.shortcuts, ui.help, ui.reset])
	expect(
		(
			ui.run.accessibility_name == ui.words.run
			and ui.progress.accessibility_name == ui.words.compare
		),
		"accessible play and seek"
	)


func test():
	if DisplayServer.get_name() == "headless":
		printerr("Run the project with a renderer.")
		quit(2)
		return
	var args := OS.get_cmdline_user_args()
	if args.size() > 0:
		out = args[0]
		if not DirAccess.dir_exists_absolute(out):
			quit(2)
			return
	if args.size() == 3:
		requested = Vector2i(int(args[1]), int(args[2]))
		if requested.x < 920 or requested.y < 590:
			quit(2)
			return
		root.size = requested
	ui = load("res://start.tscn").instantiate()
	root.add_child(ui)
	await settle(10)
	expect(ui.active, "cannot load")
	print("Actual output ", root.get_texture().get_image().get_size())
	if not ui.active:
		quit(2)
		return
	plate = ui.pair
	expect(
		not ui.playing and plate.frame == 80 and absf(plate.time - 2276.0 / 240) < 0.000001,
		"opening exposure"
	)
	expect(plate.sides == Vector2i(0, 2), "default pair")
	var base := measure(0)
	var fixed := measure(1)
	var clock := delta(base, fixed)
	expect(clock > 1000, "open wing")
	ui.select_language(0)
	await settle()
	save("desk")
	ui.select_language(1)
	await settle()
	save("opening")
	key(KEY_2)
	await settle()
	var direct := measure(0)
	var corrected := measure(1)
	var light := delta(direct, corrected)
	expect(plate.cut == 1 and plate.sides == Vector2i(2, 3), "light preset")
	expect(light > 50, "tip lighting")
	var center: Transform3D = plate.jobs[2].stage.get_node("Alcedo").global_transform
	ui.progress.value = 31
	await settle()
	expect(plate.frame == 30 and plate.time == 9.275, "light scrub time")
	expect(
		center == plate.jobs[2].stage.get_node("Alcedo").global_transform,
		"motion during light scrub"
	)
	expect(delta(measure(1), corrected) > 100, "lamp swing")
	press(ui.mark)
	await settle()
	expect(plate.frame == 0, "mark")
	expect(measure(0).get_data() == direct.get_data(), "repeated seek")
	press(ui.tabs[2])
	await settle()
	expect(ui.run.disabled and not ui.progress.editable and plate.cut == 2, "static controls")
	var tuck := delta(measure(0), measure(1))
	expect(tuck < clock / 10.0, "folded pose control")
	print("Changed pixels on 320 x 240 grid ", [clock, light, tuck])
	ui.progress.set_block_signals(true)
	key(KEY_4)
	expect(ui.progress.is_blocking_signals(), "temporary signal guard")
	ui.progress.set_block_signals(false)
	await settle()
	expect(plate.frame == 914 and plate.sides == Vector2i(0, 3), "whole clip")
	key(KEY_END)
	expect(plate.frame == 1344, "end")
	key(KEY_SPACE)
	await settle(4)
	expect(ui.playing and plate.frame > 1 and plate.frame < 90, "restart")
	key(KEY_SPACE)
	expect(not ui.playing, "pause")
	key(KEY_HOME)
	key(KEY_RIGHT)
	expect(plate.frame == 1, "step")
	key(KEY_LEFT)
	expect(plate.frame == 0, "back")
	key(KEY_M)
	expect(plate.frame == 914, "mark from keyboard")
	key(KEY_1)
	expect(plate.frame == 80, "mark after a longer clip")
	press(ui.flip)
	await settle()
	expect(plate.sides == Vector2i(2, 0), "swap")
	expect(
		measure(0).get_data() == fixed.get_data() and measure(1).get_data() == base.get_data(),
		"swapped output"
	)
	key(KEY_X)
	var pivot: Vector2 = plate.get_global_rect().get_center()
	drag(pivot, Vector2(120, -38), MOUSE_BUTTON_LEFT)
	drag(pivot, Vector2(-70, 80), MOUSE_BUTTON_RIGHT)
	drag(pivot, Vector2(-11, 30), MOUSE_BUTTON_MIDDLE)
	key(KEY_EQUAL)
	await settle()
	expect(plate.yaw < -10 and plate.pitch < 0, "orbit")
	expect(plate.light_angle > 0.1 and plate.elevation > 0, "light input")
	expect(plate.zoom > 1.18 and plate.offset.y > 0.0, "pan and zoom")
	expect(
		plate.rooms[0].camera.global_transform == plate.rooms[2].camera.global_transform,
		"shared camera"
	)
	expect(
		plate.rooms[0].rim.global_transform == plate.rooms[2].rim.global_transform, "shared light"
	)
	key(KEY_R)
	await settle()
	expect(measure(0).get_data() == base.get_data(), "restore original lens")
	for a in 4:
		for b in 4:
			ui.select_method(a, 0)
			ui.select_method(b, 1)
			ui.step(1)
			await settle()
			expect(plate.sides == Vector2i(a, b), "method selection")
			expect(
				(
					plate.rooms[a].view.size.x > 200
					and plate.rooms[a].view.size == plate.rooms[b].view.size
				),
				"active view sizes"
			)
			expect(
				plate.rooms[a].camera.global_transform == plate.rooms[b].camera.global_transform,
				"paired cameras"
			)
			if a == b:
				expect(measure(0).get_data() == measure(1).get_data(), "same view on both sides")
	press(ui.wipe)
	await settle()
	expect(plate.wipe, "wipe")
	drag(pivot, Vector2(205, 0), MOUSE_BUTTON_LEFT)
	await settle()
	expect(plate.split > 0.6, "drag divider")
	key(KEY_2)
	expect(plate.frame == 0, "reset when entering the light study")
	ui.select_language(0)
	await settle()
	save("wipe")
	key(KEY_W)
	key(KEY_D, true)
	key(KEY_I)
	key(KEY_BRACKETRIGHT)
	expect(
		plate.pitch < 4.0 and plate.offset.x < 0.0 and plate.elevation < 0 and plate.split > 0.5,
		"keyboard camera, pan, light and wipe"
	)
	key(KEY_R)
	key(KEY_F1)
	expect(ui.show_keys and ui.shortcuts.button_pressed, "keyboard help")
	press(ui.shortcuts)
	expect(not ui.show_keys, "pointer help")
	for lang in ui.ORDER.size():
		ui.select_language(lang)
		expect(
			ui.language == ui.ORDER[lang] and ui.lang.text == ui.words.name, "language " + str(lang)
		)
		expect(plate.cut == 1 and plate.wipe and plate.frame == 0, "language did not move controls")
		for label in ui.words.values():
			for i in label.length():
				var cp: int = label.unicode_at(i)
				if cp >= 0x2e80 and ui.language in ui.faces:
					expect(ui.faces[ui.language].has_char(cp), ui.language + " glyph " + label[i])
		for k in 4:
			ui.preset(k)
			ui.select_method(k, 0)
			ui.select_method(3 - k, 1)
			for mode in 2:
				await settle(1)
				check_ui()
				key(KEY_F1)
				size_check([ui.shortcuts, ui.help, ui.reset])
				key(KEY_F1)
				ui.change_layout()
		ui.preset(1)
		await settle()
		save("plate-" + ui.language)
	ui.select_language(1)
	key(KEY_V)
	key(KEY_1)
	await settle()
	press(ui.lang)
	await settle()
	expect(ui.lang.get_popup().visible, "locale popup")
	save("languages")
	ui.lang.get_popup().hide()
	await settle()
	print(checks, " checks. Issues ", issues)
	root.remove_child(ui)
	ui.free()
	quit(1 if issues else 0)
